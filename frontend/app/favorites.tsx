import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Station {
  id: string;
  name: string;
  streaming_url: string;
  country: string;
  region: string;
}

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Station[]>([]);

  const loadFavorites = async () => {
    try {
      const storedFavorites = await AsyncStorage.getItem('favorites');
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const handleStationPress = (station: Station) => {
    router.push({
      pathname: '/station',
      params: { 
        stationName: station.name,
        stationUrl: station.streaming_url,
        country: station.country,
        region: station.region,
        stationId: station.id
      }
    });
  };

  const handleRemoveFavorite = async (stationId: string) => {
    try {
      const newFavorites = favorites.filter(station => station.id !== stationId);
      setFavorites(newFavorites);
      await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  if (favorites.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen 
          options={{
            title: 'Favoritos',
            headerStyle: { backgroundColor: '#1a1a1a' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }} 
        />
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#666" />
          <Text style={styles.emptyTitle}>Sin Favoritos</Text>
          <Text style={styles.emptySubtitle}>
            Aún no has agregado ninguna estación a tus favoritos.
          </Text>
          <TouchableOpacity 
            style={styles.exploreButton}
            onPress={() => router.push('/')}
          >
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={styles.exploreButtonText}>Explorar Estaciones</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Favoritos',
          headerStyle: { backgroundColor: '#1a1a1a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.back()} 
              style={{ marginLeft: 10, padding: 8 }}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          ),
        }} 
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Mis Favoritos</Text>
          <Text style={styles.subtitle}>{favorites.length} estaciones guardadas</Text>
        </View>

        <View style={styles.favoritesContainer}>
          {favorites.map((station) => (
            <View key={station.id} style={styles.stationCard}>
              <TouchableOpacity
                style={styles.stationInfo}
                onPress={() => handleStationPress(station)}
                activeOpacity={0.8}
              >
                <View style={styles.stationIcon}>
                  <Ionicons name="radio" size={20} color="#4ECDC4" />
                </View>
                <View style={styles.stationDetails}>
                  <Text style={styles.stationName}>{station.name}</Text>
                  <Text style={styles.stationLocation}>{station.country} • {station.region}</Text>
                </View>
                <Ionicons name="play-circle" size={24} color="#4ECDC4" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveFavorite(station.id)}
                activeOpacity={0.8}
              >
                <Ionicons name="heart" size={20} color="#ff6b6b" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4ECDC4',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    gap: 8,
  },
  exploreButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  favoritesContainer: {
    gap: 12,
    paddingBottom: 20,
  },
  stationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
  },
  stationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    padding: 16,
  },
  stationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4ECDC4' + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stationDetails: {
    flex: 1,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  stationLocation: {
    fontSize: 12,
    color: '#888',
  },
  removeButton: {
    padding: 16,
    borderLeftWidth: 1,
    borderLeftColor: '#333',
  },
});