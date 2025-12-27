# 🔗 Quiz History Unified (Web + Mobile)

## Perubahan yang Dilakukan

Sebelumnya, web dan mobile menyimpan history kuis di collection **terpisah**, sehingga user yang login dengan akun yang sama tidak bisa melihat history yang sinkron antara web dan mobile.

### ❌ Sebelumnya (Terpisah)

**Web:**
- Collection: `quizResults`
- Document ID: `${uid}__${topic}` (contoh: `abc123__gerak-lurus`)
- userId: Firebase UID

**Mobile:**
- Collection: `quiz-results` ❌ BEDA
- Document ID: Auto-generated ❌ BEDA  
- userId: Email ❌ BEDA

### ✅ Sekarang (Unified)

Keduanya sekarang menggunakan:
- Collection: `quizResults` ✅
- Document ID: `${uid}__${topic}` ✅
- userId: Firebase UID ✅
- Field names sama persis ✅

## Struktur Data

```typescript
{
  userId: string;          // Firebase Auth UID (bukan email!)
  userEmail: string;       // Email user
  topic: string;           // "gerak-lurus" | "gerak-parabola" | "pegas"
  correctAnswers: number;  // 0-5
  totalQuestions: number;  // 5
  lastScore: number;       // Persentase 0-100
  completedAt: string;     // ISO date string
  attempts: number;        // Jumlah percobaan
}
```

## Document ID Strategy

Document ID dibuat dengan format: `${Firebase_UID}__${topic}`

**Contoh:**
- User dengan UID `zWC714Zp6xdvTgqcTVJZVN5jghD2`
- Topic: `pegas`
- Document ID: `zWC714Zp6xdvTgqcTVJZVN5jghD2__pegas`

Keuntungan:
- ✅ Satu user hanya punya 1 document per topic
- ✅ Update otomatis (tidak duplikat data)
- ✅ Query super cepat (langsung getDoc, tidak perlu query)
- ✅ Web dan mobile baca/tulis document yang sama

## Hasil

Sekarang:
1. ✅ User login di **web** → kerjakan kuis → history tersimpan
2. ✅ User login di **mobile** dengan akun yang sama → **history terlihat!**
3. ✅ Kerjakan kuis lagi di mobile → attempts bertambah, lastScore update
4. ✅ Buka lagi di web → **data sinkron!**

## File yang Diubah

1. `services/quizService.ts` - Ubah collection, document ID strategy, field names
2. `app/kuis/[id].tsx` - Update parameter fungsi saveQuizResult

## Migrasi Data Lama (Opsional)

Data lama di collection `quiz-results` (mobile) masih ada di Firestore, tapi tidak akan dipakai lagi. Bisa dihapus manual di Firebase Console atau dibiarkan saja (tidak mengganggu).

## Testing

1. Login di web dengan akun test (contoh: vanier@gmail.com)
2. Kerjakan kuis Pegas, dapat score 40% (2/5), attempts 2
3. Login di mobile dengan akun yang sama
4. Buka kuis Pegas → **banner history muncul: "Skor Terakhir: 40% | Percobaan ke-2"**
5. Kerjakan lagi, dapat 100%
6. Buka web lagi → **score update jadi 100%, attempts jadi 3** ✅

---

**Catatan:** Pastikan sudah update Firestore security rules untuk akses collection `quizResults` dari mobile. Rules sudah diupdate sebelumnya untuk support kedua platform.
