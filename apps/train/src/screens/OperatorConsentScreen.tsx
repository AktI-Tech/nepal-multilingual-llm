import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView } from 'react-native';
import { BigButton, Body, Card, Screen, Subtitle, Title } from '../components/ui';
import { CONSENT_OPERATOR_VERSION } from '../data/demoPack';
import { useSession } from '../context/SessionContext';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'OperatorConsent'>;

export function OperatorConsentScreen({ navigation, route }: Props) {
  const { grantOperatorConsent } = useSession();
  const { next } = route.params;

  const goNext = () => {
    switch (next) {
      case 'learn':
        navigation.replace('Learn');
        break;
      case 'self':
        navigation.replace('SelfRecord', {});
        break;
      case 'guardian':
        navigation.replace('GuardianConsent', { after: 'record' });
        break;
      case 'quiz':
        navigation.replace('Quiz');
        break;
      case 'contribute':
        navigation.replace('Contribute');
        break;
      case 'respeak':
        navigation.replace('Respeak');
        break;
      case 'teach':
        navigation.replace('Teach');
        break;
      case 'story':
        navigation.replace('GuardianConsent', { after: 'story' });
        break;
      default:
        navigation.popToTop();
    }
  };

  const agree = () => {
    void grantOperatorConsent().then(goNext);
  };

  return (
    <Screen>
      <ScrollView>
        <Title>Operator consent</Title>
        <Subtitle>Version {CONSENT_OPERATOR_VERSION}</Subtitle>
        <Card>
          <Body>
            I am using this app to practice and/or document a language.
          </Body>
          <Body>
            1. I may record my own voice or help a guardian/elder record
            theirs.
          </Body>
          <Body>
            2. When I help someone else, they must agree separately — I must
            not pressure them.
          </Body>
          <Body>
            3. Recordings are private by default unless the speaker chooses
            research or open sharing.
          </Body>
          <Body>
            4. I can request deletion of contributions linked to my device
            session.
          </Body>
          <Body>
            5. Open-source app software is separate from rights over voice
            recordings.
          </Body>
        </Card>
        <BigButton label="I agree" onPress={agree} />
        <BigButton
          label="Not now"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </Screen>
  );
}
