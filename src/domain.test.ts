import assert from 'node:assert/strict';
import test from 'node:test';
import { cosineSimilarity, daysUntilBirthday, giftEmbeddingText, musicArtistsFromNotes, nextBirthday, noteIdeasFromNotes, noteIdeasNeedingMoreMatches, noteSearchQueries, noteSearchRecommendations, parseSemanticRecommendationKey, personEmbeddingText, recommendationsAsJson, scoreGifts, scoreGiftsByEmbeddings, semanticRecommendationKey, tagsFromNotes, type Gift, type Person } from './domain';
import { categoryName, copy, formatCurrency, giftName, tagName, t } from './i18n';
import { CATALOG, giftPreviewFor } from './catalog';
import { liveSearchUrl } from './liveSearch';

test('live search opens localized product and idea results using only the typed query', () => {
  const products = new URL(liveSearchUrl('  ceramic mug  ', 'products', 'en'));
  assert.equal(products.hostname, 'www.google.com');
  assert.equal(products.searchParams.get('tbm'), 'shop');
  assert.equal(products.searchParams.get('q'), 'ceramic mug');

  const ideas = new URL(liveSearchUrl('κεραμική', 'ideas', 'el'));
  assert.equal(ideas.searchParams.get('tbm'), null);
  assert.equal(ideas.searchParams.get('q'), 'κεραμική ιδέες για δώρα');
  assert.equal(ideas.searchParams.get('hl'), 'el');
  assert.equal(ideas.searchParams.get('gl'), 'gr');
});

test('live search rejects a blank query', () => {
  assert.throws(() => liveSearchUrl('  ', 'products', 'en'), /cannot be empty/);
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

test('rank by shared tags, demote over-budget gifts, and zero previously bought gifts', () => {
  const person: Person = { id: 'p1', name: 'Sam', photo: null, relationship: 'friend', age: 30, birthday: '2000-01-01', budget: 50, notes: 'coffee cozy', tags: ['books', 'reading'] };
  const makeGift = (id: string, price: number, tags: string[], broadAppeal: number): Gift => ({
    id, name: `${id} coffee cozy gift`, category: 'Home', price, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags, image: null, broadAppeal,
  });
  const gifts = [makeGift('match', 40, ['coffee', 'cozy'], 0.1), makeGift('over', 60, ['coffee', 'cozy'], 0.99), makeGift('bought', 20, ['coffee', 'cozy'], 0.99)];
  const results = scoreGifts(person, gifts, [{ personId: 'p1', giftId: 'bought', boughtAt: '2026-01-01', pricePaid: 20, liked: null }]);
  assert.equal(results[0].gift.id, 'match');
  assert.ok(results[0].matchedNoteTerms.includes('coffee'));
  assert.equal(results.find((result) => result.gift.id === 'over')?.score, 0.55);
  assert.equal(results.find((result) => result.gift.id === 'bought')?.score, 0);
});

test('empty notes do not trigger broad default recommendations', () => {
  const person: Person = { id: 'p2', name: 'Taylor', photo: null, relationship: 'sibling', age: 24, birthday: '2000-01-01', budget: 100, notes: '', tags: [] };
  const gifts: Gift[] = [
    { id: 'low', name: 'Low', category: 'Home', price: 20, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags: [], image: null, broadAppeal: 0.2 },
    { id: 'high', name: 'High', category: 'Home', price: 20, retailer: 'Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=test', tags: [], image: null, broadAppeal: 0.9 },
  ];
  const results = scoreGifts(person, gifts, [{ personId: 'p2', giftId: 'high', boughtAt: '2026-01-01', pricePaid: 20, liked: null }]);
  assert.deepEqual(results, []);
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

test('semantic ranking still demotes over-budget and previously bought gifts', () => {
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
  assert.equal(results.find((result) => result.gift.id === overBudget.id)?.overBudget, true);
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
  assert.deepEqual(noteSearchQueries('blind boxes with Disney figures'), [
    'blind boxes with Disney figures',
    'blind boxes with Disney figures gift ideas',
  ]);
  assert.deepEqual(noteSearchQueries("Drake's music"), [
    "Drake's music",
    "Drake's music gift ideas",
  ]);
});

test('a later note idea is searched separately after an artist already matches twice', () => {
  const notes = "they like Drake's music and they love to open blind boxes with disney figures";
  const searches = noteSearchRecommendations(notes, [['Drake'], ['Drake']]);
  assert.deepEqual(searches.map(({ gift }) => gift.name), [
    'blind boxes with Disney figures',
    'blind boxes with Disney figures gift ideas',
  ]);
  assert.deepEqual(searches.map(({ gift }) => new URL(gift.url).searchParams.get('keyphrase')), [
    'blind boxes with Disney figures',
    'blind boxes with Disney figures gift ideas',
  ]);
  assert.ok(searches.every(({ source_input_matched }) => source_input_matched.includes('blind boxes with Disney figures')));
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
  const searches = noteSearchRecommendations(notes, [
    ['Ariana Grande'], ['Ariana Grande'], ['Olivia Rodrigo'], ['Olivia Rodrigo'],
  ]);
  assert.deepEqual(searches.map(({ gift }) => gift.name), ['Pokemon TCG', 'Pokemon TCG gift ideas']);
  assert.ok(searches.every(({ gift }) => !/she|likes|also|products|collectibles|general/i.test(gift.name)));
});

test('specific note entities get two direct matches and recommendation JSON uses the requested keys', () => {
  const notes = 'Pokemon TCG cards';
  const person: Person = { id: 'tcg-fan', name: 'Alex', photo: null, relationship: 'friend', age: 24, birthday: '2000-01-01', budget: 100, notes, tags: ['technology'] };
  const recommendations = scoreGifts(person, CATALOG, []);
  const missing = noteIdeasNeedingMoreMatches(notes, recommendations.filter((result) => result.noteMatch).map((result) => result.matchedNoteTerms));
  assert.deepEqual(missing, [{ idea: 'Pokemon TCG cards', missingMatches: 2 }]);
  assert.deepEqual(noteSearchQueries(missing[0].idea), ['Pokemon TCG cards', 'Pokemon TCG cards gift ideas']);
  const searchRecommendations = noteSearchRecommendations(notes, recommendations.filter((result) => result.noteMatch).map((result) => result.matchedNoteTerms));
  assert.equal(searchRecommendations.length, 2);
  assert.ok(searchRecommendations.every((result) => result.noteMatch && result.gift.noteSearch));

  const payload = JSON.parse(recommendationsAsJson(searchRecommendations));
  assert.deepEqual(Object.keys(payload[0]), ['item_name', 'reason_for_recommendation', 'source_input_matched']);
  assert.match(payload[0].source_input_matched, /^notes:/);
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