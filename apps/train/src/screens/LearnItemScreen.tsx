import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { sortedItems } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'LearnItem'>;

export function LearnItemScreen({ navigation, route }: Props) {
  const items = sortedItems();
  const item = items.find((i) => i.id === route.params.itemId) ?? items[0];
  const index = route.params.index;
  const next = items[index + 1];
  const { markPracticed, progress } = useSession();
  const practiced = progress.practicedItemIds.includes(item.id);

  return (
    <Screen>
      <Chip
        label={`Card ${index + 1} of ${items.length}${practiced ? ' · practiced' : ''}`}
      />
      <Title>{item.meaning.ne}</Title>
      <Card>
        <Text style={styles.en}>{item.meaning.en}</Text>
        <Body>Provisional text: {item.provisional_text}</Body>
        <Body>Tags: {item.tags.join(', ')}</Body>
        <Body>
          No seed audio in the demo pack yet. In a real track you would hear a
          model speaker here, then record yourself.
        </Body>
      </Card>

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
