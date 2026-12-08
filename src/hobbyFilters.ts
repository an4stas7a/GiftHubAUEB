import { HOBBIES, hobbyFilterMappings, LIFESTYLE, STYLE } from './domain';
import { tagName } from './i18n';

const recommendationInterestTags = new Set<string>([...HOBBIES, ...LIFESTYLE]);

const filterTagsByGreekLabel = new Map(
  [...LIFESTYLE, ...STYLE].map((tag) => [tagName(tag, 'el'), tag] as const),
);

export function hasHobbyOrLifestyleInterest(tags: readonly string[]) {
  return tags.some((tag) => recommendationInterestTags.has(tag));
}

export function hasInterestOrNoteMatch(matchedTags: readonly string[], noteMatch: boolean) {
  return noteMatch || hasHobbyOrLifestyleInterest(matchedTags);
}

export function hobbyMappedTags(tags: readonly string[]) {
  const mappedTags = new Set<string>();
  for (const hobby of tags) {
    const mapping = hobbyFilterMappings[tagName(hobby, 'el')];
    if (!mapping) continue;
    for (const label of [...mapping.lifestyle, ...mapping.style]) {
      const tag = filterTagsByGreekLabel.get(label);
      if (!tag) throw new Error(`Unknown hobby filter mapping: "${label}".`);
      mappedTags.add(tag);
    }
  }
  return [...mappedTags];
}

export function profileTagsWithHobbyMappings(tags: readonly string[]) {
  return [...new Set([...tags, ...hobbyMappedTags(tags)])];
}
