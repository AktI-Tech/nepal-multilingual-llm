import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { DEMO_TRACK, STORY_PROMPTS } from '../data/demoPack';
import { useRecorder } from '../hooks/useRecorder';
import { colors } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>;

export function StoryScreen({ navigation }: Props) {
  const { speakerConsented, speakerLicense, addClip } = useSession();
  const [index, setIndex] = useState(0);
  const prompt = STORY_PROMPTS[index] ?? STORY_PROMPTS[0];
  const { isRecording, lastUri, error, start, stop, play } = useRecorder();
  const [saved, setSaved] = useState(false);

  if (!speakerConsented) {
    return (
      <Screen>
        <Title>Guardian consent required</Title>
        <BigButton
          label="Open guardian consent"
          onPress={() =>
            navigation.replace('GuardianConsent', { after: 'story' })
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
      itemId: null,
      mode: 'story',
      uri,
      license: speakerLicense,
      note: `story|${prompt.id}`,
    });
    setSaved(true);
  };

  return (
    <Screen>
      <Chip label={`Speaker license: ${speakerLicense}`} />
      <Title>Guardian story</Title>
      <Subtitle>
        Default private. Pass the phone only after consent. Do not pressure
        elders.
      </Subtitle>
      <Card>
        <Body>
          {prompt.title_ne} · {prompt.title_en}
        </Body>
        <Body>{prompt.prompt_ne}</Body>
        <Body>{prompt.prompt_en}</Body>
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        {saved ? (
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            Story clip saved to queue.
          </Text>
        ) : null}
      </Card>
      {!isRecording ? (
        <BigButton
          label="Start recording"
          onPress={() => {
            setSaved(false);
            void start();
          }}
        />
      ) : (
        <BigButton
          label="Stop"
          variant="danger"
          onPress={() => void stop()}
        />
      )}
      {lastUri ? (
        <>
          <BigButton
            label="Play back"
            variant="secondary"
            onPress={() => void play(lastUri)}
          />
          <BigButton label="Save clip" onPress={() => void save()} />
        </>
      ) : null}
      <BigButton
        label="Next story prompt"
        variant="secondary"
        onPress={() => {
          setIndex((i) => (i + 1) % STORY_PROMPTS.length);
          setSaved(false);
        }}
      />
      <BigButton
        label="Done"
        variant="ghost"
        onPress={() => navigation.popToTop()}
      />
    </Screen>
  );
}
