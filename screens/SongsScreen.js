import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5001';

// Album art helper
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

export default function SongsScreen() {
  const { userToken } = useAuth();
  // State for song list and form
  const [songs, setSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [editingSong, setEditingSong] = useState(null);
  const [newSong, setNewSong] = useState({
    title: '',
    artist: '',
    year: '',
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Reference to track mounted state
  const isMounted = useRef(true);

  // Load songs from API
  const fetchSongs = async () => {
    if (!isMounted.current) return;
    setIsLoading(true);
    try {
  const headers = {};
  if (userToken) headers['Authorization'] = `Bearer ${userToken}`;
  const response = await fetch(`${API_URL}/songs`, { headers });
      if (!response.ok) {
        throw new Error('Failed to fetch songs');
      }
      const result = await response.json();
      const songsArray = result.data && Array.isArray(result.data) ? result.data : [];
      console.log('Fetched songs:', songsArray);
      if (isMounted.current) {
        setSongs(songsArray);
      }
    } catch (error) {
      console.error('Error fetching songs:', error);
      setError('Failed to load songs. Please try again.');
      setSongs([]);
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  };

  // Load songs on mount
  useEffect(() => {
    fetchSongs();
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Handle adding new song
  const handleAddSong = async () => {
    if (!newSong.title || !newSong.artist || !newSong.year) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setIsSubmitting(true);
      const newSongData = {
        title: newSong.title.trim(),
        artist: newSong.artist.trim(),
        year: newSong.year,
        duration: '0:00',
        imageUrl: '/images/icon.png'
      };

      const headers = { 'Content-Type': 'application/json' };
      if (userToken) headers['Authorization'] = `Bearer ${userToken}`;
      const response = await fetch(`${API_URL}/songs`, {
        method: 'POST',
        headers,
        body: JSON.stringify(newSongData),
      });

      if (!response.ok) {
        throw new Error('Failed to add song');
      }

      await fetchSongs();
      setNewSong({ title: '', artist: '', year: '' });
      Alert.alert('Success', 'Song added successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to add song');
      console.error('Error adding song:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle editing song
  const handleEditSong = async (songId) => {
    try {
  const headers = {};
  if (userToken) headers['Authorization'] = `Bearer ${userToken}`;
  const response = await fetch(`${API_URL}/songs/${songId}`, { headers });
      if (!response.ok) {
        throw new Error('Failed to fetch song details');
      }

      const result = await response.json();
      const song = result.data;
      if (!song) {
        throw new Error('Song data not found');
      }

      setEditingSong({
        _id: song._id,
        title: song.title || '',
        artist: song.artist || '',
        year: song.year || '',
        duration: song.duration || '0:00',
        imageUrl: song.imageUrl || '/images/icon.png'
      });

      setNewSong({
        title: song.title || '',
        artist: song.artist || '',
        year: song.year || '',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to start editing');
      console.error('Error starting edit:', error);
    }
  };

  // Handle saving edited song
  const handleSaveEdit = async () => {
    if (!editingSong?._id || !newSong.title || !newSong.artist || !newSong.year) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      const updatedSongData = {
        title: newSong.title.trim(),
        artist: newSong.artist.trim(),
        year: newSong.year,
        duration: editingSong.duration || '0:00',
        imageUrl: editingSong.imageUrl || '/images/icon.png'
      };

      console.log('Updating song with ID:', editingSong._id);
      console.log('Update data:', updatedSongData);

      const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      if (userToken) headers['Authorization'] = `Bearer ${userToken}`;
      const response = await fetch(`${API_URL}/songs/${editingSong._id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updatedSongData),
      });

      console.log('Update response status:', response.status);
      const responseData = await response.json();
      console.log('Update response data:', responseData);

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to update song');
      }

      // Update local state first
      setSongs(prevSongs => 
        prevSongs.map(song => 
          song._id === editingSong._id 
            ? { ...song, ...updatedSongData }
            : song
        )
      );

      setEditingSong(null);
      setNewSong({ title: '', artist: '', year: '' });
      Alert.alert('Success', 'Song updated successfully');
    } catch (error) {
      console.error('Error updating song:', error);
      Alert.alert('Error', `Failed to update song: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle deleting song
  const handleDelete = async (songId) => {
    try {
      // Log the attempt
      console.log('Attempting to delete song:', songId);
      
      // Call the API
      const headers = {};
      if (userToken) headers['Authorization'] = `Bearer ${userToken}`;
      const response = await fetch(`${API_URL}/songs/${songId}`, {
        method: 'DELETE',
        headers
      });

      console.log('Delete response:', response.status);

      if (response.ok) {
        // Remove from local state
        setSongs(prevSongs => prevSongs.filter(song => song._id !== songId));
        console.log('Song deleted successfully');
        
        // Show success message
        Alert.alert(
          'Success',
          'Song deleted successfully',
          [
            {
              text: 'OK',
              onPress: () => {
                // Refresh the list after alert is closed
                fetchSongs();
              }
            }
          ]
        );
      } else {
        throw new Error('Failed to delete song');
      }
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Error', 'Failed to delete song');
    }
  };

  // Filter songs based on search
  const filteredSongs = Array.isArray(songs) ? songs.filter(song => 
    searchQuery ? song?.title?.toLowerCase()?.includes(searchQuery.toLowerCase()) : true
  ) : [];

  return (
    <View style={styles.container}>
      {/* Add/Edit Song Form */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>
          {editingSong ? 'Edit Song' : 'Add New Song'}
        </Text>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Song Title"
            placeholderTextColor="#94A3B8"
            value={newSong.title}
            onChangeText={(text) => setNewSong(prev => ({ ...prev, title: text }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Artist"
            placeholderTextColor="#94A3B8"
            value={newSong.artist}
            onChangeText={(text) => setNewSong(prev => ({ ...prev, artist: text }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Year"
            placeholderTextColor="#94A3B8"
            value={newSong.year}
            onChangeText={(text) => setNewSong(prev => ({ ...prev, year: text }))}
            keyboardType="number-pad"
          />
          <TouchableOpacity 
            style={styles.submitButton}
            onPress={() => {
              if (editingSong) {
                handleSaveEdit();
              } else {
                handleAddSong();
              }
            }}
            disabled={isSubmitting}
          >
            <LinearGradient
              colors={['#4F46E5', '#3730A3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientButton}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {editingSong ? 'Update Song' : 'Add Song'}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
          {editingSong && (
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => {
                setEditingSong(null);
                setNewSong({ title: '', artist: '', year: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search song..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Songs List */}
      {isLoading ? (
        <ActivityIndicator size="large" color="#4F46E5" style={styles.loader} />
      ) : (
        <ScrollView style={styles.listContainer}>
          {songs.length === 0 ? (
            <Text style={styles.noSongsText}>No songs available</Text>
          ) : (
            filteredSongs.map(song => (
              <View key={song._id} style={styles.songCard}>
                <Image 
                  source={getAlbumImage(song.title)}
                  style={styles.albumArt}
                  resizeMode="cover"
                />
                <View style={styles.songInfo}>
                  <Text style={styles.songTitle}>{song.title}</Text>
                  <Text style={styles.songArtist}>{song.artist}</Text>
                  <Text style={styles.songYear}>{song.year}</Text>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => handleEditSong(song._id)}
                  >
                    <Ionicons name="create-outline" size={20} color="#60A5FA" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDelete(song._id)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 14,
  },
  noSongsText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 16,
    marginTop: 24,
  },
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  formSection: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#E2E8F0',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  form: {
    gap: 12,
  },
  input: {
    backgroundColor: '#2C3E50',
    borderRadius: 12,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#475569',
  },
  submitButton: {
    marginTop: 8,
  },
  gradientButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  cancelButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#475569',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  searchSection: {
    padding: 16,
    backgroundColor: '#1E293B',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C3E50',
    borderRadius: 12,
    padding: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: '#FFFFFF',
    fontSize: 16,
  },
  listContainer: {
    flex: 1,
    padding: 16,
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
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingLeft: 12,
  },
  editButton: {
    padding: 8,
    backgroundColor: '#1E40AF20',
    borderRadius: 8,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#DC262620',
    borderRadius: 8,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});