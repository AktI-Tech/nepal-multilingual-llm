import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { BigButton, Body, Card, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { useRecorder } from '../hooks/useRecorder';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Queue'>;

export function QueueScreen(_props: Props) {
  const { clips, clearClips, removeClip } = useSession();
  const { play } = useRecorder();

  const onClear = () => {
    Alert.alert(
      'Clear local queue?',
      'This removes clip metadata from this device. Audio files may remain in app cache until the OS cleans them.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            void clearClips();
          },
        },
      ]
    );
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Upload queue</Title>
      <Subtitle>
        Saved on this device (survives app restarts). API upload and steward
        export to Hugging Face come later — private clips never go public by
        default.
      </Subtitle>
      {clips.length > 0 ? (
        <BigButton label="Clear all" variant="danger" onPress={onClear} />
      ) : null}
      {clips.length === 0 ? (
        <Card>
          <Body>No recordings yet. Try Learn or Record with a guardian.</Body>
        </Card>
      ) : (
        <FlatList
          data={clips}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.mode}>{item.mode}</Text>
              <Text style={styles.meta}>license: {item.license}</Text>
              <Text style={styles.meta}>item: {item.itemId ?? '—'}</Text>
              <Text style={styles.meta}>{item.createdAt}</Text>
              <View style={styles.actions}>
                <Text
                  style={styles.action}
                  onPress={() => {
                    void play(item.uri);
                  }}
                >
                  Play
                </Text>
                <Text
                  style={[styles.action, styles.danger]}
                  onPress={() => {
                    void removeClip(item.id);
                  }}
                >
                  Remove
                </Text>
              </View>
            </View>
          )}
        />
      )}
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
  actions: { flexDirection: 'row', gap: 16, marginTop: spacing.sm },
  action: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  danger: { color: colors.danger },
});
