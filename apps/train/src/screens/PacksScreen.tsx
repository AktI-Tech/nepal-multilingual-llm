import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BigButton, Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { usePack } from '../context/PackContext';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Packs'>;

export function PacksScreen({ navigation }: Props) {
  const { apiBaseUrl } = useSession();
  const {
    packLabel,
    remotePack,
    remotePackList,
    refreshPackList,
    loadRemotePack,
    useDemoPack,
  } = usePack();
  const [busy, setBusy] = useState(false);

  const onRefresh = async () => {
    setBusy(true);
    try {
      await refreshPackList();
    } catch (e) {
      Alert.alert(
        'Could not list packs',
        e instanceof Error
          ? e.message
          : 'Is the API running? Check Queue → API URL.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Chip label={`Active: ${packLabel}`} />
      <Title>Practice packs</Title>
      <Subtitle>
        Load a partner-published pack from the API (promoted approved clips).
        API: {apiBaseUrl}
      </Subtitle>
      <Card>
        <Body>
          {remotePack
            ? `Using remote pack ${remotePack.org_id}/${remotePack.id} (${remotePack.items.length} items).`
            : 'Using built-in demo pack (no seed audio).'}
        </Body>
      </Card>
      <BigButton
        label={busy ? 'Loading…' : 'Refresh pack list'}
        onPress={() => void onRefresh()}
        disabled={busy}
      />
      <BigButton
        label="Use demo pack"
        variant="secondary"
        onPress={() => {
          void useDemoPack();
        }}
      />
      {busy ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 8 }} />
      ) : null}
      <FlatList
        data={remotePackList}
        keyExtractor={(p) => `${p.org_id}/${p.id}`}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        ListEmptyComponent={
          <Body>
            No packs listed yet. In /admin, approve a clip → Promote + publish,
            then refresh here.
          </Body>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.org_id}/{item.id} · v{item.version} · {item.item_count} items
              {item.published ? ' · published' : ' · draft'}
            </Text>
            <BigButton
              label="Load into Learn"
              onPress={() => {
                void (async () => {
                  setBusy(true);
                  try {
                    await loadRemotePack(item.org_id, item.id);
                    navigation.navigate('Learn');
                  } catch (e) {
                    Alert.alert(
                      'Load failed',
                      e instanceof Error ? e.message : 'Unknown error'
                    );
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            />
          </View>
        )}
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
  title: { fontWeight: '800', fontSize: 16, color: colors.ink },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4, marginBottom: 8 },
});
