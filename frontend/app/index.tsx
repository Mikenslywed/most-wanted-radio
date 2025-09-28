import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './screens/HomeScreen';
import RegionScreen from './screens/RegionScreen';
import CountryScreen from './screens/CountryScreen';
import StationScreen from './screens/StationScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import SearchScreen from './screens/SearchScreen';
import { FavoritesProvider } from './context/FavoritesContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <FavoritesProvider>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor="#000" />
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: {
                backgroundColor: '#1a1a1a',
                borderBottomWidth: 1,
                borderBottomColor: '#333',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: 18,
              },
              cardStyle: { backgroundColor: '#000' },
              headerBackTitleVisible: false,
            }}
          >
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ 
                title: 'Most Wanted Radio',
                headerTitleAlign: 'center'
              }} 
            />
            <Stack.Screen 
              name="Region" 
              component={RegionScreen} 
              options={({ route }) => ({ 
                title: route.params?.regionName || 'Países' 
              })} 
            />
            <Stack.Screen 
              name="Country" 
              component={CountryScreen} 
              options={({ route }) => ({ 
                title: route.params?.countryName || 'Estaciones' 
              })} 
            />
            <Stack.Screen 
              name="Station" 
              component={StationScreen} 
              options={({ route }) => ({ 
                title: route.params?.stationName || 'Radio' 
              })} 
            />
            <Stack.Screen 
              name="Favorites" 
              component={FavoritesScreen} 
              options={{ title: 'Favoritos' }} 
            />
            <Stack.Screen 
              name="Search" 
              component={SearchScreen} 
              options={{ title: 'Buscar Estaciones' }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}