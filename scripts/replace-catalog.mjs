// Replaces ALL products in src/catalog.ts with the ones from src/data/catalogData.json.
// Run from the main project folder:  node scripts/replace-catalog.mjs
// It is safe to run more than once.
import fs from 'node:fs';

const CATALOG_PATH = 'src/catalog.ts';
const NEEDED = [CATALOG_PATH, 'src/data/catalogData.json', 'src/catalogBuilder.ts', 'src/categoryLinks.ts'];

for (const path of NEEDED) {
  if (!fs.existsSync(path)) {
    console.error(`Missing ${path}. Put all the new files in place first.`);
    process.exit(1);
  }
}

let code = fs.readFileSync(CATALOG_PATH, 'utf8');

const startMarker = 'export const CATALOG: Gift[] = ';
const endMarker = '\n\nexport const CATEGORIES';
const start = code.indexOf(startMarker);
const end = code.indexOf(endMarker, start);
if (start === -1 || end === -1) {
  console.error('Could not find the CATALOG list in src/catalog.ts. Nothing was changed.');
  process.exit(1);
}

// No pictures for now: every product gets image: null.
const replacement = `export const CATALOG: Gift[] = buildCatalog(
  catalogData as unknown as CatalogRecord[],
  (id, name, category, price, tags, broadAppeal, searchTerm, options) => ({
    ...gift(id, name, category, price, tags, broadAppeal, searchTerm, 'pour-over-kit', options),
    image: null,
    imageSource: null,
    imageCredit: null,
  }),
);`;

code = code.slice(0, start) + replacement + code.slice(end);

const oldImport = "import { TAG, type Gift } from './domain';";
if (code.includes(oldImport)) {
  code = code.replace(oldImport, "import type { Gift } from './domain';");
}
const wanted = [
  "import catalogData from './data/catalogData.json';",
  "import { buildCatalog, type CatalogRecord } from './catalogBuilder';",
];
const missing = wanted.filter((line) => !code.includes(line));
if (missing.length > 0) {
  const firstImportEnd = code.indexOf('\n', code.indexOf('import '));
  code = code.slice(0, firstImportEnd + 1) + missing.join('\n') + '\n' + code.slice(firstImportEnd + 1);
}

fs.writeFileSync(CATALOG_PATH, code, 'utf8');
console.log('Done: src/catalog.ts now builds its products from src/data/catalogData.json.');
