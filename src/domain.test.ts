import assert from 'node:assert/strict';
import test from 'node:test';
import { cosineSimilarity, daysUntilBirthday, giftEmbeddingText, giftFitsRecipient, HOBBIES, hobbyFilterMappings, LIFESTYLE, musicArtistsFromNotes, nextBirthday, noteIdeasFromNotes, parseSemanticRecommendationKey, personEmbeddingText, recommendationsAsJson, removeUnavailableLifestyleTags, scoreGifts, scoreGiftsByEmbeddings, semanticRecommendationKey, STYLE, TAG_GROUPS, tagsFromNotes, toggleProfileFavorite, type Gift, type Person } from './domain';
import { hasHobbyOrLifestyleInterest, hasInterestOrNoteMatch, hobbyMappedTags, profileTagsWithHobbyMappings } from './hobbyFilters';
import { categoryName, copy, formatCurrency, giftName, tagName, t } from './i18n';
import { CATALOG, giftPreviewFor } from './catalog';
import { searchCatalog, skroutzSearchUrl } from './liveSearch';

test('favorites are isolated by profile when adding and removing gifts', () => {
  const gift: Gift = { id: 'gift-1', name: 'Gift', category: 'Home', price: 20, retailer: 'Skroutz', url: '', tags: [], image: null, broadAppeal: 1 };
  const profileOneFavorites = toggleProfileFavorite({}, 'profile-1', gift);
  assert.deepEqual(profileOneFavorites['profile-1'], [gift]);
  assert.deepEqual(profileOneFavorites['profile-2'], undefined);

  const profileTwoFavorites = toggleProfileFavorite(profileOneFavorites, 'profile-2', { ...gift, id: 'gift-2' });
  assert.deepEqual(profileTwoFavorites['profile-1'], [gift]);
  assert.deepEqual(profileTwoFavorites['profile-2']?.map(({ id }) => id), ['gift-2']);

  const removed = toggleProfileFavorite(profileTwoFavorites, 'profile-1', gift);
  assert.equal(removed['profile-1'], undefined);
  assert.deepEqual(removed['profile-2']?.map(({ id }) => id), ['gift-2']);
});

test('live search matches every query word across catalog gift fields, case-insensitively', () => {
  const gifts: Gift[] = [
    { id: 'one', name: 'Lego Bouquet', title: 'Lego Bouquet', category: 'Toys', price: 20, retailer: 'Skroutz', url: '', searchTerm: 'Lego Flowers', tags: ['colorful'], image: null, broadAppeal: 1 },
    { id: 'two', name: 'Greek coffee', title: 'Greek coffee', category: 'Kitchen', price: 10, retailer: 'Skroutz', url: '', searchTerm: 'καφές ελληνικός', tags: ['simple'], image: null, broadAppeal: 1 },
  ];

  assert.deepEqual(searchCatalog('LEGO flowers', gifts).map(({ id }) => id), ['one']);
  assert.deepEqual(searchCatalog('ΚΑΦΈ', gifts).map(({ id }) => id), ['two']);
  assert.deepEqual(searchCatalog('Kitchen SIMPLE', gifts).map(({ id }) => id), ['two']);
  assert.deepEqual(searchCatalog('flowers Sony', gifts), []);
  assert.deepEqual(searchCatalog('   ', gifts), []);
  assert.ok(searchCatalog('καφές', CATALOG).some(({ title }) => title?.includes('Καφετιέρα')));
});

test('Skroutz fallback URL encodes the exact trimmed query', () => {
  assert.equal(skroutzSearchUrl('  Lego Flowers  '), 'https://www.skroutz.gr/search?keyphrase=Lego%20Flowers');
});

test('calculate the next birthday from month and day, regardless of birth year', () => {
  const today = new Date(2026, 10, 1, 12);
  assert.equal(nextBirthday('1990-11-02', today)?.getTime(), new Date(2026, 10, 2).getTime());
  assert.equal(daysUntilBirthday('2027-11-02', today), 1);
  assert.equal(daysUntilBirthday('1990-11-01', today), 0);
  assert.equal(daysUntilBirthday('1990-10-31', today), 364);
});

test('note matches and selected interests both personalize recommendations', () => {
  const person: Person = { id: 'p-many', name: 'Nia', photo: null, relationship: 'friend', age: 27, birthday: '2000-01-01', budget: 200, notes: 'coffee', tags: ['books', 'hiking', 'music'] };
  const recommendations = scoreGifts(person, CATALOG, []);
  assert.ok(CATALOG.length >= 20);
  assert.ok(recommendations.length > 0);
  assert.ok(recommendations.some((result) => result.noteMatch && result.matchedNoteTerms.includes('coffee')));
  assert.ok(recommendations.some((result) => result.gift.id === 'reading-lamp' && result.matchedTags.includes('books')));
  assert.equal(recommendations[0].noteMatch, true);
});

test('respect the price ceiling, rank by shared tags, and zero previously bought gifts', () => {
  const person: Person = { id: 'p1', name: 'Sam', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 50, notes: 'coffee cozy', tags: ['books', 'reading'] };
  const makeGift = (id: string, price: number, tags: string[], broadAppeal: number): Gift => ({
    id, name: `${id} coffee cozy gift`, category: 'Home', price, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags, image: null, broadAppeal,
  });
  const gifts = [makeGift('match', 40, ['coffee', 'cozy'], 0.1), makeGift('over', 60, ['coffee', 'cozy'], 0.99), makeGift('just-over', 51, ['coffee', 'cozy'], 0.99), makeGift('bought', 20, ['coffee', 'cozy'], 0.99)];
  const results = scoreGifts(person, gifts, [{ personId: 'p1', giftId: 'bought', boughtAt: '2026-01-01', pricePaid: 20, liked: null }]);
  assert.equal(results[0].gift.id, 'match');
  assert.ok(results[0].matchedNoteTerms.includes('coffee'));
  assert.ok(!results.some((result) => result.gift.id === 'over' || result.gift.id === 'just-over'));
  assert.ok(results.every((result) => result.gift.price <= person.budget));
  assert.equal(results.find((result) => result.gift.id === 'bought')?.score, 0);
});

test('keep all matching standard and semantic gifts available for subcategory expansion', () => {
  const person: Person = { id: 'many-gifts', name: 'Sam', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 170, notes: '', tags: ['gaming'] };
  const gifts: Gift[] = Array.from({ length: 25 }, (_, index) => ({
    id: `controller-${index}`,
    name: `Controller ${index}`,
    category: 'Gaming Controllers / Gamepads',
    price: 30,
    retailer: 'Skroutz',
    url: 'https://www.skroutz.gr/search?keyphrase=controller',
    tags: ['gaming'],
    image: null,
    broadAppeal: 0.8,
  }));
  assert.equal(scoreGifts(person, gifts, []).length, gifts.length);

  const giftEmbeddings = new Map(gifts.map((gift) => [gift.id, [1, 0]] as const));
  assert.equal(scoreGiftsByEmbeddings(person, gifts, [], [1, 0], giftEmbeddings).length, gifts.length);
});

test('removed hobbies are absent from hobby filter options', () => {
  const hobbyOptions = HOBBIES as readonly string[];
  assert.ok(!hobbyOptions.includes('surfing'));
  assert.ok(!hobbyOptions.includes('tennis'));
  assert.ok(!hobbyOptions.includes('writing'));
});

test('recommendations require a selected hobby or lifestyle, not style alone', () => {
  assert.equal(hasHobbyOrLifestyleInterest(['gaming']), true);
  assert.equal(hasHobbyOrLifestyleInterest(['coffee']), true);
  assert.equal(hasHobbyOrLifestyleInterest(['cozy']), false);
  assert.equal(hasHobbyOrLifestyleInterest([]), false);
});

test('a product matched only by style tags is not an interest-based recommendation', () => {
  assert.equal(hasInterestOrNoteMatch(['classic', 'modern'], false), false);
  assert.equal(hasInterestOrNoteMatch(['classic', 'gaming'], false), true);
  assert.equal(hasInterestOrNoteMatch([], true), true);
});

test('removed lifestyle options are absent from filters and cleaned from saved interests', () => {
  const removed = ['nightlife', 'outdoors', 'weekends'];
  assert.ok(removed.every((tag) => !(LIFESTYLE as readonly string[]).includes(tag)));
  assert.ok(removed.every((tag) => !(TAG_GROUPS.Lifestyle as readonly string[]).includes(tag)));
  assert.deepEqual(removeUnavailableLifestyleTags(['coffee', ...removed, 'wellness']), ['coffee', 'wellness']);
});

test('hobbies automatically map to localized lifestyle and style filters', () => {
  const hobbyLabels = new Set(HOBBIES.map((hobby) => tagName(hobby, 'el')));
  const filterLabels = new Set([...LIFESTYLE, ...STYLE].map((tag) => tagName(tag, 'el')));
  assert.deepEqual(Object.keys(hobbyFilterMappings).sort(), [...hobbyLabels].sort());
  for (const mapping of Object.values(hobbyFilterMappings)) {
    assert.ok([...mapping.lifestyle, ...mapping.style].every((label) => filterLabels.has(label)));
  }

  assert.deepEqual(hobbyMappedTags(['baking', 'cooking']), ['foodie', 'classic', 'handmade', 'practical', 'modern']);
  assert.deepEqual(profileTagsWithHobbyMappings(['baking', 'cozy']), ['baking', 'cozy', 'foodie', 'classic', 'handmade', 'practical']);
});

test('board-games is available, inferred from notes, localized, and used in scoring', () => {
  assert.ok(TAG_GROUPS.Hobbies.includes('board-games'));
  assert.ok(tagsFromNotes('They enjoy board games').includes('board-games'));
  assert.equal(tagName('board-games', 'el'), 'επιτραπέζια');

  const person: Person = { id: 'board-game-fan', name: 'Sam', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 50, notes: '', tags: ['board-games'] };
  const gift: Gift = { id: 'board-game', name: 'Board game', category: 'Home', price: 30, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=board%20game', tags: ['board-games'], image: null, broadAppeal: 0.8 };
  const [result] = scoreGifts(person, [gift], []);
  assert.deepEqual(result?.matchedTags, ['board-games']);

  const [displayNameResult] = scoreGifts({ ...person, tags: ['board games'] }, [gift], []);
  assert.deepEqual(displayNameResult?.matchedTags, ['board-games']);
});

test('empty notes do not trigger broad default recommendations', () => {
  const person: Person = { id: 'p2', name: 'Taylor', photo: null, relationship: 'sibling', age: 24, birthday: '2000-01-01', budget: 100, notes: '', tags: [] };
  const gifts: Gift[] = [
    { id: 'low', name: 'Low', category: 'Home', price: 20, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags: [], image: null, broadAppeal: 0.2 },
    { id: 'high', name: 'High', category: 'Home', price: 20, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags: [], image: null, broadAppeal: 0.9 },
  ];
  const results = scoreGifts(person, gifts, [{ personId: 'p2', giftId: 'high', boughtAt: '2026-01-01', pricePaid: 20, liked: null }]);
  assert.deepEqual(results, []);

  const genderGifts = [
    { ...gifts[0]!, id: 'female', name: 'Curated female gift', gender: 'female' as const },
    { ...gifts[0]!, id: 'male', name: 'Curated male gift', gender: 'male' as const },
    { ...gifts[0]!, id: 'unisex', name: 'Curated unisex gift', gender: 'unisex' as const },
  ];
  const femaleResults = scoreGifts({ ...person, gender: 'female' }, genderGifts, []);
  assert.deepEqual(femaleResults.map(({ gift }) => gift.id), ['female', 'unisex']);
  assert.ok(femaleResults.every((result) => result.genderDefault));
});

test('embeddings rank semantically related catalog gifts without exact tag or note matches', () => {
  const person: Person = { id: 'stargazer', name: 'Taylor', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 100, notes: 'They enjoy taking photos of the night sky', tags: [] };
  const related: Gift = { id: 'telescope', name: 'Beginner telescope', category: 'Outdoor', price: 90, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=telescope', tags: [], image: null, broadAppeal: 0.8 };
  const unrelated: Gift = { ...related, id: 'kettle', name: 'Electric kettle', category: 'Kitchen', price: 30 };
  const results = scoreGiftsByEmbeddings(person, [unrelated, related], [], [1, 0], new Map([
    [related.id, [0.9, 0.1]],
    [unrelated.id, [0, 1]],
  ]));

  assert.equal(personEmbeddingText(person), 'They enjoy taking photos of the night sky');
  assert.match(giftEmbeddingText(related), /Beginner telescope.*Outdoor/);
  assert.equal(results[0].gift.id, related.id);
  assert.equal(results[0].noteMatch, false);
  assert.ok(results[0].semanticSimilarity > results[1].semanticSimilarity);

  const parsedInput = parseSemanticRecommendationKey(semanticRecommendationKey(person, [related], []));
  assert.equal(parsedInput.person.notes, person.notes);
  assert.equal(parsedInput.gifts[0]?.id, related.id);
});

test('semantic ranking excludes over-budget gifts and zeroes previously bought gifts', () => {
  const person: Person = { id: 'budget-test', name: 'Taylor', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 50, notes: 'They like quiet evenings', tags: [] };
  const makeGift = (id: string, price: number): Gift => ({
    id, name: id, category: 'Home', price, retailer: 'Skroutz',
    url: `https://www.skroutz.gr/search?keyphrase=${id}`, tags: [], image: null, broadAppeal: 0.8,
  });
  const affordable = makeGift('affordable', 40);
  const overBudget = makeGift('over-budget', 100);
  const bought = makeGift('bought', 20);
  const results = scoreGiftsByEmbeddings(
    person,
    [overBudget, bought, affordable],
    [{ personId: person.id, giftId: bought.id }],
    [1, 0],
    new Map([
      [affordable.id, [0.8, 0.6]],
      [overBudget.id, [1, 0]],
      [bought.id, [1, 0]],
    ]),
  );

  assert.equal(results[0].gift.id, affordable.id);
  assert.equal(results.at(-1)?.gift.id, bought.id);
  assert.equal(results.at(-1)?.score, 0);
  assert.ok(!results.some((result) => result.gift.id === overBudget.id));
  assert.ok(results.every((result) => result.gift.price <= person.budget));
});

test('gift eligibility infers gender and age ranges and honors explicit metadata', () => {
  const gift = (name: string, metadata: Partial<Gift> = {}): Gift => ({
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    category: 'Home',
    price: 30,
    retailer: 'Skroutz',
    url: 'https://www.skroutz.gr/search?keyphrase=test',
    tags: [],
    image: null,
    broadAppeal: 0.8,
    ...metadata,
  });
  const female = { gender: 'female' as const, age: 55 };
  const male = { gender: 'male' as const, age: 30 };

  for (const name of ['Sauvage', 'Bleu de Chanel', 'OneBlade', 'Ανδρικό άρωμα']) {
    assert.equal(giftFitsRecipient(gift(name), female), false);
  }
  for (const name of ['Libre', 'Good Girl', 'La Vie Est Belle', 'Airwrap', 'Γυναικείο άρωμα', 'Κοσμημάτων']) {
    assert.equal(giftFitsRecipient(gift(name), male), false);
  }
  assert.equal(giftFitsRecipient(gift('Teen toy'), female), false);
  assert.equal(giftFitsRecipient(gift('Senior walking aid'), male), false);
  assert.equal(giftFitsRecipient(gift('Age-specific gift', { minAge: 40, maxAge: 60 }), male), false);
  assert.equal(giftFitsRecipient(gift('Children item with curated range', { maxAge: 60 }), female), true);
  assert.equal(giftFitsRecipient(gift('Explicitly male item', { gender: 'male' }), female), false);
  assert.equal(CATALOG[0]?.gender, 'unisex');
});

test('standard and semantic ranking boost age-fit gifts and exclude mismatched gifts', () => {
  const makeGift = (id: string, name: string, age: Partial<Pick<Gift, 'minAge' | 'maxAge'>> = {}): Gift => ({
    id, name, category: 'Home', price: 30, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test',
    tags: ['coffee'], image: null, broadAppeal: 0.8, ...age,
  });
  const person: Person = { id: 'age-fit', name: 'Sam', photo: null, relationship: 'friend', age: 30, gender: 'female', birthday: '2000-01-01', budget: 50, notes: '', tags: ['coffee'] };
  const ageFit = makeGift('age-fit', 'Ages 25 to 35 gift', { minAge: 25, maxAge: 35 });
  const general = makeGift('general', 'Coffee gift');
  const male = makeGift('male', 'Sauvage');
  const ranked = scoreGifts(person, [general, ageFit, male], []);
  assert.deepEqual(ranked.map(({ gift }) => gift.id), ['age-fit', 'general']);
  assert.ok((ranked[0]?.score ?? 0) > (ranked[1]?.score ?? 0));

  const semantic = scoreGiftsByEmbeddings(
    person,
    [general, ageFit, male],
    [],
    [1, 0],
    new Map([[general.id, [1, 0]], [ageFit.id, [1, 0]], [male.id, [1, 0]]]),
  );
  assert.ok(!semantic.some(({ gift: item }) => item.id === male.id));
});

test('embedding similarity validates vectors and leaves empty profiles without suggestions', () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.throws(() => cosineSimilarity([1, 0], [1]), RangeError);

  const person: Person = { id: 'empty', name: 'Taylor', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 100, notes: '', tags: [] };
  const gift: Gift = { id: 'kettle', name: 'Electric kettle', category: 'Kitchen', price: 30, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=kettle', tags: [], image: null, broadAppeal: 0.8 };
  assert.deepEqual(scoreGiftsByEmbeddings(person, [gift], [], [1, 0], new Map([[gift.id, [1, 0]]])), []);
});

test('selected travel and clothing-style filters personalize empty-note recommendations', () => {
  const traveler: Person = { id: 'travel-filter', name: 'Taylor', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 100, notes: '', tags: ['travel'] };
  const travelerResults = scoreGifts(traveler, CATALOG, []);
  assert.ok(travelerResults.some((result) => result.gift.id === 'weekender-bag'));
  assert.ok(travelerResults.every((result) => result.matchedTags.includes('travel')));

  const vintageFan: Person = { ...traveler, id: 'vintage-filter', tags: ['clothing-vintage'] };
  const vintageResults = scoreGifts(vintageFan, CATALOG, []);
  assert.ok(vintageResults.some((result) => result.gift.id === 'record-player'));
  assert.ok(vintageResults.every((result) => result.matchedTags.includes('clothing-vintage')));
});

test('Greek is the default copy while English remains selectable', () => {
  assert.equal(copy('el', 'People'), 'Άτομα');
  assert.equal(copy('en', 'People'), 'People');
  assert.equal(categoryName('Kitchen', 'el'), 'Κουζίνα');
  assert.equal(tagName('coffee', 'el'), 'καφές');
  assert.equal(giftName('record-player', 'Portable record player', 'el'), 'Φορητό πικάπ');
  assert.equal(t('el', 'birthdayAway', { days: 2 }), 'Σε 2 ημέρες');
});

test('catalog links stay within Greek retailers and both languages use euros', () => {
  assert.ok(CATALOG.every((gift) => new URL(gift.url).hostname === 'www.skroutz.gr'));
  assert.ok(CATALOG.every((gift) => new URL(gift.url).pathname === '/search'));
  assert.ok(CATALOG.every((gift) => new URL(gift.url).searchParams.has('keyphrase')));
  assert.ok(CATALOG.every((gift) => /[\u0370-\u03FF]/.test(decodeURIComponent(gift.url))));
  assert.match(formatCurrency(38, 'el'), /€/);
  assert.match(formatCurrency(38, 'en'), /€/);
});

test('every catalog gift and music format has an image preview with source details', () => {
  assert.ok(CATALOG.every((gift) => gift.image && gift.imageSource && gift.imageCredit));
  assert.ok(CATALOG.every((gift) => gift.image?.startsWith('https://')));
  assert.ok(giftPreviewFor('artist-vinyl').image);
  assert.ok(giftPreviewFor('artist-album-cd').image);
});

test('Greek or English notes surface an exact vinyl gift without requiring selected tags', () => {
  const person: Person = { id: 'music-fan', name: 'Anastasia', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 60, notes: 'Θα ήθελε ένα βινύλιο από τους αγαπημένους της καλλιτέχνες', tags: [] };
  const recommendations = scoreGifts(person, CATALOG, []);
  assert.ok(tagsFromNotes(person.notes).includes('music'));
  assert.equal(recommendations[0].gift.id, 'artist-vinyl');
  assert.ok(recommendations[0].matchedNoteTerms.some((term) => term.includes('βινύλιο')));
  assert.equal(recommendations[0].noteMatch, true);
});

test('English note terms infer the same shared vocabulary', () => {
  assert.deepEqual(tagsFromNotes('She likes vinyl records by her favorite artists'), ['music']);
});

test('artist names in notes are extracted for artist-specific music recommendations', () => {
  assert.deepEqual(musicArtistsFromNotes('ariana grande, olivia rodrigo, Pokemon TCG cards'), ['Ariana Grande', 'Olivia Rodrigo']);
  assert.deepEqual(musicArtistsFromNotes('Their favorite artist is Taylor Swift'), ['Taylor Swift']);
  assert.deepEqual(musicArtistsFromNotes('She likes Billie Eilish and Dua Lipa'), ['Billie Eilish', 'Dua Lipa']);
});

test('artist-specific vinyl and CD recommendations match the named artist in notes', () => {
  const person: Person = { id: 'artist-fan', name: 'Alex', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 100, notes: 'ariana grande', tags: [] };
  const gifts: Gift[] = ['vinyl', 'cd'].map((format) => ({
    id: `artist-album-ariana-grande-${format}`,
    name: `Ariana Grande album on ${format}`,
    category: 'Music',
    price: 30,
    retailer: 'Skroutz',
    url: `https://www.skroutz.gr/search?keyphrase=${encodeURIComponent(`Ariana Grande album ${format}`)}`,
    tags: ['music'],
    image: null,
    broadAppeal: 0.9,
  }));
  const recommendations = scoreGifts(person, gifts, []);
  assert.deepEqual(recommendations.map(({ gift }) => gift.id), ['artist-album-ariana-grande-cd', 'artist-album-ariana-grande-vinyl']);
  assert.ok(recommendations.every(({ noteMatch }) => noteMatch));
});

test('specific note ideas are surfaced separately without losing names or products', () => {
  const notes = 'ariana grande, olivia rodrigo, Pokemon TCG cards';
  assert.deepEqual(noteIdeasFromNotes(notes), ['ariana grande', 'olivia rodrigo', 'Pokemon TCG cards']);
  assert.ok(tagsFromNotes(notes).includes('music'));
  assert.ok(tagsFromNotes(notes).includes('gaming'));
});

test('one sentence separates Drake music from Disney blind-box figures', () => {
  const notes = "they like Drake's music and they love to open blind boxes with disney figures";
  assert.deepEqual(noteIdeasFromNotes(notes), ["Drake's music", 'blind boxes with Disney figures']);
  assert.deepEqual(musicArtistsFromNotes(notes), ['Drake']);
});

test('extracted note keywords match real catalog product titles and preserve their categories', () => {
  const notes = 'She loves Harry Potter';
  const person: Person = { id: 'harry-potter-fan', name: 'Alex', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 2000, notes, tags: [] };
  const expectedCatalogGifts = CATALOG.filter((gift) =>
    (gift.title ?? gift.name).toLocaleLowerCase().includes('harry potter')
      && gift.price <= person.budget,
  );
  const noteMatches = scoreGifts(person, CATALOG, []).filter((result) => result.noteMatch);

  assert.deepEqual(noteIdeasFromNotes(notes), ['Harry Potter']);
  assert.ok(expectedCatalogGifts.length > 0);
  assert.deepEqual(
    noteMatches.map(({ gift }) => gift.id).sort(),
    expectedCatalogGifts.map(({ id }) => id).sort(),
  );
  assert.ok(noteMatches.every(({ gift, matchedNoteTerms }) =>
    gift.category !== 'Notes' && matchedNoteTerms.includes('Harry Potter'),
  ));
  assert.deepEqual(
    Object.keys(JSON.parse(recommendationsAsJson(noteMatches))[0] ?? {}),
    ['item_name', 'reason_for_recommendation', 'source_input_matched'],
  );
});

test('natural preference wording extracts products instead of sentence text', () => {
  assert.deepEqual(
    noteIdeasFromNotes('I think she might like going to concerts and she loves collecting vintage cameras'),
    ['concerts', 'vintage cameras'],
  );
  assert.deepEqual(
    noteIdeasFromNotes('He likes playing Nintendo Switch and collecting Pokemon cards'),
    ['Nintendo Switch', 'Pokemon cards'],
  );
  assert.deepEqual(noteIdeasFromNotes('They would love to open blind boxes with Disney figures'), ['blind boxes with Disney figures']);
});

test('artist lists and generic product wording reduce to separate keywords', () => {
  const notes = 'she likes Ariana Grande and Olivia Rodrigo, also she likes Pokemon TCG products and collectibles in general';
  assert.deepEqual(noteIdeasFromNotes(notes), ['Ariana Grande', 'Olivia Rodrigo', 'Pokemon TCG']);
});

test('note ideas remove common English and Greek sentence lead-ins', () => {
  assert.deepEqual(noteIdeasFromNotes('They love Ariana Grande, and Pokemon TCG cards.'), ['Ariana Grande', 'Pokemon TCG cards']);
  assert.deepEqual(noteIdeasFromNotes('Θα ήθελε ένα πικάπ, και κάρτες Pokémon.'), ['πικάπ', 'κάρτες Pokémon']);
});

test('note ideas show keywords instead of full Greek sentences', () => {
  assert.deepEqual(
    noteIdeasFromNotes('ίσως κάποια περιφερειακά στον υπολογιστή της, πολύ ο χαρακτήρας Stitch από το Lilo&stitch'),
    ['περιφερειακά υπολογιστή', 'Stitch Lilo&stitch'],
  );
});

test('a note-derived interest ranks above several profile tag matches', () => {
  const person: Person = { id: 'coffee-fan', name: 'Sam', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 100, notes: 'They really enjoy coffee', tags: ['books', 'reading', 'cozy'] };
  const recommendations = scoreGifts(person, CATALOG, []);
  assert.ok(['pour-over-kit', 'coffee-grinder'].includes(recommendations[0].gift.id));
  assert.ok(recommendations.some((gift) => gift.gift.id === 'pour-over-kit'));
  assert.ok(recommendations[0].matchedNoteTerms.includes('coffee'));
  assert.ok(recommendations.some((gift) => gift.gift.id === 'reading-lamp' && gift.matchedTags.includes('books')));
});

test('a specific gift mentioned in notes ranks first despite unrelated selected tags', () => {
  const person: Person = { id: 'vinyl-fan', name: 'Alex', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 100, notes: 'They would love a vinyl record', tags: ['baking'] };
  const recommendations = scoreGifts(person, CATALOG, []);
  assert.equal(recommendations[0].gift.id, 'artist-vinyl');
  assert.equal(recommendations[0].noteMatch, true);
});

test('a concrete item request in notes directly drives the recommendation', () => {
  const person: Person = { id: 'binocular-fan', name: 'Mia', photo: null, relationship: 'friend', age: 29, birthday: '2000-01-01', budget: 120, notes: 'They would love compact trail binoculars for hikes and these trips', tags: [] };
  const recommendations = scoreGifts(person, CATALOG, []);
  assert.equal(recommendations[0].gift.id, 'trail-binoculars');
  assert.equal(recommendations[0].noteMatch, true);
});