import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { usePack } from '../context/PackContext';
import { DEMO_TRACK } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import { useRecorder } from '../hooks/useRecorder';
import { colors } from '../theme';
import type { LicenseChoice, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SelfRecord'>;

export function SelfRecordScreen({ route }: Props) {
  const { activeItems } = usePack();
  const items = activeItems;
  const item = useMemo(
    () => items.find((i) => i.id === route.params.itemId) ?? items[0],
    [route.params.itemId, items]
  );
  const { addClip, markPracticed } = useSession();
  const { isRecording, lastUri, error, start, stop, play } = useRecorder();
  const [license, setLicense] = useState<LicenseChoice>('private');
  const [saved, setSaved] = useState(false);

  const save = async () => {
    let uri = lastUri;
    if (isRecording) uri = await stop();
    if (!uri) return;
    await addClip({
      trackId: DEMO_TRACK.id,
      itemId: item.id,
      mode: 'self',
      uri,
      license,
    });
    await markPracticed(item.id);
    setSaved(true);
  };

  return (
    <Screen>
      <Chip label={`License: ${license}`} />
      <Title>Record yourself</Title>
      <Subtitle>
        Say the mother-tongue form for: {item.meaning.ne} / {item.meaning.en}
      </Subtitle>
      <Card>
        <Body>
          Demo has no reference audio. Speak naturally. Default license is
          private (not uploaded to Hugging Face).
        </Body>
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        {saved ? (
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            Saved to local queue.
          </Text>
        ) : null}
      </Card>

      {!isRecording ? (
        <BigButton label="Start recording" onPress={start} />
      ) : (
        <BigButton label="Stop recording" variant="danger" onPress={stop} />
      )}
      {lastUri ? (
        <>
          <BigButton
            label="Play back"
            variant="secondary"
            onPress={() => play(lastUri)}
          />
          <BigButton label="Save to queue" onPress={save} />
        </>
      ) : null}

      <Body>Change license for this clip:</Body>
      <BigButton
        label="Private (default)"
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
