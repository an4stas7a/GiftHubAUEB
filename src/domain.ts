export type Person = {
  id: string;
  name: string;
  photo: string | null;
  relationship: string;
  age: number;
  gender?: GiftGender;
  birthday: string;
  budget: number;
  notes: string;
  tags: string[];
};

export type GiftGender = 'male' | 'female' | 'unisex';

export type Gift = {
  id: string;
  name: string;
  title?: string;
  searchTerm?: string;
  category: string;
  price: number;
  retailer: string;
  url: string;
  tags: string[];
  image: string | null;
  imageSource?: string | null;
  imageCredit?: string | null;
  broadAppeal: number;
  noteSearch?: boolean;
  gender?: GiftGender;
  minAge?: number;
  maxAge?: number;
};

export type Purchase = {
  personId: string;
  giftId: string;
  boughtAt: string;
  pricePaid: number;
  liked: boolean | null;
};

export type FavoritesByProfile = Record<string, Gift[]>;

export function toggleProfileFavorite(favorites: FavoritesByProfile, profileId: string, gift: Gift): FavoritesByProfile {
  const profileFavorites = favorites[profileId] ?? [];
  const updatedFavorites = profileFavorites.some((item) => item.id === gift.id)
    ? profileFavorites.filter((item) => item.id !== gift.id)
    : [...profileFavorites, gift];
  const updated = { ...favorites };
  if (updatedFavorites.length > 0) updated[profileId] = updatedFavorites;
  else delete updated[profileId];
  return updated;
}

export const HOBBIES = [
  'anime',
  'art',
  'astronomy',
  'baking',
  'board games',
  'camping',
  'cars',
  'chess',
  'climbing',
  'collecting',
  'cooking',
  'cycling',
  'dancing',
  'fishing',
  'football',
  'gaming',
  'gardening',
  'hiking',
  'knitting',
  'movies',
  'music',
  'photography',
  'podcasts',
  'pottery',
  'reading',
  'running',
  'skiing',
  'swimming',
  'travel',
  'woodworking',
  'yoga',
] as const;

export const REMOVED_LIFESTYLE_TAGS = ['nightlife', 'outdoors', 'weekends'] as const;
const removedLifestyleTags = new Set<string>(REMOVED_LIFESTYLE_TAGS);

export const LIFESTYLE = [
  'astrology',
  'cocktails',
  'coffee',
  'fitness',
  'foodie',
  'homebody',
  'luxury',
  'pets',
  'self care',
  'tea',
  'technology',
  'wellness',
  'wine',
  'work from home',
] as const;

export const STYLE = [
  'artistic',
  'classic',
  'colorful',
  'cozy',
  'elegant',
  'handmade',
  'industrial',
  'modern',
  'playful',
  'practical',
  'retro',
  'rustic',
  'scandinavian',
  'simple',
  'sustainable',
  'tech-forward',
] as const;

export const hobbyFilterMappings: Record<string, { lifestyle: string[]; style: string[] }> = {
  anime: { lifestyle: [], style: ['πολύχρωμο', 'παιχνιδιάρικο', 'μοντέρνο'] },
  τέχνη: { lifestyle: [], style: ['καλλιτεχνικό', 'χειροποίητο', 'πολύχρωμο'] },
  αστρονομία: { lifestyle: [], style: ['τεχνολογικά εξελιγμένο', 'μοντέρνο', 'λιτό'] },
  ζαχαροπλαστική: { lifestyle: ['λάτρης του φαγητού'], style: ['κλασικό', 'χειροποίητο', 'πρακτικό'] },
  επιτραπέζια: { lifestyle: [], style: ['παιχνιδιάρικο', 'κλασικό'] },
  κάμπινγκ: { lifestyle: [], style: ['πρακτικό', 'άνετο', 'βιώσιμο'] },
  αυτοκίνητα: { lifestyle: [], style: ['πρακτικό', 'μοντέρνο', 'τεχνολογικά εξελιγμένο'] },
  σκάκι: { lifestyle: [], style: ['κλασικό', 'χειροποίητο', 'ρετρό', 'κομψό'] },
  αναρρίχηση: { lifestyle: [], style: ['πρακτικό', 'άνετο'] },
  συλλογή: { lifestyle: [], style: ['παιχνιδιάρικο', 'κλασικό', 'ρετρό'] },
  μαγειρική: { lifestyle: ['λάτρης του φαγητού'], style: ['πρακτικό', 'κλασικό', 'μοντέρνο'] },
  ποδηλασία: { lifestyle: [], style: ['πρακτικό', 'βιώσιμο', 'τεχνολογικά εξελιγμένο'] },
  χορός: { lifestyle: [], style: ['καλλιτεχνικό', 'άνετο', 'κομψό'] },
  ψάρεμα: { lifestyle: [], style: ['πρακτικό', 'άνετο'] },
  ποδόσφαιρο: { lifestyle: [], style: ['άνετο', 'πρακτικό'] },
  βιντεοπαιχνίδια: { lifestyle: [], style: ['τεχνολογικά εξελιγμένο', 'μοντέρνο', 'παιχνιδιάρικο'] },
  κηπουρική: { lifestyle: [], style: ['βιώσιμο', 'ρουστίκ', 'πρακτικό', 'χειροποίητο'] },
  πεζοπορία: { lifestyle: [], style: ['πρακτικό', 'άνετο', 'βιώσιμο'] },
  πλέξιμο: { lifestyle: [], style: ['χειροποίητο', 'καλλιτεχνικό', 'άνετο', 'ρετρό'] },
  ταινίες: { lifestyle: [], style: ['μοντέρνο', 'άνετο', 'τεχνολογικά εξελιγμένο'] },
  μουσική: { lifestyle: [], style: ['καλλιτεχνικό', 'ρετρό', 'μοντέρνο'] },
  φωτογραφία: { lifestyle: [], style: ['καλλιτεχνικό', 'ρετρό', 'τεχνολογικά εξελιγμένο', 'μοντέρνο'] },
  podcast: { lifestyle: [], style: ['τεχνολογικά εξελιγμένο', 'μοντέρνο'] },
  κεραμική: { lifestyle: [], style: ['χειροποίητο', 'καλλιτεχνικό', 'λιτό', 'σκανδιναβικό', 'ρουστίκ'] },
  διάβασμα: { lifestyle: [], style: ['κλασικό', 'λιτό', 'άνετο'] },
  τρέξιμο: { lifestyle: [], style: ['άνετο', 'πρακτικό', 'τεχνολογικά εξελιγμένο'] },
  σκι: { lifestyle: [], style: ['πρακτικό', 'άνετο', 'τεχνολογικά εξελιγμένο'] },
  κολύμβηση: { lifestyle: [], style: ['πρακτικό', 'άνετο'] },
  ταξίδια: { lifestyle: [], style: ['πρακτικό', 'άνετο', 'βιώσιμο'] },
  ξυλουργική: { lifestyle: [], style: ['χειροποίητο', 'ρουστίκ', 'βιομηχανικό', 'πρακτικό'] },
  γιόγκα: { lifestyle: [], style: ['άνετο', 'λιτό', 'βιώσιμο', 'σκανδιναβικό'] },
};

export const TAG_GROUPS = {
  Hobbies: ['baking', 'books', 'camping', 'cooking', 'cycling', 'gaming', 'board-games', 'gardening', 'hiking', 'music', 'photography', 'reading', 'running', 'travel'],
  Lifestyle: ['coffee', 'fitness', 'minimalism', 'pets', 'self-care', 'technology', 'wellness'],
  Style: ['colorful', 'cozy', 'modern', 'practical', 'retro', 'simple', 'sustainable'],
  'Clothing style': ['clothing-streetwear', 'clothing-classic', 'clothing-sporty', 'clothing-vintage', 'clothing-bohemian', 'clothing-minimalist'],
} as const;

export function removeUnavailableLifestyleTags(tags: string[]) {
  return tags.filter((tag) => !removedLifestyleTags.has(tag));
}

export const ALL_TAGS = Object.values(TAG_GROUPS).flat();
export type Tag = (typeof TAG_GROUPS)[keyof typeof TAG_GROUPS][number];
const CATALOG_ONLY_TAGS = ['outdoors', 'weekends'] as const;
type CatalogTag = Tag | (typeof CATALOG_ONLY_TAGS)[number];
export const TAG = Object.fromEntries([...ALL_TAGS, ...CATALOG_ONLY_TAGS].map((tag) => [tag, tag])) as Record<CatalogTag, CatalogTag>;

const NOTE_TAG_HINTS: Partial<Record<Tag, string[]>> = {
  baking: ['bake', 'pastry', 'cake', 'ζαχαροπλαστ', 'γλυκ', 'κέικ'],
  books: ['book', 'novel', 'author', 'βιβλ', 'μυθιστορ', 'συγγραφ'],
  camping: ['camp', 'tent', 'κάμπινγκ', 'σκην'],
  cooking: ['cook', 'recipe', 'chef', 'μαγειρ', 'συνταγ', 'κουζιν'],
  cycling: ['bike', 'bicycle', 'cycling', 'ποδηλασ', 'ποδήλατ'],
  gaming: ['game', 'gaming', 'console', 'video game', 'pokemon', 'pokémon', 'trading card game', 'tcg', 'collectible card', 'παιχνίδ', 'κονσόλ', 'κάρτες pokemon', 'κάρτες pokémon'],
  'board-games': ['board game', 'board games', 'tabletop', 'table top', 'επιτραπέζ'],
  gardening: ['garden', 'plant', 'gardening', 'κηπουρ', 'φυτ', 'βόταν'],
  hiking: ['hike', 'trail', 'πεζοπορ', 'μονοπάτ'],
  music: ['music', 'musician', 'artist', 'singer', 'song', 'album', 'vinyl', 'record', 'concert', 'ariana grande', 'olivia rodrigo', 'μουσικ', 'καλλιτεχν', 'τραγουδ', 'άλμπουμ', 'δισκ', 'βινυλ', 'συναυλ', 'πικαπ'],
  photography: ['photo', 'camera', 'photograph', 'φωτογραφ', 'κάμερα'],
  reading: ['read', 'reading', 'book', 'βιβλ', 'διάβασ', 'διαβασ'],
  running: ['run', 'runner', 'running', 'τρέξιμ', 'δρομ'],
  travel: ['travel', 'trip', 'flight', 'ταξίδ', 'εκδρομ', 'πτήσ'],
  coffee: ['coffee', 'espresso', 'caffeine', 'καφέ', 'καφε'],
  fitness: ['fitness', 'workout', 'gym', 'exercise', 'γυμναστ', 'προπόνησ', 'προπονησ'],
  pets: ['pet', 'dog', 'cat', 'σκύλ', 'σκυλ', 'γάτ', 'γατ', 'κατοικιδ'],
  technology: ['tech', 'gadget', 'device', 'τεχνολογ', 'συσκευ'],
};

const NOTE_GIFT_HINTS: Record<string, string[]> = {
  'pour-over-kit': ['coffee', 'espresso', 'caffeine', 'barista', 'καφέ', 'καφε'],
  'weekender-bag': ['travel', 'trip', 'flight', 'vacation', 'holiday', 'ταξίδ', 'εκδρομ'],
  'trail-binoculars': ['hiking', 'hike', 'trail', 'camping', 'outdoors', 'birdwatching', 'πεζοπορ', 'μονοπάτ'],
  'mechanical-keyboard': ['gaming', 'computer', 'pc gaming', 'video games', 'παιχνίδ', 'υπολογιστ'],
  'reading-lamp': ['reading', 'books', 'book', 'studying', 'διάβασ', 'βιβλ'],
  'herb-garden': ['gardening', 'plants', 'herbs', 'garden', 'κηπουρ', 'φυτ', 'βόταν'],
  'insulated-bottle': ['hiking', 'cycling', 'running', 'workout', 'fitness', 'gym', 'πεζοπορ', 'ποδηλασ', 'τρέξιμ', 'γυμναστ'],
  'baking-scale': ['baking', 'bake', 'cooking', 'recipes', 'pastry', 'ζαχαροπλαστ', 'μαγειρ', 'συνταγ'],
  'record-player': ['record player', 'turntable', 'music', 'albums', 'songs', 'concerts', 'πικαπ', 'μουσικ', 'άλμπουμ', 'τραγουδ', 'συναυλ'],
  'artist-vinyl': ['vinyl', 'vinyl record', 'record album', 'favorite artist', 'music', 'βινύλιο', 'βινυλίου', 'δίσκος', 'δίσκοι', 'μουσική'],
  'running-watch': ['running', 'fitness', 'workout', 'gym', 'τρέξιμ', 'δρομ', 'γυμναστ', 'προπόνησ'],
  'pet-puzzle': ['pets', 'dogs', 'cats', 'dog', 'cat', 'κατοικιδ', 'σκύλ', 'γάτ'],
  'photo-printer': ['photography', 'photos', 'camera', 'photograph', 'φωτογραφ', 'κάμερα'],
  'travel-journal': ['travel', 'trips', 'journaling', 'travel journal', 'ταξίδ', 'εκδρομ'],
  'coffee-grinder': ['coffee', 'espresso', 'caffeine', 'barista', 'καφέ', 'καφε'],
  'camping-lantern': ['camping', 'hiking', 'outdoors', 'tent', 'κάμπινγκ', 'πεζοπορ', 'σκην'],
  'wireless-earbuds': ['music', 'running', 'workout', 'commuting', 'μουσικ', 'τρέξιμ', 'προπόνησ'],
  'smart-water-bottle': ['fitness', 'running', 'workout', 'gym', 'hydration', 'γυμναστ', 'τρέξιμ'],
  'scented-candle': ['cozy', 'self-care', 'relaxing', 'wellness', 'άνεση', 'χαλάρωση'],
  'board-game-night': ['board games', 'board game', 'gaming', 'game night', 'επιτραπέζ', 'παιχνίδ'],
  'portable-speaker': ['music', 'concerts', 'travel', 'outdoors', 'μουσικ', 'συναυλ', 'ταξίδ'],
};

const NOTE_GIFT_ALIASES: Record<string, string[]> = {
  'pour-over-kit': ['pour over', 'pour-over', 'coffee set', 'drip coffee', 'coffee brewer', 'barista set', 'καφέ pour over', 'σετ καφέ'],
  'weekender-bag': ['weekender bag', 'travel bag', 'duffel bag', 'canvas bag', 'travel tote', 'τσάντα ταξιδιού', 'πακέτο ταξιδιού', 'τσάντα', 'bag'],
  'trail-binoculars': ['trail binoculars', 'binoculars', 'binocular', 'compact binoculars', 'hiking binoculars', 'κιάλια', 'κιάλια πεζοπορίας', 'binocular for hikes'],
  'mechanical-keyboard': ['mechanical keyboard', 'keyboard', 'gaming keyboard', 'compact keyboard', 'πληκτρολόγιο', 'gaming πληκτρολόγιο'],
  'reading-lamp': ['reading lamp', 'lamp for reading', 'book lamp', 'desk lamp', 'φωτιστικό ανάγνωσης', 'φως ανάγνωσης', 'lamp'],
  'herb-garden': ['herb garden', 'indoor herb garden', 'herb kit', 'plant kit', 'smart garden', 'βότανα', 'κηπουρική', 'γειά'],
  'insulated-bottle': ['insulated bottle', 'water bottle', 'thermal bottle', 'hydration bottle', 'bottle for hikes', 'μπουκάλι νερού', 'θερμός', 'φιάλη νερού'],
  'baking-scale': ['kitchen scale', 'digital scale', 'baking scale', 'zυγαριά κουζίνας', 'ζυγαριά', 'scale'],
  'record-player': ['record player', 'turntable', 'vinyl player', 'portable record player', 'πικάπ', 'βινυλικός πικάπ'],
  'artist-vinyl': ['vinyl record', 'vinyl', 'record album', 'favorite artist vinyl', 'vinyl by artist', 'βινυλ', 'δίσκος βινυλίου'],
  'running-watch': ['running watch', 'gps watch', 'fitness watch', 'smartwatch for running', 'ωρολόγι τρεξίματος', 'ρολόι gps', 'watch'],
  'pet-puzzle': ['pet puzzle', 'treat puzzle', 'dog puzzle', 'dog toy', 'puzzle for pet', 'παζλ σκύλου', 'παιχνίδι για κατοικίδιο'],
  'photo-printer': ['photo printer', 'portable photo printer', 'printer for photos', 'instant photo printer', 'φωτογραφικός εκτυπωτής', 'εκτυπωτής φωτογραφιών'],
  'travel-journal': ['travel journal', 'journal', 'travel notebook', 'notebook for trips', 'ημερολόγιο ταξιδιού', 'σημειωματάριο'],
  'coffee-grinder': ['coffee grinder', 'manual grinder', 'grinder for coffee', 'μύλος καφέ', 'grinder'],
  'camping-lantern': ['camping lantern', 'lantern', 'camping light', 'battery lantern', 'camp light', 'πυρσός κάμπινγκ', 'φωτεινή λάμπα', 'lantern for camping'],
  'wireless-earbuds': ['wireless earbuds', 'earbuds', 'bluetooth earbuds', 'headphones', 'ασύρματα ακουστικά', 'κουτιά ακουστικών'],
  'smart-water-bottle': ['smart water bottle', 'hydration bottle', 'bottle tracker', 'water bottle with tracker', 'έξυπνο μπουκάλι νερού', 'μπουκάλι νερού'],
  'scented-candle': ['scented candle', 'candle set', 'soy candle', 'cozy candle', 'κερί', 'κεριά', 'candle'],
  'board-game-night': ['board game', 'game night', 'cozy games', 'board games', 'επιτραπέζιο παιχνίδι', 'παιχνίδι βραδιάς'],
  'portable-speaker': ['portable speaker', 'bluetooth speaker', 'speaker', 'speaker for travel', 'ηχείο', 'bluetooth ηχείο'],
};

function normalizeText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

function giftSearchText(gift: Gift) {
  return normalizeText([
    gift.id,
    gift.name,
    gift.title ?? '',
    gift.category,
    gift.searchTerm ?? '',
  ].join(' '));
}

function inferredGiftGender(gift: Gift): GiftGender {
  const text = giftSearchText(gift);
  if (/(?:sauvage|bleu de chanel|oneblade|ανδρικ|for him|cologne|homme|(^|[^a-z])(?:men|mens|male)(?:$|[^a-z]))/.test(text)) {
    return 'male';
  }
  if (/(?:libre|good girl|la vie est belle|airwrap|airstrait|γυναικ|κοσμημα|for her|femme|(^|[^a-z])(?:women|womens|woman|female)(?:$|[^a-z])|makeup|make-up|lipstick|mascara|foundation|hair styler|hair straightener|curling iron)/.test(text)) {
    return 'female';
  }
  return 'unisex';
}

function giftGender(gift: Gift): GiftGender {
  return gift.gender && gift.gender !== 'unisex' ? gift.gender : inferredGiftGender(gift);
}

function inferredGiftAgeRange(gift: Gift): { minAge?: number; maxAge?: number } {
  const text = giftSearchText(gift);
  const petGift = /(?:\bpet\b|\bdog\b|\bcat\b|\bpuppy\b|\bkitten\b|κατοικιδ|σκυλ|γατ)/.test(text);
  if (!petGift && /(?:senior|elderly|mobility|walker|rollator|walking aid|walking stick|cane|ηλικιω|κινητικ|μπαστουν|περιπατητ)/.test(text)) {
    return { minAge: 55 };
  }
  if (/(?:teen|teenager|adolescent|εφηβ)/.test(text)) {
    return { minAge: 13, maxAge: 19 };
  }
  if (!petGift && /(?:\btoys?\b|\bkids?\b|\bchildren\b|\bchild\b|\bjunior\b|\byouth\b|παιχνιδι|παιχνιδια|παιδικ)/.test(text)) {
    return { maxAge: 17 };
  }
  return {};
}

function giftAgeRange(gift: Gift) {
  if (gift.minAge !== undefined || gift.maxAge !== undefined) {
    return { minAge: gift.minAge, maxAge: gift.maxAge };
  }
  const inferred = inferredGiftAgeRange(gift);
  return inferred.minAge === undefined && inferred.maxAge === undefined ? null : inferred;
}

export function giftFitsRecipient(gift: Gift, recipient: Partial<Pick<Person, 'age' | 'gender'>>) {
  const recipientGender = recipient.gender ?? 'unisex';
  const recipientGiftGender = giftGender(gift);
  if (recipientGender === 'female' && recipientGiftGender === 'male') return false;
  if (recipientGender === 'male' && recipientGiftGender === 'female') return false;

  const ageRange = giftAgeRange(gift);
  const age = recipient.age;
  if (ageRange && typeof age === 'number' && Number.isFinite(age)) {
    if (ageRange.minAge !== undefined && age < ageRange.minAge) return false;
    if (ageRange.maxAge !== undefined && age > ageRange.maxAge) return false;
  }
  return true;
}

function giftAgeFitBoost(gift: Gift, recipientAge: number) {
  const range = giftAgeRange(gift);
  if (!range) return 0;
  const minAge = range.minAge ?? 0;
  const maxAge = range.maxAge ?? 100;
  const width = Math.max(1, maxAge - minAge);
  const midpoint = (minAge + maxAge) / 2;
  return 0.1 * Math.max(0, 1 - Math.abs(recipientAge - midpoint) / (width / 2));
}

const NOTE_FILLER_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'he', 'her', 'his',
  'i', 'in', 'is', 'it', 'like', 'likes', 'love', 'loves', 'maybe', 'of', 'on', 'or', 'also', 'general', 'generally',
  'perhaps', 'really', 'she', 'some', 'that', 'the', 'their', 'they', 'this', 'to',
  'very', 'was', 'we', 'would', 'you',
  'από', 'αυτά', 'αυτό', 'αυτή', 'αυτές', 'αυτοί', 'αυτούς', 'για', 'είναι', 'ίσως',
  'και', 'κάποια', 'κάποιο', 'κάποιοι', 'κάποιες', 'κάτι', 'καθώς', 'με', 'μου', 'να',
  'ο', 'οι', 'όμως', 'ότι', 'παρά', 'πολύ', 'που', 'σε', 'στη', 'στην', 'στις', 'στο',
  'στον', 'στους', 'τα', 'την', 'της', 'τις', 'το', 'του', 'των', 'χαρακτήρας',
].map(normalizeText));

const KNOWN_MUSIC_ARTISTS = [
  'Ariana Grande', 'Olivia Rodrigo', 'Taylor Swift', 'Billie Eilish', 'Dua Lipa',
  'Rihanna', 'Ed Sheeran', 'Beyoncé', 'Lady Gaga', 'Sabrina Carpenter',
  'Harry Styles', 'The Weeknd', 'Justin Bieber', 'Selena Gomez', 'Miley Cyrus',
  'Bruno Mars', 'Chappell Roan', 'Lana Del Rey', 'Katy Perry', 'Coldplay', 'Drake',
  'BTS', 'BLACKPINK',
];

export function musicArtistsFromNotes(notes: string) {
  const found: string[] = [];
  const add = (artist: string) => {
    const trimmed = artist.trim().replace(/^[\s"'“”‘’]+|[\s"'“”‘’.!?]+$/g, '');
    if (trimmed && !found.some((item) => normalizeText(item) === normalizeText(trimmed))) found.push(trimmed);
  };
  const normalizedNotes = normalizeText(notes);

  for (const artist of KNOWN_MUSIC_ARTISTS) {
    const escaped = artist.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'iu').test(notes)) add(artist);
  }

  const artistContext = /(?:(?:favorite|favourite)\s+(?:artist|singer|band)|(?:любим(?:ый|ая)|αγαπημέν(?:ος|η|οι))\s+(?:artist|singer|καλλιτέχν(?:ης|ιδα)|τραγουδιστ(?:ής|ρια))|(?:καλλιτέχν(?:ης|ιδα)|τραγουδιστ(?:ής|ρια)|artist|singer|musician|band))\s*(?:(?:is|are|είναι|:|-)\s*)?([^,;|\n.!?]+)/giu;
  for (const match of notes.matchAll(artistContext)) {
    const candidate = match[1].trim().replace(/^(?:the|a|an)\s+/i, '');
    if (candidate.split(/\s+/).length >= 2 && !NOTE_FILLER_WORDS.has(normalizeText(candidate))) add(candidate);
  }

  const musicContext = /\b(?:music|artist|singer|musician|band|album|song|vinyl|record|concert|μουσικ|καλλιτεχν|τραγουδ|αλμπουμ|βινυλ|δισκ|συναυλ)\b/i.test(normalizedNotes);
  if (musicContext) {
    const phrases = notes.split(/[\n,;|]+|(?:\s+(?:and|or|και|ή)\s+)/i);
    for (const phrase of phrases) {
      const names = phrase.match(/\b\p{Lu}[\p{L}'’.-]*(?:\s+\p{Lu}[\p{L}'’.-]*)+\b/gu) ?? [];
      for (const name of names) {
        const cleaned = name.split(/\s+/).filter((word) => !NOTE_FILLER_WORDS.has(normalizeText(word))).join(' ');
        if (cleaned.split(/\s+/).length >= 2) add(cleaned);
      }
    }
  }

  return found.slice(0, 5);
}

export function noteIdeasFromNotes(notes: string) {
  const removeLeadIn = /^(?:(?:i|we)\s+(?:think|feel|guess)\s+)?(?:(?:they|he|she|their|his|her)\s+)*(?:(?:might|may|could|really|also|especially)\s+)*(?:would\s+(?:really\s+)?(?:love|like|want)|(?:love|like|likes|loves|want|wants|enjoy|enjoys|is into|are into|is a fan of|are fans of|favorite artists include|favourite artists include|favorite artist is|favourite artist is|favorite is|favourite is|favorites include|favourites include|likes listening to|listens to)\s+)(?:(?:a|an|the)\s+)?/i;
  const removeGreekLeadIn = /^(?:(?:του|της|τους|τις)\s+)*(?:(?:θα\s+)?(?:ήθελε|θελει|λατρεύει|λατρευει|αγαπά|αγαπα|του αρέσει|του αρεσει|της αρέσει|της αρεσει|τους αρέσουν|τους αρεσουν)\s+)(?:ένα\s+|ενα\s+|μια\s+|μία\s+|το\s+|την\s+|τον\s+)?/i;
  const removeActionLeadIn = /^(?:(?:to)\s+)?(?:open(?:ing)?|collect(?:ing)?|play(?:ing)?(?:\s+with)?|listen(?:ing)?(?:\s+to)?|watch(?:ing)?|wear(?:ing)?|use|using|build(?:ing)?|builds|make(?:ing)?|makes|go(?:ing)?(?:\s+(?:to|on))?|try(?:ing)?|tries|visit(?:ing)?|visits|read(?:ing)?|reads|do(?:ing)?|does|take(?:ing)?|takes)\s+/i;
  const removeGenericProductTail = /\s+(?:products?|collectibles?|items?|things|stuff)(?:\s+in\s+general)?$/i;
  const separatePreferences = /[\n,;|]+|\s+(?:and|or|&)\s+/i;
  const ideas = notes
    .split(separatePreferences)
    .map((part) => part.trim().replace(/^[\s"'“”‘’]+|[\s"'“”‘’.!?]+$/g, ''))
    .map((part) => part.replace(/^(?:and|or|και|ή)\s+/i, ''))
    .map((part) => part.replace(removeLeadIn, '').replace(removeGreekLeadIn, '').trim().replace(removeActionLeadIn, '').trim().replace(removeGenericProductTail, '').trim())
    .map((part) => part
      .split(/(\s+)/)
      .filter((token) => /^\s+$/.test(token) || !NOTE_FILLER_WORDS.has(normalizeText(token.replace(/[^\p{L}\p{N}'’&-]/gu, ''))))
      .join('')
      .replace(/\s+/g, ' ')
      .trim())
    .filter((part) => part.length >= 2 && !/^(?:and|or|και|ή|products?|collectibles?|items?|things|stuff)$/i.test(part));

  const capitalizeKnownNames = (idea: string) => idea
    .replace(/\bdrake\b/gi, 'Drake')
    .replace(/\bdisney\b/gi, 'Disney');
  return [...new Map(ideas.map((idea) => [normalizeText(idea), capitalizeKnownNames(idea)])).values()].slice(0, 8);
}

export function noteIdeasNeedingMoreMatches(notes: string, matchedTermsByGift: string[][], minimumMatches = 2) {
  return noteIdeasFromNotes(notes).map((idea) => {
    const ideaTokens = new Set(normalizeText(idea).split(/[^\p{L}\p{N}]+/u).filter((token) => token.length > 1));
    const matchedCount = matchedTermsByGift.filter((terms) =>
      terms.some((term) => normalizeText(term).split(/[^\p{L}\p{N}]+/u).some((token) => ideaTokens.has(token))),
    ).length;
    return { idea, missingMatches: Math.max(0, minimumMatches - matchedCount) };
  }).filter((result) => result.missingMatches > 0);
}

export function noteSearchQueries(idea: string) {
  const phrase = idea.trim().replace(/\s+/g, ' ');
  return [phrase];
}

export function tagsFromNotes(notes: string) {
  const normalizedNotes = normalizeText(notes);
  return (Object.entries(NOTE_TAG_HINTS) as [Tag, string[]][])
    .filter(([, hints]) => hints.some((hint) => normalizedNotes.includes(normalizeText(hint))))
    .map(([tag]) => tag);
}

function normalizedTag(tag: string) {
  return normalizeText(tag).replace(/[\s_]+/g, '-');
}

function noteMatchesGift(notes: string, gift: Gift) {
  const artists = musicArtistsFromNotes(notes);
  if (gift.id.startsWith('artist-album-')) {
    return artists.filter((artist) => normalizeText(gift.name).includes(normalizeText(artist)));
  }

  const normalizedNotes = normalizeText(notes);
  const noteTokens = new Set(
    normalizedNotes
      .split(/[^\p{L}\p{N}]+/u)
      .map((token) => token.trim())
      .filter((token) => token.length > 1 && !NOTE_FILLER_WORDS.has(token)),
  );
  const originalTokens = new Map(
    notes.split(/[^\p{L}\p{N}]+/u)
      .map((token) => [normalizeText(token), token] as const)
      .filter(([token]) => noteTokens.has(token)),
  );

  const candidatePhrases = [
    ...new Set([
      gift.name,
      gift.id.replace(/-/g, ' '),
      ...(NOTE_GIFT_ALIASES[gift.id] ?? []),
      ...(NOTE_GIFT_HINTS[gift.id] ?? []),
    ]),
  ];

  const matches: string[] = [];
  for (const phrase of candidatePhrases) {
    const normalizedPhrase = normalizeText(phrase);
    if (!normalizedPhrase) continue;

    const escapedPhrase = normalizedPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${escapedPhrase}($|[^\\p{L}\\p{N}])`, 'u').test(normalizedNotes)) {
      matches.push(phrase);
      continue;
    }

    const phraseTokens = normalizedPhrase
      .split(/[^\p{L}\p{N}]+/u)
      .map((token) => token.trim())
      .filter((token) => token.length > 1 && !NOTE_FILLER_WORDS.has(token));

    if (phraseTokens.length === 0) continue;
    const matchedTokenCount = phraseTokens.filter((token) => noteTokens.has(token)).length;
    if (matchedTokenCount > 0 && (phraseTokens.length === 1 || matchedTokenCount >= 2)) {
      matches.push(...phraseTokens.filter((token) => noteTokens.has(token)).map((token) => originalTokens.get(token) ?? token));
    }
  }

  return [...new Set(matches)];
}

export function scoreGifts(person: Person, gifts: Gift[], purchases: Purchase[]) {
  const trimmedNotes = person.notes.trim();
  const useGenderDefaults = !trimmedNotes && person.tags.length === 0 && person.gender !== undefined && person.gender !== 'unisex';

  const personPurchases = purchases.filter((purchase) => purchase.personId === person.id);
  const ranked = gifts.filter((gift) => giftFitsRecipient(gift, person)).map((gift) => {
    const overBudget = gift.price > person.budget * 1.15;
    const alreadyBought = personPurchases.some((purchase) => purchase.giftId === gift.id);
    const matchedNoteTerms = noteMatchesGift(trimmedNotes, gift);
    const noteMatch = matchedNoteTerms.length > 0;
    const matchedTags = gift.tags.filter((tag) => person.tags.some((personTag) => normalizedTag(personTag) === normalizedTag(tag)));
    const relevance = noteMatch ? 1 : matchedTags.length > 0 ? Math.min(0.82, 0.66 + (matchedTags.length - 1) * 0.08) : 0;
    const ageBoost = typeof person.age === 'number' && Number.isFinite(person.age) ? giftAgeFitBoost(gift, person.age) : 0;
    const score = (relevance + ageBoost) * (overBudget ? 0.55 : 1) * (alreadyBought ? 0 : 1);

    const sourceInputMatched = noteMatch
      ? `notes: ${matchedNoteTerms.join(', ')}${matchedTags.length ? `; categories: ${matchedTags.join(', ')}` : ''}`
      : `categories: ${matchedTags.join(', ')}`;
    const reasonForRecommendation = noteMatch
      ? `Directly matches the person's notes: ${matchedNoteTerms.join(', ')}${matchedTags.length ? `; also matches selected categories: ${matchedTags.join(', ')}` : ''}.`
      : `Matches the selected categories: ${matchedTags.join(', ')}.`;

    return {
      gift,
      matchedNoteTerms,
      matchedTags,
      score,
      overBudget,
      alreadyBought,
      noteMatch,
      ...(useGenderDefaults ? { genderDefault: true } : {}),
      item_name: gift.name,
      reason_for_recommendation: useGenderDefaults ? `Curated for a ${person.gender} recipient.` : reasonForRecommendation,
      source_input_matched: useGenderDefaults ? `default gifts: ${person.gender}` : sourceInputMatched,
    };
  });

  return ranked
    .filter((result) => result.noteMatch || result.matchedTags.length > 0 || result.genderDefault)
    .sort((a, b) => Number(a.alreadyBought) - Number(b.alreadyBought)
      || Number(b.noteMatch) - Number(a.noteMatch)
      || (useGenderDefaults
        ? Number(giftGender(b.gift) === person.gender) - Number(giftGender(a.gift) === person.gender)
        : 0)
      || b.score - a.score
      || b.gift.broadAppeal - a.gift.broadAppeal
      || a.gift.name.localeCompare(b.gift.name))
    .slice(0, 20);
}

export type SemanticRecommendationInput = {
  person: Pick<Person, 'id' | 'budget' | 'notes' | 'tags'> & Partial<Pick<Person, 'age' | 'gender'>>;
  gifts: Gift[];
  purchases: Pick<Purchase, 'personId' | 'giftId'>[];
};

export function personEmbeddingText(person: Pick<Person, 'notes' | 'tags'>) {
  return [
    person.notes.trim(),
    person.tags.length ? `Interests: ${person.tags.join(', ')}` : '',
  ].filter(Boolean).join('. ');
}

export function giftEmbeddingText(gift: Gift) {
  return `Gift: ${gift.name}. Category: ${gift.category}. Related interests: ${gift.tags.join(', ')}.`;
}

export function semanticRecommendationKey(
  person: Pick<Person, 'id' | 'budget' | 'notes' | 'tags'> & Partial<Pick<Person, 'age' | 'gender'>>,
  gifts: Gift[],
  purchases: Purchase[],
) {
  return JSON.stringify({
    person: {
      id: person.id,
      budget: person.budget,
      notes: person.notes,
      tags: person.tags,
      age: person.age,
      gender: person.gender,
    },
    gifts,
    purchases: purchases
      .filter((purchase) => purchase.personId === person.id)
      .map(({ personId, giftId }) => ({ personId, giftId })),
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGift(value: unknown): value is Gift {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.category === 'string'
    && typeof value.price === 'number'
    && typeof value.retailer === 'string'
    && typeof value.url === 'string'
    && Array.isArray(value.tags)
    && value.tags.every((tag) => typeof tag === 'string')
    && (typeof value.image === 'string' || value.image === null)
    && (value.gender === undefined || value.gender === 'male' || value.gender === 'female' || value.gender === 'unisex')
    && (value.minAge === undefined || (typeof value.minAge === 'number' && Number.isFinite(value.minAge) && value.minAge >= 0))
    && (value.maxAge === undefined || (typeof value.maxAge === 'number' && Number.isFinite(value.maxAge) && value.maxAge >= 0))
    && typeof value.broadAppeal === 'number';
}

export function parseSemanticRecommendationKey(key: string): SemanticRecommendationInput {
  let value: unknown;
  try {
    value = JSON.parse(key);
  } catch (error) {
    throw new Error('Invalid semantic recommendation request.', { cause: error });
  }
  if (!isRecord(value) || !isRecord(value.person) || !Array.isArray(value.gifts) || !Array.isArray(value.purchases)) {
    throw new Error('Invalid semantic recommendation request.');
  }
  const { person } = value;
  if (
    typeof person.id !== 'string'
    || typeof person.budget !== 'number'
    || typeof person.notes !== 'string'
    || (person.age !== undefined && (typeof person.age !== 'number' || !Number.isFinite(person.age)))
    || (person.gender !== undefined && person.gender !== 'male' && person.gender !== 'female' && person.gender !== 'unisex')
    || !Array.isArray(person.tags)
    || !person.tags.every((tag) => typeof tag === 'string')
    || !value.gifts.every(isGift)
    || !value.purchases.every((purchase) => isRecord(purchase)
      && typeof purchase.personId === 'string'
      && typeof purchase.giftId === 'string')
  ) {
    throw new Error('Invalid semantic recommendation request.');
  }
  return {
    person: {
      id: person.id,
      budget: person.budget,
      notes: person.notes,
      tags: person.tags,
      ...(typeof person.age === 'number' ? { age: person.age } : {}),
      ...(person.gender === 'male' || person.gender === 'female' || person.gender === 'unisex' ? { gender: person.gender } : {}),
    },
    gifts: value.gifts,
    purchases: value.purchases,
  };
}

export function cosineSimilarity(left: ArrayLike<number>, right: ArrayLike<number>) {
  if (left.length === 0 || left.length !== right.length) {
    throw new RangeError('Embedding vectors must have the same non-zero length.');
  }

  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index];
    const rightValue = right[index];
    if (leftValue === undefined || rightValue === undefined || !Number.isFinite(leftValue) || !Number.isFinite(rightValue)) {
      throw new TypeError('Embedding vectors must contain finite numbers.');
    }
    dot += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    throw new RangeError('Embedding vectors must not be zero vectors.');
  }
  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

export function scoreGiftsByEmbeddings(
  person: Pick<Person, 'id' | 'budget' | 'notes' | 'tags'> & Partial<Pick<Person, 'age' | 'gender'>>,
  gifts: Gift[],
  purchases: readonly Pick<Purchase, 'personId' | 'giftId'>[],
  profileEmbedding: ArrayLike<number>,
  giftEmbeddings: ReadonlyMap<string, ArrayLike<number>>,
) {
  if (!person.notes.trim() && person.tags.length === 0) return [];

  const personPurchases = purchases.filter((purchase) => purchase.personId === person.id);
  return gifts.filter((gift) => giftFitsRecipient(gift, person)).map((gift) => {
    const giftEmbedding = giftEmbeddings.get(gift.id);
    if (!giftEmbedding) throw new Error(`Missing embedding for gift "${gift.id}".`);

    const semanticSimilarity = cosineSimilarity(profileEmbedding, giftEmbedding);
    const matchedNoteTerms = noteMatchesGift(person.notes.trim(), gift);
    const noteMatch = matchedNoteTerms.length > 0;
    const matchedTags = gift.tags.filter((tag) => person.tags.some((personTag) => normalizedTag(personTag) === normalizedTag(tag)));
    const overBudget = gift.price > person.budget * 1.15;
    const alreadyBought = personPurchases.some((purchase) => purchase.giftId === gift.id);
    const relevance = Math.max(0, semanticSimilarity) + (noteMatch ? 0.1 : 0) + matchedTags.length * 0.02;
    const ageBoost = typeof person.age === 'number' && Number.isFinite(person.age) ? giftAgeFitBoost(gift, person.age) : 0;
    const score = (relevance + ageBoost) * (overBudget ? 0.55 : 1) * (alreadyBought ? 0 : 1);
    const sourceInputMatched = noteMatch
      ? `notes: ${matchedNoteTerms.join(', ')}`
      : matchedTags.length
        ? `categories: ${matchedTags.join(', ')}`
        : 'notes/interests: semantic similarity';

    return {
      gift,
      matchedNoteTerms,
      matchedTags,
      score,
      semanticSimilarity,
      overBudget,
      alreadyBought,
      noteMatch,
      item_name: gift.name,
      reason_for_recommendation: "Semantically matches the person's notes and interests.",
      source_input_matched: sourceInputMatched,
    };
  })
    .sort((a, b) => Number(a.alreadyBought) - Number(b.alreadyBought)
      || b.score - a.score
      || a.gift.name.localeCompare(b.gift.name))
    .slice(0, 20);
}

export function recommendationsAsJson(recommendations: ReturnType<typeof scoreGifts>) {
  return JSON.stringify(recommendations.map(({ item_name, reason_for_recommendation, source_input_matched }) => ({
    item_name,
    reason_for_recommendation,
    source_input_matched,
  })), null, 2);
}

export function noteSearchRecommendations(
  notes: string,
  matchedTermsByGift: string[][],
  recipient?: Partial<Pick<Person, 'age' | 'gender'>>,
) {
  return noteIdeasNeedingMoreMatches(notes, matchedTermsByGift).flatMap(({ idea, missingMatches }, ideaIndex) =>
    noteSearchQueries(idea).slice(0, missingMatches).map((query, queryIndex) => {
      const gift: Gift = {
        id: `note-search-${ideaIndex}-${queryIndex}`,
        name: query,
        category: 'Notes',
        price: 0,
        retailer: 'Skroutz',
        url: `https://www.skroutz.gr/search?keyphrase=${encodeURIComponent(query)}`,
        tags: [],
        image: null,
        broadAppeal: 1,
        noteSearch: true,
      };
      return {
        gift,
        matchedNoteTerms: [idea],
        matchedTags: [],
        score: 1,
        overBudget: false,
        alreadyBought: false,
        noteMatch: true,
        item_name: gift.name,
        reason_for_recommendation: `Directly tied to the person's notes: ${idea}.`,
        source_input_matched: `notes: ${idea}`,
      };
    }).filter((result) => !recipient || giftFitsRecipient(result.gift, recipient)),
  );
}

export function localDate(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function nextBirthday(birthday: string, today = new Date()) {
  const [, , monthText, dayText] = birthday.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? [];
  if (!monthText || !dayText) return null;

  const currentDate = localDate(today);
  const month = Number(monthText) - 1;
  const day = Number(dayText);
  const dateInYear = (year: number) => {
    const date = new Date(year, month, day);
    if (date.getMonth() === month && date.getDate() === day) return date;
    return month === 1 && day === 29 ? new Date(year, 2, 1) : null;
  };
  let occurrence = dateInYear(currentDate.getFullYear());
  if (!occurrence) return null;
  if (occurrence < currentDate) {
    occurrence = dateInYear(currentDate.getFullYear() + 1);
  }
  return occurrence;
}

export function daysUntilBirthday(birthday: string, today = new Date()) {
  const occurrence = nextBirthday(birthday, today);
  if (!occurrence) return 0;
  return Math.round((occurrence.getTime() - localDate(today).getTime()) / 86_400_000);
}

export function formatDate(date: Date, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, options).format(date);
}