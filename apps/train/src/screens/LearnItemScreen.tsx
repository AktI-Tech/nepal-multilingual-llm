import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Title } from '../components/ui';
import { DEMO_ITEMS } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'LearnItem'>;

export function LearnItemScreen({ navigation, route }: Props) {
  const items = [...DEMO_ITEMS].sort((a, b) => a.sort_index - b.sort_index);
  const item = items.find((i) => i.id === route.params.itemId) ?? items[0];
  const index = route.params.index;
  const next = items[index + 1];

  return (
    <Screen>
      <Chip label={`Card ${index + 1} of ${items.length}`} />
      <Title>{item.meaning.ne}</Title>
      <Card>
        <Text style={styles.en}>{item.meaning.en}</Text>
        <Body>Provisional text: {item.provisional_text}</Body>
        <Body>
          No seed audio in the demo pack yet. In a real track you would hear a
          model speaker here, then record yourself.
        </Body>
      </Card>

      <BigButton
        label="Speak this (record myself)"
        onPress={() => navigation.navigate('SelfRecord', { itemId: item.id })}
      />
      <BigButton
        label="Ask a guardian to say this"
        variant="secondary"
        onPress={() => navigation.navigate('GuardianConsent')}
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
