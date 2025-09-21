import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';

const API_URL = 'http://localhost:5000';

// Import mock data and functions
import { getFavorites } from '../data/mockData';

// Helper functions for assets
const getAlbumImage = (songTitle) => {
  try {
    switch (songTitle) {
      case 'Shape of You':
        return require('../assets/Shape of You.jpg');
      case 'Believer':
        return require('../assets/Believer.jpg');
      case 'Blinding Lights':
        return require('../assets/Blinding Lights.jpg');
      case 'Levitating':
        return require('../assets/Levitating.jpg');
      case 'Someone Like You':
        return require('../assets/Someone Like You.jpg');
      default:
        return require('../assets/icon.png');
    }
  } catch (error) {
    return require('../assets/icon.png');
  }
};

const getSongAudio = (songTitle) => {
  try {
    switch (songTitle) {
      case 'Shape of You':
        return require('../assets/audio/shape-of-you.mp3');
      case 'Believer':
        return require('../assets/audio/believer.mp3');
      case 'Blinding Lights':
        return require('../assets/audio/blinding-lights.mp3');
      case 'Levitating':
        return require('../assets/audio/levitating.mp3');
      case 'Someone Like You':
        return require('../assets/audio/someone-like-you.mp3');
      default:
        console.error('No audio file found for:', songTitle);
        return null;
    }
  } catch (error) {
    console.error('Error loading audio file:', error);
    return null;
  }
};

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongId, setCurrentSongId] = useState(null);

  // Get mock data from HomeScreen's favorites
  const { favorites: homeFavorites } = require('./HomeScreen').default;

  // Cleanup sound on unmount
  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // Load favorites from mock data
  const loadFavorites = () => {
    setIsLoading(true);
    try {
      const favoritesData = getFavorites();
      setFavorites(favoritesData);
    } catch (error) {
      console.error('Error loading favorites:', error);
      Alert.alert('Error', 'Failed to load favorites');
    } finally {
      setIsLoading(false);
    }
  };

  // Load favorites on mount and when screen is focused
  useEffect(() => {
    loadFavorites();

    // Add listener for when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadFavorites();
    });

    // Cleanup subscription
    return unsubscribe;
  }, [navigation]);



  // Play/Pause song
  const togglePlayPause = async (favorite) => {
    if (sound && currentSongId === favorite._id) {
      if (isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
    } else {
      // Stop current song if playing
      if (sound) {
        await sound.unloadAsync();
      }
      try {
        const audioSource = getSongAudio(favorite.song.title);
        if (!audioSource) {
          Alert.alert('Error', 'Audio file not found');
          return;
        }
        const { sound: newSound } = await Audio.Sound.createAsync(
          audioSource,
          { shouldPlay: true }
        );

        newSound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            setIsPlaying(false);
            setCurrentSongId(null);
          }
        });

        setSound(newSound);
        setIsPlaying(true);
        setCurrentSongId(favorite._id);
      } catch (error) {
        console.error('Error playing sound:', error);
        Alert.alert('Error', 'Failed to play song');
      }
    }
  };

  // Empty state component
  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="heart-outline" size={80} color="#4F46E5" />
      <Text style={styles.emptyStateTitle}>No Favorites Yet</Text>
      <Text style={styles.emptyStateText}>
        Start adding your favorite songs to create your perfect playlist!
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => navigation.navigate('Songs')}
      >
        <LinearGradient
          colors={['#4F46E5', '#3730A3']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientButton}
        >
          <Text style={styles.browseButtonText}>Browse Songs</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favorite Songs</Text>
      {favorites.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView style={styles.listContainer}>
          {favorites.map(favorite => (
            <View key={favorite._id} style={styles.songCard}>
              <Image 
                source={getAlbumImage(favorite.song.title)}
                style={styles.albumArt}
                resizeMode="cover"
              />
              <View style={styles.songInfo}>
                <Text style={styles.songTitle}>
                  {favorite.song.title}
                </Text>
                <Text style={styles.songArtist}>
                  {favorite.song.artist}
                </Text>
                {favorite.note && (
                  <Text style={styles.noteText}>"{favorite.note}"</Text>
                )}
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.playButton}
                  onPress={() => togglePlayPause(favorite)}
                >
                  <Ionicons 
                    name={isPlaying && currentSongId === favorite._id ? "pause" : "play"} 
                    size={20} 
                    color="#4F46E5" 
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#E2E8F0',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  listContainer: {
    flex: 1,
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  albumArt: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#2C3E50',
  },
  songInfo: {
    flex: 1,
    marginLeft: 12,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  songArtist: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 2,
  },
  songYear: {
    fontSize: 12,
    color: '#64748B',
  },
  noteText: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
    marginTop: 4,
  },
  userNoteContainer: {
    marginTop: 4,
  },
  usernameText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  deletedText: {
    color: '#64748B',
    textDecorationLine: 'line-through',
  },
  deletedAlbumArt: {
    opacity: 0.5,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingLeft: 12,
  },
  playButton: {
    padding: 8,
    backgroundColor: '#1E40AF20',
    borderRadius: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#E2E8F0',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  browseButton: {
    width: '100%',
    maxWidth: 200,
  },
  gradientButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
