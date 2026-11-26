import { Text, View } from 'react-native';
import { t } from './i18n';
import type { SemanticGiftRankerProps } from './semanticGiftRanker.types';

export function SemanticGiftRanker({ language, colors }: SemanticGiftRankerProps) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{t(language, 'semanticNativeOnly')}</Text>
    </View>
  );
}
