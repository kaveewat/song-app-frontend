import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

const API_URL = 'http://localhost:5000';

export default function HomeScreen() {
  const [usersCount, setUsersCount] = useState(0);
  const [songsCount, setSongsCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [songs, setSongs] = useState([]);

  // Fetch summary counts
  const fetchCounts = async () => {
    const users = await fetch(`${API_URL}/users`).then(res => res.json());
    const songs = await fetch(`${API_URL}/songs`).then(res => res.json());
    const favorites = await fetch(`${API_URL}/favorites`).then(res => res.json());
    setUsersCount(users.data.length);
    setSongsCount(songs.data.length);
    setFavoritesCount(favorites.data.length);
  };

  // Fetch song list
  const fetchSongs = async () => {
    const res = await fetch(`${API_URL}/songs`);
    const data = await res.json();
    setSongs(data.data);
  };

  useEffect(() => {
    fetchCounts();
    fetchSongs();
  }, []);

  return (
    <View style={styles.container}>
      {/* Summary cards */}
      <View style={styles.cardContainer}>
        <View style={[styles.card, { backgroundColor: '#FFB3B3' }]}>
          <Text style={styles.cardTitle}>Users</Text>
          <Text style={styles.cardNumber}>{usersCount}</Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#B3E5FC' }]}>
          <Text style={styles.cardTitle}>Songs</Text>
          <Text style={styles.cardNumber}>{songsCount}</Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#C8E6C9' }]}>
          <Text style={styles.cardTitle}>Favorites</Text>
          <Text style={styles.cardNumber}>{favoritesCount}</Text>
        </View>
      </View>

      {/* Song list */}
      <Text style={styles.title}>Song List</Text>
      <FlatList
        data={songs}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 50 }}
        renderItem={({ item }) => (
          <View style={styles.songCard}>
            <Text style={styles.songTitle}>{item.title}</Text>
            <Text style={styles.songArtist}>{item.artist} ({item.year})</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    flex: 1,
    padding: 20,
    marginHorizontal: 5,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  cardNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  songCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  songTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A237E',
  },
  songArtist: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
});
