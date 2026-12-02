# Changelog — KutaiVoice AI

Semua perubahan penting pada proyek ini didokumentasikan di berkas ini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/),
dan proyek mematuhi [Semantic Versioning](https://semver.org/lang/id/).

## [1.0.0] - 2026-12-02

### Ditambahkan
- Pemisahan arsitektur: `index.html`, `assets/css/style.css`, dan tiga modul
  JavaScript (`assets/js/storage.js`, `assets/js/gemini.js`, `assets/js/app.js`).
- Meta tag SEO lengkap: Open Graph, Twitter Card, geo tag
  (Tenggarong / Kutai Kartanegara, ID-KI), robots, theme-color.
- Favicon multi-format (`favicon.ico` + `favicon.svg`) dan `og-image.png`.
- Folder `samples/` berisi 20 berkas WAV sampel (placeholder nada pengganti
  rekaman dialek asli) untuk seluruh preset Nusantara & Inggris.
- Dokumentasi: `README.md` (panduan deploy & pakai), `LICENSE.txt` (MIT),
  dan `struktur.txt` (peta direktori).

### Diubah
- Gaya dan skrip yang sebelumnya inline di `index.html` diekstrak ke berkas
  terpisah tanpa mengubah perilaku aplikasi (urutan muat JS:
  `storage.js` -> `gemini.js` -> `app.js`).

### Catatan teknis
- Konfigurasi `tailwind.config` tetap dipertahankan inline di `<head>` agar
  terbaca sebelum utility Tailwind CDN dirender.
- Berkas `samples/*.wav` adalah nada placeholder; ganti dengan rekaman dialek
  asli untuk pengalaman dengar yang autentik.
