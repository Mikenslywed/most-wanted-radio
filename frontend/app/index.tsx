import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

const regions = [
  { name: 'América del Norte', icon: '🌎', color: '#FF6B6B' },
  { name: 'América del Sur', icon: '🌎', color: '#4ECDC4' },
  { name: 'Caribe', icon: '🏝️', color: '#45B7D1' },
  { name: 'Europa', icon: '🏰', color: '#96CEB4' },
  { name: 'África', icon: '🦁', color: '#FFEAA7' },
  { name: 'Asia', icon: '🏯', color: '#DDA0DD' },
  { name: 'Oceanía', icon: '🏄‍♂️', color: '#74B9FF' },
];

export default function HomeScreen() {
  const handleRegionPress = async (regionName: string) => {
    try {
      const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/regions/${encodeURIComponent(regionName)}/countries`);
      const data = await response.json();
      console.log(`Países en ${regionName}:`, data.countries);
      alert(`${regionName} tiene ${data.countries.length} países disponibles!`);
    } catch (error) {
      console.error('Error fetching countries:', error);
      alert('Error conectando con el servidor');
    }
  };

  const testSearch = async () => {
    try {
      const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/search/stations?q=Radio`);
      const data = await response.json();
      console.log('Búsqueda de estaciones:', data.stations);
      alert(`Se encontraron ${data.stations.length} estaciones con "Radio"!`);
    } catch (error) {
      console.error('Error searching stations:', error);
      alert('Error en la búsqueda');
    }
  };

  const testStations = async () => {
    try {
      const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/stations/Estados Unidos`);
      const data = await response.json();
      console.log('Estaciones de Estados Unidos:', data.stations);
      alert(`Estados Unidos tiene ${data.stations.length} estaciones disponibles!`);
    } catch (error) {
      console.error('Error fetching stations:', error);
      alert('Error obteniendo estaciones');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#000" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header with action buttons */}
        <View style={styles.header}>
          <Text style={styles.title}>Most Wanted Radio</Text>
          <Text style={styles.subtitle}>Escucha radio de todo el mundo</Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={testSearch}>
              <Ionicons name="search" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Test Búsqueda</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={testStations}>
              <Ionicons name="heart" size={20} color="#ff6b6b" />
              <Text style={styles.actionButtonText}>Test Estaciones</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Regions grid */}
        <View style={styles.regionsContainer}>
          <Text style={styles.sectionTitle}>Selecciona una Región</Text>
          
          <View style={styles.regionsGrid}>
            {regions.map((region, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.regionCard, { backgroundColor: region.color + '20', borderColor: region.color }]}
                onPress={() => handleRegionPress(region.name)}
                activeOpacity={0.8}
              >
                <Text style={styles.regionIcon}>{region.icon}</Text>
                <Text style={styles.regionName}>{region.name}</Text>
                <Ionicons name="chevron-forward" size={20} color={region.color} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>¿Cómo usar la app?</Text>
          <Text style={styles.instructionsText}>
            1. Toca una región para ver países{'\n'}
            2. Selecciona un país para ver estaciones{'\n'}
            3. Usa "Test Búsqueda" para probar la funcionalidad{'\n'}
            4. Toca "Test Estaciones" para ver datos de Estados Unidos
          </Text>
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
  header: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 300,
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#333',
    gap: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  regionsContainer: {
    flex: 1,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  regionsGrid: {
    gap: 15,
  },
  regionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 10,
  },
  regionIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  regionName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  instructions: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4ECDC4',
    marginBottom: 10,
    textAlign: 'center',
  },
  instructionsText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 22,
  },
});