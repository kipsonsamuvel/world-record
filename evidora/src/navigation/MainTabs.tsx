import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { DashboardScreen } from '../screens/home/DashboardScreen';
import { EvidenceListScreen } from '../screens/evidence/EvidenceListScreen';
import { LearnHubScreen } from '../screens/learn/LearnHubScreen';
import { QuizHubScreen } from '../screens/quiz/QuizHubScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { colors } from '../theme/theme';
import { MainTabParamList } from '../types/models';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.royal,
        tabBarInactiveTintColor: colors.slate500,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'EvidenceTab')
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          else if (route.name === 'LearnTab') iconName = focused ? 'book' : 'book-outline';
          else if (route.name === 'QuizTab')
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          else if (route.name === 'ProfileTab') iconName = focused ? 'person' : 'person-outline';

          return (
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              <Ionicons name={iconName} size={size - 1} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="EvidenceTab" component={EvidenceListScreen} options={{ title: 'Evidence' }} />
      <Tab.Screen name="LearnTab" component={LearnHubScreen} options={{ title: 'Learn' }} />
      <Tab.Screen name="QuizTab" component={QuizHubScreen} options={{ title: 'Progress' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    height: Platform.OS === 'ios' ? 86 : 68,
    paddingTop: 7,
    paddingBottom: Platform.OS === 'ios' ? 24 : 9,
    elevation: 12,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  tabItem: {
    paddingVertical: 2,
  },
  iconWrap: {
    width: 44,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.sky100,
  },
});
