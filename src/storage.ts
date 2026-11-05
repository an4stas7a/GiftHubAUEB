import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Person, Purchase } from './domain';
import type { Language } from './i18n';

const STORAGE_KEY = 'birthday-gift-planner.v1';

export type AppData = {
  people: Person[];
  purchases: Purchase[];
  language: Language;
};

export async function loadAppData(): Promise<AppData> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (!saved) return { people: [], purchases: [], language: 'el' };

  try {
    const parsed = JSON.parse(saved) as Partial<AppData>;
    return {
      people: Array.isArray(parsed.people) ? parsed.people : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      language: parsed.language === 'en' ? 'en' : 'el',
    };
  } catch {
    return { people: [], purchases: [], language: 'el' };
  }
}

export function saveAppData(data: AppData) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}