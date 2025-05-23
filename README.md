Anda adalah UI/UX Developer dan Frontend Engineer berpengalaman. Buat aplikasi TestPrepAI, sebuah platform SaaS untuk latihan TOEFL ITP yang menyediakan fitur latihan soal otomatis, koreksi otomatis, penilaian otomatis, analisis kelemahan pengguna (misalnya, “Verb Tenses: 60% benar”), dan materi belajar personal sesuai kelemahan. Aplikasi ini harus memiliki desain modern, estetik, minimalis, dan responsif untuk perangkat mobile, tablet, dan desktop. Gunakan teknologi berikut:

Framework: Next.js 15 (App Router) untuk struktur aplikasi dan performa optimal.
Styling: Tailwind CSS untuk desain yang cepat, konsisten, dan responsif.
Animasi: Framer Motion untuk efek transisi dan animasi yang halus, menarik, dan profesional (misalnya, fade-in untuk CTA, slide untuk card fitur).
Ikon: React Icons untuk ikon yang bersih dan modern (misalnya, RiBookLine untuk materi, RiPlayCircleLine untuk simulasi tes).
Notifikasi: React Toastify untuk notifikasi interaktif (misalnya, “Kode akses valid!” atau “Kode salah, coba lagi.”).
Desain:

Warna: Palet estetik dan profesional, seperti biru tua (#1A73E8) untuk kepercayaan, putih (#FFFFFF) untuk kebersihan, abu-abu terang (#F1F5F9) untuk latar, dan aksen hijau (#34D399) untuk CTA.
Tipografi: Gunakan font sans-serif modern seperti Inter atau Poppins, ukuran fleksibel (16px base, skalabel untuk responsivitas).
Layout: Minimalis, dengan whitespace cukup, border radius lembut (8px), dan shadow halus untuk elemen seperti card.
Responsivitas: Pastikan layout menyesuaikan perangkat (grid 1 kolom di mobile, 2–3 kolom di tablet/desktop).
Fitur Utama Aplikasi:

Landing Page: Menarik perhatian, menjelaskan nilai TestPrepAI, dan mendorong pendaftaran/uji coba.
Tagline: “Latihan TOEFL ITP Mudah, Murah Rp2.000/Hari, Didukung AI!”
Hero Section: Gambar siswa belajar dengan CTA “Coba Gratis” dan “Beli Akses.”
Fitur Utama: Card dengan ikon untuk soal AI, koreksi otomatis, analisis kelemahan, materi personal.
Testimoni: 2–3 kutipan pengguna (misalnya, “Analisisnya bantu fokus di grammar!”).
Statistik: “Ratusan Ribu Mahasiswa Butuh TOEFL ITP Setiap Tahun.”
Fitur Page (Dashboard): Hanya diakses dengan kode unik (6 digit) yang didapat via WhatsApp setelah transaksi atau uji coba gratis.
Input kode akses dengan validasi Firebase.
Dashboard dengan menu: Latihan Soal, Simulasi Tes, Analisis Performa, Materi Belajar.
Notifikasi Toastify untuk validasi kode (sukses/gagal).
Payment Page: Petunjuk transaksi via WhatsApp untuk dapatkan kode akses.
Paket: Rp2.000/hari (API Gemini) atau Rp5.000/hari (API premium ChatGPT/Grok 3).
Langkah: Transfer ke rekening, kirim bukti via WA, dapatkan kode.
Latihan Soal: Pilih kategori (Listening, Structure, Reading) atau subkategori (misalnya, Short Conversations, Verb Tenses).
Soal pilihan ganda dengan timer dan koreksi otomatis.
Simulasi Tes: Tes lengkap (140 soal, 2 jam) mirip TOEFL ITP, dengan timer dan penilaian otomatis.
Analisis Performa: Grafik sederhana (misalnya, skor per kategori) dan teks kelemahan (misalnya, “Verb Tenses: 60% benar”).
Materi Belajar: Daftar pelajaran singkat (teks/video) sesuai kelemahan, seperti “Cara Kuasai Prepositions.”
Struktur Folder:

text

Copy
src/
├── app/
│   ├── layout.jsx                  # Layout utama (navbar, footer, metadata)
│   ├── page.jsx                    # Landing Page
│   ├── testprepai/
│   │   ├── page.jsx                # Dashboard (Fitur Page, akses dengan kode)
│   │   ├── practice/
│   │   │   └── page.jsx            # Latihan Soal
│   │   ├── simulation/
│   │   │   └── page.jsx            # Simulasi Tes
│   │   ├── analytics/
│   │   │   └── page.jsx            # Analisis Performa
│   │   ├── materials/
│   │   │   └── page.jsx            # Materi Belajar
├── components/
│   ├── Navbar.jsx                  # Komponen Navbar (responsif, dengan link ke Landing, Fitur, Payment)
│   ├── Footer.jsx                  # Komponen Footer (kontak, sosial media)
│   ├── Hero.jsx                    # Komponen Hero Section untuk Landing Page
│   ├── FeatureCard.jsx             # Komponen Card untuk menampilkan fitur
│   ├── Testimonial.jsx             # Komponen Testimoni
│   ├── Stats.jsx                   # Komponen Statistik
│   ├── CodeInput.jsx               # Komponen Input Kode Akses
│   ├── PracticeQuestion.jsx        # Komponen Soal Latihan
│   ├── SimulationTimer.jsx         # Komponen Timer untuk Simulasi Tes
│   ├── AnalyticsChart.jsx          # Komponen Grafik Analisis Performa
│   ├── MaterialCard.jsx            # Komponen Card Materi Belajar
├── firebase/
│   └── firebaseConfig.js           # Konfigurasi Firebase untuk autentikasi dan database
├── styles/
│   └── globals.css                 # Styling global (Tailwind CSS directives)
├── public/
│   ├── favicon.ico                 # Favicon
│   └── images/                     # Gambar untuk hero, testimoni, dll
Persyaratan Teknis:

Next.js 15 (App Router): Gunakan dynamic routing untuk halaman testprepai/*, server components untuk performa, dan client components untuk interaktivitas (misalnya, input kode, timer).
Tailwind CSS: Gunakan utility classes untuk styling cepat. Contoh: bg-blue-600 text-white p-4 rounded-lg untuk tombol.
Framer Motion: Tambahkan animasi seperti:
Fade-in untuk hero section (opacity: 0 → 1).
Slide-in untuk card fitur (x: -100 → 0).
Scale hover untuk tombol (scale: 1 → 1.05).
React Icons: Gunakan ikon seperti RiBookLine, RiPlayCircleLine, RiBarChartLine untuk fitur dan navigasi.
React Toastify: Tampilkan notifikasi untuk:
Sukses: “Kode akses valid, selamat belajar!”
Gagal: “Kode salah, coba lagi atau beli akses.”
Firebase:
Auth: Login via email/Google untuk pendaftaran.
Firestore: Simpan kode akses (contoh: { id: "123456", isActive: true, expiresAt: "2025-05-24" }) dan progres pengguna.
Security: Validasi input, enkripsi HTTPS, batasi percobaan kode (5 kali per IP).
Transaksi via WhatsApp:
Halaman payment berisi petunjuk: Transfer ke rekening (misalnya, BCA 1234567890), kirim bukti ke WA (+62 812-3456-7890), dapatkan kode akses.
Tombol WA (https://wa.me/6281234567890) untuk chat langsung.
Kode akses divalidasi di Firebase.
Alur Pengguna:

Masuk landing page → lihat tagline, fitur, CTA → klik “Coba Gratis” atau “Beli Akses.”
Jika “Beli Akses” → ke payment page → transfer Rp2.000 → kirim bukti via WA → dapatkan kode.
Jika “Coba Gratis” → ke fitur page → masukkan kode uji coba (misalnya, “FREETRIAL”).
Masukkan kode di fitur page → validasi via Firebase → akses dashboard.
Dashboard: Pilih Latihan Soal, Simulasi Tes, Analisis Performa, atau Materi Belajar.
Notifikasi Toastify untuk feedback (misalnya, “Soal selesai, skor 80%!”).
Demo untuk Hackathon:

Siapkan 5 soal TOEFL ITP statis (1 Listening, 2 Structure, 2 Reading) di Latihan Soal.
Tampilkan analisis dummy di Analisis Performa (misalnya, grafik skor dan teks “Kelemahan: Verb Tenses”).
Simulasi transaksi WA dengan kode dummy (“123456”) untuk akses fitur.
Gunakan Framer Motion untuk demo animasi (misalnya, card fitur muncul bertahap).
Catatan Tambahan:

SEO: Tambahkan metadata di layout.jsx (title: “TestPrepAI - Latihan TOEFL ITP Murah”, description: “Latihan TOEFL ITP berbasis AI, Rp2.000/hari”).
Performa: Gunakan Next.js Image untuk gambar hero, lazy loading untuk card, dan server components untuk halaman statis.
Aksesibilitas: Pastikan ARIA labels untuk ikon dan input, kontras warna cukup (misalnya, teks putih pada tombol biru).
Testing: Uji responsivitas di Chrome DevTools (mobile: 320px, tablet: 768px, desktop: 1280px).
Deliverables:

Kode lengkap sesuai struktur folder di atas.
Setiap fitur (Landing, Fitur/Dashboard, Payment, Latihan, Simulasi, Analisis, Materi) dalam file JSX terpisah.
Dokumentasi singkat di README.md: cara setup, dependensi, dan alur transaksi WA.
Mockup UI sederhana (opsional, bisa digambar atau dijelaskan) untuk landing dan dashboard.
Tujuan:

Menghasilkan aplikasi TestPrepAI yang siap demo untuk hackathon, menonjolkan inovasi AI, harga terjangkau (Rp2.000/hari), dan dampak sosial (pendidikan inklusif untuk daerah terpencil).
Memastikan pengalaman pengguna intuitif, visual menarik, dan performa cepat.