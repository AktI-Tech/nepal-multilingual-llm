import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { checkHealth } from '../api/client';
import { BigButton, Body, Card, Screen, Subtitle, Title } from '../components/ui';
import { useSession } from '../context/SessionContext';
import { useRecorder } from '../hooks/useRecorder';
import { colors, spacing } from '../theme';
import type { LocalClip, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Queue'>;

function statusColor(status: LocalClip['uploadStatus']) {
  switch (status) {
    case 'uploaded':
      return colors.success;
    case 'failed':
      return colors.danger;
    case 'uploading':
      return colors.accent;
    default:
      return colors.muted;
  }
}

export function QueueScreen(_props: Props) {
  const {
    clips,
    clearClips,
    removeClip,
    exportQueuePayload,
    uploadOne,
    uploadPending,
    pendingUploadCount,
    apiBaseUrl,
    apiKey,
    setApiBaseUrl,
    setApiKey,
  } = useSession();
  const { play } = useRecorder();
  const [busy, setBusy] = useState(false);
  const [urlDraft, setUrlDraft] = useState(apiBaseUrl);
  const [keyDraft, setKeyDraft] = useState(apiKey);
  const [healthMsg, setHealthMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setUrlDraft(apiBaseUrl);
    setKeyDraft(apiKey);
  }, [apiBaseUrl, apiKey]);

  const onClear = () => {
    Alert.alert(
      'Clear local queue?',
      'This removes clip metadata from this device.',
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

  const onExport = async () => {
    const payload = exportQueuePayload();
    try {
      await Share.share({
        message: payload,
        title: 'Nepal Oral Train queue export',
      });
    } catch {
      Alert.alert('Export failed', 'Could not open the system share sheet.');
    }
  };

  const saveApi = async () => {
    await setApiBaseUrl(urlDraft);
    await setApiKey(keyDraft);
    setHealthMsg('Saved API settings.');
  };

  const onPing = async () => {
    setBusy(true);
    setHealthMsg(null);
    try {
      await setApiBaseUrl(urlDraft);
      await setApiKey(keyDraft);
      const h = await checkHealth(urlDraft.trim().replace(/\/+$/, ''), keyDraft || undefined);
      setHealthMsg(
        `OK · API v${h.version} · ${h.clip_count} clips on server`
      );
    } catch (e) {
      setHealthMsg(e instanceof Error ? e.message : 'Unreachable');
    } finally {
      setBusy(false);
    }
  };

  const onUploadAll = async () => {
    if (pendingUploadCount === 0) {
      Alert.alert('Nothing to upload', 'All clips are already uploaded.');
      return;
    }
    setBusy(true);
    try {
      await setApiBaseUrl(urlDraft);
      await setApiKey(keyDraft);
      const { ok, failed } = await uploadPending();
      Alert.alert(
        'Upload finished',
        `Uploaded: ${ok}\nFailed: ${failed}${
          failed
            ? '\n\nTip: use your PC LAN IP (not 127.0.0.1) when testing on a phone.'
            : ''
        }`
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Upload queue</Title>
      <Subtitle>
        Pending uploads retry when you tap Upload. Use your computer’s LAN IP
        for a physical phone (e.g. http://192.168.1.10:8000).
      </Subtitle>

      <Card>
        <Body>API base URL</Body>
        <TextInput
          style={styles.input}
          value={urlDraft}
          onChangeText={setUrlDraft}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="http://192.168.x.x:8000"
          placeholderTextColor={colors.muted}
        />
        <Body>API key (optional)</Body>
        <TextInput
          style={styles.input}
          value={keyDraft}
          onChangeText={setKeyDraft}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          placeholder="empty = open local dev"
          placeholderTextColor={colors.muted}
        />
        {healthMsg ? <Text style={styles.health}>{healthMsg}</Text> : null}
        <BigButton
          label="Save API settings"
          variant="secondary"
          onPress={() => void saveApi()}
        />
        <BigButton
          label={busy ? 'Working…' : 'Ping server'}
          variant="ghost"
          onPress={() => void onPing()}
          disabled={busy}
        />
      </Card>

      {busy ? (
        <ActivityIndicator color={colors.primary} style={{ marginBottom: 8 }} />
      ) : null}

      {clips.length > 0 ? (
        <>
          <BigButton
            label={`Upload pending (${pendingUploadCount})`}
            onPress={() => void onUploadAll()}
            disabled={busy || pendingUploadCount === 0}
          />
          <BigButton
            label="Export queue (JSON)"
            variant="secondary"
            onPress={() => void onExport()}
          />
          <BigButton label="Clear all" variant="danger" onPress={onClear} />
        </>
      ) : null}

      {clips.length === 0 ? (
        <Card>
          <Body>
            No recordings yet. Record something, then upload to the local API.
          </Body>
        </Card>
      ) : (
        <FlatList
          data={clips}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.mode}>{item.mode}</Text>
              <Text
                style={[
                  styles.status,
                  { color: statusColor(item.uploadStatus) },
                ]}
              >
                {(item.uploadStatus ?? 'pending').toUpperCase()}
                {item.serverId ? ` · ${item.serverId.slice(0, 8)}…` : ''}
              </Text>
              <Text style={styles.meta}>license: {item.license}</Text>
              <Text style={styles.meta}>
                variety: {item.varietyId ?? '—'} · item: {item.itemId ?? '—'}
              </Text>
              {item.uploadError ? (
                <Text style={styles.err} numberOfLines={3}>
                  {item.uploadError}
                </Text>
              ) : null}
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
                {item.uploadStatus !== 'uploaded' ? (
                  <Text
                    style={styles.action}
                    onPress={() => {
                      void (async () => {
                        setBusy(true);
                        try {
                          await uploadOne(item.id);
                        } catch (e) {
                          Alert.alert(
                            'Upload failed',
                            e instanceof Error ? e.message : 'Unknown error'
                          );
                        } finally {
                          setBusy(false);
                        }
                      })();
                    }}
                  >
                    Retry
                  </Text>
                ) : null}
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    backgroundColor: '#fff',
    color: colors.ink,
    fontSize: 15,
  },
  health: {
    color: colors.primaryDark,
    fontWeight: '600',
    marginBottom: spacing.sm,
    fontSize: 13,
  },
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  mode: { fontWeight: '800', color: colors.primaryDark, fontSize: 16 },
  status: { fontWeight: '700', fontSize: 12, marginTop: 4 },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  err: { color: colors.danger, fontSize: 12, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 16, marginTop: spacing.sm },
  action: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  danger: { color: colors.danger },
});
