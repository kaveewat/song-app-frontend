import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/users';

// Mock data for offline mode
const MOCK_USERS = [
  { _id: '1', username: 'john_doe', registeredDate: '2025-09-01' },
  { _id: '2', username: 'jane_smith', registeredDate: '2025-09-05' },
  { _id: '3', username: 'bob_wilson', registeredDate: '2025-09-10' },
  { _id: '4', username: 'alice_johnson', registeredDate: '2025-09-15' },
  { _id: '5', username: 'charlie_brown', registeredDate: '2025-09-20' }
];

export default function UsersScreen() {
  const { userData, userToken, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
      Alert.alert('Error', 'Failed to logout');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Logged in user</Text>
        <View style={{ padding: 12 }}>
          <Text style={{ color: '#E2E8F0', fontSize: 16, marginBottom: 8 }}>
            Username: <Text style={{ fontWeight: '700' }}>{userData?.username || '—'}</Text>
          </Text>
          <Text style={{ color: '#E2E8F0', fontSize: 16, marginBottom: 8 }}>
            Email: <Text style={{ fontWeight: '700' }}>{userData?.email || '—'}</Text>
          </Text>
          <Text style={{ color: '#94A3B8', fontSize: 12 }}>
            Token: {userToken ? 'Present' : 'Not logged in'}
          </Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleLogout}>
          <LinearGradient
            colors={['#EF4444', '#DC2626']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBtn}
          >
            <Text style={styles.addBtnText}>Logout</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E2E8F0',
    marginVertical: 20,
    paddingHorizontal: 16,
  },
  section: {
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E2E8F0',
    marginBottom: 16,
  },

  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 16,
  },
  formContainer: { 
    marginBottom: 20 
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 10, 
    marginBottom: 10, 
    borderRadius: 4
  },
  addBtn: { 
    backgroundColor: '#007AFF', 
    padding: 10, 
    borderRadius: 4, 
    alignItems: 'center' 
  },
  addBtnText: { 
    color: '#fff' 
  },
  item: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  itemText: { 
    fontSize: 16 
  },
  deleteBtn: { 
    backgroundColor: '#FF3B30', 
    padding: 8,
    borderRadius: 4
  },
});
