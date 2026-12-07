import AsyncStorage from '@react-native-async-storage/async-storage';
import { removeUnavailableLifestyleTags, type FavoritesByProfile, type Person, type Purchase } from './domain';
import type { Language } from './i18n';

const STORAGE_KEY = 'birthday-gift-planner.v1';

export type AppData = {
  people: Person[];
  purchases: Purchase[];
  favoritesByProfile: FavoritesByProfile;
  language: Language;
};

export async function loadAppData(): Promise<AppData> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (!saved) return { people: [], purchases: [], favoritesByProfile: {}, language: 'el' };

  try {
    const parsed = JSON.parse(saved) as Partial<AppData>;
    const savedFavorites = parsed.favoritesByProfile;
    return {
      people: Array.isArray(parsed.people)
        ? parsed.people.map((person) => ({ ...person, tags: removeUnavailableLifestyleTags(person.tags) }))
        : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      favoritesByProfile: savedFavorites && typeof savedFavorites === 'object' && !Array.isArray(savedFavorites)
        ? Object.fromEntries(Object.entries(savedFavorites).filter(([, gifts]) => Array.isArray(gifts)))
        : {},
      language: parsed.language === 'en' ? 'en' : 'el',
    };
  } catch {
    return { people: [], purchases: [], favoritesByProfile: {}, language: 'el' };
  }
}

export function saveAppData(data: AppData) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}