import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { House, TrendingUp, PenLine } from 'lucide-react-native';
import DashboardScreen from '../screens/DashboardScreen';
import GraphScreen from '../screens/GraphScreen';
import InputScreen from '../screens/InputScreen';
import { Colors } from '../constants/colors';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.tabBarBackground,
          borderTopColor: Colors.lightGray,
          paddingBottom: 4,
          height: 60,
        },
        tabBarActiveTintColor: Colors.tabBarActive,
        tabBarInactiveTintColor: Colors.tabBarInactive,
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'ホーム',
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Graph"
        component={GraphScreen}
        options={{
          tabBarLabel: 'グラフ',
          tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Input"
        component={InputScreen}
        options={{
          tabBarLabel: '記録する',
          tabBarIcon: ({ color, size }) => <PenLine color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
