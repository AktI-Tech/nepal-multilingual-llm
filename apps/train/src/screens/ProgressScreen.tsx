import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { sortedItems } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

export function ProgressScreen(_props: Props) {
  const { progress, clips, varietyId } = useSession();
  const items = sortedItems();
  const practiced = new Set(progress.practicedItemIds);
  const rate =
    progress.quizAttempts === 0
      ? '—'
      : `${Math.round((progress.quizCorrect / progress.quizAttempts) * 100)}%`;

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Chip label={`Variety: ${varietyId}`} />
      <Title>Your progress</Title>
      <Subtitle>Local only — not synced to the cloud yet.</Subtitle>
      <Card>
        <Body>Cards practiced: {practiced.size} / {items.length}</Body>
        <Body>
          Quiz: {progress.quizCorrect} correct of {progress.quizAttempts} (
          {rate})
        </Body>
        <Body>Recordings in queue: {clips.length}</Body>
        <Body>
          By mode:{' '}
          {(['self', 'guardian', 'respeak', 'teach', 'story'] as const)
            .map((m) => `${m}=${clips.filter((c) => c.mode === m).length}`)
            .join(' · ')}
        </Body>
      </Card>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.ne}>{item.meaning.ne}</Text>
            <Text style={styles.en}>{item.meaning.en}</Text>
            <Text
              style={[
                styles.badge,
                practiced.has(item.id) ? styles.done : styles.todo,
              ]}
            >
              {practiced.has(item.id) ? 'Practiced' : 'Not yet'}
            </Text>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  ne: { fontWeight: '700', fontSize: 17, color: colors.ink },
  en: { color: colors.muted, marginTop: 2 },
  badge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  done: { backgroundColor: colors.chip, color: colors.primaryDark },
  todo: { backgroundColor: '#E7E5E4', color: colors.muted },
});
