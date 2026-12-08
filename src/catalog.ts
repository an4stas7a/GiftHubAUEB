import type { Gift } from './domain';
import catalogData from './data/catalogData.json';
import { buildCatalog, type CatalogRecord } from './catalogBuilder';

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
  options: Pick<Gift, 'gender' | 'minAge' | 'maxAge'> = {},
): Gift {
  return {
    id,
    name,
    title: name,
    searchTerm,
    category,
    price,
    retailer: 'Skroutz',
    url: retailerSearch(searchTerm),
    tags,
    ...giftPreviewFor(previewId),
    broadAppeal,
    gender: options.gender ?? 'unisex',
    minAge: options.minAge,
    maxAge: options.maxAge,
  };
}

export const CATALOG: Gift[] = buildCatalog(
  catalogData as unknown as CatalogRecord[],
  (id, name, category, price, tags, broadAppeal, searchTerm, options) => ({
    ...gift(id, name, category, price, tags, broadAppeal, searchTerm, 'pour-over-kit', options),
    image: null,
    imageSource: null,
    imageCredit: null,
  }),
);

export const CATEGORIES = ['Kitchen', 'Home', 'Outdoor', 'Pets', 'Sports', 'Technology', 'Travel', 'Music'];
