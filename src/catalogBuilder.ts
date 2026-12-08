// Builds the app's CATALOG from src/data/catalogData.json (your catalog file).
// Nothing is invented here: every product's hobbies / lifestyle / style come from the file,
// and are turned into the tags your app already uses (HOBBIES, LIFESTYLE, STYLE in domain.ts).
import type { Gift } from './domain';
import { CATEGORY_LINKS } from './categoryLinks';

export type CatalogRecord = {
  id: number;
  title: string;
  price: number; // lowest price when Skroutz shows a range
  priceMax?: number;
  filter: string; // the big heading, e.g. "ΤΕΧΝΗ"
  categories: string[];
  hobbies: string[];
  lifestyle: string[];
  style: string[];
  sex?: 'female' | 'male';
};

type GiftFactory = (
  id: string,
  name: string,
  category: string,
  price: number,
  tags: string[],
  broadAppeal: number,
  searchTerm: string,
  options: Pick<Gift, 'gender'>,
) => Gift;

// Greek label (as written in hobbyFilterMappings) -> the app's tag
const HOBBY_TAG: Record<string, string> = {
  anime: 'anime', τέχνη: 'art', αστρονομία: 'astronomy', ζαχαροπλαστική: 'baking', επιτραπέζια: 'board games',
  κάμπινγκ: 'camping', αυτοκίνητα: 'cars', σκάκι: 'chess', αναρρίχηση: 'climbing', συλλογή: 'collecting',
  μαγειρική: 'cooking', ποδηλασία: 'cycling', χορός: 'dancing', ψάρεμα: 'fishing', ποδόσφαιρο: 'football',
  βιντεοπαιχνίδια: 'gaming', κηπουρική: 'gardening', πεζοπορία: 'hiking', πλέξιμο: 'knitting', ταινίες: 'movies',
  μουσική: 'music', φωτογραφία: 'photography', podcast: 'podcasts', κεραμική: 'pottery', διάβασμα: 'reading',
  τρέξιμο: 'running', σκι: 'skiing', κολύμβηση: 'swimming', ταξίδια: 'travel', ξυλουργική: 'woodworking',
  γιόγκα: 'yoga',
};
const STYLE_TAG: Record<string, string> = {
  πολύχρωμο: 'colorful', παιχνιδιάρικο: 'playful', μοντέρνο: 'modern', καλλιτεχνικό: 'artistic',
  χειροποίητο: 'handmade', 'τεχνολογικά εξελιγμένο': 'tech-forward', λιτό: 'simple', κλασικό: 'classic',
  πρακτικό: 'practical', άνετο: 'cozy', βιώσιμο: 'sustainable', ρετρό: 'retro', κομψό: 'elegant',
  ρουστίκ: 'rustic', βιομηχανικό: 'industrial', σκανδιναβικό: 'scandinavian',
};
const LIFESTYLE_TAG: Record<string, string> = { 'λάτρης του φαγητού': 'foodie' };

// Filters that are lifestyle tags (they have no hobby in hobbyFilterMappings)
const LIFESTYLE_FILTER_TAG: Record<string, string> = {
  ΑΣΤΡΟΛΟΓΙΑ: 'astrology', ΚΟΚΤΕΙΛ: 'cocktails', ΚΑΦΕΣ: 'coffee', ΓΥΜΝΑΣΤΙΚΗ: 'fitness',
  'ΛΑΤΡΗΣ ΦΑΓΗΤΟΥ': 'foodie', ΣΠΙΤΟΒΙΟΣ: 'homebody', ΠΟΛΥΤΕΛΕΙΑ: 'luxury', ΚΑΤΟΙΚΙΔΙΑ: 'pets',
  'ΦΡΟΝΤΙΔΑ ΕΑΥΤΟΥ': 'self care', ΤΣΑΙ: 'tea', ΤΕΧΝΟΛΟΓΙΑ: 'technology', ΕΥΕΞΙΑ: 'wellness', ΚΡΑΣΙ: 'wine',
};

// Shown as the category for filters that have no subcategory in your document
const NO_CATEGORY_LABEL: Record<string, string> = {
  ΑΝΑΡΡΙΧΗΣΗ: 'Αναρρίχηση', ΠΟΔΗΛΑΣΙΑ: 'Ποδηλασία', ΧΟΡΟΣ: 'Χορός', ΨΑΡΕΜΑ: 'Ψάρεμα',
  ΠΟΔΟΣΦΑΙΡΟ: 'Ποδόσφαιρο', ΚΗΠΟΥΡΙΚΗ: 'Κηπουρική', ΠΛΕΞΙΜΟ: 'Πλέξιμο', ΚΕΡΑΜΙΚΗ: 'Κεραμική',
  ΞΥΛΟΥΡΓΙΚΗ: 'Ξυλουργική',
};

function lookup(map: Record<string, string>, label: string, kind: string) {
  const tag = map[label];
  if (!tag) throw new Error(`catalogData.json: unknown ${kind} "${label}"`);
  return tag;
}

function unique(items: string[]) {
  return [...new Set(items)];
}

export function buildCatalog(records: CatalogRecord[], makeGift: GiftFactory): Gift[] {
  // Tag(s) a filter heading stands for, e.g. 'ΤΕΧΝΟΛΟΓΙΑ' -> ['technology'], 'ΑΣΤΡΟΝΟΜΙΑ' -> ['astronomy']
  const headingTags = new Map<string, string[]>();
  for (const record of records) {
    if (headingTags.has(record.filter)) continue;
    const lifestyleTag = LIFESTYLE_FILTER_TAG[record.filter];
    headingTags.set(
      record.filter,
      lifestyleTag ? [lifestyleTag] : record.hobbies.map((hobby) => lookup(HOBBY_TAG, hobby, 'hobby')),
    );
  }

  // category links: "filter||category" -> extra tags
  const extraTags = new Map<string, string[]>();
  const linkMatches = new Map<string, number>();
  for (const link of CATEGORY_LINKS) {
    const tags = headingTags.get(link.when);
    const key = `${link.filter}||${link.category}`;
    if (!tags) {
      console.warn(`categoryLinks: unknown filter "${link.when}" (field "when")`);
      continue;
    }
    extraTags.set(key, unique([...(extraTags.get(key) ?? []), ...tags]));
    linkMatches.set(key, 0);
  }

  const catalog = records.map((record) => {
    const category = record.categories[0] ?? NO_CATEGORY_LABEL[record.filter] ?? record.filter;
    const key = `${record.filter}||${record.categories[0] ?? ''}`;
    const linked = extraTags.get(key);
    if (linked) linkMatches.set(key, (linkMatches.get(key) ?? 0) + 1);

    const tags = unique([
      ...record.hobbies.map((hobby) => lookup(HOBBY_TAG, hobby, 'hobby')),
      ...record.lifestyle.map((label) => lookup(LIFESTYLE_TAG, label, 'lifestyle')),
      ...(LIFESTYLE_FILTER_TAG[record.filter] ? [LIFESTYLE_FILTER_TAG[record.filter]] : []),
      ...record.style.map((label) => lookup(STYLE_TAG, label, 'style')),
      ...(linked ?? []),
    ]);

    return makeGift(
      `p${record.id}`,
      record.title,
      category,
      record.price,
      tags,
      0.82,
      record.title,
      { gender: record.sex ?? 'unisex' },
    );
  });

  for (const [key, count] of linkMatches) {
    if (count === 0) {
      const [filter, category] = key.split('||');
      console.warn(`categoryLinks: no products found for filter "${filter}", category "${category}" - check the spelling`);
    }
  }
  return catalog;
}
