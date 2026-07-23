import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, Subtitle, Title } from '../components/ui';
import { DEMO_ITEMS } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Learn'>;

export function LearnScreen({ navigation }: Props) {
  const items = [...DEMO_ITEMS].sort((a, b) => a.sort_index - b.sort_index);

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Learn</Title>
      <Subtitle>
        Demo lesson — meanings in Nepali/English. Seed audio arrives with
        partner packs (or open HF packs later).
      </Subtitle>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        renderItem={({ item, index }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('LearnItem', { itemId: item.id, index })
            }
          >
            <View style={styles.num}>
              <Text style={styles.numText}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ne}>{item.meaning.ne}</Text>
              <Text style={styles.en}>{item.meaning.en}</Text>
            </View>
            <Text style={styles.chev}>›</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  num: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  numText: { fontWeight: '700', color: colors.primaryDark },
  ne: { fontSize: 18, fontWeight: '700', color: colors.ink },
  en: { fontSize: 14, color: colors.muted, marginTop: 2 },
  chev: { fontSize: 28, color: colors.muted, marginLeft: spacing.sm },
});
