import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView } from 'react-native';
import { Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { DEMO_TRACK } from '../data/demoPack';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Origin'>;

export function OriginScreen(_props: Props) {
  const t = DEMO_TRACK;
  return (
    <Screen>
      <ScrollView>
        <Chip label="Language origin traces" />
        <Title>{t.display_name.en}</Title>
        <Subtitle>{t.display_name.ne}</Subtitle>
        <Card>
          <Body>Family: {t.family}</Body>
          <Body>Script status: {t.script_status}</Body>
          <Body>Vitality: {t.vitality_band}</Body>
          <Body>Homelands: {t.homelands.join(', ')}</Body>
          <Body>
            Varieties:{' '}
            {t.varieties.map((v) => v.label).join('; ')}
          </Body>
          <Body>Steward: {t.steward_name}</Body>
        </Card>
        <Card>
          <Body>{t.origin_summary.en}</Body>
          <Body>{t.origin_summary.ne}</Body>
        </Card>
      </ScrollView>
    </Screen>
  );
}
