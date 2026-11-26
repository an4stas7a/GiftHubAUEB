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
  birthday: 'Birthday',
  birthdayFormat: 'Enter as YYYY-MM-DD',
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
  deletePersonBody: '{{name}} and their purchase history will be removed from this device.',
  cancel: 'Cancel',
  delete: 'Delete',
  nameNeeded: 'Name needed',
  nameNeededBody: 'Enter a name to save this person.',
  relationshipNeeded: 'Relationship needed',
  relationshipNeededBody: 'Enter how you know this person.',
  birthdayFormatError: 'Birthday format',
  birthdayFormatErrorBody: 'Enter a valid date in YYYY-MM-DD format.',
  photoAccessOff: 'Photo access is off',
  photoAccessBody: 'Allow photo access in device settings to choose a profile photo.',
  storageError: 'Could not save your changes. Check device storage and try again.',
  emptyTitle: 'Add someone to get started',
  emptyCopy: 'Save their birthday, budget, and a few details. Your list stays on this device.',
  birthdayToday: 'Birthday today',
  daysAway: '{{days}} days',
  recommendations: 'Recommendations',
  personGifts: "{{name}}'s gifts",
  birthdayAway: '{{days}} days away',
  youNoted: 'You noted',
  priceCeiling: 'Price ceiling',
  overBudgetMoves: 'Higher-priced gifts stay in the list, but rank lower.',
  category: 'Category',
  all: 'All',
  bestMatch: 'Best match',
  noteSearch: 'Search from their notes',
  recommendationReasonNotes: 'Note match: {{terms}}',
  recommendationReasonCategories: 'Category match: {{categories}}',
  recommendationReasonSemantic: 'Semantic similarity: {{score}}',
  semanticModelLoading: 'Preparing private semantic recommendations ({{progress}}%)…',
  semanticModelRanking: 'Ranking gifts on this device…',
  semanticModelActive: 'On-device semantic ranking is active.',
  semanticModelError: 'On-device model unavailable: {{error}}. Showing standard recommendations.',
  semanticNativeOnly: 'On-device semantic ranking needs a native development build. Showing standard recommendations.',
  fromNotes: 'From their notes',
  noteIdeasTitle: 'Gift ideas from their notes',
  noteIdeasDescription: 'Keywords taken from their notes.',
  liveSearchTitle: 'Search live',
  liveSearchInput: 'Live search query',
  liveSearchPlaceholder: 'Try “beginner pottery kit”',
  liveSearchPrivacy: 'Your query is sent to Google only when you tap a search button. Profile notes are not included.',
  searchProducts: 'Search products',
  searchGiftIdeas: 'Search gift ideas',
  liveSearchError: 'Could not open live search',
  liveSearchErrorBody: 'Check your internet connection and try again.',
  artistAlbumVinyl: '{{artist}} album on vinyl',
  artistAlbumCd: '{{artist}} album on CD',
  samplePrice: 'Sample price',
  broadPick: 'Broad-appeal pick',
  aboveBudget: 'Above budget',
  boughtBefore: 'Bought before',
  openRetailer: 'Open {{gift}} at {{retailer}}',
  recordBuying: 'Record buying {{gift}}',
  viewAt: 'Search on {{retailer}}',
  recordPurchase: 'Record purchase',
  noGifts: 'No catalog gifts matched these notes. Try adding a specific gift or interest.',
  pastGifts: 'Past gifts',
  didTheyLikeIt: 'Did they like it?',
  yes: 'Yes',
  notSure: 'Not sure',
  no: 'No',
  retailerError: 'Could not open retailer',
  retailerErrorBody: 'Check your internet connection and try again.',
  imageSource: 'Open image credit',
  imageSourceError: 'Could not open image credit',
  imageSourceErrorBody: 'Check your internet connection and try again.',
  purchasePriceNeeded: 'Price needed',
  purchasePriceNeededBody: 'Enter the amount you paid to save this purchase.',
  pricePaid: 'Price paid',
  close: 'Close',
  savePurchase: 'Save purchase',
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
  birthday: 'Γενέθλια',
  birthdayFormat: 'Ημερομηνία σε μορφή ΕΕΕΕ-ΜΜ-ΗΗ',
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
  birthdayFormatErrorBody: 'Συμπλήρωσε έγκυρη ημερομηνία στη μορφή ΕΕΕΕ-ΜΜ-ΗΗ.',
  photoAccessOff: 'Δεν υπάρχει πρόσβαση στις φωτογραφίες',
  photoAccessBody: 'Επίτρεψε την πρόσβαση στις φωτογραφίες από τις ρυθμίσεις της συσκευής.',
  storageError: 'Δεν αποθηκεύτηκαν οι αλλαγές. Έλεγξε τον χώρο της συσκευής και δοκίμασε ξανά.',
  emptyTitle: 'Πρόσθεσε ένα άτομο για να ξεκινήσεις',
  emptyCopy: 'Αποθήκευσε γενέθλια, προϋπολογισμό και λίγες λεπτομέρειες. Η λίστα μένει σε αυτή τη συσκευή.',
  birthdayToday: 'Έχει γενέθλια σήμερα',
  daysAway: 'Σε {{days}} ημέρες',
  recommendations: 'Προτάσεις',
  personGifts: 'Δώρα για τον/την {{name}}',
  birthdayAway: 'Σε {{days}} ημέρες',
  youNoted: 'Σημείωσες',
  priceCeiling: 'Ανώτατη τιμή',
  overBudgetMoves: 'Τα ακριβότερα δώρα μένουν στη λίστα, αλλά πέφτουν χαμηλότερα.',
  category: 'Κατηγορία',
  all: 'Όλα',
  bestMatch: 'Καλύτερη επιλογή',
  noteSearch: 'Αναζήτηση από τις σημειώσεις',
  recommendationReasonNotes: 'Σημείωση που ταιριάζει: {{terms}}',
  recommendationReasonCategories: 'Κατηγορίες που ταιριάζουν: {{categories}}',
  recommendationReasonSemantic: 'Σημασιολογική ομοιότητα: {{score}}',
  semanticModelLoading: 'Προετοιμασία ιδιωτικών σημασιολογικών προτάσεων ({{progress}}%)…',
  semanticModelRanking: 'Τα δώρα ταξινομούνται στη συσκευή…',
  semanticModelActive: 'Η σημασιολογική ταξινόμηση στη συσκευή είναι ενεργή.',
  semanticModelError: 'Το μοντέλο στη συσκευή δεν είναι διαθέσιμο: {{error}}. Εμφανίζονται οι βασικές προτάσεις.',
  semanticNativeOnly: 'Η σημασιολογική ταξινόμηση απαιτεί εγγενή δοκιμαστική έκδοση. Εμφανίζονται οι βασικές προτάσεις.',
  fromNotes: 'Από τις σημειώσεις',
  noteIdeasTitle: 'Ιδέες από τις σημειώσεις',
  noteIdeasDescription: 'Λέξεις-κλειδιά από τις σημειώσεις.',
  liveSearchTitle: 'Ζωντανή αναζήτηση',
  liveSearchInput: 'Όροι αναζήτησης',
  liveSearchPlaceholder: 'Δοκίμασε «σετ κεραμικής για αρχάριους»',
  liveSearchPrivacy: 'Οι όροι αναζήτησης στέλνονται στην Google μόνο όταν πατήσεις αναζήτηση. Οι σημειώσεις προφίλ δεν περιλαμβάνονται.',
  searchProducts: 'Αναζήτηση προϊόντων',
  searchGiftIdeas: 'Αναζήτηση ιδεών για δώρα',
  liveSearchError: 'Δεν άνοιξε η ζωντανή αναζήτηση',
  liveSearchErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  artistAlbumVinyl: 'Άλμπουμ {{artist}} σε βινύλιο',
  artistAlbumCd: 'Άλμπουμ {{artist}} σε CD',
  samplePrice: 'Ενδεικτική τιμή',
  broadPick: 'Δημοφιλής επιλογή',
  aboveBudget: 'Πάνω από το όριο',
  boughtBefore: 'Αγοράστηκε ξανά',
  openRetailer: 'Άνοιγμα του/της {{gift}} στο {{retailer}}',
  recordBuying: 'Καταχώριση αγοράς: {{gift}}',
  viewAt: 'Αναζήτηση στο {{retailer}}',
  recordPurchase: 'Καταχώριση αγοράς',
  noGifts: 'Δεν βρέθηκε δώρο που να ταιριάζει στις σημειώσεις. Πρόσθεσε ένα συγκεκριμένο δώρο ή ενδιαφέρον.',
  pastGifts: 'Παλαιότερα δώρα',
  didTheyLikeIt: 'Τους άρεσε;',
  yes: 'Ναι',
  notSure: 'Δεν ξέρω',
  no: 'Όχι',
  retailerError: 'Δεν άνοιξε το κατάστημα',
  retailerErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  imageSource: 'Άνοιγμα πηγής εικόνας',
  imageSourceError: 'Δεν άνοιξε η πηγή της εικόνας',
  imageSourceErrorBody: 'Έλεγξε τη σύνδεσή σου στο διαδίκτυο και δοκίμασε ξανά.',
  purchasePriceNeeded: 'Χρειάζεται τιμή',
  purchasePriceNeededBody: 'Συμπλήρωσε το ποσό που πλήρωσες για να αποθηκεύσεις την αγορά.',
  pricePaid: 'Τιμή αγοράς',
  close: 'Κλείσιμο',
  savePurchase: 'Αποθήκευση αγοράς',
};

export function t(language: Language, key: keyof typeof english, values: Record<string, string | number> = {}) {
  const dictionary = language === 'el' ? greek : english;
  return dictionary[key].replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(values[name] ?? ''));
}

const tagNames: Record<string, string> = {
  baking: 'ζαχαροπλαστική', books: 'βιβλία', camping: 'κάμπινγκ', cooking: 'μαγειρική', cycling: 'ποδηλασία',
  gaming: 'βιντεοπαιχνίδια', gardening: 'κηπουρική', hiking: 'πεζοπορία', music: 'μουσική', photography: 'φωτογραφία',
  reading: 'διάβασμα', running: 'τρέξιμο', travel: 'ταξίδια', coffee: 'καφές', fitness: 'γυμναστική',
  minimalism: 'μινιμαλισμός', outdoors: 'ύπαιθρος', pets: 'κατοικίδια', 'self-care': 'φροντίδα εαυτού',
  technology: 'τεχνολογία', weekends: 'σαββατοκύριακα', wellness: 'ευεξία', colorful: 'πολύχρωμο', cozy: 'άνετο',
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
  match = value.match(/^(.+) and their purchase history will be removed from this device\.$/);
  if (match) return `Το άτομο «${match[1]}» και το ιστορικό αγορών του θα διαγραφούν από αυτή τη συσκευή.`;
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