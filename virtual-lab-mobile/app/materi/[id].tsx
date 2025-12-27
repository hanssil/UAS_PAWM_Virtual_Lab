import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '@/components/AppHeader';

// Data untuk setiap topik materi
const MATERI_DATA: Record<string, any> = {
  'gerak-lurus': {
    title: 'Gerak Lurus',
    color: '#5AC8FA',
    pengantar: 'Gerak lurus adalah gerak suatu benda pada lintasan garis lurus. Gerak lurus dibagi menjadi dua jenis: Gerak Lurus Beraturan (GLB) dan Gerak Lurus Berubah Beraturan (GLBB).',
    konsep: [
      {
        judul: 'Gerak Lurus Beraturan (GLB)',
        penjelasan: 'GLB adalah gerak benda pada lintasan lurus dengan kecepatan tetap (konstan). Pada GLB, tidak ada percepatan.',
        rumus: 's = v × t',
        keterangan: 's = jarak, v = kecepatan, t = waktu'
      },
      {
        judul: 'Gerak Lurus Berubah Beraturan (GLBB)',
        penjelasan: 'GLBB adalah gerak benda pada lintasan lurus dengan percepatan tetap (konstan). Kecepatan benda berubah secara teratur.',
        rumus: 's = v₀t + ½at²',
        keterangan: 's = jarak, v₀ = kec. awal, a = percepatan, t = waktu'
      },
      {
        judul: 'Kecepatan pada GLBB',
        penjelasan: 'Kecepatan akhir pada GLBB dapat dihitung dengan rumus:',
        rumus: 'v = v₀ + at',
        keterangan: 'v = kec. akhir, v₀ = kec. awal, a = percepatan, t = waktu'
      },
      {
        judul: 'Hubungan v, s, dan a',
        penjelasan: 'Hubungan antara kecepatan, jarak, dan percepatan tanpa variabel waktu:',
        rumus: 'v² = v₀² + 2as',
        keterangan: 'v = kec. akhir, v₀ = kec. awal, a = percepatan, s = jarak'
      }
    ],
    contohSoal: [
      {
        soal: 'Sebuah mobil bergerak dengan kecepatan tetap 60 km/jam. Berapa jarak yang ditempuh dalam 2 jam?',
        penyelesaian: 'Diketahui: v = 60 km/jam, t = 2 jam\nDitanya: s = ?\nJawab: s = v × t = 60 × 2 = 120 km'
      },
      {
        soal: 'Sebuah benda bergerak dengan kecepatan awal 10 m/s dan percepatan 2 m/s². Berapa kecepatan benda setelah 5 detik?',
        penyelesaian: 'Diketahui: v₀ = 10 m/s, a = 2 m/s², t = 5 s\nDitanya: v = ?\nJawab: v = v₀ + at = 10 + (2)(5) = 10 + 10 = 20 m/s'
      }
    ]
  },
  'gerak-parabola': {
    title: 'Gerak Parabola',
    color: '#5AC8FA',
    pengantar: 'Gerak parabola adalah gerak dua dimensi suatu benda yang membentuk lintasan parabola. Gerak ini merupakan perpaduan antara GLB pada sumbu horizontal dan GLBB pada sumbu vertikal.',
    konsep: [
      {
        judul: 'Komponen Kecepatan',
        penjelasan: 'Kecepatan awal diuraikan menjadi komponen horizontal dan vertikal:',
        rumus: 'v₀ₓ = v₀ cos θ\nv₀ᵧ = v₀ sin θ',
        keterangan: 'v₀ₓ = kec. awal horizontal, v₀ᵧ = kec. awal vertikal, v₀ = kec. awal, θ = sudut elevasi'
      },
      {
        judul: 'Jarak Horizontal (Range)',
        penjelasan: 'Jarak mendatar maksimum yang dicapai proyektil:',
        rumus: 'R = (v₀² sin 2θ) / g',
        keterangan: 'R = jarak mendatar maks, v₀ = kec. awal, θ = sudut elevasi, g = percepatan gravitasi'
      },
      {
        judul: 'Tinggi Maksimum',
        penjelasan: 'Tinggi maksimum yang dicapai proyektil:',
        rumus: 'h = (v₀² sin² θ) / 2g',
        keterangan: 'h = tinggi maks, v₀ = kec. awal, θ = sudut elevasi, g = percepatan gravitasi'
      },
      {
        judul: 'Waktu Total',
        penjelasan: 'Waktu total proyektil di udara:',
        rumus: 't = (2v₀ sin θ) / g',
        keterangan: 't = waktu total, v₀ = kec. awal, θ = sudut elevasi, g = percepatan gravitasi'
      }
    ],
    contohSoal: [
      {
        soal: 'Sebuah bola ditendang dengan kecepatan 20 m/s pada sudut 45°. Berapa jarak mendatarnya? (g = 10 m/s²)',
        penyelesaian: 'Diketahui: v₀ = 20 m/s, θ = 45°, g = 10 m/s²\nDitanya: R = ?\nJawab: R = (v₀² sin 2θ)/g = (20² × sin 90°)/10 = (400 × 1)/10 = 40 m'
      },
      {
        soal: 'Dengan data soal di atas, berapa tinggi maksimum yang dicapai?',
        penyelesaian: 'Diketahui: v₀ = 20 m/s, θ = 45°, g = 10 m/s²\nDitanya: h = ?\nJawab: h = (v₀² sin² θ)/2g = (20² × sin² 45°)/20 = (400 × 0.5)/20 = 10 m'
      }
    ]
  },
  'pegas': {
    title: 'Pegas',
    color: '#5AC8FA',
    pengantar: 'Pegas adalah benda elastis yang dapat kembali ke bentuk semula setelah diberikan gaya. Pegas memiliki konstanta pegas (k) yang menunjukkan kekakuan pegas tersebut.',
    konsep: [
      {
        judul: 'Hukum Hooke',
        penjelasan: 'Gaya yang bekerja pada pegas berbanding lurus dengan pertambahan panjang pegas:',
        rumus: 'F = k × Δx',
        keterangan: 'F = gaya pegas, k = konstanta pegas, Δx = pertambahan panjang'
      },
      {
        judul: 'Energi Potensial Pegas',
        penjelasan: 'Energi yang tersimpan pada pegas yang teregang atau tertekan:',
        rumus: 'Eₚ = ½kx²',
        keterangan: 'Eₚ = energi potensial pegas, k = konstanta pegas, x = simpangan (perubahan panjang dari posisi setimbang)'
      },
      {
        judul: 'Periode Getaran',
        penjelasan: 'Waktu yang diperlukan untuk satu getaran penuh:',
        rumus: 'T = 2π√(m/k)',
        keterangan: 'T = periode, m = massa beban, k = konstanta pegas'
      },
      {
        judul: 'Frekuensi Getaran',
        penjelasan: 'Banyaknya getaran per satuan waktu:',
        rumus: 'f = 1/T = (1/2π)√(k/m)',
        keterangan: 'f = frekuensi, T = periode, m = massa beban, k = konstanta pegas'
      }
    ],
    contohSoal: [
      {
        soal: 'Sebuah pegas dengan konstanta 200 N/m ditarik sejauh 5 cm. Berapa gaya yang bekerja?',
        penyelesaian: 'Diketahui: k = 200 N/m, Δx = 5 cm = 0.05 m\nDitanya: F = ?\nJawab: F = k × Δx = 200 × 0.05 = 10 N'
      },
      {
        soal: 'Massa 2 kg digantung pada pegas dengan k = 100 N/m. Berapa periode getarannya?',
        penyelesaian: 'Diketahui: m = 2 kg, k = 100 N/m\nDitanya: T = ?\nJawab: T = 2π√(m/k) = 2π√(2/100) = 2π√0.02 ≈ 2 × 3.14 × 0.141 ≈ 0.89 s'
      }
    ]
  }
};

export default function MateriDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const materi = MATERI_DATA[id || ''];

  if (!materi) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Materi tidak ditemukan</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Kembali</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* App Header */}
      <AppHeader showBackButton={true} />

      {/* Page Title with Color */}
      <View style={[styles.pageHeader, { backgroundColor: materi.color }]}>
        <Text style={styles.pageTitle}>{materi.title}</Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Pengantar */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="book-outline" size={20} color={materi.color} />
            <Text style={[styles.sectionTitle, { color: materi.color }]}>Pengantar</Text>
          </View>
          <Text style={styles.sectionText}>{materi.pengantar}</Text>
        </View>

        {/* Konsep Utama */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb-outline" size={20} color={materi.color} />
            <Text style={[styles.sectionTitle, { color: materi.color }]}>Konsep Utama</Text>
          </View>
          
          {materi.konsep.map((item: any, index: number) => (
            <View key={index} style={styles.konsepItem}>
              <Text style={styles.konsepJudul}>{item.judul}</Text>
              <Text style={styles.konsepPenjelasan}>{item.penjelasan}</Text>
              
              <View style={[styles.rumusBox, { borderLeftColor: materi.color }]}>
                <Text style={styles.rumusLabel}>Rumus:</Text>
                <Text style={styles.rumusText}>{item.rumus}</Text>
                {item.keterangan && (
                  <Text style={styles.keteranganText}>Keterangan: {item.keterangan}</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Contoh Soal */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text-outline" size={20} color={materi.color} />
            <Text style={[styles.sectionTitle, { color: materi.color }]}>Contoh Soal</Text>
          </View>
          
          {materi.contohSoal.map((item: any, index: number) => (
            <View key={index} style={styles.soalItem}>
              <View style={[styles.soalBadge, { backgroundColor: materi.color }]}>
                <Text style={styles.soalBadgeText}>Soal {index + 1}</Text>
              </View>
              <Text style={styles.soalText}>{item.soal}</Text>
              
              <View style={styles.penyelesaianBox}>
                <Text style={styles.penyelesaianLabel}>Penyelesaian:</Text>
                <Text style={styles.penyelesaianText}>{item.penyelesaian}</Text>
              </View>
            </View>
          ))}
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
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
  },
  konsepItem: {
    marginBottom: 20,
  },
  konsepJudul: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  konsepPenjelasan: {
    fontSize: 14,
    lineHeight: 22,
    color: '#555',
    marginBottom: 12,
  },
  rumusBox: {
    backgroundColor: '#f9f9f9',
    borderLeftWidth: 4,
    borderRadius: 8,
    padding: 12,
  },
  rumusLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  rumusText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  keteranganText: {
    fontSize: 12,
    color: '#777',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  soalItem: {
    marginBottom: 20,
  },
  soalBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  soalBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  soalText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginBottom: 12,
    fontWeight: '500',
  },
  penyelesaianBox: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 12,
  },
  penyelesaianLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0066cc',
    marginBottom: 6,
  },
  penyelesaianText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#333',
    fontFamily: 'monospace',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
