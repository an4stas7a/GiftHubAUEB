import type { Language } from './i18n';

export type LiveSearchType = 'products' | 'ideas';

export function liveSearchUrl(query: string, type: LiveSearchType, language: Language) {
  const searchTerm = query.trim();
  if (!searchTerm) throw new Error('Search query cannot be empty.');

  const localizedQuery = type === 'ideas'
    ? `${searchTerm} ${language === 'el' ? 'ιδέες για δώρα' : 'gift ideas'}`
    : searchTerm;
  const shoppingFilter = type === 'products' ? '&tbm=shop' : '';
  const languageCode = language === 'el' ? 'el' : 'en';

  return `https://www.google.com/search?hl=${languageCode}&gl=gr${shoppingFilter}&q=${encodeURIComponent(localizedQuery)}`;
}
