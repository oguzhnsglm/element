import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import ProgressScreen from '../screens/ProgressScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SubjectHubScreen from '../screens/SubjectHubScreen';
import GameRunnerScreen from '../screens/GameRunnerScreen';
import ResultsScreen from '../screens/ResultsScreen';
import type { HomeTabParamList, RootStackParamList } from './types';
import THEME from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<HomeTabParamList>();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: THEME.colors.primary,
      tabBarLabelStyle: { fontWeight: '700' }
    }}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home', tabBarIcon: () => <Text>H</Text> }} />
    <Tab.Screen name="Progress" component={ProgressScreen} options={{ tabBarLabel: 'Progress', tabBarIcon: () => <Text>P</Text> }} />
    <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Settings', tabBarIcon: () => <Text>S</Text> }} />
  </Tab.Navigator>
);

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: THEME.colors.background
  }
};

const RootNavigator = () => (
  <NavigationContainer theme={navTheme}>
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="SubjectHub" component={SubjectHubScreen} options={{ title: 'Subject Hub' }} />
      <Stack.Screen name="GameRunner" component={GameRunnerScreen} options={{ title: 'Play' }} />
      <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Results' }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default RootNavigator;
