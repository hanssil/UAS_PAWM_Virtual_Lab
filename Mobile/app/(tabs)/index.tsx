import { StyleSheet, Pressable, ActivityIndicator, ScrollView, View, Text as RNText } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '@/services/firebase';
import FeatureCard from '@/components/FeatureCard';

export default function HomeScreen() {
  const { user, loading } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <RNText style={styles.title}>Selamat Datang di Virtual Lab Fisika</RNText>
          <RNText style={styles.subtitle}>Silakan login untuk melanjutkan</RNText>
          <Pressable style={styles.loginButton} onPress={() => router.push('/auth/login')}>
            <RNText style={styles.loginButtonText}>Login</RNText>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <RNText style={styles.headerTitle}>Virtual Lab Fisika</RNText>
          <View style={styles.headerRight}>
            <RNText style={styles.emailText} numberOfLines={1}>{user.email}</RNText>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <RNText style={styles.logoutText}>Logout</RNText>
            </Pressable>
          </View>
        </View>

        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <RNText style={styles.welcomeTitle}>SELAMAT DATANG!</RNText>
          <RNText style={styles.welcomeSubtitle}>
            Pilih salah satu fitur di bawah untuk memulai pembelajaran Fisika
          </RNText>
        </View>

        {/* Feature Cards */}
        <View style={styles.cardsContainer}>
          <FeatureCard
            title="Materi Pembelajaran"
            description="Pelajari konsep, rumus, dan contoh soal untuk setiap topik fisika"
            icon="book"
            topicCount={3}
            color="#5AC8FA"
            route="/topics/materi"
          />
          
          <FeatureCard
            title="Kuis Interaktif"
            description="Uji pemahaman Anda dengan kuis pilihan ganda untuk setiap topik"
            icon="clipboard"
            topicCount={3}
            color="#AF52DE"
            route="/topics/kuis"
          />
          
          <FeatureCard
            title="Lab Virtual"
            description="Lakukan simulasi eksperimen fisika dengan visualisasi real-time"
            icon="leaf"
            topicCount={3}
            color="#34C759"
            route="/topics/lab"
          />
        </View>

        {/* Topics Section */}
        <View style={styles.topicsSection}>
          <RNText style={styles.topicsTitle}>Topik yang Tersedia</RNText>
          
          <View style={styles.topicItem}>
            <View style={styles.topicNumber}>
              <RNText style={styles.topicNumberText}>1</RNText>
            </View>
            <View style={styles.topicContent}>
              <RNText style={styles.topicTitle}>Gerak Lurus</RNText>
              <RNText style={styles.topicSubtitle}>GLB dan GLBB</RNText>
            </View>
          </View>

          <View style={styles.topicItem}>
            <View style={styles.topicNumber}>
              <RNText style={styles.topicNumberText}>2</RNText>
            </View>
            <View style={styles.topicContent}>
              <RNText style={styles.topicTitle}>Gerak Parabola</RNText>
              <RNText style={styles.topicSubtitle}>Gerak Proyektil</RNText>
            </View>
          </View>

          <View style={styles.topicItem}>
            <View style={styles.topicNumber}>
              <RNText style={styles.topicNumberText}>3</RNText>
            </View>
            <View style={styles.topicContent}>
              <RNText style={styles.topicTitle}>Pegas</RNText>
              <RNText style={styles.topicSubtitle}>Hukum Hooke & Getaran</RNText>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    justifyContent: 'flex-end',
  },
  emailText: {
    fontSize: 12,
    color: '#8E8E93',
    maxWidth: 120,
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  welcomeSection: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  cardsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  topicsSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  topicsTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 20,
    textAlign: 'center',
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  topicNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  topicNumberText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  topicContent: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  topicSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 20,
    textAlign: 'center',
  },
});
