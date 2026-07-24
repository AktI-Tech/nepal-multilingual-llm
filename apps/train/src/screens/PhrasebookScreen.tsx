import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Screen, Subtitle, Title } from '../components/ui';
import { sortedItems } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Phrasebook'>;

export function PhrasebookScreen(_props: Props) {
  const items = sortedItems();
  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Phrasebook</Title>
      <Subtitle>Offline list — provisional spellings labeled as demo.</Subtitle>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.ne}>{item.meaning.ne}</Text>
            <Text style={styles.en}>{item.meaning.en}</Text>
            <Text style={styles.prov}>{item.provisional_text}</Text>
            <Text style={styles.tags}>{item.tags.join(' · ')}</Text>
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
  ne: { fontSize: 18, fontWeight: '700', color: colors.ink },
  en: { fontSize: 15, color: colors.muted, marginTop: 2 },
  prov: { fontSize: 13, color: colors.accent, marginTop: 6 },
  tags: { fontSize: 12, color: colors.muted, marginTop: 4 },
});
