import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import HomeScreen      from './src/screens/HomeScreen';
import SearchScreen    from './src/screens/SearchScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import DetailScreen    from './src/screens/DetailScreen';
import { COLORS }      from './src/theme';

const Tab         = createBottomTabNavigator();
const HomeStack   = createNativeStackNavigator();
const SearchStack = createNativeStackNavigator();
const FavStack    = createNativeStackNavigator();

const stackOpts = { headerShown: false };

function HomeNav()   { return <HomeStack.Navigator   screenOptions={stackOpts}><HomeStack.Screen   name="HomeMain"   component={HomeScreen}      /><HomeStack.Screen   name="Detail" component={DetailScreen} /></HomeStack.Navigator>;   }
function SearchNav() { return <SearchStack.Navigator screenOptions={stackOpts}><SearchStack.Screen name="SearchMain" component={SearchScreen}    /><SearchStack.Screen name="Detail" component={DetailScreen} /></SearchStack.Navigator>; }
function FavNav()    { return <FavStack.Navigator    screenOptions={stackOpts}><FavStack.Screen    name="FavMain"    component={FavoritesScreen} /><FavStack.Screen    name="Detail" component={DetailScreen} /></FavStack.Navigator>;    }

const tabIcon = (emoji) => ({ color }) => (
  <Text style={{ fontSize: 22, opacity: color === COLORS.accent ? 1 : 0.4 }}>{emoji}</Text>
);

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.card,
            borderTopColor: COLORS.border,
            borderTopWidth: 1,
            height: 64,
            paddingBottom: 10,
            paddingTop: 6,
          },
          tabBarActiveTintColor:   COLORS.accent,
          tabBarInactiveTintColor: COLORS.muted,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tab.Screen name="Home"      component={HomeNav}   options={{ tabBarIcon: tabIcon('🎬') }} />
        <Tab.Screen name="Search"    component={SearchNav} options={{ tabBarIcon: tabIcon('🔍') }} />
        <Tab.Screen name="Favorites" component={FavNav}    options={{ tabBarIcon: tabIcon('❤️') }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
