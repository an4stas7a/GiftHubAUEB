import type { Language } from './i18n';
import type { scoreGiftsByEmbeddings } from './domain';

export type SemanticGiftRankerProps = {
  inputKey: string;
  language: Language;
  colors: {
    text: string;
    muted: string;
    warning: string;
  };
  onRanked: (key: string, results: ReturnType<typeof scoreGiftsByEmbeddings>) => void;
};
