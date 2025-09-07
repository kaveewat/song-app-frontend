import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

const API_URL = 'http://localhost:5000/songs';

export default function SongsScreen() {
  const [songs, setSongs] = useState([]);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [year, setYear] = useState('');

  const fetchSongs = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setSongs(data.data);
  };

  const addSong = async () => {
    if (!title || !artist || !year) return;
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: Date.now().toString(), title, artist, year: Number(year) }),
    });
    setTitle(''); setArtist(''); setYear('');
    fetchSongs();
  };

  const deleteSong = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchSongs();
  };

  useEffect(() => { fetchSongs(); }, []);

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <Text style={styles.title}>Songs Library</Text>
        <View style={styles.inputContainer}>
          <TextInput placeholder="Title" value={title} onChangeText={setTitle} style={styles.input} />
          <TextInput placeholder="Artist" value={artist} onChangeText={setArtist} style={styles.input} />
          <TextInput placeholder="Year" value={year} onChangeText={setYear} style={styles.input} keyboardType="numeric" />
          <TouchableOpacity style={styles.addBtn} onPress={addSong}>
            <Text style={styles.addBtnText}>Add Song</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={songs}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>{item.artist} • {item.year}</Text>
              </View>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteSong(item._id)}>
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
  container: { flex: 1, backgroundColor: '#f0f4f7', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
  inputContainer: { marginBottom: 25, backgroundColor: '#fff', padding: 20, borderRadius: 15, shadowColor: '#000', shadowOffset: { width:0, height:5 }, shadowOpacity:0.1, shadowRadius:10, elevation:5 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, marginBottom: 15, borderRadius: 10, backgroundColor: '#f9f9f9' },
  addBtn: { backgroundColor: '#4ECDC4', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOffset: { width:0, height:4 }, shadowOpacity:0.1, shadowRadius:6, elevation:5 },
  itemTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  itemSubtitle: { fontSize: 14, color: '#777', marginTop: 4 },
  deleteBtn: { backgroundColor: '#FF6B6B', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
});
