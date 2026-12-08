// CATEGORY LINKS (optional - switched off for now, you can ignore this file)
//
// An idea for later: "when a person picks <when>, also show the category <category>
// of the filter <filter>".
//
// To turn on the example below, delete the two // at the start of the line.
//
// - when:     a filter heading from your catalog (e.g. 'ΤΕΧΝΟΛΟΓΙΑ')
// - filter:   the filter the category lives in (e.g. 'ΒΙΝΤΕΟΠΑΙΧΝΙΔΙΑ')
// - category: the category name, written EXACTLY like in catalog-categories.md

export type CategoryLink = { when: string; filter: string; category: string };

export const CATEGORY_LINKS: CategoryLink[] = [
  // { when: 'ΤΕΧΝΟΛΟΓΙΑ', filter: 'ΒΙΝΤΕΟΠΑΙΧΝΙΔΙΑ', category: 'Gaming Desktop PCs' },
];
