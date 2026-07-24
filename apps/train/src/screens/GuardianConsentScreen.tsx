import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { BigButton, Body, Card, Screen, Subtitle, Title } from '../components/ui';
import { CONSENT_SPEAKER_VERSION } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import { colors, spacing } from '../theme';
import type { LicenseChoice, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'GuardianConsent'>;

export function GuardianConsentScreen({ navigation, route }: Props) {
  const { grantSpeakerConsent, resetSpeakerConsent } = useSession();
  const after = route.params?.after ?? 'record';

  const agree = (license: LicenseChoice) => {
    grantSpeakerConsent(license);
    if (after === 'story') {
      navigation.replace('Story');
    } else {
      navigation.replace('GuardianRecord', { mode: 'guardian' });
    }
  };

  const refuse = () => {
    resetSpeakerConsent();
    navigation.popToTop();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <Text style={styles.pass}>
          Please give the phone to the person who will speak.
        </Text>
        <Title>Guardian / speaker consent</Title>
        <Subtitle>Version {CONSENT_SPEAKER_VERSION}</Subtitle>
        <Card>
          <Body>
            Someone wants to record your voice to help learn and keep a language
            alive.
          </Body>
          <Body>You can say no. Nothing bad happens if you refuse.</Body>
          <Body>
            If you agree, short words, phrases, or a short story may be
            recorded. You choose private (default), research, or open use.
          </Body>
          <Body>
            The young person only holds the phone. You decide.
          </Body>
        </Card>
        <BigButton label="I agree — Private" onPress={() => agree('private')} />
        <BigButton
          label="I agree — Research"
          variant="secondary"
          onPress={() => agree('research')}
        />
        <BigButton
          label="I agree — Open"
          variant="secondary"
          onPress={() => agree('open')}
        />
        <BigButton label="I do not agree" variant="danger" onPress={refuse} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pass: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.accent,
    marginBottom: spacing.md,
    lineHeight: 30,
  },
});
