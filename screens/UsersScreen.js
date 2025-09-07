import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

const API_URL = 'http://localhost:5000/users';

export default function UsersScreen() {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const fetchUsers = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setUsers(data.data);
  };

  const addUser = async () => {
    if (!username || !password) return;
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: Date.now().toString(), username, password }),
    });
    setUsername(''); setPassword('');
    fetchUsers();
  };

  const deleteUser = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  useEffect(() => { fetchUsers(); }, []);

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <Text style={styles.title}>Users</Text>
        <View style={styles.inputContainer}>
          <TextInput placeholder="Username" value={username} onChangeText={setUsername} style={styles.input} />
          <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
          <TouchableOpacity style={styles.addBtn} onPress={addUser}>
            <Text style={styles.addBtnText}>Add User</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemText}>{item.username}</Text>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteUser(item._id)}>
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
  addBtn: { backgroundColor: '#4ECDC4', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOffset: { width:0, height:4 }, shadowOpacity:0.1, shadowRadius:6, elevation:5 },
  itemText: { fontSize: 18, color: '#333' },
  deleteBtn: { backgroundColor: '#FF6B6B', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
});
