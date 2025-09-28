import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router, Stack } from 'expo-router';

interface Station {
  id: string;
  name: string;
  streaming_url: string;
  country: string;
  region: string;
}

export default function CountryScreen() {
  const { countryName, regionName } = useLocalSearchParams<{ countryName: string; regionName: string }>();
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    try {
      const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/stations/${encodeURIComponent(countryName)}`);
      const data = await response.json();
      setStations(data.stations);
    } catch (error) {
      console.error('Error fetching stations:', error);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen 
          options={{
            title: countryName || 'País',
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
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ECDC4" />
          <Text style={styles.loadingText}>Cargando estaciones...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: countryName || 'País',
          headerStyle: { backgroundColor: '#1a1a1a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }} 
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.countryTitle}>{countryName}</Text>
          <Text style={styles.subtitle}>{regionName} • {stations.length} estaciones</Text>
        </View>

        <View style={styles.stationsContainer}>
          {stations.map((station, index) => (
            <TouchableOpacity
              key={station.id}
              style={styles.stationCard}
              onPress={() => handleStationPress(station)}
              activeOpacity={0.8}
            >
              <View style={styles.stationInfo}>
                <View style={styles.stationIcon}>
                  <Ionicons name="radio" size={20} color="#4ECDC4" />
                </View>
                <View style={styles.stationDetails}>
                  <Text style={styles.stationName}>{station.name}</Text>
                  <Text style={styles.stationCountry}>{station.country}</Text>
                </View>
              </View>
              <Ionicons name="play-circle" size={24} color="#4ECDC4" />
            </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 20,
  },
  countryTitle: {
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
  stationsContainer: {
    gap: 12,
    paddingBottom: 20,
  },
  stationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  stationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
  stationCountry: {
    fontSize: 12,
    color: '#888',
  },
});