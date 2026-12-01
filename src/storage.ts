import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Gift, Person, Purchase } from './domain';
import type { Language } from './i18n';

const STORAGE_KEY = 'birthday-gift-planner.v1';

export type AppData = {
  people: Person[];
  purchases: Purchase[];
  favorites: Gift[];
  language: Language;
};

export async function loadAppData(): Promise<AppData> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (!saved) return { people: [], purchases: [], favorites: [], language: 'el' };

  try {
    const parsed = JSON.parse(saved) as Partial<AppData>;
    return {
      people: Array.isArray(parsed.people) ? parsed.people : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      language: parsed.language === 'en' ? 'en' : 'el',
    };
  } catch {
    return { people: [], purchases: [], favorites: [], language: 'el' };
  }
}

export function saveAppData(data: AppData) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}