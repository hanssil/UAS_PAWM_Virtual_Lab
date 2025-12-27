import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '@/components/AppHeader';
import { saveQuizResult, getQuizHistory, QuizHistory } from '@/services/quizService';

// Data soal kuis untuk setiap topik
const KUIS_DATA: Record<string, any> = {
  'gerak-lurus': {
    title: 'Gerak Lurus',
    color: '#AF52DE',
    soal: [
      {
        pertanyaan: "Apa yang dimaksud dengan Gerak Lurus Beraturan (GLB)?",
        pilihan: [
          "Gerak dengan kecepatan berubah",
          "Gerak dengan kecepatan tetap",
          "Gerak dengan percepatan tetap",
          "Gerak melingkar"
        ],
        jawaban: 1, // index B (0-based)
        penjelasan: "GLB adalah gerak benda pada lintasan lurus dengan kecepatan tetap (konstan)."
      },
      {
        pertanyaan: "Rumus yang benar untuk GLB adalah...",
        pilihan: [
          "s = v × t",
          "s = v₀t + ½at²",
          "v = v₀ + at",
          "v² = v₀² + 2as"
        ],
        jawaban: 0,
        penjelasan: "Rumus GLB adalah s = v × t karena kecepatan (v) konstan dan tidak ada percepatan (a=0)."
      },
      {
        pertanyaan: "Pada GLB, nilai percepatan (a) adalah...",
        pilihan: [
          "a > 0 (dipercepat)",
          "a < 0 (diperlambat)",
          "a = 0 (nol)",
          "a = 9.8 m/s²"
        ],
        jawaban: 2,
        penjelasan: "Karena kecepatannya tetap, maka tidak ada perubahan kecepatan. Percepatan adalah perubahan kecepatan, sehingga percepatannya nol (a=0)."
      },
      {
        pertanyaan: "Sebuah mobil bergerak dengan kecepatan tetap 72 km/jam. Berapa jarak yang ditempuh dalam 10 detik?",
        pilihan: [
          "720 meter",
          "200 meter",
          "20 meter",
          "72 meter"
        ],
        jawaban: 1,
        penjelasan: "Pertama, ubah v = 72 km/jam menjadi m/s. (72 × 1000) / 3600 = 20 m/s. Lalu, s = v × t = 20 m/s × 10 s = 200 meter."
      },
      {
        pertanyaan: "Grafik hubungan Jarak (s) terhadap Waktu (t) pada GLB berbentuk...",
        pilihan: [
          "Garis lurus horizontal",
          "Garis lurus miring ke atas (linear)",
          "Garis melengkung (parabola)",
          "Garis lurus vertikal"
        ],
        jawaban: 1,
        penjelasan: "Karena s = v×t, jarak (s) berbanding lurus dengan waktu (t). Ini menghasilkan grafik linear (garis lurus miring) yang dimulai dari nol."
      }
    ]
  },
  'gerak-parabola': {
    title: 'Gerak Parabola',
    color: '#AF52DE',
    soal: [
      {
        pertanyaan: "Gerak parabola merupakan perpaduan antara dua gerak, yaitu...",
        pilihan: [
          "GLB pada sumbu X dan GLBB pada sumbu Y",
          "GLBB pada sumbu X dan GLB pada sumbu Y",
          "GLB pada kedua sumbu",
          "GLBB pada kedua sumbu"
        ],
        jawaban: 0,
        penjelasan: "Gerak parabola adalah perpaduan GLB (kecepatan horizontal tetap) pada sumbu X dan GLBB (pengaruh gravitasi) pada sumbu vertikal Y."
      },
      {
        pertanyaan: "Manakah rumus untuk menghitung Jarak Mendatar Maksimum (R)?",
        pilihan: [
          "R = (v₀² sin² θ) / 2g",
          "R = (2v₀ sin θ) / g",
          "R = (v₀² sin 2θ) / g",
          "R = v₀ cos θ"
        ],
        jawaban: 2,
        penjelasan: "Rumus jarak mendatar maksimum (Range) adalah R = (v₀² sin 2θ) / g."
      },
      {
        pertanyaan: "Manakah rumus untuk menghitung Tinggi Maksimum (h)?",
        pilihan: [
          "h = (v₀² sin² θ) / 2g",
          "h = (v₀² sin 2θ) / g",
          "h = v₀ sin θ",
          "h = (v₀ cos θ)² / 2g"
        ],
        jawaban: 0,
        penjelasan: "Rumus tinggi maksimum adalah h = (v₀ sin θ)² / 2g atau h = (v₀² sin² θ) / 2g."
      },
      {
        pertanyaan: "Sebuah bola ditendang dengan kecepatan 20 m/s pada sudut 45°. Berapa jarak mendatarnya? (g = 10 m/s²)",
        pilihan: [
          "10 m",
          "20 m",
          "40 m",
          "80 m"
        ],
        jawaban: 2,
        penjelasan: "Jawab: R = (v₀² sin 2θ)/g = (20² × sin 90°)/10 = (400 × 1)/10 = 40 m."
      },
      {
        pertanyaan: "Agar sebuah proyektil mencapai jarak mendatar terjauh (R maksimum), berapakah sudut elevasi (θ) yang ideal?",
        pilihan: [
          "30°",
          "45°",
          "60°",
          "90°"
        ],
        jawaban: 1,
        penjelasan: "Jarak maksimum dicapai saat nilai sin(2θ) maksimum (yaitu 1). Ini terjadi ketika 2θ = 90°, sehingga θ = 45°."
      }
    ]
  },
  'pegas': {
    title: 'Pegas',
    color: '#AF52DE',
    soal: [
      {
        pertanyaan: "Hukum yang menyatakan bahwa gaya pegas berbanding lurus dengan pertambahan panjangnya (F = k × Δx) adalah...",
        pilihan: [
          "Hukum Newton",
          "Hukum Hooke",
          "Hukum Pascal",
          "Hukum Archimedes"
        ],
        jawaban: 1,
        penjelasan: "Hukum Hooke (F = k × Δx) menyatakan hubungan antara gaya (F), konstanta pegas (k), dan pertambahan panjang (Δx)."
      },
      {
        pertanyaan: "Manakah rumus untuk menghitung Periode (T) getaran pada pegas?",
        pilihan: [
          "T = 2π√(k/m)",
          "T = 2π√(m/k)",
          "T = (1/2π)√(k/m)",
          "T = k × m"
        ],
        jawaban: 1,
        penjelasan: "Rumus periode getaran pegas adalah T = 2π√(m/k), di mana m = massa dan k = konstanta pegas."
      },
      {
        pertanyaan: "Manakah rumus untuk menghitung Energi Potensial Pegas (Eₚ)?",
        pilihan: [
          "Eₚ = mgh",
          "Eₚ = ½mv²",
          "Eₚ = ½kx²",
          "Eₚ = F × x"
        ],
        jawaban: 2,
        penjelasan: "Energi potensial yang tersimpan pada pegas dihitung dengan rumus Eₚ = ½kx², di mana k = konstanta pegas dan x = simpangan."
      },
      {
        pertanyaan: "Sebuah pegas dengan konstanta 200 N/m ditarik sejauh 5 cm. Berapa gaya yang bekerja pada pegas?",
        pilihan: [
          "1 N",
          "10 N",
          "100 N",
          "1000 N"
        ],
        jawaban: 1,
        penjelasan: "Ubah Δx = 5 cm = 0.05 m. Maka F = k × Δx = 200 × 0.05 = 10 N."
      },
      {
        pertanyaan: "Jika massa beban (m) pada pegas ditambah menjadi 4 kali semula, apa yang terjadi pada periode (T) getarannya?",
        pilihan: [
          "Periode menjadi 2 kali semula",
          "Periode menjadi 4 kali semula",
          "Periode menjadi setengah kali semula",
          "Periode tetap"
        ],
        jawaban: 0,
        penjelasan: "Karena T = 2π√(m/k), periode (T) berbanding lurus dengan akar massa (√m). Jika m menjadi 4m, maka T baru adalah √(4m) = 2 × √m. Jadi, periode menjadi 2 kali semula."
      }
    ]
  }
};

export default function KuisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const kuis = KUIS_DATA[id || ''];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(kuis?.soal.length || 0).fill(null));
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<QuizHistory | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [savingResult, setSavingResult] = useState(false);

  // Load riwayat kuis saat halaman dibuka
  useEffect(() => {
    if (id) {
      loadHistory();
    }
  }, [id]);

  const loadHistory = async () => {
    try {
      setLoadingHistory(true);
      const quizHistory = await getQuizHistory(id || '');
      setHistory(quizHistory);
      console.log('Quiz history loaded:', quizHistory);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const saveResult = async (correctAnswers: number) => {
    try {
      setSavingResult(true);
      // Parameter sekarang: topic, correctAnswers, totalQuestions
      await saveQuizResult(id || '', correctAnswers, kuis.soal.length);
      console.log('Result saved successfully');
      // Reload history after save
      await loadHistory();
    } catch (error) {
      console.error('Error saving result:', error);
      Alert.alert('Error', 'Gagal menyimpan hasil kuis');
    } finally {
      setSavingResult(false);
    }
  };

  if (!kuis) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <AppHeader showBackButton={true} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Kuis tidak ditemukan</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentSoal = kuis.soal[currentQuestion];
  const selectedAnswer = answers[currentQuestion];

  const handleSelectAnswer = (index: number) => {
    if (showExplanation) return; // Tidak bisa ganti jawaban setelah submit
    
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = index;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) {
      Alert.alert('Perhatian', 'Pilih jawaban terlebih dahulu!');
      return;
    }
    setShowExplanation(true);
  };

  const handleNext = () => {
    setShowExplanation(false);
    
    if (currentQuestion < kuis.soal.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Hitung score
      let totalScore = 0;
      answers.forEach((answer, idx) => {
        if (answer === kuis.soal[idx].jawaban) {
          totalScore++;
        }
      });
      setScore(totalScore);
      setIsFinished(true);
      
      // Simpan hasil ke Firestore
      saveResult(totalScore);
    }
  };

  const handleRetry = () => {
    setCurrentQuestion(0);
    setAnswers(new Array(kuis.soal.length).fill(null));
    setShowExplanation(false);
    setIsFinished(false);
    setScore(0);
  };

  const getScorePercentage = () => {
    return Math.round((score / kuis.soal.length) * 100);
  };

  const getScoreFeedback = () => {
    const percentage = getScorePercentage();
    if (percentage === 100) return { text: 'Sempurna!', emoji: '🌟', color: '#34C759' };
    if (percentage >= 80) return { text: 'Sangat Baik!', emoji: '🎉', color: '#5AC8FA' };
    if (percentage >= 60) return { text: 'Baik!', emoji: '👍', color: '#AF52DE' };
    if (percentage >= 40) return { text: 'Cukup', emoji: '📚', color: '#FF9500' };
    return { text: 'Perlu Belajar Lagi', emoji: '💪', color: '#FF3B30' };
  };

  if (isFinished) {
    const feedback = getScoreFeedback();
    
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <AppHeader showBackButton={true} />
        
        <View style={[styles.pageHeader, { backgroundColor: kuis.color }]}>
          <Text style={styles.pageTitle}>Hasil Kuis {kuis.title}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.resultContainer}>
          <View style={styles.resultCard}>
            <Ionicons name="trophy" size={80} color={feedback.color} />
            
            <Text style={styles.resultScore}>{score} / {kuis.soal.length}</Text>
            <Text style={styles.resultPercentage}>Skor Anda: {getScorePercentage()}%</Text>
            
            <View style={[styles.feedbackBadge, { backgroundColor: feedback.color }]}>
              <Text style={styles.feedbackText}>{feedback.text}</Text>
              <Text style={styles.feedbackEmoji}>{feedback.emoji}</Text>
            </View>

            {savingResult && (
              <View style={styles.savingContainer}>
                <ActivityIndicator size="small" color={kuis.color} />
                <Text style={styles.savingText}>Menyimpan hasil...</Text>
              </View>
            )}

            {/* Tampilkan riwayat setelah hasil tersimpan */}
            {history && !savingResult && (
              <View style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <Ionicons name="time-outline" size={20} color="#666" />
                  <Text style={styles.historyTitle}>Riwayat Kuis</Text>
                </View>
                <View style={styles.historyRow}>
                  <Text style={styles.historyLabel}>Nilai Terakhir:</Text>
                  <Text style={styles.historyValue}>{history.lastScore}%</Text>
                </View>
                <View style={styles.historyRow}>
                  <Text style={styles.historyLabel}>Jawaban Benar:</Text>
                  <Text style={styles.historyValue}>
                    {history.correctAnswers} / {history.totalQuestions}
                  </Text>
                </View>
                <View style={styles.historyRow}>
                  <Text style={styles.historyLabel}>Total Percobaan:</Text>
                  <Text style={styles.historyValue}>{history.attempts}x</Text>
                </View>
                <Text style={styles.historyDate}>
                  Terakhir: {history.lastAttemptDate.toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            )}

            <Pressable
              style={[styles.retryButton, { backgroundColor: kuis.color }]}
              onPress={handleRetry}
            >
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.retryButtonText}>Ulangi Kuis</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const isCorrect = selectedAnswer === currentSoal.jawaban;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <AppHeader showBackButton={true} />
      
      <View style={[styles.pageHeader, { backgroundColor: kuis.color }]}>
        <Text style={styles.pageTitle}>Kuis {kuis.title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Banner Riwayat Kuis (jika ada) */}
        {!loadingHistory && history && (
          <View style={[styles.historyBanner, { borderLeftColor: kuis.color }]}>
            <View style={styles.historyBannerHeader}>
              <Ionicons name="information-circle" size={20} color={kuis.color} />
              <Text style={[styles.historyBannerTitle, { color: kuis.color }]}>
                Riwayat Kuis Anda
              </Text>
            </View>
            <Text style={styles.historyBannerText}>
              Nilai Terakhir: <Text style={styles.historyBannerBold}>{history.lastScore}%</Text> 
              {' '}({history.correctAnswers}/{history.totalQuestions} benar) | 
              Percobaan: <Text style={styles.historyBannerBold}>{history.attempts}x</Text>
            </Text>
          </View>
        )}

        {loadingHistory && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={kuis.color} />
            <Text style={styles.loadingText}>Memuat riwayat...</Text>
          </View>
        )}

        <View style={styles.quizCard}>
          
          {/* Header Info */}
          <View style={styles.quizHeader}>
            <Text style={styles.questionInfo}>
              Pertanyaan {currentQuestion + 1} dari {kuis.soal.length}
            </Text>
            <View style={[styles.scoreBadge, { backgroundColor: kuis.color }]}>
              <Text style={styles.scoreBadgeText}>
                Skor: {answers.filter((a, idx) => a === kuis.soal[idx].jawaban).length} / {kuis.soal.length}
              </Text>
            </View>
          </View>

          {/* Question */}
          <View style={styles.questionContainer}>
            <View style={[styles.questionIcon, { backgroundColor: kuis.color }]}>
              <Text style={styles.questionIconText}>?</Text>
            </View>
            <Text style={styles.questionText}>{currentSoal.pertanyaan}</Text>
          </View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentSoal.pilihan.map((option: string, index: number) => {
              const isSelected = selectedAnswer === index;
              const isCorrectAnswer = index === currentSoal.jawaban;
              
              let optionStyleArray: any[] = [styles.option];
              let optionTextStyleArray: any[] = [styles.optionText];
              
              if (showExplanation) {
                if (isCorrectAnswer) {
                  optionStyleArray.push(styles.optionCorrect);
                  optionTextStyleArray.push(styles.optionTextCorrect);
                } else if (isSelected && !isCorrect) {
                  optionStyleArray.push(styles.optionWrong);
                  optionTextStyleArray.push(styles.optionTextWrong);
                }
              } else if (isSelected) {
                optionStyleArray.push({ borderColor: kuis.color, borderWidth: 2 });
              }

              return (
                <Pressable
                  key={index}
                  style={optionStyleArray}
                  onPress={() => handleSelectAnswer(index)}
                  disabled={showExplanation}
                >
                  <View style={[
                    styles.optionBullet,
                    isSelected && !showExplanation && { backgroundColor: kuis.color },
                    showExplanation && isCorrectAnswer && styles.optionBulletCorrect,
                    showExplanation && isSelected && !isCorrect && styles.optionBulletWrong
                  ]}>
                    <Text style={[
                      styles.optionBulletText,
                      (isSelected || (showExplanation && isCorrectAnswer)) && styles.optionBulletTextSelected
                    ]}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={optionTextStyleArray}>{option}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Explanation */}
          {showExplanation && (
            <View style={[
              styles.explanationBox,
              { backgroundColor: isCorrect ? '#E8F5E9' : '#FFEBEE' }
            ]}>
              <View style={styles.explanationHeader}>
                <Ionicons
                  name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={24}
                  color={isCorrect ? '#34C759' : '#FF3B30'}
                />
                <Text style={[
                  styles.explanationTitle,
                  { color: isCorrect ? '#34C759' : '#FF3B30' }
                ]}>
                  {isCorrect ? 'Benar!' : 'Salah!'}
                </Text>
              </View>
              <Text style={styles.explanationText}>{currentSoal.penjelasan}</Text>
            </View>
          )}

          {/* Footer Buttons */}
          <View style={styles.footer}>
            {!showExplanation ? (
              <Pressable
                style={[styles.submitButton, { backgroundColor: kuis.color }]}
                onPress={handleSubmit}
              >
                <Text style={styles.submitButtonText}>Submit Jawaban</Text>
              </Pressable>
            ) : (
              <Pressable
                style={[styles.submitButton, { backgroundColor: kuis.color }]}
                onPress={handleNext}
              >
                <Text style={styles.submitButtonText}>
                  {currentQuestion < kuis.soal.length - 1 ? 'Pertanyaan Selanjutnya' : 'Lihat Hasil'}
                </Text>
              </Pressable>
            )}
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    padding: 16,
  },
  quizCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionInfo: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  questionContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  questionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionIconText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  questionText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    fontWeight: '500',
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    gap: 12,
  },
  optionCorrect: {
    backgroundColor: '#E8F5E9',
    borderColor: '#34C759',
    borderWidth: 2,
  },
  optionWrong: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FF3B30',
    borderWidth: 2,
  },
  optionBullet: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionBulletCorrect: {
    backgroundColor: '#34C759',
  },
  optionBulletWrong: {
    backgroundColor: '#FF3B30',
  },
  optionBulletText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  optionBulletTextSelected: {
    color: '#fff',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  optionTextCorrect: {
    color: '#34C759',
    fontWeight: '500',
  },
  optionTextWrong: {
    color: '#FF3B30',
    fontWeight: '500',
  },
  explanationBox: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
  },
  footer: {
    marginTop: 8,
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  resultContainer: {
    padding: 16,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultScore: {
    fontSize: 48,
    fontWeight: '700',
    color: '#333',
    marginTop: 24,
  },
  resultPercentage: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
    marginBottom: 24,
  },
  feedbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
    marginBottom: 32,
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  feedbackEmoji: {
    fontSize: 24,
  },
  savingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  savingText: {
    fontSize: 14,
    color: '#666',
  },
  historyCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 24,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyLabel: {
    fontSize: 14,
    color: '#666',
  },
  historyValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  historyBanner: {
    backgroundColor: '#E3F2FD',
    borderLeftWidth: 4,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  historyBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  historyBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  historyBannerText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  historyBannerBold: {
    fontWeight: '700',
    color: '#333',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
  },
});
