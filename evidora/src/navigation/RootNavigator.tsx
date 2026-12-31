import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/theme';
import { AuthStackParamList, RootStackParamList } from '../types/models';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { MainTabs } from './MainTabs';
import { SearchScreen } from '../screens/home/SearchScreen';
import { NotificationsScreen } from '../screens/home/NotificationsScreen';
import { ModuleDetailScreen } from '../screens/learn/ModuleDetailScreen';
import { LegalRightsScreen } from '../screens/learn/LegalRightsScreen';
import { PreservationScreen } from '../screens/learn/PreservationScreen';
import { ActivitiesScreen } from '../screens/learn/ActivitiesScreen';
import { ActivityPlayerScreen } from '../screens/learn/ActivityPlayerScreen';
import { ReportingGuideScreen } from '../screens/learn/ReportingGuideScreen';
import { RecordEvidenceScreen } from '../screens/evidence/RecordEvidenceScreen';
import { EvidenceDetailScreen } from '../screens/evidence/EvidenceDetailScreen';
import { QuizPlayScreen } from '../screens/quiz/QuizPlayScreen';
import { QuizResultScreen } from '../screens/quiz/QuizResultScreen';
import { SettingsScreen } from '../screens/profile/SettingsScreen';
import { BackendGuideScreen } from '../screens/profile/BackendGuideScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<RootStackParamList>();

const EvidoraNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.royal600,
    background: colors.canvas,
    card: colors.white,
    text: colors.navy950,
    border: colors.slate200,
  },
};

export const RootNavigator: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splash}>
        <BrandLogo size={76} light />
        <Text style={styles.splashTitle}>EVIDORA</Text>
        <ActivityIndicator color={colors.sky300} style={{ marginTop: 18 }} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={EvidoraNavTheme}>
      {user ? (
        <AppStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <AppStack.Screen name="MainTabs" component={MainTabs} />
          <AppStack.Screen name="Search" component={SearchScreen} />
          <AppStack.Screen name="Notifications" component={NotificationsScreen} />
          <AppStack.Screen name="ModuleDetail" component={ModuleDetailScreen} />
          <AppStack.Screen name="LegalRights" component={LegalRightsScreen} />
          <AppStack.Screen name="Preservation" component={PreservationScreen} />
          <AppStack.Screen name="Activities" component={ActivitiesScreen} />
          <AppStack.Screen name="ActivityPlayer" component={ActivityPlayerScreen} />
          <AppStack.Screen name="ReportingGuide" component={ReportingGuideScreen} />
          <AppStack.Screen name="RecordEvidence" component={RecordEvidenceScreen} />
          <AppStack.Screen name="EvidenceDetail" component={EvidenceDetailScreen} />
          <AppStack.Screen name="QuizPlay" component={QuizPlayScreen} />
          <AppStack.Screen name="QuizResult" component={QuizResultScreen} />
          <AppStack.Screen name="Settings" component={SettingsScreen} />
          <AppStack.Screen name="BackendGuide" component={BackendGuideScreen} />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
          <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.navy950,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: 14,
  },
});
