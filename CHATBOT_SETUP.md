# Mengaktifkan AI YOKI dengan aman

Widget YOKI langsung bekerja untuk pertanyaan umum menggunakan basis pengetahuan lokal. Agar pertanyaan bebas dijawab Gemini tanpa membocorkan API key di GitHub Pages, gunakan `chatbot-backend.gs` sebagai backend Google Apps Script.

1. Buka Google Apps Script dan buat project baru.
2. Salin isi `chatbot-backend.gs` ke project tersebut.
3. Buka **Project Settings > Script Properties**.
4. Tambahkan properti bernama `GEMINI_API_KEY` dan isi dengan API key Gemini.
5. Pilih **Deploy > New deployment > Web app**.
6. Atur eksekusi sebagai pemilik project dan akses sesuai kebutuhan website.
7. Salin URL Web App hasil deployment.
8. Di `script.js`, isi nilai `CHATBOT_API_URL` dengan URL Web App tersebut.
9. Simpan, commit, dan push perubahan ke GitHub Pages.

Jangan pernah menaruh API key langsung di `index.html` atau `script.js` karena repositori dan kode GitHub Pages dapat dibaca publik.
