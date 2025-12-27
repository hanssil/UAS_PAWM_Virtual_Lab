# 🧪 Implementasi Lab Virtual Mobile - Dokumentasi Teknis

## 📚 **PERBEDAAN ARSITEKTUR: WEB vs MOBILE**

### **WEB (HTML + Vanilla JavaScript)**

```javascript
// 1. DOM MANIPULATION
const object = document.getElementById('object');
object.style.left = '100px';
object.style.top = '50px';

// 2. ANIMASI dengan setInterval (60 FPS target)
let animationID = setInterval(() => {
  // Update posisi setiap ~16ms
  posisi += kecepatan * deltaTime;
  object.style.left = posisi + 'px';
}, 16);

// 3. EVENT HANDLING
button.addEventListener('click', () => {
  startSimulation();
});

// 4. STATE MANAGEMENT dengan variabel global
let isRunning = false;
let isPaused = false;
let simulationTime = 0;
```

**Karakteristik Web:**
- ✅ Simple: Direct DOM manipulation
- ✅ Familiar: Standard JavaScript APIs
- ❌ Performance: setInterval tidak sinkron dengan refresh rate
- ❌ Tidak hardware accelerated
- ❌ Blocking main thread

---

### **MOBILE (React Native + TypeScript)**

```typescript
// 1. COMPONENT STATE dengan React Hooks
const [v0, setV0] = useState(10);
const [isRunning, setIsRunning] = useState(false);
const [simulationTime, setSimulationTime] = useState(0);

// 2. ANIMATED VALUES (GPU Accelerated!)
const position = useRef(new Animated.Value(0)).current;

// 3. ANIMASI dengan requestAnimationFrame
const animate = (timestamp: number) => {
  const elapsed = (timestamp - startTime) / 1000;
  const s = v0 * elapsed + 0.5 * a * elapsed * elapsed;
  
  position.setValue(s * pixelScale); // Update GPU value
  
  if (elapsed < tMax) {
    animationRef.current = requestAnimationFrame(animate);
  }
};

// 4. RENDERING dengan Animated Component
<Animated.View
  style={[
    styles.object,
    { transform: [{ translateX: position }] } // GPU layer!
  ]}
>
  <Ionicons name="car-sport" size={32} />
</Animated.View>
```

**Karakteristik Mobile:**
- ✅ **Performance**: `useNativeDriver: true` → GPU acceleration
- ✅ **Smooth**: requestAnimationFrame sinkron dengan refresh rate (60/120 FPS)
- ✅ **Non-blocking**: Animation di native thread, tidak block UI
- ✅ **React paradigm**: Declarative, state-driven
- ❌ Complexity: Perlu understand hooks, refs, animated API

---

## 🔍 **KEY CONCEPTS**

### **1. requestAnimationFrame vs setInterval**

**setInterval (Web):**
```javascript
let interval = setInterval(() => {
  updatePosition();
}, 16); // Target 60 FPS (16ms)

// Problem:
// - Tidak guarantee 60 FPS
// - Berjalan terus meskipun tab tidak aktif
// - Bisa drift dari actual refresh rate
```

**requestAnimationFrame (Mobile):**
```typescript
const animate = (timestamp: number) => {
  updatePosition(timestamp);
  animationRef.current = requestAnimationFrame(animate);
};

animationRef.current = requestAnimationFrame(animate);

// Advantages:
// ✅ Sinkron dengan device refresh rate (60/90/120 Hz)
// ✅ Auto pause saat app di background
// ✅ Lebih smooth dan efficient
```

---

### **2. Transform vs Position**

**Web (style.left/top):**
```javascript
object.style.left = '100px';  // ❌ Trigger layout reflow
object.style.top = '50px';     // ❌ Expensive operation
```

**Mobile (transform):**
```typescript
<Animated.View
  style={{
    transform: [
      { translateX: 100 },  // ✅ GPU compositing layer
      { translateY: 50 }     // ✅ No layout recalculation
    ]
  }}
/>
```

**Why transform is faster:**
- Transform menggunakan GPU compositing layer terpisah
- Tidak trigger layout recalculation (reflow)
- Hardware accelerated di native thread
- 60 FPS smooth bahkan untuk animasi kompleks

---

### **3. State Management**

**Web (Global variables):**
```javascript
let v0 = 10;
let a = 2;
let tMax = 5;
let isRunning = false;

function updateV0(value) {
  v0 = value;
  updateDisplay(); // Manual update UI
}
```

**Mobile (React Hooks):**
```typescript
const [v0, setV0] = useState(10);
const [a, setA] = useState(2);
const [tMax, setTMax] = useState(5);
const [isRunning, setIsRunning] = useState(false);

// UI automatically re-renders when state changes!
<Text>{v0.toFixed(2)} m/s</Text>
```

**React State Benefits:**
- ✅ Automatic re-rendering
- ✅ Predictable data flow
- ✅ Easy to debug with React DevTools
- ✅ Component-scoped (tidak global pollution)

---

### **4. useRef vs useState**

**useState (untuk UI yang perlu re-render):**
```typescript
const [simulationTime, setSimulationTime] = useState(0);

// Setiap update → component re-render → UI update
setSimulationTime(elapsed);
```

**useRef (untuk values yang tidak perlu re-render):**
```typescript
const position = useRef(new Animated.Value(0)).current;
const animationRef = useRef<number | null>(null);

// Update value TANPA trigger re-render (performance!)
position.setValue(100);
animationRef.current = requestAnimationFrame(animate);
```

**Kapan pakai apa:**
- `useState`: UI display (time, score, results)
- `useRef`: Animation values, timers, DOM references

---

## 🎨 **LAYOUT STRATEGY**

### **Web (Landscape Oriented):**
```
┌─────────────────────────────────────┐
│ Header                              │
├──────────────┬──────────────────────┤
│              │                      │
│  Controls    │    Visualization     │
│  (Sidebar)   │       (Canvas)       │
│              │                      │
├──────────────┴──────────────────────┤
│ Results                             │
└─────────────────────────────────────┘
```

### **Mobile (Portrait Optimized):**
```
┌─────────────────────┐
│ Header              │
├─────────────────────┤
│                     │
│   Visualization     │
│     (Top 30%)       │
│                     │
├─────────────────────┤
│   Time Display      │
├─────────────────────┤
│   Control Buttons   │
│  [Start] [Pause]    │
├─────────────────────┤
│   Parameters        │
│   [Sliders]         │
├─────────────────────┤
│   Results           │
│   (Calculations)    │
└─────────────────────┘
```

**Mobile Design Principles:**
- ✅ Vertical scrolling (natural for phone)
- ✅ Visualization at top (first view)
- ✅ Touch-friendly buttons (min 44x44 pt)
- ✅ Large sliders for parameter control
- ✅ Cards untuk visual hierarchy

---

## ⚙️ **PHYSICS ENGINE (SAMA DI WEB & MOBILE)**

### **Gerak Lurus**
```typescript
// Input Parameters
v0: number;  // Kecepatan awal (m/s)
a: number;   // Percepatan (m/s²)
t: number;   // Waktu (s)

// Physics Formulas
v(t) = v0 + a*t                    // Kecepatan
s(t) = v0*t + 0.5*a*t²             // Jarak

// Animation Loop
const animate = (timestamp: number) => {
  const elapsed = (timestamp - startTime) / 1000;
  
  const currentS = v0 * elapsed + 0.5 * a * elapsed * elapsed;
  const pixelPosition = currentS * PIXEL_SCALE; // 1m = 30px
  
  position.setValue(pixelPosition);
  
  if (elapsed < tMax) {
    requestAnimationFrame(animate);
  }
};
```

### **Gerak Parabola**
```typescript
// Input Parameters
v0: number;      // Kecepatan awal (m/s)
angle: number;   // Sudut elevasi (°)
g: number;       // Gravitasi (m/s²)

// Convert to components
const angleRad = angle * (Math.PI / 180);
const v0x = v0 * Math.cos(angleRad);
const v0y = v0 * Math.sin(angleRad);

// Physics Formulas
x(t) = v0x * t                         // Posisi horizontal
y(t) = v0y * t - 0.5 * g * t²          // Posisi vertikal
R = (v0² * sin(2θ)) / g                // Range maksimal
H = (v0² * sin²(θ)) / (2g)             // Tinggi maksimal
T = (2 * v0 * sin(θ)) / g              // Waktu total

// Animation Loop (2D)
const animate = (timestamp: number) => {
  const elapsed = (timestamp - startTime) / 1000;
  
  const x = v0x * elapsed;
  const y = v0y * elapsed - 0.5 * g * elapsed * elapsed;
  
  if (y < 0) {
    // Bola menyentuh tanah, stop
    handleStop();
    return;
  }
  
  positionX.setValue(x * PIXEL_SCALE);
  positionY.setValue(-y * PIXEL_SCALE); // Negative karena Y terbalik di screen
  
  requestAnimationFrame(animate);
};
```

### **Gerak Harmonik (Pegas)**
```typescript
// Input Parameters
m: number;  // Massa (kg)
k: number;  // Konstanta pegas (N/m)
A: number;  // Amplitudo (m)

// Derived Parameters
ω = √(k/m)                    // Frekuensi sudut (rad/s)
T = 2π/ω                      // Periode (s)
f = 1/T                       // Frekuensi (Hz)
E = 0.5 * k * A²              // Energi total (J)

// Physics Formulas (SHM - Simple Harmonic Motion)
y(t) = A * cos(ωt)                      // Posisi
v(t) = -A * ω * sin(ωt)                 // Kecepatan
a(t) = -A * ω² * cos(ωt)                // Percepatan

// Equilibrium position (gravitasi)
const g = 9.8;
const y_eq = (m * g) / k;               // Perpanjangan setimbang

// Animation Loop
const animate = (timestamp: number) => {
  const elapsed = (timestamp - startTime) / 1000;
  
  const y = A * Math.cos(omega * elapsed);
  const v = -A * omega * Math.sin(omega * elapsed);
  
  // Posisi visual = equilibrium + displacement
  const visualPosition = y_eq + y;
  
  springHeight.setValue(visualPosition * PIXEL_SCALE);
  
  requestAnimationFrame(animate);
};
```

---

## 🚀 **PERFORMANCE OPTIMIZATION**

### **1. useNativeDriver: true**
```typescript
Animated.timing(position, {
  toValue: 100,
  duration: 1000,
  useNativeDriver: true,  // ✅ Run on native thread!
}).start();
```
**Benefits:**
- Animation berjalan di native thread (tidak block JavaScript)
- 60 FPS smooth meskipun JS thread busy
- **Limitation**: Hanya untuk transform dan opacity

### **2. Memoization**
```typescript
// ❌ Bad: Recalculate every render
const vt = v0 + a * tMax;

// ✅ Good: Memoize with useMemo
const vt = useMemo(() => v0 + a * tMax, [v0, a, tMax]);
```

### **3. Debounce Slider Updates**
```typescript
// ❌ Bad: Update state on every slider change (60x per second!)
<Slider onValueChange={(value) => setV0(value)} />

// ✅ Better: Controlled updates
<Slider
  value={v0}
  onValueChange={setV0}          // Visual feedback instant
  onSlidingComplete={setV0}      // State update on release
/>
```

### **4. Cleanup Effects**
```typescript
useEffect(() => {
  // Start animation
  animationRef.current = requestAnimationFrame(animate);
  
  // ✅ CRITICAL: Cleanup on unmount!
  return () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };
}, []);
```

---

## 📦 **DEPENDENCIES**

```json
{
  "@react-native-community/slider": "^4.x",
  "react-native-reanimated": "^3.x",
  "react-native-svg": "^15.x" (optional, untuk advanced graphics)
}
```

**Installation:**
```bash
npm install @react-native-community/slider
```

---

## 🎯 **IMPLEMENTATION CHECKLIST**

### **Gerak Lurus** ✅
- [x] State management (v0, a, tMax)
- [x] Animated position (translateX)
- [x] requestAnimationFrame loop
- [x] Start/Pause/Resume/Stop controls
- [x] Parameter sliders
- [x] Real-time calculations display
- [x] Physics formulas correct

### **Gerak Parabola** ⏳
- [ ] 2D animation (translateX + translateY)
- [ ] Cannon rotation based on angle
- [ ] Trajectory path tracking
- [ ] Ground collision detection
- [ ] Range & height calculations

### **Gerak Harmonik (Pegas)** ⏳
- [ ] Vertical spring animation
- [ ] Mass oscillation
- [ ] Equilibrium line indicator
- [ ] Period & frequency display
- [ ] Energy conservation

---

## 🐛 **COMMON ISSUES & SOLUTIONS**

### **Issue 1: Animation jerky/laggy**
```typescript
// ❌ Problem: Update state setiap frame
const animate = () => {
  setSimulationTime(elapsed);  // Trigger re-render 60x/second!
};

// ✅ Solution: Batch state updates
const animate = () => {
  // Update animated values (no re-render)
  position.setValue(newPos);
  
  // Update state only occasionally (e.g., every 100ms)
  if (elapsed % 0.1 < 0.016) {
    setSimulationTime(elapsed);
  }
};
```

### **Issue 2: Memory leak**
```typescript
// ❌ Problem: Forgot cleanup
useEffect(() => {
  animationRef.current = requestAnimationFrame(animate);
}, []);

// ✅ Solution: Always cleanup
useEffect(() => {
  animationRef.current = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(animationRef.current!);
}, []);
```

### **Issue 3: Pause/Resume not working**
```typescript
// ❌ Problem: Lost time reference
const handlePause = () => {
  cancelAnimationFrame(animationRef.current);
};

// ✅ Solution: Save elapsed time
const handlePause = () => {
  cancelAnimationFrame(animationRef.current);
  pausedTimeRef.current = performance.now() - startTimeRef.current;
};

const handleResume = () => {
  startTimeRef.current = performance.now() - pausedTimeRef.current;
  animationRef.current = requestAnimationFrame(animate);
};
```

---

## 📖 **RESOURCES**

- [React Native Animated API](https://reactnative.dev/docs/animated)
- [requestAnimationFrame MDN](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
- [React Hooks Documentation](https://react.dev/reference/react)
- [Performance Optimization](https://reactnative.dev/docs/performance)

---

**Status:** Gerak Lurus ✅ Completed | Gerak Parabola & Pegas 🚧 In Progress
