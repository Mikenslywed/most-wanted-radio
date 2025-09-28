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

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const handleRegionPress = (regionName: string) => {
    navigation.navigate('Region', { regionName });
  };

  const navigateToFavorites = () => {
    navigation.navigate('Favorites');
  };

  const navigateToSearch = () => {
    navigation.navigate('Search');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header with action buttons */}
        <View style={styles.header}>
          <Text style={styles.title}>Most Wanted Radio</Text>
          <Text style={styles.subtitle}>Escucha radio de todo el mundo</Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={navigateToSearch}>
              <Ionicons name="search" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Buscar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={navigateToFavorites}>
              <Ionicons name="heart" size={20} color="#ff6b6b" />
              <Text style={styles.actionButtonText}>Favoritos</Text>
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
});