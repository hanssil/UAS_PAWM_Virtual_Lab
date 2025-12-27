import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { useAuth } from '@/hooks/useAuth';

interface AppHeaderProps {
  showBackButton?: boolean;
  backgroundColor?: string;
}

export default function AppHeader({ showBackButton = false, backgroundColor = '#fff' }: AppHeaderProps) {
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/auth/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <View style={[styles.header, { backgroundColor }]}>
      {/* Left: Back button or Logo */}
      <View style={styles.leftSection}>
        {showBackButton ? (
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </Pressable>
        ) : (
          <Text style={styles.logo}>Virtual Lab Fisika</Text>
        )}
      </View>

      {/* Right: User info + Logout */}
      <View style={styles.rightSection}>
        <Text style={styles.userEmail} numberOfLines={1}>
          {user?.email || ''}
        </Text>
        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  logo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userEmail: {
    fontSize: 13,
    color: '#666',
    maxWidth: 120,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
});
