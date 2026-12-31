import React, { useCallback, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/theme';
import { AuthStackParamList, RootStackParamList } from '../types/models';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { MainTabs } from './MainTabs';
import { SearchScreen } from '../screens/home/SearchScreen';
import { NotificationsScreen } from '../screens/home/NotificationsScreen';
import { ModuleDetailScreen } from '../screens/learn/ModuleDetailScreen';
import { FraudTypesScreen } from '../screens/learn/FraudTypesScreen';
import { LegalRightsScreen } from '../screens/learn/LegalRightsScreen';
import { PreservationScreen } from '../screens/learn/PreservationScreen';
import { ActivitiesScreen } from '../screens/learn/ActivitiesScreen';
import { ActivityPlayerScreen } from '../screens/learn/ActivityPlayerScreen';
import { ReportingGuideScreen } from '../screens/learn/ReportingGuideScreen';
import { RecordEvidenceScreen } from '../screens/evidence/RecordEvidenceScreen';
import { EvidenceDetailScreen } from '../screens/evidence/EvidenceDetailScreen';
import { QuizPlayScreen } from '../screens/quiz/QuizPlayScreen';
import { QuizResultScreen } from '../screens/quiz/QuizResultScreen';
import { AchievementsScreen } from '../screens/quiz/AchievementsScreen';
import { InfoDocumentScreen } from '../screens/profile/InfoDocumentScreen';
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
  const { user, loading, authInitialRoute } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  if (!splashDone || loading) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <NavigationContainer theme={EvidoraNavTheme}>
      {user ? (
        <AppStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          <AppStack.Screen name="MainTabs" component={MainTabs} />
          <AppStack.Screen name="Search" component={SearchScreen} />
          <AppStack.Screen name="Notifications" component={NotificationsScreen} />
          <AppStack.Screen name="ModuleDetail" component={ModuleDetailScreen} />
          <AppStack.Screen name="FraudTypes" component={FraudTypesScreen} />
          <AppStack.Screen name="LegalRights" component={LegalRightsScreen} />
          <AppStack.Screen name="Preservation" component={PreservationScreen} />
          <AppStack.Screen name="Activities" component={ActivitiesScreen} />
          <AppStack.Screen name="ActivityPlayer" component={ActivityPlayerScreen} />
          <AppStack.Screen name="ReportingGuide" component={ReportingGuideScreen} />
          <AppStack.Screen name="RecordEvidence" component={RecordEvidenceScreen} />
          <AppStack.Screen name="EvidenceDetail" component={EvidenceDetailScreen} />
          <AppStack.Screen name="QuizPlay" component={QuizPlayScreen} />
          <AppStack.Screen name="QuizResult" component={QuizResultScreen} />
          <AppStack.Screen name="Achievements" component={AchievementsScreen} />
          <AppStack.Screen name="InfoDocument" component={InfoDocumentScreen} />
          <AppStack.Screen name="Settings" component={SettingsScreen} />
          <AppStack.Screen name="BackendGuide" component={BackendGuideScreen} />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator
          key={authInitialRoute}
          initialRouteName={authInitialRoute}
          screenOptions={{ headerShown: false, animation: 'fade' }}
        >
          <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
          <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
};
