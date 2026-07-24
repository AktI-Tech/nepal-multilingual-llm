import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { DEMO_TRACK } from '../data/demoPack';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen(_props: Props) {
  const { varietyId, setVarietyId, progress, clips } = useSession();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <Chip label="Saved on device" />
        <Title>Profile</Title>
        <Subtitle>
          Choose the variety/dialect you are practicing or documenting. Almost
          distinct lects should not be flattened into one label.
        </Subtitle>
        <Card>
          <Body>Track: {DEMO_TRACK.display_name.en}</Body>
          <Body>
            Progress: {progress.practicedItemIds.length} cards · quiz{' '}
            {progress.quizCorrect}/{progress.quizAttempts} · clips {clips.length}
          </Body>
        </Card>
        <Title>Variety</Title>
        {DEMO_TRACK.varieties.map((v) => (
          <View key={v.id} style={styles.row}>
            <BigButton
              label={
                varietyId === v.id ? `✓ ${v.label}` : v.label
              }
              variant={varietyId === v.id ? 'primary' : 'secondary'}
              onPress={() => {
                void setVarietyId(v.id);
              }}
            />
            {v.notes ? <Text style={styles.note}>{v.notes}</Text> : null}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: spacing.sm },
  note: { color: colors.muted, fontSize: 13, marginTop: -4, marginBottom: 8 },
});
