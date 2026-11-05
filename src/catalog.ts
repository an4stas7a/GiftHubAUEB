import { TAG, type Gift } from './domain';

type GiftPreview = Pick<Gift, 'image' | 'imageSource' | 'imageCredit'>;

const GIFT_PREVIEWS = {
  'pour-over-kit': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Manual_drip_%28pour-over%29_coffee.jpg/250px-Manual_drip_%28pour-over%29_coffee.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Manual_drip_(pour-over)_coffee.jpg',
    imageCredit: 'Kim Sanso · CC0',
  },
  'weekender-bag': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Travel_bag%2C_Portugal_-_2010-09-04.jpg/250px-Travel_bag%2C_Portugal_-_2010-09-04.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Travel_bag,_Portugal_-_2010-09-04.jpg',
    imageCredit: 'dirk.olbertz · CC BY 2.0',
  },
  'trail-binoculars': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Navy_binoculars.jpg/250px-Navy_binoculars.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Navy_binoculars.jpg',
    imageCredit: 'U.S. Navy · Public domain',
  },
  'mechanical-keyboard': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Mechanical_keyboard_example.jpg/250px-Mechanical_keyboard_example.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Mechanical_keyboard_example.jpg',
    imageCredit: 'Thanasis Termitzoglou · CC BY-SA 4.0',
  },
  'reading-lamp': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/School_desk%2C_parquet_floor%2C_reading_lamp%2C_kids_beds_Fortepan_62512.jpg/250px-School_desk%2C_parquet_floor%2C_reading_lamp%2C_kids_beds_Fortepan_62512.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:School_desk,_parquet_floor,_reading_lamp,_kids_beds_Fortepan_62512.jpg',
    imageCredit: 'Fortepan · CC BY-SA 3.0',
  },
  'herb-garden': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Click_%26_Grow_Smart_Garden_27.jpg/250px-Click_%26_Grow_Smart_Garden_27.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Click_%26_Grow_Smart_Garden_27.jpg',
    imageCredit: 'Janar Raidla · CC BY-SA 4.0',
  },
  'insulated-bottle': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Polar_Bottle%C2%AE_Insulated_Bottles.JPG/250px-Polar_Bottle%C2%AE_Insulated_Bottles.JPG',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Polar_Bottle%C2%AE_Insulated_Bottles.JPG',
    imageCredit: 'Tikboodle · CC BY-SA 3.0',
  },
  'baking-scale': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Kitchen_Scale_%284108662942%29.jpg/250px-Kitchen_Scale_%284108662942%29.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Kitchen_Scale_(4108662942).jpg',
    imageCredit: 'Veganbaking.net · CC BY-SA 2.0',
  },
  'record-player': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Philips_portable_record_player_5_%283535397925%29.jpg/250px-Philips_portable_record_player_5_%283535397925%29.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Philips_portable_record_player_5_(3535397925).jpg',
    imageCredit: 'My Past · CC BY 2.0',
  },
  'artist-vinyl': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/12in-Vinyl-LP-Record-Angle.jpg/250px-12in-Vinyl-LP-Record-Angle.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:12in-Vinyl-LP-Record-Angle.jpg',
    imageCredit: 'Evan-Amos · Public domain',
  },
  'artist-album-cd': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Compact_disc_album.jpg/250px-Compact_disc_album.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Compact_disc_album.jpg',
    imageCredit: 'Taras · CC0',
  },
  'running-watch': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Garmin_Forerunner_910XT.JPG/250px-Garmin_Forerunner_910XT.JPG',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Garmin_Forerunner_910XT.JPG',
    imageCredit: 'Tristan Haskins · CC BY-SA 3.0',
  },
  'pet-puzzle': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Dog_puzzle_for_mental_stimulation.jpg/250px-Dog_puzzle_for_mental_stimulation.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Dog_puzzle_for_mental_stimulation.jpg',
    imageCredit: 'Jessica1954 · CC BY-SA 4.0',
  },
  'photo-printer': {
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Selphy_7465.jpg/250px-Selphy_7465.jpg',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Selphy_7465.jpg',
    imageCredit: 'Arne List · CC BY-SA 3.0',
  },
} satisfies Record<string, GiftPreview>;

export type GiftPreviewId = keyof typeof GIFT_PREVIEWS;

export function giftPreviewFor(id: GiftPreviewId) {
  return GIFT_PREVIEWS[id];
}

function retailerSearch(query: string) {
  const search = encodeURIComponent(query);
  return `https://www.skroutz.gr/search?keyphrase=${search}`;
}

function gift(
  id: string,
  name: string,
  category: string,
  price: number,
  tags: string[],
  broadAppeal: number,
  searchTerm: string,
  previewId: GiftPreviewId,
): Gift {
  return {
    id,
    name,
    category,
    price,
    retailer: 'Skroutz',
    url: retailerSearch(searchTerm),
    tags,
    ...giftPreviewFor(previewId),
    broadAppeal,
  };
}

export const CATALOG: Gift[] = [
  gift('pour-over-kit', 'Pour-over coffee set', 'Kitchen', 38, [TAG.coffee, TAG.cooking, TAG.modern, TAG.simple], 0.91, 'σετ pour over καφέ', 'pour-over-kit'),
  gift('weekender-bag', 'Canvas weekender bag', 'Travel', 72, [TAG.travel, TAG.weekends, TAG.practical, TAG.sustainable, TAG['clothing-classic'], TAG['clothing-minimalist']], 0.88, 'τσάντα ταξιδιού σαββατοκύριακου', 'weekender-bag'),
  gift('trail-binoculars', 'Compact trail binoculars', 'Outdoor', 64, [TAG.hiking, TAG.camping, TAG.outdoors, TAG.photography], 0.81, 'κιάλια πεζοπορίας', 'trail-binoculars'),
  gift('mechanical-keyboard', 'Compact mechanical keyboard', 'Technology', 89, [TAG.gaming, TAG.technology, TAG.modern, TAG.practical], 0.84, 'μηχανικό πληκτρολόγιο gaming', 'mechanical-keyboard'),
  gift('reading-lamp', 'Rechargeable reading lamp', 'Home', 34, [TAG.books, TAG.reading, TAG.cozy, TAG.simple], 0.93, 'επαναφορτιζόμενο φωτιστικό ανάγνωσης', 'reading-lamp'),
  gift('herb-garden', 'Indoor herb garden starter kit', 'Home', 49, [TAG.gardening, TAG.cooking, TAG.sustainable, TAG.baking], 0.82, 'σετ καλλιέργειας βοτάνων εσωτερικού χώρου', 'herb-garden'),
  gift('insulated-bottle', 'Insulated stainless bottle', 'Sports', 32, [TAG.cycling, TAG.fitness, TAG.outdoors, TAG.running, TAG['clothing-sporty']], 0.96, 'ανοξείδωτο θερμός ποδηλασίας', 'insulated-bottle'),
  gift('baking-scale', 'Digital kitchen scale', 'Kitchen', 27, [TAG.baking, TAG.cooking, TAG.practical, TAG.simple], 0.9, 'ψηφιακή ζυγαριά κουζίνας', 'baking-scale'),
  gift('record-player', 'Portable record player', 'Music', 79, [TAG.music, TAG.retro, TAG.cozy, TAG.weekends, TAG['clothing-vintage']], 0.78, 'φορητό πικάπ', 'record-player'),
  gift('artist-vinyl', 'Vinyl record by a favorite artist', 'Music', 29, [TAG.music, TAG.retro, TAG['clothing-vintage']], 0.9, 'δίσκος βινυλίου αγαπημένου καλλιτέχνη', 'artist-vinyl'),
  gift('running-watch', 'GPS running watch', 'Sports', 139, [TAG.running, TAG.fitness, TAG.technology, TAG.practical, TAG['clothing-sporty']], 0.75, 'ρολόι τρεξίματος GPS', 'running-watch'),
  gift('pet-puzzle', 'Treat puzzle for pets', 'Pets', 24, [TAG.pets, TAG.weekends, TAG.practical], 0.94, 'παιχνίδι παζλ λιχουδιών για σκύλους', 'pet-puzzle'),
  gift('photo-printer', 'Portable photo printer', 'Technology', 99, [TAG.photography, TAG.travel, TAG.colorful, TAG.technology], 0.8, 'φορητός εκτυπωτής φωτογραφιών', 'photo-printer'),
  gift('travel-journal', 'Travel journal set', 'Travel', 22, [TAG.travel, TAG.reading, TAG.weekends, TAG.simple], 0.87, 'σετ ταξιδιωτικού ημερολογίου', 'weekender-bag'),
  gift('coffee-grinder', 'Manual coffee grinder', 'Kitchen', 62, [TAG.cooking, TAG.modern, TAG.practical], 0.64, 'χειροκίνητο μύλο καφέ', 'pour-over-kit'),
  gift('camping-lantern', 'Rechargeable camping lantern', 'Outdoor', 38, [TAG.camping, TAG.hiking, TAG.outdoors, TAG.travel], 0.85, 'φορτιστή lantern για camping', 'trail-binoculars'),
  gift('wireless-earbuds', 'Wireless earbuds', 'Technology', 58, [TAG.music, TAG.fitness, TAG.running, TAG.technology, TAG['clothing-streetwear'], TAG['clothing-sporty']], 0.89, 'ασύρματα ακουστικά', 'mechanical-keyboard'),
  gift('smart-water-bottle', 'Smart hydration bottle', 'Sports', 29, [TAG.fitness, TAG.running, TAG.outdoors, TAG.wellness, TAG['clothing-sporty']], 0.9, 'έξυπνο μπουκάλι νερού', 'insulated-bottle'),
  gift('scented-candle', 'Soy candle set', 'Home', 26, [TAG.cozy, TAG['self-care'], TAG.simple, TAG.wellness], 0.92, 'σετ κερί σόγιας', 'reading-lamp'),
  gift('board-game-night', 'Cozy board game set', 'Home', 41, [TAG.gaming, TAG.weekends, TAG.cozy, TAG.modern], 0.86, 'σετ επιτραπέζιων παιχνιδιών', 'reading-lamp'),
  gift('portable-speaker', 'Portable Bluetooth speaker', 'Music', 49, [TAG.music, TAG.travel, TAG.outdoors, TAG.weekends], 0.9, 'φορητό bluetooth ηχείο', 'record-player'),
];

export const CATEGORIES = ['Kitchen', 'Home', 'Outdoor', 'Pets', 'Sports', 'Technology', 'Travel', 'Music'];