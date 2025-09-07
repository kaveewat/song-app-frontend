import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

const API_URL = 'http://localhost:5000/favorites';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState([]);
  const [userId, setUserId] = useState('');
  const [songId, setSongId] = useState('');
  const [note, setNote] = useState('');

  const fetchFavorites = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setFavorites(data.data);
  };

  const addFavorite = async () => {
    if (!userId || !songId) return;
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: Date.now().toString(), userId, songId, note }),
    });
    setUserId(''); setSongId(''); setNote('');
    fetchFavorites();
  };

  const deleteFavorite = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchFavorites();
  };

  useEffect(() => { fetchFavorites(); }, []);

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <Text style={styles.title}>Favorites</Text>
        <View style={styles.inputContainer}>
          <TextInput placeholder="User ID" value={userId} onChangeText={setUserId} style={styles.input} />
          <TextInput placeholder="Song ID" value={songId} onChangeText={setSongId} style={styles.input} />
          <TextInput placeholder="Note" value={note} onChangeText={setNote} style={styles.input} />
          <TouchableOpacity style={styles.addBtn} onPress={addFavorite}>
            <Text style={styles.addBtnText}>Add Favorite</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={favorites}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View>
                <Text style={styles.itemTitle}>{item.user?.username || 'Unknown'}</Text>
                <Text style={styles.itemSubtitle}>{item.song?.title || 'Unknown'} {item.note ? `(${item.note})` : ''}</Text>
              </View>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteFavorite(item._id)}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
          scrollEnabled={false} // scroll controlled by ScrollView
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e8f0f7', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
  inputContainer: { marginBottom: 25, backgroundColor: '#fff', padding: 20, borderRadius: 15, shadowColor: '#000', shadowOffset: { width:0, height:5 }, shadowOpacity:0.1, shadowRadius:10, elevation:5 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, marginBottom: 15, borderRadius: 10, backgroundColor: '#f9f9f9' },
  addBtn: { backgroundColor: '#FF6B6B', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOffset: { width:0, height:4 }, shadowOpacity:0.1, shadowRadius:6, elevation:5 },
  itemTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  itemSubtitle: { fontSize: 14, color: '#777', marginTop: 4 },
  deleteBtn: { backgroundColor: '#333', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
});
