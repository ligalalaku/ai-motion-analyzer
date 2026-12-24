# AI Motion Analyzer

Aplikasi web prototipe untuk mendeteksi dan melacak gerakan tubuh dari video.

## Fitur awal
- Upload video lokal.
- Deteksi pose tubuh menggunakan MediaPipe Pose Landmarker (33 landmark).
- Overlay kerangka tubuh pada video.
- Estimasi sudut siku dan lutut kiri/kanan.
- Ekspor hasil pengukuran ke CSV.

## Menjalankan secara lokal
Memerlukan Node.js 20+.

```bash
npm install
npm run dev
```

Untuk membuat build produksi:

```bash
npm run build
npm run preview
```

Pemrosesan video berlangsung di browser. Model AI diunduh saat pertama kali digunakan.

## Batasan
Ini masih prototipe, bukan alat diagnosis medis atau penilaian rehabilitasi. Sudut merupakan estimasi 2D dan dapat tidak akurat jika tubuh tertutup, pencahayaan buruk, atau sudut kamera tidak sesuai.

Deployment source: GitHub Actions (GitHub Pages).
