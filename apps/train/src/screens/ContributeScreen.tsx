import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView } from 'react-native';
import { BigButton, Body, Card, Screen, Subtitle, Title } from '../components/ui';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Contribute'>;

export function ContributeScreen({ navigation }: Props) {
  return (
    <Screen>
      <ScrollView>
        <Title>Contribute</Title>
        <Subtitle>
          Grow the corpus while you practice. Private by default; open only if
          you choose.
        </Subtitle>
        <Card>
          <Body>
            Aikuma-style modes: speak, respeak clearly, teach a new phrase, or
            (with dual consent) record a short elder story.
          </Body>
        </Card>
        <BigButton
          label="Record myself (prompts)"
          onPress={() => navigation.navigate('SelfRecord', {})}
        />
        <BigButton
          label="Respeak a clip"
          variant="secondary"
          onPress={() => navigation.navigate('Respeak')}
        />
        <BigButton
          label="Teach a new phrase"
          variant="secondary"
          onPress={() => navigation.navigate('Teach')}
        />
        <BigButton
          label="Story with a guardian"
          variant="secondary"
          onPress={() =>
            navigation.navigate('GuardianConsent', { after: 'story' })
          }
        />
        <BigButton
          label="Word/phrase with guardian"
          variant="ghost"
          onPress={() =>
            navigation.navigate('GuardianConsent', { after: 'record' })
          }
        />
      </ScrollView>
    </Screen>
  );
}
