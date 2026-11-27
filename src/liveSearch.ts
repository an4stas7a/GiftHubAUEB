import type { Gift } from './domain';

function normalizeSearchText(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

export function searchCatalog(query: string, catalog: Gift[]) {
  const words = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  return catalog.filter((gift) => {
    const searchableText = normalizeSearchText([
      gift.title ?? gift.name,
      gift.category,
      gift.searchTerm ?? '',
      ...gift.tags,
    ].join(' '));
    return words.every((word) => searchableText.includes(word)
      || (word.endsWith('ς') && searchableText.includes(word.slice(0, -1))));
  });
}

export function skroutzSearchUrl(query: string) {
  return `https://www.skroutz.gr/search?keyphrase=${encodeURIComponent(query.trim())}`;
}
