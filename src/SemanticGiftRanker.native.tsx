import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  giftEmbeddingText,
  parseSemanticRecommendationKey,
  personEmbeddingText,
  scoreGiftsByEmbeddings,
} from './domain';
import { t } from './i18n';
import type { SemanticGiftRankerProps } from './semanticGiftRanker.types';

type ExecuTorchRuntime = typeof import('react-native-executorch');

export function SemanticGiftRanker({
  inputKey,
  language,
  colors,
  onRanked,
}: SemanticGiftRankerProps) {
  const [runtime, setRuntime] = useState<ExecuTorchRuntime | null>(null);
  const [runtimeError, setRuntimeError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    void import('react-native-executorch')
      .then((loadedRuntime) => {
        loadedRuntime.setTelemetryEnabled(false);
        if (active) setRuntime(() => loadedRuntime);
      })
      .catch((error: unknown) => {
        if (active) setRuntimeError(error instanceof Error ? error : new Error(String(error)));
      });
    return () => {
      active = false;
    };
  }, []);

  if (runtimeError) {
    return <StatusMessage
      message={t(language, 'semanticModelError', { error: runtimeError.message })}
      color={colors.warning}
    />;
  }
  if (!runtime) {
    return <StatusMessage
      message={t(language, 'semanticModelLoading', { progress: 0 })}
      color={colors.muted}
    />;
  }

  return (
    <LoadedSemanticRanker
      runtime={runtime}
      inputKey={inputKey}
      language={language}
      colors={colors}
      onRanked={onRanked}
    />
  );
}

function StatusMessage({ message, color }: { message: string; color: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
      <Text style={{ color, fontSize: 12 }}>{message}</Text>
    </View>
  );
}

function LoadedSemanticRanker({
  runtime,
  inputKey,
  language,
  colors,
  onRanked,
}: SemanticGiftRankerProps & { runtime: ExecuTorchRuntime }) {
  const useTextEmbedder = runtime.useTextEmbedder;
  const { isReady, downloadProgress, error: modelError, embed } = useTextEmbedder(
    runtime.models.textEmbeddings.DISTILUSE_BASE_MULTILINGUAL_CASED_V2.DEFAULT,
  );
  const [inferenceError, setInferenceError] = useState<{ key: string; error: Error } | null>(null);
  const [completedKey, setCompletedKey] = useState('');

  useEffect(() => {
    if (!isReady || !embed) return;
    let active = true;

    void (async () => {
      try {
        const { person, gifts, purchases } = parseSemanticRecommendationKey(inputKey);
        const profileEmbedding = await embed(personEmbeddingText(person));
        const giftEmbeddings = new Map<string, Float32Array>();
        for (const gift of gifts) {
          if (!active) return;
          giftEmbeddings.set(gift.id, await embed(giftEmbeddingText(gift)));
        }
        const results = scoreGiftsByEmbeddings(person, gifts, purchases, profileEmbedding, giftEmbeddings);
        if (active) {
          onRanked(inputKey, results);
          setCompletedKey(inputKey);
        }
      } catch (error) {
        if (active) {
          setInferenceError({
            key: inputKey,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [embed, inputKey, isReady, onRanked]);

  const error = (inferenceError?.key === inputKey ? inferenceError.error : null) ?? modelError;
  const message = error
    ? t(language, 'semanticModelError', { error: error.message })
    : !isReady
      ? t(language, 'semanticModelLoading', { progress: Math.round(downloadProgress) })
      : completedKey === inputKey
        ? t(language, 'semanticModelActive')
        : t(language, 'semanticModelRanking');

  return <StatusMessage message={message} color={error ? colors.warning : colors.muted} />;
}
