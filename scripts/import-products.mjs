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

function pickPreviewId(text) {
  const lower = text.toLowerCase();
  if (/ακουστικ|headphone|earbud|buds/.test(lower) && validPreviews.includes('wireless-earbuds')) return 'wireless-earbuds';
  if (/πικάπ|βινυλ|turntable|vinyl/.test(lower) && validPreviews.includes('record-player')) return 'record-player';
  if (/ηχείο|speaker/.test(lower) && validPreviews.includes('portable-speaker')) return 'portable-speaker';
  if (/πληκτρολόγι|keyboard|gaming|controller|μοχλ/.test(lower) && validPreviews.includes('mechanical-keyboard')) return 'mechanical-keyboard';
  if (/φωτογραφικ|camera|instax/.test(lower) && validPreviews.includes('photo-printer')) return 'photo-printer';
  if (/καφέ|coffee|espresso/.test(lower) && validPreviews.includes('pour-over-kit')) return 'pour-over-kit';
  if (/ζυγαρι|μίξερ|κουζινομηχαν|φόρμα|ταψί|baking|kitchen/.test(lower) && validPreviews.includes('baking-scale')) return 'baking-scale';
  if (/βιβλί|book|reading/.test(lower) && validPreviews.includes('travel-journal')) return 'travel-journal';
  if (/σκηνή|κάμπινγκ|camping|hiking/.test(lower) && validPreviews.includes('camping-lantern')) return 'camping-lantern';
  if (/θερμός|παγούρι|bottle|fitness|running/.test(lower) && validPreviews.includes('insulated-bottle')) return 'insulated-bottle';
  if (/τσάντα|σακίδι|bag|travel/.test(lower) && validPreviews.includes('weekender-bag')) return 'weekender-bag';
  if (/κερί|candle|home/.test(lower) && validPreviews.includes('scented-candle')) return 'scented-candle';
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

const validTags = new Set([
  'baking', 'books', 'camping', 'cooking', 'cycling', 'gaming', 'board-games', 'gardening', 'hiking',
  'music', 'photography', 'reading', 'running', 'travel', 'coffee', 'fitness',
  'minimalism', 'outdoors', 'pets', 'self-care', 'technology', 'weekends', 'wellness',
  'colorful', 'cozy', 'modern', 'practical', 'retro', 'simple', 'sustainable',
  'clothing-streetwear', 'clothing-classic', 'clothing-sporty', 'clothing-vintage',
  'clothing-bohemian', 'clothing-minimalist',
]);

const tagAliases = {
  home: 'cozy',
  kitchen: 'practical',
  playful: 'colorful',
  'clothing-boho': 'clothing-bohemian',
  'clothing-minimal': 'clothing-minimalist',
};

const usedIds = new Set([...catalog.matchAll(/gift\(\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]));
const newEntries = [];

for (let i = 0; i < rawLines.length; i++) {
  const line = rawLines[i].trim();
  if (!line || line.startsWith('#')) continue;

  const parts = line.split('|').map((p) => p.trim());
  const category = parts.length >= 2 ? parts[0] : 'Home';
  const name = parts.length >= 2 ? parts[1] : parts[0];
  const price = parts[2] && !Number.isNaN(Number(parts[2])) ? Number(parts[2]) : 35;
  const rawTags = parts[3]
    ? parts[3].split(',').map((tag) => tagAliases[tag.trim()] || tag.trim()).filter((tag) => validTags.has(tag))
    : ['practical', 'simple'];
  const rawGender = parts[4]?.toLowerCase() ?? '';
  if (rawGender && !['female', 'male', 'unisex'].includes(rawGender)) {
    throw new Error(`Invalid gender "${parts[4]}" on line ${i + 1}; expected female, male, or unisex.`);
  }
  const gender = rawGender || 'unisex';

  let baseId = slugify(name) || `item-${i + 1}`;
  let id = baseId;
  let counter = 2;
  while (usedIds.has(id)) {
    id = `${baseId}-${counter++}`;
  }
  usedIds.add(id);

  const tagsCode = `[${rawTags.map((t) => `TAG['${t}']`).join(', ')}]`;
  const previewId = pickPreviewId(`${category} ${name} ${rawTags.join(' ')}`);

  newEntries.push(
    `  gift(${JSON.stringify(id)}, ${JSON.stringify(name)}, ${JSON.stringify(category)}, ${price}, ${tagsCode}, 0.82, ${JSON.stringify(name)}, ${JSON.stringify(previewId)}, { gender: ${JSON.stringify(gender)} }),`
  );
}

const catalogClosing = '\n];\n\nexport const CATEGORIES';
const closingIndex = catalog.indexOf(catalogClosing);
if (closingIndex === -1) {
  throw new Error('Could not find the CATALOG/CATEGORIES boundary in src/catalog.ts');
}

catalog = `${catalog.slice(0, closingIndex)}\n${newEntries.join('\n')}${catalog.slice(closingIndex)}`;
fs.writeFileSync(CATALOG_PATH, catalog, 'utf8');
console.log(`Added ${newEntries.length} products cleanly to src/catalog.ts!`);