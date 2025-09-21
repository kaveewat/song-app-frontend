import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Modal,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

import { MOCK_DATA, updateFavorites, getFavorites } from '../data/mockData';
const API_URL = 'http://localhost:5000';

// Mock API Connection - always returns false to use mock data
function useApiConnection() {
  const checkApiConnection = useCallback(async () => {
    return false;  // Always return false to use mock data
  }, []);

  return { 
    checkApiConnection, 
    connectionStatus: { isAvailable: false, lastCheck: Date.now() } 
  };
};

// ฟังก์ชันแปลงเวลาเป็นรูปแบบ mm:ss

// ฟังก์ชันแปลงเวลาเป็นรูปแบบ mm:ss
const formatDuration = (milliseconds) => {
  if (!milliseconds) return '0:00';
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export default function HomeScreen({ navigation }) {
  const { checkApiConnection, connectionStatus } = useApiConnection();
  const [sound, setSound] = useState();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [usersCount, setUsersCount] = useState(0);
  const [songsCount, setSongsCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [favorites, setFavorites] = useState(getFavorites());
  const [recentSongs, setRecentSongs] = useState([]);

  const toggleFavorite = (song) => {
    const updatedFavorites = updateFavorites(song);
    setFavorites(updatedFavorites);
  };
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentFavorites, setRecentFavorites] = useState([]);
  const [songDurations, setSongDurations] = useState({});
  const [isLoadingDurations, setIsLoadingDurations] = useState(false);



const SummaryCard = ({ title, value, icon }) => (
  <View style={styles.summaryCard}>
    <Ionicons name={icon} size={24} color="#007AFF" />
    <Text style={styles.summaryValue}>{value}</Text>
    <Text style={styles.summaryTitle}>{title}</Text>
  </View>
);

const QuickActionButton = ({ title, icon, onPress }) => (
  <TouchableOpacity onPress={onPress}>
    <LinearGradient
      colors={['#4F46E5', '#3730A3']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.quickActionButton}
    >
      <Ionicons name={icon} size={24} color="#FFFFFF" />
      <Text style={styles.quickActionText}>{title}</Text>
    </LinearGradient>
  </TouchableOpacity>
);


  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // ฟังก์ชันควบคุมการเล่นเพลง
  const playSound = async (song) => {
    try {
      setIsLoading(true);
      
      // ถ้ามีเพลงที่เล่นอยู่ ให้หยุดก่อน
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        song.audioFile,
        { shouldPlay: true }
      );

      // เพิ่ม event listener สำหรับจัดการเมื่อเพลงจบ
      newSound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.didJustFinish) {
          try {
            await playNextSong();
          } catch (err) {
            console.warn('Error in playback finished handler:', err);
          }
        }
      });

      // Normalize song id so we can reliably find next/prev
      const normalizedSong = { ...song, _id: song._id || song.id, id: song.id || song._id };
      setSound(newSound);
      setIsPlaying(true);
      setCurrentSong(normalizedSong);
      setIsModalVisible(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Error playing sound:', error);
      setIsLoading(false);
    }
  };

  // ฟังก์ชันหยุดเพลง
  const pauseSound = async () => {
    if (sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
    }
  };

  // ฟังก์ชันเล่นเพลงถัดไป
  const playNextSong = async () => {
    if (!currentSong || !recentSongs.length) return;

    const getKey = s => s._id || s.id;
    const currentIndex = recentSongs.findIndex(song => getKey(song) === getKey(currentSong));
    const nextIndex = currentIndex + 1;

    // If there is a next song, play it. Otherwise stop playback and close player.
    if (nextIndex < recentSongs.length) {
      playSound(recentSongs[nextIndex]);
    } else {
      try {
        if (sound) {
          await sound.stopAsync();
          await sound.unloadAsync();
        }
      } catch (err) {
        console.warn('Error stopping sound at end of playlist:', err);
      }
      setSound(null);
      setIsPlaying(false);
      setCurrentSong(null);
      setIsModalVisible(false);
    }
  };

  // ฟังก์ชันสุ่มเพลง
  const playRandomSong = () => {
    if (!recentSongs.length) return;
    const randomIndex = Math.floor(Math.random() * recentSongs.length);
    playSound(recentSongs[randomIndex]);
  };

  // ฟังก์ชันเล่นเพลงก่อนหน้า
  const playPrevSong = () => {
    if (!currentSong || !recentSongs.length) return;
    const getKey = s => s._id || s.id;
    const currentIndex = recentSongs.findIndex(song => getKey(song) === getKey(currentSong));
    const prevIndex = Math.max(0, currentIndex - 1);
    if (prevIndex >= 0 && prevIndex < recentSongs.length) {
      playSound(recentSongs[prevIndex]);
    }
  };

  // สำหรับ debounce loadFavorites
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);
  const loadFavoritesTimeoutRef = React.useRef(null);

  // Load favorites with debounce
  const loadFavorites = useCallback(async () => {
    // ถ้ากำลังโหลดอยู่ ให้ยกเลิก timeout เดิม
    if (loadFavoritesTimeoutRef.current) {
      clearTimeout(loadFavoritesTimeoutRef.current);
    }

    // ถ้ากำลังโหลดอยู่ ให้รอก่อน
    if (isLoadingFavorites) {
      loadFavoritesTimeoutRef.current = setTimeout(loadFavorites, 1000);
      return;
    }

    try {
      setIsLoadingFavorites(true);
      const isApiAvailable = await checkApiConnection();
      
      if (isApiAvailable) {
        const response = await fetch(`${API_URL}/favorites`);
        const data = await response.json();
        if (data.success) {
          setFavorites(data.data);
        }
      } else {
        console.log('API not available, using mock favorites data');
        setFavorites(MOCK_DATA.favorites);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      // Fallback to mock data in case of error
      setFavorites(MOCK_DATA.favorites);
    } finally {
      setIsLoadingFavorites(false);
    }
  }, [checkApiConnection]);

  // Handle adding/removing favorites
  // Handle adding/removing favorites
  const handleAddToFavorites = async (song) => {
    try {
      // เช็คว่าเพลงนี้อยู่ใน favorites หรือไม่
      const currentFavorites = getFavorites();
      const isFavorite = currentFavorites.some(fav => fav.song?.id === song.id);
      
      let updatedFavorites;
      if (isFavorite) {
        // ถ้าเป็น favorite อยู่แล้ว ให้ลบออก
        updatedFavorites = currentFavorites.filter(fav => fav.song?.id !== song.id);
      } else {
        // ถ้ายังไม่เป็น favorite ให้เพิ่มเข้าไป
        const newFavorite = {
          _id: Date.now().toString(),
          song: {
            id: song.id,
            title: song.title,
            artist: song.artist,
            duration: song.duration,
            year: song.year
          },
          note: '',
          createdAt: new Date().toISOString()
        };
        updatedFavorites = [...currentFavorites, newFavorite];
      }

      // อัพเดทข้อมูลใน mockData และ state
      updateFavorites(updatedFavorites);
      setFavorites(updatedFavorites);
      setFavoritesCount(updatedFavorites.length);
      setRecentFavorites(updatedFavorites.slice(0, 3));

      // สร้าง activity ใหม่
      const newActivity = {
        id: `fav_${Date.now()}`,
        type: 'favorite_added',
        description: `${!isFavorite ? 'Added to' : 'Removed from'} favorites: ${song.title}`,
        time: 'Just now'
      };
      setRecentActivity(prev => [newActivity, ...prev.slice(0, 4)]);
    } catch (error) {
      console.error('Error updating favorites:', error);
      Alert.alert(
        'Error',
        'Failed to update favorites. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  // จัดการการโหลดข้อมูลและการทำความสะอาด
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initializeData = async () => {
      if (!isMounted) return;
      try {
        const favorites = getFavorites();
        setFavorites(favorites);
        setFavoritesCount(favorites.length);
        setRecentFavorites(favorites.slice(0, 3));
      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();

    // Cleanup function
    return () => {
      isMounted = false;
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []); // ทำงานครั้งแรกเท่านั้น

  // โหลดความยาวของไฟล์เสียง
  const loadSongDuration = async (song) => {
    try {
      if (!song.audioFile) return null;
      
      const { sound } = await Audio.Sound.createAsync(song.audioFile);
      const status = await sound.getStatusAsync();
      await sound.unloadAsync(); // ทำความสะอาดหลังจากโหลดข้อมูลแล้ว
      
      return status.durationMillis;
    } catch (error) {
      console.error('Error loading duration for:', song.title, error);
      return null;
    }
  };

  // ฟังก์ชันสำหรับโหลดข้อมูลเพลง
  const loadSongData = async () => {
    try {
      setIsLoadingDurations(true);
      
      // โหลดความยาวเพลงทั้งหมดพร้อมกัน
      const recentSongsData = MOCK_DATA.songs.slice(0, 5);
      const durations = {};
      await Promise.all(
        recentSongsData.map(async (song) => {
          const duration = await loadSongDuration(song.title);
          if (duration) {
            durations[song.title] = duration;
          }
        })
      );
      setSongDurations(durations);
    } catch (error) {
      console.error('Error loading song data:', error);
    } finally {
      setIsLoadingDurations(false);
    }
  };

  const checkConnectionAndLoadData = async () => {
    try {
      const isAvailable = await checkApiConnection();
      setIsOffline(!isAvailable);

      // โหลดข้อมูลจาก mockData.js
      const favorites = getFavorites();
      setFavorites(favorites);
      setFavoritesCount(favorites.length);
      setRecentFavorites(favorites.slice(0, 3));

      // Set recent items and counts
      setSongsCount(MOCK_DATA.songs.length);
      
      const recentSongsData = MOCK_DATA.songs.slice(0, 5);
      setRecentSongs(recentSongsData);
      setUsersCount(5); // ตั้งค่าจำนวนผู้ใช้เป็นค่าคงที่เนื่องจากไม่มีข้อมูลผู้ใช้ใน MOCK_DATA
      setRecentUsers([
        { id: '1', name: 'John Doe' },
        { id: '2', name: 'Jane Smith' },
        { id: '3', name: 'Bob Wilson' }
      ]); // ใช้ข้อมูลผู้ใช้จำลอง

      // Create recent activity
      const activities = [
        ...recentSongsData.map(song => ({
          id: `song_${song.id}`,
          type: 'song_added',
          description: `New song added: ${song.title}`,
          time: 'Recently'
        })),
        ...favorites.slice(0, 3).map(fav => ({
          id: `fav_${fav._id}`,
          type: 'favorite_added',
          description: `User favorited: ${fav.song.title}`,
          time: 'Recently'
        }))
      ].sort(() => Math.random() - 0.5).slice(0, 5);

      setRecentActivity(activities);
      
      // โหลดข้อมูลความยาวเพลง
      setIsLoadingDurations(true);
      const durations = {};
      await Promise.all(
        recentSongsData.map(async (song) => {
          const duration = await loadSongDuration(song);
          if (duration) {
            durations[song.title] = duration;
          }
        })
      );
      setSongDurations(durations);
    } catch (error) {
      console.error('Error in checkConnectionAndLoadData:', error);
    } finally {
      setIsLoadingDurations(false);
    }
  };

  useEffect(() => {
    checkConnectionAndLoadData();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <ScrollView>
        {/* Summary Cards Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryContainer}>
            <SummaryCard 
              title="Total Users" 
              value={usersCount}
              icon="people-outline"
            />
            <SummaryCard 
              title="Total Songs" 
              value={songsCount}
              icon="musical-notes-outline"
            />
            <SummaryCard 
              title="Total Favorites" 
              value={favoritesCount}
              icon="heart-outline"
            />
          </View>
        </View>

        {/* Quick Preview Lists */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Songs</Text>
          {recentSongs.map(song => (
            <TouchableOpacity key={song.id} style={styles.listItem}>
              <Image 
                source={song.coverImage}
                style={styles.songImage}
                resizeMode="cover"
              />
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{song.title}</Text>
                <Text style={styles.listItemSubtitle}>{song.artist}</Text>
                <View style={styles.songMetaContainer}>
                  <View style={styles.songMetaItem}>
                    <Ionicons name="time-outline" size={14} color="#94A3B8" />
                    <Text style={styles.songMetaText}>
                      {song.duration ? song.duration : '0:00'}
                    </Text>
                  </View>
                  <View style={styles.songMetaItem}>
                    <Ionicons name="calendar-outline" size={14} color="#94A3B8" />
                    <Text style={styles.songMetaText}>{song.year}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.songActions}>
                <TouchableOpacity 
                  style={styles.songActionButton}
                  onPress={() => playSound(song)}
                >
                  <Ionicons 
                    name="play-circle" 
                    size={32} 
                    color="#60A5FA"
                  />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.favoriteButton}
                  onPress={() => handleAddToFavorites(song)}
                >
                  <Ionicons 
                    name={favorites?.some(fav => fav.song?.id === song.id) ? "heart" : "heart-outline"}
                    size={24} 
                    color={favorites?.some(fav => fav.song?.id === song.id) ? "#EF4444" : "#94A3B8"}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Users */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Users</Text>
          {recentUsers.map(user => (
            <View key={user.id} style={styles.listItem}>
              <Ionicons name="person-outline" size={20} color="#666" />
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{user.name}</Text>
                <Text style={styles.listItemSubtitle}>Recently Joined</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentActivity.map(activity => (
            <View key={activity.id} style={styles.listItem}>
              <Ionicons 
                name={
                  activity.type === 'song_added' 
                    ? 'musical-note-outline' 
                    : activity.type === 'new_user' 
                    ? 'person-outline' 
                    : 'heart-outline'
                } 
                size={20} 
                color="#666" 
              />
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{activity.description}</Text>
                <Text style={styles.listItemSubtitle}>{activity.time}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            <QuickActionButton
              title="Add Song"
              icon="add-circle-outline"
              onPress={() => navigation.navigate('Songs')}
            />
            <QuickActionButton
              title="Manage Users"
              icon="people-outline"
              onPress={() => navigation.navigate('Users')}
            />
            <QuickActionButton
              title="View Favorites"
              icon="heart-outline"
              onPress={() => navigation.navigate('Favorites')}
            />
          </View>
        </View>
      </ScrollView>

      {/* Player Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {currentSong && (
              <>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Ionicons name="close" size={20} color="#94A3B8" />
                </TouchableOpacity>

                <Image 
                  source={currentSong.coverImage}
                  style={styles.miniPlayerImage}
                />
                
                <View style={styles.songInfo}>
                  <Text style={styles.miniPlayerTitle}>{currentSong.title}</Text>
                  <Text style={styles.miniPlayerArtist}>{currentSong.artist}</Text>
                </View>

                <View style={styles.miniControls}>
                  <TouchableOpacity 
                    style={styles.miniControlButton}
                    onPress={playPrevSong}
                  >
                    <Ionicons name="play-skip-back" size={24} color="#FFF" />
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.miniControlButton, styles.miniPlayButton]}
                    onPress={() => isPlaying ? pauseSound() : playSound(currentSong)}
                  >
                    <Ionicons 
                      name={isPlaying ? "pause" : "play"} 
                      size={28} 
                      color="#FFF" 
                    />
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.miniControlButton}
                    onPress={playNextSong}
                  >
                    <Ionicons name="play-skip-forward" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // ดาร์กโทน
  },
  offlineBar: {
    backgroundColor: '#EF4444',
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineText: {
    color: '#FFFFFF',
    marginLeft: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    padding: 24,
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 24,
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.3)',
    elevation: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    color: '#E2E8F0',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#2C3E50',
    borderRadius: 20,
    marginHorizontal: 6,
    boxShadow: '0px 6px 12px rgba(79, 70, 229, 0.3)',
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
    position: 'relative',
    overflow: 'hidden',
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#60A5FA',
    marginVertical: 10,
    textShadowColor: 'rgba(96, 165, 250, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    backgroundColor: '#1E293B',
    marginVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 16,
  },
  songImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#2C3E50',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  noImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
  },
  listItemContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E2E8F0',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  listItemSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  songMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  songMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  songMetaText: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  songActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  songActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  songActionButton: {
    padding: 8,
  },
  favoriteButton: {
    padding: 8,
  },
  favoriteButton: {
    padding: 8,
    marginLeft: 4,
  },
  songImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#2C3E50',
    borderWidth: 1,
    borderColor: '#3B82F6',

  },
  listItemDate: {
    fontSize: 12,
    fontWeight: '600',
    color: '#60A5FA',
    backgroundColor: '#1E40AF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    overflow: 'hidden',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginHorizontal: 6,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#6366F1',
    position: 'relative',
    overflow: 'hidden',
  },
  quickActionText: {
    color: '#FFFFFF',
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 15,
    height: 80,
    width: '100%',
    position: 'absolute',
    bottom: 60, // เพิ่มระยะห่างจากด้านล่างให้พอดีกับ Tab Navigation
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  closeButton: {
    position: 'absolute',
    top: -10,
    right: 0,
    padding: 10,
  },
  closeButton: {
    position: 'absolute',
    top: -30,
    right: 15,
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 20,
    zIndex: 10,
  },
  miniPlayerImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  songInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  miniPlayerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  miniPlayerArtist: {
    fontSize: 14,
    color: '#94A3B8',
  },
  miniControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniControlButton: {
    padding: 8,
    backgroundColor: '#2C3E50',
    borderRadius: 50,
  },
  miniPlayButton: {
    backgroundColor: '#3B82F6',
    marginHorizontal: 4,
  }
});
