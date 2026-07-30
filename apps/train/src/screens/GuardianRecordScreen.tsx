import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { usePack } from '../context/PackContext';
import { DEMO_TRACK } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import { useRecorder } from '../hooks/useRecorder';
import { colors } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'GuardianRecord'>;

export function GuardianRecordScreen({ navigation }: Props) {
  const { activeItems } = usePack();
  const items = activeItems;
  const { speakerConsented, speakerLicense, addClip } = useSession();
  const { isRecording, lastUri, error, start, stop, play } = useRecorder();
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const item = items[index] ?? items[0];

  if (!speakerConsented) {
    return (
      <Screen>
        <Title>Consent required</Title>
        <BigButton
          label="Back to guardian consent"
          onPress={() =>
            navigation.replace('GuardianConsent', { after: 'record' })
          }
        />
      </Screen>
    );
  }

  const save = async () => {
    let uri = lastUri;
    if (isRecording) uri = await stop();
    if (!uri) return;
    await addClip({
      trackId: DEMO_TRACK.id,
      itemId: item.id,
      mode: 'guardian',
      uri,
      license: speakerLicense,
    });
    setSaved(true);
  };

  return (
    <Screen>
      <Chip label={`Speaker license: ${speakerLicense}`} />
      <Title>Guardian session</Title>
      <Subtitle>
        Ask them to say the mother-tongue word/phrase for the meaning below.
      </Subtitle>
      <Card>
        <Body>
          {item.meaning.ne} · {item.meaning.en}
        </Body>
        <Body>
          Prompt {index + 1} of {items.length}
        </Body>
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        {saved ? (
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            Clip saved to local queue.
          </Text>
        ) : null}
      </Card>

      {!isRecording ? (
        <BigButton label="Start recording" onPress={() => { setSaved(false); start(); }} />
      ) : (
        <BigButton label="Stop" variant="danger" onPress={stop} />
      )}
      {lastUri ? (
        <>
          <BigButton label="Play back" variant="secondary" onPress={() => play(lastUri)} />
          <BigButton label="Save clip" onPress={save} />
        </>
      ) : null}
      <BigButton
        label="Next prompt"
        variant="secondary"
        onPress={() => {
          setIndex((i) => Math.min(i + 1, items.length - 1));
          setSaved(false);
        }}
      />
      <BigButton
        label="End session"
        variant="ghost"
        onPress={() => navigation.popToTop()}
      />
    </Screen>
  );
}
