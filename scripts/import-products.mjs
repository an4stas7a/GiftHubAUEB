import fs from 'node:fs';

const RAW_PATH = 'src/data/raw-products.md';
const CATALOG_PATH = 'src/catalog.ts';

if (!fs.existsSync(RAW_PATH)) {
  console.error(`Create ${RAW_PATH} first and paste your product lines inside.`);
  process.exit(1);
}

let catalog = fs.readFileSync(CATALOG_PATH, 'utf8');
const rawLines = fs.readFileSync(RAW_PATH, 'utf8').split('\n');

const validPreviews = [...catalog.matchAll(/['"`]([a-z0-9-]+)['"`]\s*:\s*\{/gi)].map((m) => m[1]);
const fallbackPreview = validPreviews[0] || 'pour-over-kit';

// Fallback only: raw-products.md normally gives the preview id in the 6th column.
function pickPreviewId(text) {
  const lower = text.toLowerCase();
  if (/πικάπ|βινυλ|turntable|vinyl/.test(lower) && validPreviews.includes('record-player')) return 'record-player';
  if (/πληκτρολόγι|keyboard|gaming|controller|μοχλ/.test(lower) && validPreviews.includes('mechanical-keyboard')) return 'mechanical-keyboard';
  if (/φωτογραφικ|camera|instax/.test(lower) && validPreviews.includes('photo-printer')) return 'photo-printer';
  if (/ζυγαρι|μίξερ|κουζινομηχαν|φόρμα|ταψί|baking|kitchen/.test(lower) && validPreviews.includes('baking-scale')) return 'baking-scale';
  if (/βιβλί|book|reading/.test(lower) && validPreviews.includes('reading-lamp')) return 'reading-lamp';
  if (/θερμός|παγούρι|bottle|fitness|running/.test(lower) && validPreviews.includes('insulated-bottle')) return 'insulated-bottle';
  if (/τσάντα|σακίδι|bag|travel|camping/.test(lower) && validPreviews.includes('weekender-bag')) return 'weekender-bag';
  return fallbackPreview;
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 45);
}

// Every tag the app knows: HOBBIES + LIFESTYLE + STYLE from domain.ts, plus the old tags.
const validTags = new Set([
  // HOBBIES
  'anime', 'art', 'astronomy', 'baking', 'board games', 'camping', 'cars', 'chess', 'climbing', 'collecting',
  'cooking', 'cycling', 'dancing', 'fishing', 'football', 'gaming', 'gardening', 'hiking', 'knitting', 'movies',
  'music', 'photography', 'podcasts', 'pottery', 'reading', 'running', 'skiing', 'swimming', 'travel',
  'woodworking', 'yoga',
  // LIFESTYLE
  'astrology', 'cocktails', 'coffee', 'fitness', 'foodie', 'homebody', 'luxury', 'pets', 'self care', 'tea',
  'technology', 'wellness', 'wine', 'work from home',
  // STYLE
  'artistic', 'classic', 'colorful', 'cozy', 'elegant', 'handmade', 'industrial', 'modern', 'playful',
  'practical', 'retro', 'rustic', 'scandinavian', 'simple', 'sustainable', 'tech-forward',
  // old tags (kept so old lines still work)
  'books', 'board-games', 'self-care', 'minimalism', 'outdoors', 'weekends',
  'clothing-streetwear', 'clothing-classic', 'clothing-sporty', 'clothing-vintage',
  'clothing-bohemian', 'clothing-minimalist',
]);

const tagAliases = {
  home: 'cozy',
  kitchen: 'practical',
  'clothing-boho': 'clothing-bohemian',
  'clothing-minimal': 'clothing-minimalist',
};

const usedIds = new Set([...catalog.matchAll(/gift\(\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]));
const newEntries = [];
const signatures = [];
const unknownTags = new Set();

for (let i = 0; i < rawLines.length; i++) {
  const line = rawLines[i].trim();
  if (!line || line.startsWith('#')) continue;

  const parts = line.split('|').map((p) => p.trim());
  const category = parts.length >= 2 ? parts[0] : 'Home';
  const name = parts.length >= 2 ? parts[1] : parts[0];
  const price = parts[2] && !Number.isNaN(Number(parts[2])) ? Number(parts[2]) : 35;

  // tags column: "-" = no tags, empty = default tags
  let rawTags;
  if (parts[3] === '-') {
    rawTags = [];
  } else if (parts[3]) {
    rawTags = parts[3]
      .split(',')
      .map((tag) => tagAliases[tag.trim()] || tag.trim())
      .filter((tag) => {
        if (validTags.has(tag)) return true;
        unknownTags.add(tag);
        return false;
      });
  } else {
    rawTags = ['practical', 'simple'];
  }

  const rawGender = parts[4]?.toLowerCase() ?? '';
  if (rawGender && !['female', 'male', 'unisex'].includes(rawGender)) {
    throw new Error(`Invalid gender "${parts[4]}" on line ${i + 1}; expected female, male, or unisex.`);
  }
  const gender = rawGender || 'unisex';

  const rawPreview = parts[5];
  const previewId = rawPreview && validPreviews.includes(rawPreview)
    ? rawPreview
    : pickPreviewId(`${category} ${name} ${rawTags.join(' ')}`);

  let baseId = slugify(name) || `item-${i + 1}`;
  let id = baseId;
  let counter = 2;
  while (usedIds.has(id)) {
    id = `${baseId}-${counter++}`;
  }
  usedIds.add(id);

  // Tags are written as plain strings so tags that are not in the old TAG object work too.
  const tagsCode = `[${rawTags.map((t) => JSON.stringify(t)).join(', ')}]`;

  signatures.push(`${JSON.stringify(name)}, ${JSON.stringify(category)}`);
  newEntries.push(
    `  gift(${JSON.stringify(id)}, ${JSON.stringify(name)}, ${JSON.stringify(category)}, ${price}, ${tagsCode}, 0.82, ${JSON.stringify(name)}, ${JSON.stringify(previewId)}, { gender: ${JSON.stringify(gender)} }),`
  );
}

if (unknownTags.size > 0) {
  console.warn(`Warning: ignored unknown tags: ${[...unknownTags].join(', ')}`);
}

// Safety: do not import the same list twice.
const alreadyThere = signatures.filter((sig) => catalog.includes(sig)).length;
if (newEntries.length > 0 && alreadyThere > newEntries.length / 2) {
  throw new Error('These products look like they are already in src/catalog.ts. Nothing was changed.');
}

const catalogClosing = '\n];\n\nexport const CATEGORIES';
const closingIndex = catalog.indexOf(catalogClosing);
if (closingIndex === -1) {
  throw new Error('Could not find the CATALOG/CATEGORIES boundary in src/catalog.ts');
}

catalog = `${catalog.slice(0, closingIndex)}\n${newEntries.join('\n')}${catalog.slice(closingIndex)}`;
fs.writeFileSync(CATALOG_PATH, catalog, 'utf8');
console.log(`Added ${newEntries.length} products cleanly to src/catalog.ts!`);
