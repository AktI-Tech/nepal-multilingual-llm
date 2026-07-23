import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BigButton,
  Body,
  Card,
  Chip,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { HF_DATASETS } from '../config';
import { DEMO_TRACK } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { hydrated, operatorConsented, clips } = useSession();

  if (!hydrated) {
    return (
      <Screen style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loading}>Loading local session…</Text>
      </Screen>
    );
  }

  const go = (next: 'learn' | 'self' | 'guardian') => {
    if (!operatorConsented) {
      navigation.navigate('OperatorConsent', { next });
      return;
    }
    if (next === 'learn') navigation.navigate('Learn');
    if (next === 'self') navigation.navigate('SelfRecord', {});
    if (next === 'guardian') navigation.navigate('GuardianConsent');
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Chip label="Demo track · offline · queue persisted" />
        <Title>Nepal Oral Train</Title>
        <Subtitle>
          Practice mother-tongue phrases and record speech — including with a
          guardian. Open backbone by AKT Tech.
        </Subtitle>

        <Card>
          <Text style={styles.cardTitle}>{DEMO_TRACK.display_name.en}</Text>
          <Body>{DEMO_TRACK.display_name.ne}</Body>
          <Text style={styles.meta}>
            Family: {DEMO_TRACK.family} · Status: {DEMO_TRACK.status}
          </Text>
          <Text style={styles.meta}>
            Operator consent: {operatorConsented ? 'yes' : 'needed'} · Local
            clips: {clips.length}
          </Text>
        </Card>

        <BigButton label="Learn (demo lesson)" onPress={() => go('learn')} />
        <BigButton
          label="Record myself"
          variant="secondary"
          onPress={() => go('self')}
        />
        <BigButton
          label="Record with a guardian"
          variant="secondary"
          onPress={() => go('guardian')}
        />
        <BigButton
          label="Phrasebook"
          variant="ghost"
          onPress={() => navigation.navigate('Phrasebook')}
        />
        <BigButton
          label="Language origin"
          variant="ghost"
          onPress={() => navigation.navigate('Origin')}
        />
        <BigButton
          label={`Upload queue (${clips.length})`}
          variant="ghost"
          onPress={() => navigation.navigate('Queue')}
        />
        <BigButton
          label="About & datasets"
          variant="ghost"
          onPress={() => navigation.navigate('About')}
        />

        <View style={styles.foot}>
          <Text style={styles.meta}>
            HF org datasets (export later): {HF_DATASETS.demo},{' '}
            {HF_DATASETS.packsOpen}, {HF_DATASETS.speechResearch}. Private
            recordings stay on-device until you choose otherwise.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xl },
  center: { alignItems: 'center', justifyContent: 'center' },
  loading: { marginTop: spacing.md, color: colors.muted },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 4,
  },
  meta: { fontSize: 13, color: colors.muted, lineHeight: 18, marginTop: 4 },
  foot: { marginTop: spacing.md },
});
