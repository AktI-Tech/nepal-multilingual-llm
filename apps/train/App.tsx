import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PackProvider } from './src/context/PackContext';
import { SessionProvider } from './src/context/SessionContext';
import { AboutScreen } from './src/screens/AboutScreen';
import { ContributeScreen } from './src/screens/ContributeScreen';
import { GuardianConsentScreen } from './src/screens/GuardianConsentScreen';
import { GuardianRecordScreen } from './src/screens/GuardianRecordScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LearnItemScreen } from './src/screens/LearnItemScreen';
import { LearnScreen } from './src/screens/LearnScreen';
import { OperatorConsentScreen } from './src/screens/OperatorConsentScreen';
import { OriginScreen } from './src/screens/OriginScreen';
import { PacksScreen } from './src/screens/PacksScreen';
import { PhrasebookScreen } from './src/screens/PhrasebookScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { QueueScreen } from './src/screens/QueueScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { RespeakScreen } from './src/screens/RespeakScreen';
import { SelfRecordScreen } from './src/screens/SelfRecordScreen';
import { StoryScreen } from './src/screens/StoryScreen';
import { TeachScreen } from './src/screens/TeachScreen';
import { colors, spacing } from './src/theme';
import type { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crash', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorBody}>{this.state.error.message}</Text>
          <Text style={styles.errorHint}>
            Fully close Expo Go and reopen the project. If it persists, share
            this message with the maintainers.
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <SessionProvider>
          <PackProvider>
            <NavigationContainer>
              <StatusBar style="dark" />
              <Stack.Navigator
                screenOptions={{
                  headerStyle: { backgroundColor: colors.bg },
                  headerShadowVisible: false,
                  headerTintColor: colors.primaryDark,
                  contentStyle: { backgroundColor: colors.bg },
                }}
              >
                <Stack.Screen
                  name="Home"
                  component={HomeScreen}
                  options={{ title: 'Nepal Oral Train' }}
                />
                <Stack.Screen
                  name="OperatorConsent"
                  component={OperatorConsentScreen}
                  options={{ title: 'Consent' }}
                />
                <Stack.Screen name="Learn" component={LearnScreen} />
                <Stack.Screen
                  name="LearnItem"
                  component={LearnItemScreen}
                  options={{ title: 'Card' }}
                />
                <Stack.Screen
                  name="Quiz"
                  component={QuizScreen}
                  options={{ title: 'Quiz' }}
                />
                <Stack.Screen
                  name="Packs"
                  component={PacksScreen}
                  options={{ title: 'Packs' }}
                />
                <Stack.Screen
                  name="Contribute"
                  component={ContributeScreen}
                  options={{ title: 'Contribute' }}
                />
                <Stack.Screen
                  name="SelfRecord"
                  component={SelfRecordScreen}
                  options={{ title: 'Record' }}
                />
                <Stack.Screen
                  name="Respeak"
                  component={RespeakScreen}
                  options={{ title: 'Respeak' }}
                />
                <Stack.Screen
                  name="Teach"
                  component={TeachScreen}
                  options={{ title: 'Teach' }}
                />
                <Stack.Screen
                  name="Story"
                  component={StoryScreen}
                  options={{ title: 'Story' }}
                />
                <Stack.Screen
                  name="GuardianConsent"
                  component={GuardianConsentScreen}
                  options={{ title: 'Guardian consent' }}
                />
                <Stack.Screen
                  name="GuardianRecord"
                  component={GuardianRecordScreen}
                  options={{ title: 'With guardian' }}
                />
                <Stack.Screen name="Origin" component={OriginScreen} />
                <Stack.Screen name="Phrasebook" component={PhrasebookScreen} />
                <Stack.Screen
                  name="Progress"
                  component={ProgressScreen}
                  options={{ title: 'Progress' }}
                />
                <Stack.Screen
                  name="Profile"
                  component={ProfileScreen}
                  options={{ title: 'Profile' }}
                />
                <Stack.Screen
                  name="Queue"
                  component={QueueScreen}
                  options={{ title: 'Queue' }}
                />
                <Stack.Screen
                  name="About"
                  component={AboutScreen}
                  options={{ title: 'About' }}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </PackProvider>
        </SessionProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.danger,
    marginBottom: spacing.sm,
  },
  errorBody: {
    fontSize: 15,
    color: colors.ink,
    marginBottom: spacing.md,
  },
  errorHint: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
});
