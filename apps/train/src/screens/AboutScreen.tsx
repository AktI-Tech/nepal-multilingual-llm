import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking, ScrollView, StyleSheet, Text } from 'react-native';
import {
  APP_NAME,
  APP_VERSION,
  HF_DATASET_URLS,
  HF_DATASETS,
} from '../config';
import { Body, Card, Chip, Screen, Subtitle, Title } from '../components/ui';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

function LinkRow({ label, url }: { label: string; url: string }) {
  return (
    <Text
      style={styles.link}
      onPress={() => Linking.openURL(url)}
      accessibilityRole="link"
    >
      {label}
    </Text>
  );
}

export function AboutScreen(_props: Props) {
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <Chip label={`v${APP_VERSION}`} />
        <Title>{APP_NAME}</Title>
        <Subtitle>
          Open backbone for mother-tongue practice and intergenerational
          recording in Nepal. Private by default; open packs may publish under
          AkAiNp on Hugging Face.
        </Subtitle>

        <Card>
          <Body>
            Your recordings stay on this device until a future API upload.
            Nothing is sent to Hugging Face from the phone automatically.
          </Body>
        </Card>

        <Title>Three dataset repos</Title>
        <Card>
          <Body>
            1. Demo (public fixtures){'\n'}
            <Text style={styles.mono}>{HF_DATASETS.demo}</Text>
          </Body>
          <LinkRow label="Open on Hugging Face →" url={HF_DATASET_URLS.demo} />

          <Body>
            2. Open packs (app lessons){'\n'}
            <Text style={styles.mono}>{HF_DATASETS.packsOpen}</Text>
          </Body>
          <LinkRow
            label="Open on Hugging Face →"
            url={HF_DATASET_URLS.packsOpen}
          />

          <Body>
            3. Research speech (gated){'\n'}
            <Text style={styles.mono}>{HF_DATASETS.speechResearch}</Text>
          </Body>
          <LinkRow
            label="Open on Hugging Face →"
            url={HF_DATASET_URLS.speechResearch}
          />
        </Card>

        <Body>
          Cards and rules live in the monorepo under docs/hf-datasets/.
        </Body>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: {
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.md,
    fontSize: 15,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: colors.muted,
  },
});
