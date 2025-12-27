import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import AppHeader from '@/components/AppHeader';

/**
 * PENJELASAN TEKNIS LAB GERAK LURUS (MOBILE)
 * 
 * PERBEDAAN DENGAN WEB:
 * 1. WEB: setInterval + DOM manipulation (element.style.left)
 *    MOBILE: Animated.timing + useNativeDriver (hardware accelerated)
 * 
 * 2. WEB: Posisi dalam px (pixels)
 *    MOBILE: Transform translateX (lebih performant, GPU accelerated)
 * 
 * 3. WEB: Canvas atau HTML elements untuk visual
 *    MOBILE: Animated.View dengan styling React Native
 * 
 * PHYSICS LOGIC (SAMA):
 * - v(t) = v₀ + at (kecepatan)
 * - s(t) = v₀t + ½at² (jarak)
 * - Animasi frame-by-frame dengan delta time
 */

interface LabData {
  title: string;
  color: string;
  param1: { label: string; unit: string; min: number; max: number; default: number; };
  param2: { label: string; unit: string; min: number; max: number; default: number; };
  param3: { label: string; unit: string; min: number; max: number; default: number; };
}

const LAB_DATA: Record<string, LabData> = {
  'gerak-lurus': {
    title: 'Gerak Lurus',
    color: '#34C759',
    param1: { label: 'Kecepatan Awal (v₀)', unit: 'm/s', min: 0, max: 50, default: 10 },
    param2: { label: 'Percepatan (a)', unit: 'm/s²', min: -10, max: 10, default: 2 },
    param3: { label: 'Waktu Maksimal (t)', unit: 's', min: 1, max: 10, default: 5 },
  },
  'gerak-parabola': {
    title: 'Gerak Parabola',
    color: '#34C759',
    param1: { label: 'Kecepatan Awal (v₀)', unit: 'm/s', min: 10, max: 50, default: 30 },
    param2: { label: 'Sudut (θ)', unit: '°', min: 0, max: 90, default: 45 },
    param3: { label: 'Gravitasi (g)', unit: 'm/s²', min: 1, max: 15, default: 9.8 },
  },
  'pegas': {
    title: 'Gerak Harmonik (Pegas)',
    color: '#34C759',
    param1: { label: 'Massa (m)', unit: 'kg', min: 0.1, max: 5, default: 1 },
    param2: { label: 'Konstanta Pegas (k)', unit: 'N/m', min: 1, max: 100, default: 20 },
    param3: { label: 'Amplitudo (A)', unit: 'm', min: 0.1, max: 2, default: 0.5 },
  },
};

export default function LabScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lab = LAB_DATA[id || ''];

  // === STATE MANAGEMENT ===
  const [v0, setV0] = useState(lab?.param1.default || 10);
  const [a, setA] = useState(lab?.param2.default || 2);
  const [tMax, setTMax] = useState(lab?.param3.default || 5);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [simulationTime, setSimulationTime] = useState(0);

  // === ANIMATED VALUES ===
  // useRef untuk animated values agar tidak re-render setiap frame
  const positionX = useRef(new Animated.Value(0)).current; // Posisi horizontal
  const positionY = useRef(new Animated.Value(0)).current; // Posisi vertikal
  const animationRef = useRef<number | null>(null); // requestAnimationFrame ID
  const startTimeRef = useRef<number>(0); // Waktu mulai simulasi
  const pausedTimeRef = useRef<number>(0); // Total waktu di-pause

  // === CALCULATED RESULTS ===
  // Gerak Lurus
  const vt = v0 + a * tMax;
  const sTotal = v0 * tMax + 0.5 * a * tMax * tMax;
  const currentV = v0 + a * simulationTime;
  const currentS = v0 * simulationTime + 0.5 * a * simulationTime * simulationTime;

  // Gerak Parabola
  const angleRad = (a * Math.PI) / 180; // a = sudut dalam derajat
  const v0x = v0 * Math.cos(angleRad);
  const v0y = v0 * Math.sin(angleRad);
  const g = tMax; // tMax = gravitasi untuk parabola
  const timeTotal = g > 0 ? (2 * v0 * Math.sin(angleRad)) / g : 0;
  const range = g > 0 ? (v0 * v0 * Math.sin(2 * angleRad)) / g : 0;
  const heightMax = g > 0 ? (v0 * v0 * Math.sin(angleRad) * Math.sin(angleRad)) / (2 * g) : 0;
  const currentX = v0x * simulationTime;
  const currentY = v0y * simulationTime - 0.5 * g * simulationTime * simulationTime;

  // Pegas (SHM)
  const m = v0; // v0 = massa
  const k = a; // a = konstanta pegas
  const A = tMax; // tMax = amplitudo
  const omega = Math.sqrt(k / m);
  const T = (2 * Math.PI) / omega; // Periode
  const f = 1 / T; // Frekuensi
  const E = 0.5 * k * A * A; // Energi total
  const currentYSpring = A * Math.cos(omega * simulationTime); // Posisi
  const currentVSpring = -A * omega * Math.sin(omega * simulationTime); // Kecepatan

  /**
   * ANIMASI LOOP (CORE LOGIC)
   * Support 3 jenis lab: Gerak Lurus, Parabola, Pegas
   * 
   * AUTO-SCALING: Adjust pixel scale based on expected distance
   * Agar objek tidak keluar dari layar dengan berbagai parameter
   */
  const animate = (timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp;
    }

    const elapsed = (timestamp - startTimeRef.current - pausedTimeRef.current) / 1000;
    setSimulationTime(elapsed);

    const maxWidth = 280; // Max pixels horizontal (lebih kecil dari lebar area)
    const maxHeight = 160; // Max pixels vertical

    if (id === 'gerak-lurus') {
      // GERAK LURUS: Horizontal movement
      const s = v0 * elapsed + 0.5 * a * elapsed * elapsed;
      
      // Auto-scale: Fit max distance to screen
      const maxDistance = v0 * tMax + 0.5 * a * tMax * tMax;
      const pixelScale = maxDistance > 0 ? maxWidth / Math.max(maxDistance, 10) : 10;
      
      const newPosition = Math.min(s * pixelScale, maxWidth);
      positionX.setValue(newPosition);

      if (elapsed >= tMax) {
        handleStop();
        return;
      }
    } else if (id === 'gerak-parabola') {
      // GERAK PARABOLA: 2D projectile motion
      const angleRad = (a * Math.PI) / 180;
      const v0x = v0 * Math.cos(angleRad);
      const v0y = v0 * Math.sin(angleRad);
      const g = tMax; // gravitasi

      const x = v0x * elapsed;
      const y = v0y * elapsed - 0.5 * g * elapsed * elapsed;

      // Auto-scale based on range and height
      const maxRange = g > 0 ? (v0 * v0 * Math.sin(2 * angleRad)) / g : v0 * 5;
      const maxHeightCalc = g > 0 ? (v0 * v0 * Math.sin(angleRad) * Math.sin(angleRad)) / (2 * g) : v0;
      
      const scaleX = maxRange > 0 ? maxWidth / Math.max(maxRange, 5) : 5;
      const scaleY = maxHeightCalc > 0 ? maxHeight / Math.max(maxHeightCalc, 5) : 5;
      const pixelScale = Math.min(scaleX, scaleY); // Use smaller scale

      positionX.setValue(Math.min(x * pixelScale, maxWidth));
      positionY.setValue(Math.max(-y * pixelScale, -maxHeight)); // Negative karena Y terbalik

      // Stop jika bola menyentuh tanah atau melewati area
      if (y < 0 || x * pixelScale > maxWidth) {
        handleStop();
        return;
      }
    } else if (id === 'pegas') {
      // PEGAS: Simple Harmonic Motion (vertical)
      const m = v0; // massa
      const k = a; // konstanta pegas
      const A = tMax; // amplitudo
      const omega = Math.sqrt(k / m);

      const y = A * Math.cos(omega * elapsed);
      
      // Auto-scale based on amplitude
      const pixelScale = A > 0 ? (maxHeight / 2) / Math.max(A, 0.5) : 30;
      
      positionY.setValue(y * pixelScale);

      // Loop terus (SHM tidak berhenti)
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  /**
   * START SIMULATION
   */
  const handleStart = () => {
    setIsRunning(true);
    setIsPaused(false);
    startTimeRef.current = 0;
    pausedTimeRef.current = 0;
    setSimulationTime(0);
    positionX.setValue(0);
    positionY.setValue(0);
    animationRef.current = requestAnimationFrame(animate);
  };

  /**
   * PAUSE SIMULATION
   * Simpan waktu saat pause untuk resume nanti
   */
  const handlePause = () => {
    setIsPaused(true);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };

  /**
   * RESUME SIMULATION
   * Lanjutkan dari waktu yang tersimpan
   */
  const handleResume = () => {
    setIsPaused(false);
    pausedTimeRef.current = performance.now() - startTimeRef.current - simulationTime * 1000;
    animationRef.current = requestAnimationFrame(animate);
  };

  /**
   * STOP SIMULATION
   */
  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };

  /**
   * RESET SIMULATION
   */
  const handleReset = () => {
    handleStop();
    setSimulationTime(0);
    positionX.setValue(0);
    positionY.setValue(0);
    setV0(lab.param1.default);
    setA(lab.param2.default);
    setTMax(lab.param3.default);
  };

  // Cleanup saat unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!lab) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <AppHeader showBackButton={true} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Lab tidak ditemukan</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <AppHeader showBackButton={true} />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        
        {/* JUDUL */}
        <View style={[styles.header, { backgroundColor: lab.color }]}>
          <Text style={styles.headerTitle}>Lab Virtual: {lab.title}</Text>
        </View>

        {/* AREA SIMULASI */}
        <View style={styles.simulationCard}>
          <Text style={styles.sectionTitle}>Simulasi</Text>
          
          {/* Visualization Area */}
          <View style={styles.visualizationArea}>
            {id === 'gerak-lurus' && (
              <>
                <View style={styles.track} />
                <Animated.View
                  style={[
                    styles.object,
                    { transform: [{ translateX: positionX }] }
                  ]}
                >
                  <Ionicons name="car-sport" size={32} color={lab.color} />
                </Animated.View>
              </>
            )}

            {id === 'gerak-parabola' && (
              <>
                <View style={styles.ground} />
                <View style={[styles.cannon, { transform: [{ rotate: `${-a}deg` }] }]}>
                  <Ionicons name="arrow-forward" size={24} color="#666" />
                </View>
                <Animated.View
                  style={[
                    styles.projectile,
                    {
                      transform: [
                        { translateX: positionX },
                        { translateY: positionY }
                      ]
                    }
                  ]}
                >
                  <View style={[styles.ball, { backgroundColor: lab.color }]} />
                </Animated.View>
              </>
            )}

            {id === 'pegas' && (
              <View style={styles.springContainer}>
                <View style={styles.ceiling} />
                <Animated.View
                  style={[
                    styles.springMass,
                    { transform: [{ translateY: positionY }] }
                  ]}
                >
                  <View style={styles.spring} />
                  <View style={[styles.mass, { backgroundColor: lab.color }]}>
                    <Text style={styles.massText}>{m.toFixed(1)} kg</Text>
                  </View>
                </Animated.View>
                <View style={styles.equilibriumLine} />
              </View>
            )}
          </View>

          {/* Time Display */}
          <Text style={styles.timeDisplay}>
            Waktu: {simulationTime.toFixed(2)} s
          </Text>

          {/* Control Buttons */}
          <View style={styles.controlButtons}>
            {!isRunning && !isPaused && (
              <Pressable
                style={[styles.button, styles.startButton]}
                onPress={handleStart}
              >
                <Ionicons name="play" size={20} color="#fff" />
                <Text style={styles.buttonText}>Mulai</Text>
              </Pressable>
            )}

            {isRunning && !isPaused && (
              <>
                <Pressable
                  style={[styles.button, styles.pauseButton]}
                  onPress={handlePause}
                >
                  <Ionicons name="pause" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Jeda</Text>
                </Pressable>
                <Pressable
                  style={[styles.button, styles.stopButton]}
                  onPress={handleStop}
                >
                  <Ionicons name="stop" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Stop</Text>
                </Pressable>
              </>
            )}

            {isPaused && (
              <>
                <Pressable
                  style={[styles.button, styles.startButton]}
                  onPress={handleResume}
                >
                  <Ionicons name="play" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Lanjut</Text>
                </Pressable>
                <Pressable
                  style={[styles.button, styles.stopButton]}
                  onPress={handleStop}
                >
                  <Ionicons name="stop" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Stop</Text>
                </Pressable>
              </>
            )}

            <Pressable
              style={[styles.button, styles.resetButton, (isRunning || isPaused) && styles.buttonDisabled]}
              onPress={handleReset}
              disabled={isRunning || isPaused}
            >
              <Ionicons name="refresh" size={20} color={(isRunning || isPaused) ? '#ccc' : '#fff'} />
              <Text style={[styles.buttonText, (isRunning || isPaused) && styles.buttonTextDisabled]}>
                Reset
              </Text>
            </Pressable>
          </View>
        </View>

        {/* PARAMETER INPUT */}
        <View style={styles.parameterCard}>
          <Text style={styles.sectionTitle}>Parameter</Text>

          {/* Param 1: v₀ */}
          <View style={styles.parameterItem}>
            <View style={styles.parameterHeader}>
              <Text style={styles.parameterLabel}>{lab.param1.label}</Text>
              <Text style={styles.parameterValue}>{v0.toFixed(2)} {lab.param1.unit}</Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={lab.param1.min}
              maximumValue={lab.param1.max}
              value={v0}
              onValueChange={setV0}
              minimumTrackTintColor={lab.color}
              maximumTrackTintColor="#ddd"
              thumbTintColor={lab.color}
              disabled={isRunning || isPaused}
            />
          </View>

          {/* Param 2: a */}
          <View style={styles.parameterItem}>
            <View style={styles.parameterHeader}>
              <Text style={styles.parameterLabel}>{lab.param2.label}</Text>
              <Text style={styles.parameterValue}>{a.toFixed(2)} {lab.param2.unit}</Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={lab.param2.min}
              maximumValue={lab.param2.max}
              value={a}
              onValueChange={setA}
              minimumTrackTintColor={lab.color}
              maximumTrackTintColor="#ddd"
              thumbTintColor={lab.color}
              disabled={isRunning || isPaused}
            />
          </View>

          {/* Param 3: t */}
          <View style={styles.parameterItem}>
            <View style={styles.parameterHeader}>
              <Text style={styles.parameterLabel}>{lab.param3.label}</Text>
              <Text style={styles.parameterValue}>{tMax.toFixed(2)} {lab.param3.unit}</Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={lab.param3.min}
              maximumValue={lab.param3.max}
              value={tMax}
              onValueChange={setTMax}
              minimumTrackTintColor={lab.color}
              maximumTrackTintColor="#ddd"
              thumbTintColor={lab.color}
              disabled={isRunning || isPaused}
            />
          </View>
        </View>

        {/* HASIL PERHITUNGAN */}
        <View style={styles.resultsCard}>
          <Text style={styles.sectionTitle}>Hasil</Text>

          {id === 'gerak-lurus' && (
            <>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Kecepatan Awal (v₀):</Text>
                <Text style={styles.resultValue}>{v0.toFixed(3)} m/s</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Jarak Saat Ini (s):</Text>
                <Text style={styles.resultValue}>{currentS.toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Kecepatan Akhir (v):</Text>
                <Text style={styles.resultValue}>{vt.toFixed(3)} m/s</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Jarak Total (s):</Text>
                <Text style={styles.resultValue}>{sTotal.toFixed(3)} m</Text>
              </View>
            </>
          )}

          {id === 'gerak-parabola' && (
            <>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Posisi X:</Text>
                <Text style={styles.resultValue}>{currentX.toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Posisi Y:</Text>
                <Text style={styles.resultValue}>{Math.max(0, currentY).toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Jangkauan (R):</Text>
                <Text style={styles.resultValue}>{range.toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Tinggi Maks (H):</Text>
                <Text style={styles.resultValue}>{heightMax.toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Waktu Total (T):</Text>
                <Text style={styles.resultValue}>{timeTotal.toFixed(3)} s</Text>
              </View>
            </>
          )}

          {id === 'pegas' && (
            <>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Posisi (y):</Text>
                <Text style={styles.resultValue}>{currentYSpring.toFixed(3)} m</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Kecepatan (v):</Text>
                <Text style={styles.resultValue}>{currentVSpring.toFixed(3)} m/s</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Periode (T):</Text>
                <Text style={styles.resultValue}>{T.toFixed(3)} s</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Frekuensi (f):</Text>
                <Text style={styles.resultValue}>{f.toFixed(3)} Hz</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Energi Total (E):</Text>
                <Text style={styles.resultValue}>{E.toFixed(3)} J</Text>
              </View>
            </>
          )}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  simulationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  visualizationArea: {
    height: 200,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    position: 'relative',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  track: {
    position: 'absolute',
    bottom: 40,
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: '#ddd',
  },
  object: {
    position: 'absolute',
    left: 10,
    bottom: 30,
  },
  // Parabola styles
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#8B4513',
  },
  cannon: {
    position: 'absolute',
    left: 20,
    bottom: 10,
    transformOrigin: 'left center',
  },
  projectile: {
    position: 'absolute',
    left: 20,
    bottom: 20,
  },
  ball: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  // Pegas styles
  springContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
  },
  ceiling: {
    width: 100,
    height: 8,
    backgroundColor: '#666',
    borderRadius: 4,
    position: 'absolute',
    top: 10,
  },
  springMass: {
    position: 'absolute',
    top: 20,
    alignItems: 'center',
  },
  spring: {
    width: 2,
    height: 40,
    backgroundColor: '#999',
    marginBottom: 5,
  },
  mass: {
    width: 60,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333',
  },
  massText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  equilibriumLine: {
    position: 'absolute',
    top: '50%',
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: '#FF3B30',
    opacity: 0.5,
  },
  timeDisplay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: '#34C759',
  },
  pauseButton: {
    backgroundColor: '#FF9500',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  resetButton: {
    backgroundColor: '#007AFF',
  },
  buttonDisabled: {
    backgroundColor: '#eee',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonTextDisabled: {
    color: '#ccc',
  },
  parameterCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  parameterItem: {
    marginBottom: 20,
  },
  parameterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  parameterLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  parameterValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  resultsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultLabel: {
    fontSize: 14,
    color: '#666',
  },
  resultValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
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
