import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';

// Screens
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { BLEScanScreen } from '../screens/BLEScanScreen';
import { WiFiConfigScreen } from '../screens/WiFiConfigScreen';
import { ZonesListScreen } from '../screens/ZonesListScreen';
import { ZoneDetailScreen } from '../screens/ZoneDetailScreen';
import { ZoneFormScreen } from '../screens/ZoneFormScreen';
import { AutomationFormScreen } from '../screens/AutomationFormScreen';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false, // We implemented custom headers in screens or ScreenContainer
          cardStyle: { backgroundColor: 'white' },
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="BLEScan" component={BLEScanScreen} />
        <Stack.Screen name="WiFiConfig" component={WiFiConfigScreen} />
        <Stack.Screen name="ZonesList" component={ZonesListScreen} />
        <Stack.Screen name="ZoneDetail" component={ZoneDetailScreen} />
        <Stack.Screen name="ZoneForm" component={ZoneFormScreen} />
        <Stack.Screen name="AutomationForm" component={AutomationFormScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

