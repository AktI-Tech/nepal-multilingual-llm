import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { usePack } from '../context/PackContext';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'>;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizScreen({ navigation }: Props) {
  const { activeItems } = usePack();
  const items = activeItems;
  const { recordQuizResult, markPracticed } = useSession();
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const current = items[index % Math.max(items.length, 1)];
  const options = useMemo(() => {
    if (!current) return [];
    const others = shuffle(items.filter((i) => i.id !== current.id)).slice(0, 2);
    return shuffle([current, ...others]);
  }, [current, items, index]);

  if (!items.length || !current) {
    return (
      <Screen>
        <Title>Meaning quiz</Title>
        <Body>No items in the active pack.</Body>
      </Screen>
    );
  }

  const pick = async (optionId: string) => {
    if (locked) return;
    setLocked(true);
    const ok = optionId === current.id;
    await recordQuizResult(ok);
    if (ok) await markPracticed(current.id);
    setFeedback(
      ok
        ? 'Correct — meaning matched.'
        : `Not quite. Answer was: ${current.meaning.ne} / ${current.meaning.en}`
    );
  };

  const next = () => {
    setFeedback(null);
    setLocked(false);
    setIndex((i) => i + 1);
  };

  return (
    <Screen>
      <Chip label={`Card ${index + 1}`} />
      <Title>Meaning quiz</Title>
      <Subtitle>
        Match the concept to Nepali/English. Seed audio appears on Learn cards
        after partners promote clips.
      </Subtitle>
      <Card>
        <Text style={styles.prompt}>What is this concept?</Text>
        <Text style={styles.concept}>{current.provisional_text}</Text>
        <Body>
          Think of the mother-tongue word, then pick the meaning.
        </Body>
      </Card>
      {options.map((opt) => (
        <BigButton
          key={opt.id}
          label={`${opt.meaning.ne} · ${opt.meaning.en}`}
          variant="secondary"
          disabled={locked}
          onPress={() => {
            void pick(opt.id);
          }}
        />
      ))}
      {feedback ? (
        <Card>
          <Text
            style={{
              color: feedback.startsWith('Correct')
                ? colors.success
                : colors.danger,
              fontWeight: '700',
            }}
          >
            {feedback}
          </Text>
        </Card>
      ) : null}
      {locked ? <BigButton label="Next" onPress={next} /> : null}
      <BigButton
        label="Speak this (record)"
        variant="ghost"
        onPress={() =>
          navigation.navigate('SelfRecord', { itemId: current.id })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  prompt: { color: colors.muted, marginBottom: spacing.sm },
  concept: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
});
