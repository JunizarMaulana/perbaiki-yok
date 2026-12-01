# 🛠️ PerbaikiYok — Platform Pengaduan & Respon Cepat Kerusakan

**PerbaikiYok** adalah platform pelaporan kerusakan fasilitas umum, kelistrikan, saluran air, perangkat IT, hingga kendaraan secara *real-time*. Dibangun dengan arsitektur web modern yang ringan, responsif, dan terintegrasi dengan pelacakan koordinat GPS serta notifikasi otomatis.

---

## 📋 Daftar Isi
1. [Arsitektur & Teknologi](#1-arsitektur--teknologi)
2. [Tahap 1: Perancangan Antarmuka (UI/UX)](#2-tahap-1-perancangan-antarmuka-uiux)
3. [Tahap 2: Pengembangan Logika Frontend & GPS](#3-tahap-2-pengembangan-logika-frontend--gps)
4. [Tahap 3: Integrasi Backend & Notifikasi](#4-tahap-3-integrasi-backend--notifikasi)
5. [Tahap 4: Keamanan Database (Supabase RLS)](#5-tahap-4-keamanan-database-supabase-rls)
6. [Tahap 5: Fitur Lanjutan (AI Vision Diagnosa)](#6-tahap-5-fitur-lanjutan-ai-vision-diagnosa)
7. [Tahap 6: Deployment & Optimasi SEO](#7-tahap-6-deployment--optimasi-seo)

---

## 1. Arsitektur & Teknologi
Proyek ini menggunakan pendekatan *Serverless* dan *Mobile-First* agar dapat diakses dengan cepat di berbagai perangkat tanpa memerlukan server tradisional yang berat:
* **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES6+), Font Awesome, Google Fonts (`Orbitron` & `Inter`).
* **Geolocation:** HTML5 Geolocation API + Google Maps Embed.
* **Backend & Notifikasi:** Google Apps Script (Webhook Telegram) & Supabase Edge Functions.
* **Database:** Supabase (PostgreSQL dengan *Row Level Security*).
* **AI Engine (Opsional):** Google Gemini API (*Zero-Shot Vision* + *Google Search Grounding*).
* **Hosting & CI/CD:** GitHub & Vercel.

---

## 2. Tahap 1: Perancangan Antarmuka (UI/UX)
Fokus utama pada tahap ini adalah menciptakan identitas visual bertema **Cyber-Tech (Midnight Violet & Neon Orange)** yang tegas dan mudah digunakan saat kondisi darurat.
1. **Struktur Halaman (`index.html`):**
   * *Intro Screen* animasi pembuka saat halaman dimuat.
   * *Sticky Navbar* dengan indikator status sistem *real-time* (WITA) dan pintasan WhatsApp.
   * *Hero Section* dengan tipografi teknik (`Orbitron`) dan efek cahaya neon (*text-glow*).
   * *Formulir Pengaduan* berbasis *Glassmorphism* dengan 7 langkah input terstruktur.
   * *Protokol Penanganan* (4 langkah alur kerja) dan *Galeri Bukti Eksekusi* (Before-After).
   * *Modal Struk Digital* sebagai bukti pengiriman laporan lengkap dengan ID Referensi unik.
   * *Widget Interaktif:* Lampu gantung interaktif (mode gelap/terang) dan Maskot Asisten Virtual (**VALT**).

---

## 3. Tahap 2: Pengembangan Logika Frontend & GPS
Seluruh interaktivitas sisi klien dikelola di dalam file `script.js`:
1. **Pelacakan Lokasi Otomatis (GPS):**
   * Menggunakan `navigator.geolocation.getCurrentPosition` dengan parameter akurasi tinggi (`enableHighAccuracy: true`) dan batas waktu (`timeout: 10000`) agar tidak macet saat sinyal lemah.
   * Mengonversi koordinat *Latitude* dan *Longitude* menjadi tautan Google Maps dan menampilkan pratinjau peta interaktif (`<iframe>`).
2. **Kompresi Gambar Sisi Klien:**
   * Menggunakan elemen `<canvas>` HTML5 untuk mengecilkan resolusi gambar maksimal `1280px` dengan kualitas JPEG `78%` sebelum dikirim, sehingga hemat kuota internet dan mempercepat proses unggah.
3. **Asisten Virtual VALT:**
   * Menggunakan pencocokan pola (*Regex Knowledge Base*) untuk menjawab pertanyaan umum secara instan tanpa jeda server.

---

## 4. Tahap 3: Integrasi Backend & Notifikasi
Agar laporan langsung diterima oleh tim teknisi di lapangan:
1. Menghubungkan formulir dengan **Google Apps Script** melalui metode `fetch` (`POST`).
2. Setiap laporan yang masuk otomatis menghasilkan ID unik berformat `PY-[TIMESTAMP]-[RANDOM]`.
3. Data teks dan foto hasil kompresi diteruskan langsung ke grup/bot **Telegram** teknisi, sementara pelapor diarahkan ke tombol konfirmasi **WhatsApp**.

---

## 5. Tahap 4: Keamanan Database (Supabase RLS)
Untuk menyimpan arsip laporan secara permanen dan aman dari akses tidak sah:
1. Membuat tabel `laporan` di **Supabase PostgreSQL**.
2. Mengaktifkan **Row Level Security (RLS)** pada tabel tersebut.
3. Menerapkan kebijakan (*Policy*) `INSERT` untuk peran `anon` (publik), sambil memblokir akses `SELECT`, `UPDATE`, dan `DELETE`. Dengan cara ini, masyarakat bebas mengirim laporan, namun data pribadi pelapor (nomor telepon dan titik GPS) tidak dapat diintip oleh pihak luar.

---

## 6. Tahap 5: Fitur Lanjutan (AI Vision Diagnosa)
Pengembangan fitur deteksi kerusakan otomatis tanpa memerlukan *dataset* manual:
1. Menggunakan **Supabase Edge Functions** sebagai perantara aman untuk menyembunyikan `GEMINI_API_KEY`.
2. Memanfaatkan kemampuan **Multimodal Vision** untuk membaca foto kerusakan dan **Google Search Grounding** untuk mencocokkan komponen rusak dengan referensi teknis serta estimasi harga suku cadang di internet.
3. Otomatis mengubah tingkat prioritas formulir menjadi **Darurat** jika AI mendeteksi potensi bahaya tinggi.

---

## 7. Tahap 6: Deployment & Optimasi SEO
1. **Version Control:** Menyimpan dan mengelola riwayat perubahan kode menggunakan **GitHub**.
2. **Continuous Deployment:** Menghubungkan repositori GitHub ke **Vercel** sehingga setiap kali ada pembaruan kode (*push*), website otomatis ter-deploy dalam hitungan detik.
3. **Optimasi Pencarian (SEO):** Menambahkan *Meta Tags* deskripsi, *Open Graph* untuk pratinjau tautan media sosial, ikon khusus (*Favicon*), dan struktur data JSON-LD (`Schema.org`).

---

**Dikembangkan oleh:** Junizar Maulana (2026)
