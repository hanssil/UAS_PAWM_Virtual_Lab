import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

/**
 * STRUKTUR DATA YANG SAMA DENGAN WEB
 * 
 * Collection: quizResults (bukan quiz-results)
 * Document ID: `${uid}__${topic}` (contoh: "abc123__gerak-lurus")
 * 
 * Fields:
 * - userId: Firebase UID (bukan email!)
 * - userEmail: email user
 * - topic: "gerak-lurus" | "gerak-parabola" | "pegas"
 * - correctAnswers: jumlah jawaban benar (0-5)
 * - totalQuestions: 5
 * - lastScore: persentase 0-100
 * - completedAt: ISO string date
 * - attempts: jumlah percobaan
 */

export interface QuizResult {
  userId: string;
  userEmail: string;
  topic: string;
  correctAnswers: number;
  totalQuestions: number;
  lastScore: number;
  completedAt: string;
  attempts: number;
}

export interface QuizHistory {
  lastScore: number;
  correctAnswers: number;
  totalQuestions: number;
  attempts: number;
  lastAttemptDate: Date;
}

// Helper untuk generate document ID (sama dengan web)
function docIdOf(uid: string, topic: string): string {
  return `${uid}__${topic}`;
}

/**
 * MAPPING TOPIC NAMES
 * Mobile route menggunakan "gerak-parabola", tapi web menggunakan "parabola"
 * Kita perlu normalize agar Firestore document ID nya sama
 */
function normalizeTopicName(topic: string): string {
  const mapping: Record<string, string> = {
    'gerak-lurus': 'gerak-lurus',      // Sama
    'gerak-parabola': 'parabola',      // Mobile → Web
    'pegas': 'pegas',                  // Sama
  };
  return mapping[topic] || topic;
}

export async function saveQuizResult(
  topic: string, 
  correctAnswers: number, 
  totalQuestions: number
): Promise<void> {
  try {
    const user = auth.currentUser;
    
    if (!user || !user.uid) {
      throw new Error('User belum login');
    }

    // Normalize topic name untuk match dengan web
    const normalizedTopic = normalizeTopicName(topic);

    // Hitung persentase
    const lastScore = Math.round((correctAnswers / totalQuestions) * 100);

    // Document ID yang sama dengan web
    const docId = docIdOf(user.uid, normalizedTopic);
    const docRef = doc(db, 'quizResults', docId);

    // Cek attempts sebelumnya
    const prevSnap = await getDoc(docRef);
    const attempts = prevSnap.exists() ? (prevSnap.data().attempts || 0) + 1 : 1;

    // Data yang disimpan (struktur SAMA dengan web)
    const quizResult: QuizResult = {
      userId: user.uid,
      userEmail: user.email || '',
      topic: normalizedTopic,  // Gunakan nama yang sudah dinormalize
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions,
      lastScore: lastScore,
      completedAt: new Date().toISOString(),
      attempts: attempts
    };

    // Simpan dengan merge (update jika ada, create jika belum)
    await setDoc(docRef, quizResult, { merge: true });
    
    console.log('✅ Hasil kuis tersimpan di quizResults:', docId);
    console.log('📊 Data:', quizResult);
    
  } catch (error) {
    console.error('❌ Error menyimpan hasil kuis:', error);
    throw error;
  }
}

/**
 * Ambil riwayat kuis untuk satu topik (SINKRON DENGAN WEB)
 * Menggunakan document ID yang sama dengan web
 */
export async function getQuizHistory(topic: string): Promise<QuizHistory | null> {
  try {
    const user = auth.currentUser;
    
    if (!user || !user.uid) {
      return null;
    }

    // Normalize topic name untuk match dengan web
    const normalizedTopic = normalizeTopicName(topic);

    // Document ID yang sama dengan web: uid__topic
    const docId = docIdOf(user.uid, normalizedTopic);
    const docRef = doc(db, 'quizResults', docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.log('📝 Belum ada riwayat untuk topik:', topic);
      return null;
    }

    const data = docSnap.data() as QuizResult;

    const history: QuizHistory = {
      lastScore: data.lastScore,
      correctAnswers: data.correctAnswers,
      totalQuestions: data.totalQuestions,
      attempts: data.attempts || 1,
      lastAttemptDate: new Date(data.completedAt)
    };

    console.log(`📊 Riwayat kuis ${topic}:`, history);
    
    return history;
    
  } catch (error) {
    console.error('❌ Error mengambil riwayat kuis:', error);
    return null;
  }
}

/**
 * Ambil semua riwayat kuis (untuk home screen)
 * SINKRON DENGAN WEB
 */
export async function getAllQuizHistory(): Promise<Map<string, QuizHistory>> {
  try {
    const user = auth.currentUser;
    
    if (!user || !user.uid) {
      return new Map();
    }

    const historyMap = new Map<string, QuizHistory>();
    
    // Topik-topik yang ada (mobile route names)
    const topics = ['gerak-lurus', 'gerak-parabola', 'pegas'];
    
    // Ambil data untuk setiap topik (parallel untuk efisiensi)
    const promises = topics.map(async (topic) => {
      // Normalize untuk query Firestore
      const normalizedTopic = normalizeTopicName(topic);
      const docId = docIdOf(user.uid, normalizedTopic);
      const docRef = doc(db, 'quizResults', docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as QuizResult;
        // Return dengan original topic name (mobile route)
        return [topic, {
          lastScore: data.lastScore,
          correctAnswers: data.correctAnswers,
          totalQuestions: data.totalQuestions,
          attempts: data.attempts || 1,
          lastAttemptDate: new Date(data.completedAt)
        }] as [string, QuizHistory];
      }
      return null;
    });

    const results = await Promise.all(promises);
    results.forEach(result => {
      if (result) {
        historyMap.set(result[0], result[1]);
      }
    });

    console.log('📚 Semua riwayat kuis:', historyMap);
    
    return historyMap;
    
  } catch (error) {
    console.error('❌ Error mengambil semua riwayat:', error);
    return new Map();
  }
}
