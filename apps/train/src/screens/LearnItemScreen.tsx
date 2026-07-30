import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Audio } from 'expo-av';
import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Title } from '../components/ui';
import { usePack } from '../context/PackContext';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'LearnItem'>;

export function LearnItemScreen({ navigation, route }: Props) {
  const { activeItems, audioUrlForItem } = usePack();
  const item =
    activeItems.find((i) => i.id === route.params.itemId) ?? activeItems[0];
  const index = route.params.index;
  const next = activeItems[index + 1];
  const { markPracticed, progress, apiKey } = useSession();
  const practiced = progress.practicedItemIds.includes(item.id);
  const [playError, setPlayError] = useState<string | null>(null);

  const playSeed = async () => {
    setPlayError(null);
    const url = audioUrlForItem(item);
    if (!url) {
      setPlayError('No seed audio for this card.');
      return;
    }
    try {
      const headers: Record<string, string> = {};
      if (apiKey) headers['X-API-Key'] = apiKey;
      // expo-av can play remote URIs; if API key required, fetch as local may fail —
      // try direct URI first (open local dev has no key).
      const { sound } = await Audio.Sound.createAsync(
        { uri: url, headers },
        { shouldPlay: true }
      );
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          void sound.unloadAsync();
        }
      });
    } catch (e) {
      setPlayError(e instanceof Error ? e.message : 'Playback failed');
    }
  };

  return (
    <Screen>
      <Chip
        label={`Card ${index + 1} of ${activeItems.length}${
          practiced ? ' · practiced' : ''
        }${item.source === 'remote' ? ' · remote pack' : ''}`}
      />
      <Title>{item.meaning.ne}</Title>
      <Card>
        <Text style={styles.en}>{item.meaning.en}</Text>
        <Body>Provisional text: {item.provisional_text}</Body>
        <Body>Tags: {item.tags.join(', ') || '—'}</Body>
        {playError ? (
          <Text style={{ color: colors.danger }}>{playError}</Text>
        ) : null}
      </Card>

      {item.seed_audio_clip_id ? (
        <BigButton label="Play seed audio" onPress={() => void playSeed()} />
      ) : (
        <Body>No seed audio yet (demo pack or unpromoted item).</Body>
      )}

      <BigButton
        label="Mark practiced"
        variant="secondary"
        onPress={() => {
          void markPracticed(item.id);
        }}
      />
      <BigButton
        label="Speak this (record myself)"
        onPress={() => navigation.navigate('SelfRecord', { itemId: item.id })}
      />
      <BigButton
        label="Ask a guardian to say this"
        variant="secondary"
        onPress={() =>
          navigation.navigate('GuardianConsent', { after: 'record' })
        }
      />
      {next ? (
        <BigButton
          label="Next card"
          variant="ghost"
          onPress={() =>
            navigation.replace('LearnItem', {
              itemId: next.id,
              index: index + 1,
            })
          }
        />
      ) : (
        <BigButton
          label="Back to lesson list"
          variant="ghost"
          onPress={() => navigation.navigate('Learn')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  en: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
});
