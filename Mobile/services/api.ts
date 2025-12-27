// TODO: Ganti dengan URL deployment web Anda
const API_BASE = 'https://virtual-lab-1yart.vercel.app';

interface QuizResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
}

interface QuizHistory {
  topic: string;
  userEmail?: string;
  lastScore?: number;
  correctAnswers?: number;
  totalQuestions?: number;
  attempts: number;
  completedAt?: string;
}

/**
 * Get quiz history untuk topik tertentu
 */
export async function getQuizHistory(topic: string, token: string): Promise<QuizHistory> {
  try {
    const response = await fetch(`${API_BASE}/api/kuis/${topic}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Token tidak valid atau kedaluwarsa. Silakan login ulang.');
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('getQuizHistory error:', error);
    throw error;
  }
}

/**
 * Simpan hasil kuis
 */
export async function saveQuizResult(
  topic: string,
  result: QuizResult,
  token: string
): Promise<QuizHistory> {
  try {
    const response = await fetch(`${API_BASE}/api/kuis/${topic}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(result)
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Token tidak valid atau kedaluwarsa. Silakan login ulang.');
      }
      if (response.status === 400) {
        throw new Error('Data tidak valid. Periksa kembali input Anda.');
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('saveQuizResult error:', error);
    throw error;
  }
}

/**
 * Health check API
 */
export async function checkHealth(): Promise<{ ok: boolean; service: string; storage: string; time: string }> {
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    return await response.json();
  } catch (error) {
    console.error('checkHealth error:', error);
    throw error;
  }
}
