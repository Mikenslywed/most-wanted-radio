import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useLocalSearchParams, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function StationScreen() {
  const { stationName, stationUrl, country, region, stationId } = useLocalSearchParams<{
    stationName: string;
    stationUrl: string;
    country: string;
    region: string;
    stationId: string;
  }>();
  
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const station = {
    id: stationId,
    name: stationName,
    streaming_url: stationUrl,
    country: country,
    region: region,
  };

  useEffect(() => {
    checkIfFavorite();
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const checkIfFavorite = async () => {
    try {
      const favorites = await AsyncStorage.getItem('favorites');
      if (favorites) {
        const favList = JSON.parse(favorites);
        setIsFavorite(favList.some((fav: any) => fav.id === stationId));
      }
    } catch (error) {
      console.error('Error checking favorites:', error);
    }
  };

  const playAudio = async () => {
    try {
      setIsLoading(true);
      
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: stationUrl },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);
      setIsLoading(false);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && !status.isPlaying) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Error', 'No se pudo reproducir la estación de radio. Verifica tu conexión a internet.');
      console.error('Audio playback error:', error);
    }
  };

  const stopAudio = async () => {
    if (sound) {
      await sound.stopAsync();
      setIsPlaying(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const favorites = await AsyncStorage.getItem('favorites');
      let favList = favorites ? JSON.parse(favorites) : [];
      
      if (isFavorite) {
        // Remove from favorites
        favList = favList.filter((fav: any) => fav.id !== stationId);
        setIsFavorite(false);
        Alert.alert('Favoritos', 'Estación eliminada de favoritos');
      } else {
        // Add to favorites
        favList.push(station);
        setIsFavorite(true);
        Alert.alert('Favoritos', 'Estación añadida a favoritos');
      }
      
      await AsyncStorage.setItem('favorites', JSON.stringify(favList));
    } catch (error) {
      console.error('Error managing favorites:', error);
      Alert.alert('Error', 'No se pudo actualizar favoritos');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: stationName || 'Estación',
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
      <View style={styles.content}>
        <View style={styles.stationInfo}>
          <View style={styles.stationIcon}>
            <Ionicons name="radio" size={40} color="#4ECDC4" />
          </View>
          
          <Text style={styles.stationName}>{stationName}</Text>
          <Text style={styles.locationText}>{country} • {region}</Text>
          
          <Text style={styles.urlText} numberOfLines={1}>
            {stationUrl}
          </Text>
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity 
            style={[styles.controlButton, styles.favoriteButton]}
            onPress={toggleFavorite}
            activeOpacity={0.8}
          >
            <Ionicons 
              name={isFavorite ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite ? "#ff6b6b" : "#666"} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playButton, isPlaying && styles.playButtonActive]}
            onPress={isPlaying ? stopAudio : playAudio}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <Ionicons
                name={isPlaying ? "stop" : "play"}
                size={32}
                color="#fff"
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, styles.volumeButton]}
            activeOpacity={0.8}
          >
            <Ionicons name="volume-high" size={24} color="#4ECDC4" />
          </TouchableOpacity>
        </View>

        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, isPlaying && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {isLoading ? 'Conectando...' : isPlaying ? 'En vivo' : 'Detenido'}
          </Text>
        </View>

        <Text style={styles.instructionText}>
          {isPlaying ? '🔊 Reproduciendo en vivo' : '🎧 Toca play para escuchar'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  stationInfo: {
    alignItems: 'center',
    marginBottom: 50,
  },
  stationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4ECDC4' + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#4ECDC4',
  },
  stationName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  locationText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 10,
  },
  urlText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  favoriteButton: {
    borderColor: '#ff6b6b' + '50',
  },
  volumeButton: {
    borderColor: '#4ECDC4' + '50',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonActive: {
    backgroundColor: '#ff6b6b',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#666',
  },
  statusDotActive: {
    backgroundColor: '#4ECDC4',
  },
  statusText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});