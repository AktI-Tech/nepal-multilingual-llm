import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { DEMO_TRACK } from '../data/demoPack';
import { useRecorder } from '../hooks/useRecorder';
import { colors, spacing } from '../theme';
import type { LocalClip, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Respeak'>;

export function RespeakScreen(_props: Props) {
  const { clips, addClip } = useSession();
  const sources = useMemo(
    () => clips.filter((c) => c.mode !== 'respeak'),
    [clips]
  );
  const [source, setSource] = useState<LocalClip | null>(null);
  const { isRecording, lastUri, error, start, stop, play } = useRecorder();
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (!source) return;
    let uri = lastUri;
    if (isRecording) uri = await stop();
    if (!uri) return;
    await addClip({
      trackId: DEMO_TRACK.id,
      itemId: source.itemId,
      mode: 'respeak',
      uri,
      license: source.license,
      sourceClipId: source.id,
      note: 'respeak',
    });
    setSaved(true);
  };

  if (!source) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <Title>Respeak</Title>
        <Subtitle>
          Play an earlier clip, then record a clearer/slower version — helpful
          for future ASR.
        </Subtitle>
        {sources.length === 0 ? (
          <Card>
            <Body>No source clips yet. Record yourself or a guardian first.</Body>
          </Card>
        ) : (
          <FlatList
            data={sources}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ paddingBottom: spacing.xl }}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.mode}>{item.mode}</Text>
                <Text style={styles.meta}>{item.createdAt}</Text>
                <Text style={styles.meta}>license: {item.license}</Text>
                <BigButton
                  label="Choose"
                  onPress={() => {
                    setSource(item);
                    setSaved(false);
                  }}
                />
              </View>
            )}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      <Chip label={`Source ${source.mode}`} />
      <Title>Respeak this clip</Title>
      <Card>
        <Body>Listen, then record a clear restatement.</Body>
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        {saved ? (
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            Respeak saved to queue.
          </Text>
        ) : null}
      </Card>
      <BigButton
        label="Play source"
        variant="secondary"
        onPress={() => {
          void play(source.uri);
        }}
      />
      {!isRecording ? (
        <BigButton
          label="Start respeak recording"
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
            label="Play my respeak"
            variant="secondary"
            onPress={() => {
              void play(lastUri);
            }}
          />
          <BigButton label="Save respeak" onPress={() => void save()} />
        </>
      ) : null}
      <BigButton
        label="Pick another source"
        variant="ghost"
        onPress={() => setSource(null)}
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
  mode: { fontWeight: '800', color: colors.primaryDark, fontSize: 16 },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
});
