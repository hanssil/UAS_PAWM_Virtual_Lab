import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

/**
 * Firestore data structure (synced with web version)
 * 
 * Collection: quizResults
 * Document ID format: `${uid}__${topic}` (example: "abc123__gerak-lurus")
 * 
 * Fields:
 * - userId: Firebase UID
 * - userEmail: user's email address
 * - topic: "gerak-lurus" | "gerak-parabola" | "pegas"
 * - correctAnswers: number of correct answers (0-5)
 * - totalQuestions: 5
 * - lastScore: percentage score 0-100
 * - completedAt: ISO timestamp
 * - attempts: number of quiz attempts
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
 * Normalize topic names between mobile and web
 * Mobile uses "gerak-parabola" while web uses "parabola"
 * This ensures consistent Firestore document IDs across platforms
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

    // Quiz data structure (synced with web)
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
    
    console.log('Quiz result saved to quizResults:', docId);
    console.log('Data:', quizResult);
    
  } catch (error) {
    console.error('Error saving quiz result:', error);
    throw error;
  }
}

/**
 * Fetch quiz history for a specific topic
 * Uses the same document ID format as web version for cross-platform sync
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
      console.log('No history found for topic:', topic);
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

    console.log(`Quiz history for ${topic}:`, history);
    
    return history;
    
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    return null;
  }
}

/**
 * Fetch all quiz history for home screen display
 * Synced with web version data structure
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

    console.log('All quiz history:', historyMap);
    
    return historyMap;
    
  } catch (error) {
    console.error('Error fetching all history:', error);
    return new Map();
  }
}
