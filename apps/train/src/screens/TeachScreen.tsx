import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { DEMO_TRACK } from '../data/demoPack';
import { useRecorder } from '../hooks/useRecorder';
import { colors, spacing } from '../theme';
import type { LicenseChoice, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Teach'>;

export function TeachScreen(_props: Props) {
  const { addClip } = useSession();
  const { isRecording, lastUri, error, start, stop, play } = useRecorder();
  const [meaningNe, setMeaningNe] = useState('');
  const [meaningEn, setMeaningEn] = useState('');
  const [license, setLicense] = useState<LicenseChoice>('private');
  const [saved, setSaved] = useState(false);

  const save = async () => {
    let uri = lastUri;
    if (isRecording) uri = await stop();
    if (!uri) return;
    const note = `teach|ne=${meaningNe.trim()}|en=${meaningEn.trim()}`;
    await addClip({
      trackId: DEMO_TRACK.id,
      itemId: null,
      mode: 'teach',
      uri,
      license,
      note,
    });
    setSaved(true);
  };

  return (
    <Screen>
      <Chip label={`License: ${license}`} />
      <Title>Teach a phrase</Title>
      <Subtitle>
        Propose a new card for the community pack. Record the mother-tongue
        form and give meanings in Nepali/English.
      </Subtitle>
      <Card>
        <Body>Meaning (Nepali)</Body>
        <TextInput
          style={styles.input}
          value={meaningNe}
          onChangeText={setMeaningNe}
          placeholder="जस्तै: पानी"
          placeholderTextColor={colors.muted}
        />
        <Body>Meaning (English)</Body>
        <TextInput
          style={styles.input}
          value={meaningEn}
          onChangeText={setMeaningEn}
          placeholder="e.g. water"
          placeholderTextColor={colors.muted}
        />
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        {saved ? (
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            Teaching clip saved. A steward can promote it later.
          </Text>
        ) : null}
      </Card>
      {!isRecording ? (
        <BigButton
          label="Record mother-tongue form"
          onPress={() => {
            setSaved(false);
            void start();
          }}
        />
      ) : (
        <BigButton
          label="Stop"
          variant="danger"
          onPress={() => {
            void stop();
          }}
        />
      )}
      {lastUri ? (
        <>
          <BigButton
            label="Play back"
            variant="secondary"
            onPress={() => void play(lastUri)}
          />
          <BigButton
            label="Save to queue"
            onPress={() => void save()}
            disabled={!meaningEn.trim() && !meaningNe.trim()}
          />
        </>
      ) : null}
      <BigButton
        label="Private"
        variant={license === 'private' ? 'primary' : 'secondary'}
        onPress={() => setLicense('private')}
      />
      <BigButton
        label="Research"
        variant={license === 'research' ? 'primary' : 'secondary'}
        onPress={() => setLicense('research')}
      />
      <BigButton
        label="Open"
        variant={license === 'open' ? 'primary' : 'secondary'}
        onPress={() => setLicense('open')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: '#fff',
    color: colors.ink,
    fontSize: 16,
  },
});
