import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '@/components/AppHeader';

const TOPICS = [
  {
    id: 'gerak-lurus',
    title: 'Gerak Lurus',
    subtitle: 'GLB dan GLBB',
    description: 'Pelajari konsep gerak lurus beraturan dan gerak lurus berubah beraturan'
  },
  {
    id: 'gerak-parabola',
    title: 'Gerak Parabola',
    subtitle: 'Gerak Proyektil',
    description: 'Pelajari gerak parabola dan aplikasinya dalam kehidupan sehari-hari'
  },
  {
    id: 'pegas',
    title: 'Pegas',
    subtitle: 'Hukum Hooke & Getaran',
    description: 'Pelajari sifat elastisitas pegas dan getaran harmonik sederhana'
  }
];

export default function TopicListScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  
  const getTitle = () => {
    switch (type) {
      case 'materi':
        return 'Pilih Topik Materi';
      case 'kuis':
        return 'Pilih Topik Kuis';
      case 'lab':
        return 'Pilih Topik Lab';
      default:
        return 'Pilih Topik';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'materi':
        return '#5AC8FA';
      case 'kuis':
        return '#AF52DE';
      case 'lab':
        return '#34C759';
      default:
        return '#007AFF';
    }
  };

  const handleTopicPress = (topicId: string) => {
    if (type === 'materi') {
      router.push(`/materi/${topicId}` as any);
    } else if (type === 'kuis') {
      router.push(`/kuis/${topicId}` as any);
    } else if (type === 'lab') {
      router.push(`/lab/${topicId}` as any);
    }
  };

  const color = getColor();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* App Header */}
      <AppHeader showBackButton={true} />

      {/* Page Title with Color */}
      <View style={[styles.pageHeader, { backgroundColor: color }]}>
        <Text style={styles.pageTitle}>{getTitle()}</Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        {TOPICS.map((topic, index) => (
          <Pressable
            key={topic.id}
            style={({ pressed }) => [
              styles.topicCard,
              pressed && styles.topicCardPressed
            ]}
            onPress={() => handleTopicPress(topic.id)}
          >
            <View style={[styles.topicNumber, { backgroundColor: color }]}>
              <Text style={styles.topicNumberText}>{index + 1}</Text>
            </View>
            
            <View style={styles.topicInfo}>
              <Text style={styles.topicTitle}>{topic.title}</Text>
              <Text style={styles.topicSubtitle}>{topic.subtitle}</Text>
              <Text style={styles.topicDescription}>{topic.description}</Text>
            </View>

            <Ionicons name="chevron-forward" size={24} color="#C7C7CC" />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  pageHeader: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    padding: 20,
  },
  topicCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  topicCardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  topicNumber: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  topicNumberText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  topicInfo: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  topicSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  topicDescription: {
    fontSize: 12,
    color: '#C7C7CC',
    lineHeight: 16,
  },
});
