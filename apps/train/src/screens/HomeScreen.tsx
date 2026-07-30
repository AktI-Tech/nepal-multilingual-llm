import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BigButton,
  Body,
  Card,
  Chip,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { APP_VERSION } from '../config';
import { usePack } from '../context/PackContext';
import { DEMO_TRACK } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type NextKey =
  | 'learn'
  | 'self'
  | 'guardian'
  | 'quiz'
  | 'contribute'
  | 'respeak'
  | 'teach'
  | 'story';

export function HomeScreen({ navigation }: Props) {
  const {
    hydrated,
    operatorConsented,
    clips,
    progress,
    varietyId,
    pendingUploadCount,
  } = useSession();
  const { activeItems, packLabel } = usePack();
  const total = activeItems.length;

  if (!hydrated) {
    return (
      <Screen style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loading}>Loading local session…</Text>
      </Screen>
    );
  }

  const go = (next: NextKey) => {
    if (!operatorConsented) {
      navigation.navigate('OperatorConsent', { next });
      return;
    }
    switch (next) {
      case 'learn':
        navigation.navigate('Learn');
        break;
      case 'self':
        navigation.navigate('SelfRecord', {});
        break;
      case 'guardian':
        navigation.navigate('GuardianConsent', { after: 'record' });
        break;
      case 'quiz':
        navigation.navigate('Quiz');
        break;
      case 'contribute':
        navigation.navigate('Contribute');
        break;
      case 'respeak':
        navigation.navigate('Respeak');
        break;
      case 'teach':
        navigation.navigate('Teach');
        break;
      case 'story':
        navigation.navigate('GuardianConsent', { after: 'story' });
        break;
    }
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Chip label={`v${APP_VERSION} · demo · offline`} />
        <Title>Nepal Oral Train</Title>
        <Subtitle>
          Practice · contribute · record with guardians. Private by default.
        </Subtitle>

        <Card>
          <Text style={styles.cardTitle}>{DEMO_TRACK.display_name.en}</Text>
          <Body>{DEMO_TRACK.display_name.ne}</Body>
          <Text style={styles.meta}>Pack: {packLabel}</Text>
          <Text style={styles.meta}>Variety: {varietyId}</Text>
          <Text style={styles.meta}>
            Practiced {progress.practicedItemIds.length}/{total} · quiz{' '}
            {progress.quizCorrect}/{progress.quizAttempts} · clips {clips.length}
            {pendingUploadCount > 0
              ? ` · ${pendingUploadCount} to upload`
              : ''}
          </Text>
          <Text style={styles.meta}>
            Consent: {operatorConsented ? 'operator OK' : 'needed'}
          </Text>
        </Card>

        <Text style={styles.section}>Learn</Text>
        <BigButton label="Lesson cards" onPress={() => go('learn')} />
        <BigButton
          label="Meaning quiz"
          variant="secondary"
          onPress={() => go('quiz')}
        />
        <BigButton
          label="Practice packs (API)"
          variant="secondary"
          onPress={() => navigation.navigate('Packs')}
        />

        <Text style={styles.section}>Contribute</Text>
        <BigButton
          label="Contribute hub"
          onPress={() => go('contribute')}
        />
        <BigButton
          label="Record with a guardian"
          variant="secondary"
          onPress={() => go('guardian')}
        />

        <Text style={styles.section}>Library</Text>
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
          label="Progress"
          variant="ghost"
          onPress={() => navigation.navigate('Progress')}
        />
        <BigButton
          label={`Queue (${clips.length}${
            pendingUploadCount ? ` · ${pendingUploadCount} pending` : ''
          })`}
          variant="ghost"
          onPress={() => navigation.navigate('Queue')}
        />
        <BigButton
          label="Profile / variety"
          variant="ghost"
          onPress={() => navigation.navigate('Profile')}
        />
        <BigButton
          label="About & datasets"
          variant="ghost"
          onPress={() => navigation.navigate('About')}
        />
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
  section: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontWeight: '800',
    color: colors.primaryDark,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
