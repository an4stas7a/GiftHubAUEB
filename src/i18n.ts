export type Language = 'el' | 'en';
export const CURRENCY_CODE = 'EUR';

export function formatCurrency(value: number, language: Language) {
  return new Intl.NumberFormat(language === 'el' ? 'el-GR' : 'en-US', {
    style: 'currency',
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
  }).format(value);
}

const english = {
  appName: 'GiftHub',
  homeKicker: 'GIVE WITH HEART',
  homeHeadline: 'The next gift,',
  homeHeadlineAccent: 'found.',
  homeDescription: 'Thoughtful gifts start with knowing the people you love.',
  homeTipTitle: 'Make them feel celebrated.',
  homeTipBody: 'A few little details can lead to a gift they will remember.',
  peopleSectionTitle: 'Your people',
  peopleCount: 'people saved',
  nextBirthdayLabel: 'Next birthday',
  people: 'People',
  birthdaysInOrder: 'Birthdays, in order.',
  addPerson: 'Add person',
  language: 'Language',
  switchToEnglish: 'Αλλαγή γλώσσας στα Αγγλικά',
  switchToGreek: 'Αλλαγή γλώσσας στα Ελληνικά',
  loading: 'Loading people...',
  goBack: 'Go back',
  editPerson: 'Edit person',
  photo: 'Photo',
  changePhoto: 'Change photo',
  choosePhoto: 'Choose a photo',
  removePhoto: 'Remove photo',
  name: 'Name',
  relationship: 'Relationship',
  age: 'Age',
  recipientGender: 'Recipient gender',
  genderFemale: 'Female',
  genderMale: 'Male',
  birthday: 'Birthday',
  birthdayFormat: 'Tap to choose a date (DD/MM/YY)',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  whatTheyLike: 'What they like',
  hobbies: 'Hobbies',
  lifestyle: 'Lifestyle',
  style: 'Style',
  wants: 'Notes about them',
  budget: 'Gift budget',
  saveChanges: 'Save changes',
  deletePerson: 'Delete person',
  profileActions: 'Actions for {{name}}',
  deleteProfileHint: 'Delete this profile only.',
  deleteQuestion: 'Delete person?',
  deletePersonBody: '{{name}} and their saved information will be removed from this device.',
  cancel: 'Cancel',
  delete: 'Delete',
  nameNeeded: 'Name needed',
  nameNeededBody: 'Enter a name to save this person.',
  relationshipNeeded: 'Relationship needed',
  relationshipNeededBody: 'Enter how you know this person.',
  birthdayFormatError: 'Birthday format',
  birthdayFormatErrorBody: 'Choose a valid birthday from the calendar.',
  photoAccessOff: 'Photo access is off',
  photoAccessBody: 'Allow photo access in device settings to choose a profile photo.',
  storageError: 'Could not save your changes. Check device storage and try again.',
  emptyTitle: 'Add someone to get started',
  emptyCopy: 'Save their birthday, budget, and a few details. Your list stays on this device.',
  birthdayToday: 'Birthday today',
  daysAway: '{{days}} days',
  recommendations: 'Recommendations',
  personGifts: "{{name}}'s gifts",
  personGiftsFemale: "{{name}}'s gifts",
  personGiftsMale: "{{name}}'s gifts",
  birthdayAway: '{{days}} days away',
  youNoted: 'You noted',
  priceCeiling: 'Price ceiling',
  overBudgetMoves: 'Products above your price ceiling are excluded.',
  sortBy: 'Sort by',
  sortRecommended: 'Recommended',
  sortPriceLowToHigh: 'Price: Low to High',
  sortPriceHighToLow: 'Price: High to Low',
  seeMore: 'See more',
  seeLess: 'See less',
  category: 'Category',
  all: 'All',
  bestMatch: 'Best match',
  recommendationReasonNotes: 'Note match: {{terms}}',
  recommendationReasonCategories: 'Category match: {{categories}}',
  recommendationReasonSemantic: 'Semantic similarity: {{score}}',
  recommendationReasonGenderDefault: 'Curated for the selected gender',
  semanticModelLoading: 'Preparing private semantic recommendations ({{progress}}%)…',
  semanticModelRanking: 'Ranking gifts on this device…',
  semanticModelActive: 'On-device semantic ranking is active.',
  semanticModelError: 'On-device model unavailable: {{error}}. Showing standard recommendations.',
  semanticNativeOnly: 'On-device semantic ranking needs a native development build. Showing standard recommendations.',
  fromNotes: 'From their notes',
  selectInterestForRecommendations: 'Choose at least one hobby or lifestyle to get recommendations.',
  liveSearchTitle: 'Search catalog',
  favorites: 'Favorites',
  noFavorites: 'No favorites yet.',
  addFavorite: 'Add {{gift}} to favorites',
  removeFavorite: 'Remove {{gift}} from favorites',
  liveSearchInput: 'Live search query',
  liveSearchPlaceholder: 'Try “beginner pottery kit”',
  liveSearchError: 'Could not open Skroutz search',
  liveSearchErrorBody: 'Check your internet connection and try again.',
  artistAlbumVinyl: '{{artist}} album on vinyl',
  artistAlbumCd: '{{artist}} album on CD',
  samplePrice: 'Sample price',
  broadPick: 'Broad-appeal pick',
  aboveBudget: 'Above budget',
  openRetailer: 'Open {{gift}} at {{retailer}}',
  viewAt: 'Search on {{retailer}}',
  noGifts: 'No catalog gifts matched these notes. Try adding a specific gift or interest.',
  retailerError: 'Could not open retailer',
  retailerErrorBody: 'Check your internet connection and try again.',
  imageSource: 'Open image credit',
  imageSourceError: 'Could not open image credit',
  imageSourceErrorBody: 'Check your internet connection and try again.',
  close: 'Close',
} as const;

const greek: Record<keyof typeof english, string> = {
  appName: 'GiftHub',
  homeKicker: 'Zero clues? No problem',
  homeHeadline: 'Μη μαντεύεις.',
  homeHeadlineAccent: 'Βρες το.',
  homeDescription: 'Έχεις το άτομο; Έχουμε τη λύση, απλά σύνδεσέ τα.',
  homeTipTitle: 'Κάνε τους να νιώσουν ξεχωριστοί.',
  homeTipBody: 'Μικρές λεπτομέρειες οδηγούν σε δώρα που θυμούνται.',
  peopleSectionTitle: 'Οι άνθρωποί σου',
  peopleCount: 'άτομα καταχωρημένα',
  nextBirthdayLabel: 'Επόμενα γενέθλια',
  people: 'Άτομα',
  birthdaysInOrder: 'Γενέθλια, με σειρά.',
  addPerson: 'Προσθήκη ατόμου',
  language: 'Γλώσσα',
  switchToEnglish: 'Switch language to English',
  switchToGreek: 'Αλλαγή γλώσσας στα Ελληνικά',
  loading: 'Φόρτωση ατόμων...',
  goBack: 'Πίσω',
  editPerson: 'Επεξεργασία ατόμου',
  photo: 'Φωτογραφία',
  changePhoto: 'Αλλαγή φωτογραφίας',
  choosePhoto: 'Επιλογή φωτογραφίας',
  removePhoto: 'Αφαίρεση φωτογραφίας',
  name: 'Όνομα',
  relationship: 'Σχέση',
  age: 'Ηλικία',
  recipientGender: 'Φύλο παραλήπτη',
  genderFemale: 'Γυναίκα',
  genderMale: 'Άνδρας',
  birthday: 'Γενέθλια',
  birthdayFormat: 'Πάτησε για επιλογή ημερομηνίας (ΗΗ/ΜΜ/ΕΕ)',
  previousMonth: 'Προηγούμενος μήνας',
  nextMonth: 'Επόμενος μήνας',
  previousYear: 'Προηγούμενο έτος',
  nextYear: 'Επόμενο έτος',
  whatTheyLike: 'Τι τους αρέσει',
  hobbies: 'Χόμπι',
  lifestyle: 'Τρόπος ζωής',
  style: 'Στυλ',
  wants: 'Σημειώσεις για το άτομο',
  budget: 'Προϋπολογισμός δώρου',
  saveChanges: 'Αποθήκευση αλλαγών',
  deletePerson: 'Διαγραφή ατόμου',
  profileActions: 'Ενέργειες για τον/την {{name}}',
  deleteProfileHint: 'Διαγραφή μόνο αυτού του προφίλ.',
  deleteQuestion: 'Διαγραφή ατόμου;',
  deletePersonBody: 'Το άτομο «{{name}}» και το ιστορικό αγορών του θα διαγραφούν από αυτή τη συσκευή.',
  cancel: 'Ακύρωση',
  delete: 'Διαγραφή',
  nameNeeded: 'Χρειάζεται όνομα',
  nameNeededBody: 'Συμπλήρωσε όνομα για να αποθηκεύσεις το άτομο.',
  relationshipNeeded: 'Χρειάζεται σχέση',
  relationshipNeededBody: 'Συμπλήρωσε τη σχέση σου με αυτό το άτομο.',
  birthdayFormatError: 'Μη έγκυρη ημερομηνία',
  birthdayFormatErrorBody: 'Επίλεξε έγκυρα γενέθλια από το ημερολόγιο.',
  photoAccessOff: 'Δεν υπάρχει πρόσβαση στις φωτογραφίες',
  photoAccessBody: 'Επίτρεψε την πρόσβαση στις φωτογραφίες από τις ρυθμίσεις της συσκευής.',
  storageError: 'Δεν αποθηκεύτηκαν οι αλλαγές. Έλεγξε τον χώρο της συσκευής και δοκίμασε ξανά.',
  emptyTitle: 'Πρόσθεσε ένα άτομο για να ξεκινήσεις',
  emptyCopy: 'Αποθήκευσε γενέθλια, προϋπολογισμό και λίγες λεπτομέρειες. Η λίστα μένει σε αυτή τη συσκευή.',
  birthdayToday: 'Έχει γενέθλια σήμερα',
  daysAway: 'Σε {{days}} ημέρες',
  recommendations: 'Προτάσεις',
  personGifts: 'Δώρα για τον/την {{name}}',
  personGiftsFemale: 'Δώρα για την {{name}}',
  personGiftsMale: 'Δώρα για τον {{name}}',
  birthdayAway: 'Σε {{days}} ημέρες',
  youNoted: 'Σημείωσες',
  priceCeiling: 'Ανώτατη τιμή',
  overBudgetMoves: 'Τα προϊόντα πάνω από το όριο τιμής δεν εμφανίζονται.',
  sortBy: 'Ταξινόμηση',
  sortRecommended: 'Προτεινόμενα',
  sortPriceLowToHigh: 'Τιμή: από χαμηλή σε υψηλή',
  sortPriceHighToLow: 'Τιμή: από υψηλή σε χαμηλή',
  seeMore: 'Δείτε περισσότερα',
  seeLess: 'Δείτε λιγότερα',
  category: 'Κατηγορία',
  all: 'Όλα',
  bestMatch: 'Καλύτερη επιλογή',
  recommendationReasonNotes: 'Σημείωση που ταιριάζει: {{terms}}',
  recommendationReasonCategories: 'Κατηγορίες που ταιριάζουν: {{categories}}',
  recommendationReasonSemantic: 'Σημασιολογική ομοιότητα: {{score}}',
  recommendationReasonGenderDefault: 'Επιλεγμένα δώρα για το φύλο που επέλεξες',
  semanticModelLoading: 'Προετοιμασία ιδιωτικών σημασιολογικών προτάσεων ({{progress}}%)…',
  semanticModelRanking: 'Τα δώρα ταξινομούνται στη συσκευή…',
  semanticModelActive: 'Η σημασιολογική ταξινόμηση στη συσκευή είναι ενεργή.',
  semanticModelError: 'Το μοντέλο στη συσκευή δεν είναι διαθέσιμο: {{error}}. Εμφανίζονται οι βασικές προτάσεις.',
  semanticNativeOnly: 'Η σημασιολογική ταξινόμηση απαιτεί εγγενή δοκιμαστική έκδοση. Εμφανίζονται οι βασικές προτάσεις.',
  fromNotes: 'Από τις σημειώσεις',
  selectInterestForRecommendations: 'Επίλεξε τουλάχιστον ένα χόμπι ή τρόπο ζωής για να δεις προτάσεις.',
  liveSearchTitle: 'Αναζήτηση στον κατάλογο',
  favorites: 'Αγαπημένα',
  noFavorites: 'Δεν υπάρχουν ακόμα αγαπημένα.',
  addFavorite: 'Προσθήκη του/της {{gift}} στα αγαπημένα',
  removeFavorite: 'Αφαίρεση του/της {{gift}} από τα αγαπημένα',
  liveSearchInput: 'Όροι αναζήτησης',
  liveSearchPlaceholder: 'Δοκίμασε «σετ κεραμικής για αρχάριους»',
  liveSearchError: 'Δεν άνοιξε η αναζήτηση στο Skroutz',
  liveSearchErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  artistAlbumVinyl: 'Άλμπουμ {{artist}} σε βινύλιο',
  artistAlbumCd: 'Άλμπουμ {{artist}} σε CD',
  samplePrice: 'Ενδεικτική τιμή',
  broadPick: 'Δημοφιλής επιλογή',
  aboveBudget: 'Πάνω από το όριο',
  openRetailer: 'Άνοιγμα του/της {{gift}} στο {{retailer}}',
  viewAt: 'Αναζήτηση στο {{retailer}}',
  noGifts: 'Δεν βρέθηκε δώρο που να ταιριάζει στις σημειώσεις. Πρόσθεσε ένα συγκεκριμένο δώρο ή ενδιαφέρον.',
  retailerError: 'Δεν άνοιξε το κατάστημα',
  retailerErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  imageSource: 'Άνοιγμα πηγής εικόνας',
  imageSourceError: 'Δεν άνοιξε η πηγή της εικόνας',
  imageSourceErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  close: 'Κλείσιμο',
};

export function t(language: Language, key: keyof typeof english, values: Record<string, string | number> = {}) {
  const dictionary = language === 'el' ? greek : english;
  return dictionary[key].replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(values[name] ?? ''));
}

export function greekMaleAccusativeName(name: string) {
  const trimmed = name.trim();
  if (!trimmed.endsWith('ς')) return trimmed;
  if (/ης$/u.test(trimmed)) return `${trimmed.slice(0, -2)}η`;
  return trimmed.slice(0, -1);
}

const tagNames: Record<string, string> = {
  artistic: 'καλλιτεχνικό', classic: 'κλασικό', elegant: 'κομψό', handmade: 'χειροποίητο',
  industrial: 'βιομηχανικό', playful: 'παιχνιδιάρικο', rustic: 'ρουστίκ', scandinavian: 'σκανδιναβικό',
  'tech-forward': 'τεχνολογικά εξελιγμένο',
  astrology: 'αστρολογία', cocktails: 'κοκτέιλ', foodie: 'λάτρης του φαγητού', homebody: 'σπιτόβιος',
  luxury: 'πολυτέλεια', 'self care': 'φροντίδα εαυτού', tea: 'τσάι',
  wine: 'κρασί', 'work from home': 'εργασία από το σπίτι',
  anime: 'anime', art: 'τέχνη', astronomy: 'αστρονομία', cars: 'αυτοκίνητα', chess: 'σκάκι',
  'board games': 'επιτραπέζια', climbing: 'αναρρίχηση', collecting: 'συλλογή', dancing: 'χορός',
  fishing: 'ψάρεμα', football: 'ποδόσφαιρο', knitting: 'πλέξιμο', movies: 'ταινίες', podcasts: 'podcast',
  pottery: 'κεραμική', skiing: 'σκι', swimming: 'κολύμβηση',
  woodworking: 'ξυλουργική', yoga: 'γιόγκα',
  baking: 'ζαχαροπλαστική', books: 'βιβλία', camping: 'κάμπινγκ', cooking: 'μαγειρική', cycling: 'ποδηλασία',
  gaming: 'βιντεοπαιχνίδια', 'board-games': 'επιτραπέζια', gardening: 'κηπουρική', hiking: 'πεζοπορία', music: 'μουσική', photography: 'φωτογραφία',
  reading: 'διάβασμα', running: 'τρέξιμο', travel: 'ταξίδια', coffee: 'καφές', fitness: 'γυμναστική',
  minimalism: 'μινιμαλισμός', pets: 'κατοικίδια', 'self-care': 'φροντίδα εαυτού',
  technology: 'τεχνολογία', wellness: 'ευεξία', colorful: 'πολύχρωμο', cozy: 'άνετο',
  modern: 'μοντέρνο', practical: 'πρακτικό', retro: 'ρετρό', simple: 'λιτό', sustainable: 'βιώσιμο',
  'clothing-streetwear': 'streetwear', 'clothing-classic': 'κλασικό', 'clothing-sporty': 'αθλητικό',
  'clothing-vintage': 'vintage', 'clothing-bohemian': 'boho', 'clothing-minimalist': 'μίνιμαλ',
};

const categoryNames: Record<string, string> = {
  All: 'Όλα', Kitchen: 'Κουζίνα', Home: 'Σπίτι', Outdoor: 'Ύπαιθρος', Pets: 'Κατοικίδια',
  Sports: 'Άθληση', Technology: 'Τεχνολογία', Travel: 'Ταξίδια', Music: 'Μουσική',
};
const groupNames: Record<string, string> = { Hobbies: 'Χόμπι', Lifestyle: 'Τρόπος ζωής', Style: 'Στυλ', 'Clothing style': 'Στυλ ένδυσης' };

const giftNames: Record<string, string> = {
  'pour-over-kit': 'Σετ καφέ pour-over',
  'weekender-bag': 'Τσάντα ταξιδιού από καμβά',
  'trail-binoculars': 'Ελαφριά κιάλια πεζοπορίας',
  'mechanical-keyboard': 'Μηχανικό πληκτρολόγιο μικρού μεγέθους',
  'reading-lamp': 'Επαναφορτιζόμενο φωτιστικό ανάγνωσης',
  'herb-garden': 'Σετ για εσωτερικό κήπο με μυρωδικά',
  'insulated-bottle': 'Θερμός από ανοξείδωτο ατσάλι',
  'baking-scale': 'Ψηφιακή ζυγαριά κουζίνας',
  'record-player': 'Φορητό πικάπ',
  'artist-vinyl': 'Δίσκος βινυλίου αγαπημένου καλλιτέχνη',
  'running-watch': 'Ρολόι τρεξίματος με GPS',
  'pet-puzzle': 'Παιχνίδι-γρίφος για κατοικίδια',
  'photo-printer': 'Φορητός εκτυπωτής φωτογραφιών',
};

export function tagName(tag: string, language: Language) {
  return language === 'el' ? tagNames[tag] ?? tag : tag.replace(/^clothing-/, '').replace(/-/g, ' ');
}

export function categoryName(category: string, language: Language) {
  return language === 'el' ? categoryNames[category] ?? category : category;
}

export function giftName(giftId: string, englishName: string, language: Language) {
  return language === 'el' ? giftNames[giftId] ?? englishName : englishName;
}

export function copy(language: Language, value: string): string {
  if (language === 'en') return value;

  for (const key of Object.keys(english) as (keyof typeof english)[]) {
    if (english[key] === value) return greek[key];
  }
  if (tagNames[value]) return tagNames[value];
  if (categoryNames[value]) return categoryNames[value];
  if (groupNames[value]) return groupNames[value];
  const translatedGift = Object.entries(giftNames).find(([id]) => CATALOG_NAMES[id] === value)?.[1];
  if (translatedGift) return translatedGift;

  let match = value.match(/^(\d+) days away$/);
  if (match) return `Σε ${match[1]} ημέρες`;
  match = value.match(/^(\d+) days$/);
  if (match) return `${match[1]} ημέρες`;
  match = value.match(/^(.+)'s gifts$/);
  if (match) return `Δώρα για τον/την ${match[1]}`;
  match = value.match(/^(.+) and their saved information will be removed from this device\.$/);
  if (match) return `Το άτομο «${match[1]}» και οι αποθηκευμένες πληροφορίες του θα διαγραφούν από αυτή τη συσκευή.`;
  return value;
}

const CATALOG_NAMES: Record<string, string> = {
  'pour-over-kit': 'Pour-over coffee set',
  'weekender-bag': 'Canvas weekender bag',
  'trail-binoculars': 'Compact trail binoculars',
  'mechanical-keyboard': 'Compact mechanical keyboard',
  'reading-lamp': 'Rechargeable reading lamp',
  'herb-garden': 'Indoor herb garden starter kit',
  'insulated-bottle': 'Insulated stainless bottle',
  'baking-scale': 'Digital kitchen scale',
  'record-player': 'Portable record player',
  'artist-vinyl': 'Vinyl record by a favorite artist',
  'running-watch': 'GPS running watch',
  'pet-puzzle': 'Treat puzzle for pets',
  'photo-printer': 'Portable photo printer',
};