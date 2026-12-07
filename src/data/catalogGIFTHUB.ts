// Typed access to the gift catalog (3200 Skroutz.gr products).
// The data itself lives in catalogData.json, because TypeScript cannot
// type-check a 3200-item array written directly in code (error TS2590).
import data from './catalogData.json';

export type Product = {
  id: number;
  title: string;
  price: number; // EUR; lowest price when Skroutz shows a range
  priceMax?: number; // only for products with a price range
  filter: string; // big heading from the catalog, e.g. "ΤΕΧΝΗ"
  categories: string[]; // subcategories written in the catalog (can be empty)
  hobbies: string[]; // keys of your hobbyFilterMappings
  lifestyle: string[];
  style: string[];
  sex?: 'female' | 'male'; // only set for the two DEFAULT filters
};

export const catalog = data as Product[];

export const catalogFilters: string[] = [...new Set(catalog.map((p) => p.filter))];

export default catalog;
