# KutaiVoice AI

> **Studio Text-to-Speech AI Nusantara & Multibahasa** — ubah teks menjadi suara
> natural berbagai logat daerah (Kutai, Banjar, Dayak, Minang, Sunda, Jawa, Betawi,
> Madura, Bali, Makassar, Ambon, Papua, dst.) serta Inggris (US/UK) memakai
> **Google Gemini TTS**.

![Status](https://img.shields.io/badge/status-active-1e3a8a) ![Lisensi](https://img.shields.io/badge/license-MIT-fbbf24) ![Bahasa](https://img.shields.io/badge/UI-Indonesia%20%2F%20English-d97706) ![Platform](https://img.shields.io/badge/platform-web-374151)

KutaiVoice AI adalah aplikasi web *client-side* yang mengubah naskah teks menjadi
audio suara berbahasa dan berlogat Nusantara memakai model *Text-to-Speech* dari
Google Gemini. Aplikasi berjalan 100% di browser: tidak ada server, tidak ada
akun, dan API Key Gemini disimpan hanya di *browser storage* Anda. Dirancang
ringan, responsif, dengan tema terang/gelap dan antarmuka dwibahasa
(Indonesia/Inggris) agar dapat dipakai pengguna umum maupun pengembang.

---

## Tentang Proyek

KutaiVoice AI lahir dari keprihatinan bahwa layanan *Text-to-Speech* umum
cenderung berfokus pada bahasa standar (bahasa Indonesia netral atau bahasa
Inggris), sementara kekayaan logat daerah Nusantara — mulai dari bahasa Kutai di
Tenggarong, Banjar di Kalimantan Selatan, hingga logat Suroboyo dan Ngapak di
Jawa — jarang terwakili secara natural. Proyek ini menjembatani kebutuhan
tersebut dengan memanfaatkan model Gemini TTS yang ekspresif, lengkap dengan
kamus naskah contoh per daerah agar pengguna langsung dapat merasakan hasilnya.

Tujuan utama proyek ini ada tiga. Pertama, **melestarikan dan memopulerkan logat
daerah Nusantara** lewat teknologi AI suara yang mudah diakses. Kedua, **memberi
alat praktis** bagi kreator konten, pendidik, dan komunitas budaya untuk membuat
narasi/voicemail/materi pembelajaran berbahasa daerah tanpa biaya server.
Ketiga, **menjadi contoh arsitektur front-end murni** (vanilla JS + IndexedDB +
API eksternal) yang reproducible dan mudah dipelihara secara *open-source*.

Proyek ini dibangun tanpa *framework* berat: HTML, CSS (Tailwind via CDN), dan
JavaScript murni yang dipecah menjadi tiga modul logis (`storage.js`,
`gemini.js`, `app.js`). Pendekatan ini menjaga ukuran tetap kecil, dependensi
minimal, dan memungkinkan siapa pun mengembangkan fitur baru tanpa konfigurasi
build yang rumit.

---

## Fitur Utama

- **20 preset naskah Nusantara & Inggris** — teks contoh siap pakai per daerah
  (Kutai, Banjar, Samarinda, Dayak, Pontianak, Medan, Minang, Betawi, Sunda,
  Jawa Halus, Suroboyo, Ngapak, Madura, Bali, Makassar, Ambon, Papua, Puisi,
  English US, English UK). Klik nama preset untuk memuat teks, klik ikon 🔊 untuk
  mendengar sampel suara.
- **4 model mesin Gemini TTS** — Gemini 3.8 Flash (paling ekspresif), 3.8 Flash
  Lite (cepat & ringan), 3.1 Flash (stabil), dan 2.5 Flash (standar). Bisa
  berganti model bila satu mencapai batas kuota.
- **Pilihan gender & karakter suara** — beberapa *prebuilt voice* Gemini (Charon,
  Fenrir, Puck, Kore, Aoede, Leda, dll.) dengan nuansa wibawa, ceria, narator,
  maupun melodis.
- **Manajemen kuota harian gratis** — melacak 40 kredit/hari (10 per model)
  per API Key, plus **deteksi otomatis Paid Tier** (Google AI Studio) yang
  membuka preview suara AI & batas lebih tinggi, lengkap dengan hitung mundur
  reset harian waktu WITA.
- **Riwayat audio tersimpan lokal** — IndexedDB menyimpan maksimal 15 hasil
  terakhir, tahan refresh halaman, dengan tombol unduh `.wav` dan hapus
  per-item / hapus semua. Fallback ke memori bila IndexedDB diblokir sandbox.
- **Tema terang/gelap & antarmuka ID/EN** — beralih tema dan bahasa antarmuka
  sekali klik; preferensi tersimpan di `localStorage`.
- **Privasi penuh** — seluruh pemrosesan terjadi di browser; teks dan API Key
  tidak pernah dikirim ke server perantara, langsung ke endpoint Google Gemini.
- **Output WAV bersih** — DSP internal merakit ulang audio PCM 24 kHz 16-bit
  mono menjadi Blob WAV 44-byte header yang valid, dengan trim ujung + *fade-out*
  anti-bunyi kresek.
- **Tanpa build step** — tidak ada npm/webpack; cukup unggah folder ke hosting
  statis manapun.

---

## Demo dan Screenshot

Berikut tampilan KutaiVoice AI saat pertama kali dibuka (tema terang, antarmuka
Indonesia, panel konfigurasi API Key terbuka, toolbar preset Nusantara aktif):

![Tampilan KutaiVoice AI](docs/screenshot.png)

> **Catatan:** tangkapan layar diambil dari versi produksi lokal. Tampilan
> aktual dapat sedikit berbeda tergantung model TTS yang tersedia di endpoint
> Gemini pada saat Anda mengakses.

**Demo online:** _(silakan diisi setelah deploy — mis.
`https://prasspro.github.io/kutaivoice-ai/`)_. Untuk mencoba sekarang juga tanpa
menunggu demo online, jalankan secara lokal mengikuti panduan di bagian
[Cara Menggunakan](#cara-menggunakan) di bawah.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi | Keterangan |
| --- | --- | --- |
| Markup | **HTML5** | Struktur semantik, meta SEO lengkap, atribut aksesibilitas. |
| Gaya | **CSS** + **Tailwind CSS** (CDN) | Utility-first + stylesheet kustom (`style.css`) untuk scrollbar, animasi, dan elemen audio. |
| Logika | **JavaScript (Vanilla ES6+)** | Tanpa framework; dipecah jadi 3 modul classic-script. |
| AI Suara | **Google Gemini TTS API** (`generativelanguage v1beta`) | Endpoint `:generateContent` dengan `responseModalities: AUDIO`. |
| Penyimpanan | **IndexedDB** + **localStorage** | Riwayat audio di IndexedDB (`KutaiVoiceDB`); API Key, tema, bahasa, kuota di `localStorage`. |
| Fallback audio | **Web Speech API** (`speechSynthesis`) | Preview gratis 0-kredit & cadangan bila sampel WAV gagal dimuat. |
| Ikon & font | **FontAwesome 6** + **Google Fonts (Inter)** | Ikon UI & tipografi. |
| Aset media | **PIL (Pillow)** + modul `wave` Python | Pembuatan favicon, OG image, dan sampel WAV placeholder. |

Tidak ada *package manager* atau *transpiler*: seluruh kode sumber dapat dibaca
apa adanya dan langsung dieksekusi browser.

---

## Cara Menggunakan

### Prasyarat
- Browser modern (Chrome/Edge/Firefox/Safari versi terbaru) dengan dukungan
  IndexedDB dan `fetch`.
- Koneksi internet untuk memuat CDN (Tailwind, FontAwesome, Google Fonts) dan
  mengakses API Google Gemini.
- Satu **Gemini API Key** (gratis dari Google AI Studio — lihat bagian berikutnya).

### Menjalankan secara lokal
Karena memakai CDN dan `fetch` ke API Google, jalankan via server lokal agar
fitur penyimpanan & jaringan berjalan sempurna (membuka langsung via `file://`
dapat membatasi IndexedDB/CORS di sebagian browser):

```bash
cd kutaivoice-ai
python3 -m http.server 8080
# buka http://localhost:8080 di browser
```

### Alur pemakaian
1. Buka panel **Konfigurasi Gemini API Key**, tempel kunci Anda, lalu **Simpan**.
   Kunci divalidasi (0 kredit) dan status berubah menjadi *API Key Valid & Tersimpan*.
2. Pilih **preset** naskah dari toolbar (mis. *Kutai*), atau ketik naskah sendiri
   di kotak **Naskah Suara (Teks)**.
3. Atur **Model Mesin AI**, **Gender Suara**, dan **Tipe Karakter Suara**.
4. Klik **Generate Suara**. Hasil muncul di area *Audio Siap Diputar* dan tersimpan
   otomatis di riwayat lokal.
5. Putar, unduh `.wav`, atau hapus dari riwayat sesuai kebutuhan.

### Deploy statis
Tidak ada build step. Unggah seluruh isi folder `kutaivoice-ai/` ke hosting statis:
- **GitHub Pages** — push ke branch `gh-pages` (atau folder `/docs`), set root.
- **Netlify / Vercel / Cloudflare Pages** — *drag-and-drop* folder atau hubungkan
  repo; *publish directory* = root folder, tanpa command build.
- **Shared hosting / cPanel** — unggah via FTP ke `public_html/kutaivoice-ai/`.

Setelah deploy, perbarui meta berikut di `index.html` dengan URL produksi Anda:
`og:url`, `og:image`, `twitter:image`, dan demo link di README ini.

---

## Konfigurasi Gemini API Key

API Key bersifat **per-pengguna** — setiap orang memakai kunci sendiri secara
gratis. Cara mendapatkan dan memasukkannya:

1. **Dapatkan API Key gratis** dari Google AI Studio:
   - Buka <https://aistudio.google.com/app/apikey> dan login dengan akun Google.
   - Klik **Create API key**, pilih proyek Google Cloud (atau buat baru).
   - Salin string kunci (format `AIza…`).
2. **Masukkan ke KutaiVoice AI**:
   - Buka aplikasi, klik panel **Konfigurasi Gemini API Key**.
   - Tempel kunci ke kolom input, klik **Simpan**.
   - Aplikasi memvalidasi kunci langsung ke endpoint Gemini **tanpa mengurangi
     kuota** (0 kredit). Jika valid, panel otomatis terlipat dan status berubah
     hijau.
3. **Kuota harian gratis** — Google AI Studio memberi ~40 kredit/hari (10 per
   model). Aplikasi melacaknya otomatis per-kunci dan menampilkan sisa kuota +
   hitung mundur reset harian (pukul 16:00 WITA / 00:00 PST). Bila satu model
   habis, beralihlah ke model lain di dropdown.
4. **Keamanan** — kunci disimpan hanya di `localStorage` browser Anda dan dikirim
   *langsung* ke `generativelanguage.googleapis.com`; tidak ada server perantara.
   Untuk penggunaan publik skala besar, pertimbangkan menambah proxy/backend tipis
   yang menyuntikkan kunci agar tidak terpapar di sisi klien.

---

## Struktur Proyek

```
kutaivoice-ai/
├── index.html              # halaman utama aplikasi (meta SEO + favicon + body UI)
├── favicon.ico / .svg      # favicon multi-format (ikon mikrofon, gradien biru→emas)
├── og-image.png            # gambar Open Graph & Twitter Card (1200×630)
├── assets/
│   ├── css/
│   │   └── style.css       # stylesheet kustom (scrollbar, animasi dot, audio)
│   └── js/
│       ├── storage.js      # layer 1: konstanta, localStorage aman, IndexedDB, kuota
│       ├── gemini.js       # layer 2: DSP PCM→WAV + pemanggilan Gemini TTS API
│       └── app.js          # layer 3: UI, preset, riwayat, tema, inisialisasi
├── samples/                # 20 berkas WAV sampel per preset (placeholder nada)
│   ├── kutai.wav
│   ├── banjar.wav
│   └── …                   # kode preset = nama file
├── docs/
│   └── screenshot.png      # tangkapan layar aplikasi (dipakai di README)
├── CHANGELOG.md            # catatan perubahan versi
├── LICENSE.txt             # lisensi MIT
├── README.md               # dokumentasi & panduan (berkas ini)
└── struktur.txt            # daftar struktur direktori
```

**Catatan urutan muat JS:** ketiga berkas adalah *classic script* yang berbagi
*global lexical scope*. Wajib dimuat berurutan `storage.js → gemini.js → app.js`
(lihat tag `<script>` di akhir `index.html`). `storage.js` mendefinisikan
konstanta (`STORAGE_KEYS`) dan helper (`safeGetStorage`) yang dipakai dua berkas
lainnya saat *runtime*.

**Mengganti sampel dialek asli:** berkas di `samples/` adalah **nada placeholder**
agar tombol dengar sampel tidak error 404. Untuk pengalaman autentik, ganti setiap
`samples/<kode>.wav` dengan rekaman suara asli logat tersebut (WAV mono/PCM
16-bit, 22–24 kHz, durasi 1–3 detik).

---

## Kontribusi

Kontribusi sangat terbuka — baik perbaikan *bug*, penambahan preset dialek baru,
maupun peningkatan UI. Langkahnya:

1. **Fork** repositori ini, lalu buat branch fitur:
   `git checkout -b fitur/nama-fitur`.
2. Ikuti gaya kode yang ada: vanilla JS, indentasi 4 spasi, komentar berbahasa
   Indonesia pada penanda bagian (`// --- N. ... ---`). Pastikan `node --check`
   lulus untuk setiap berkas JS yang diubah.
3. Jika menambah preset baru, daftarkan di `PRESETS` (`app.js`) **dan** sediakan
   berkas `samples/<kode>.wav` terkait.
4. Tulis ringkasan perubahan di `CHANGELOG.md` mengikuti format *Keep a Changelog*.
5. Kirim **Pull Request** dengan deskripsi jelas. Untuk diskusi/permintaan fitur,
   buka *Issue* terlebih dahulu.

Semua kontributor diharapkan menjaga sikap ramah dan menghormati konteks budaya
Nusantara yang menjadi inti proyek ini.

---

## Lisensi

Proyek ini dilisensikan di bawah **MIT License** — bebas digunakan, dimodifikasi,
didistribusikan, dan dikomersialkan dengan syarat menyertakan pemberitahuan hak
cipta dan lisensi. Lihat berkas [LICENSE.txt](LICENSE.txt) untuk teks lengkap.

---

## ☕ Traktir Saya

KutaiVoice AI dikembangkan sebagai proyek open-source. Jika aplikasi ini bermanfaat bagi Anda, dukungan kecil dari Anda akan sangat berarti untuk membantu pengembangan fitur baru, pemeliharaan aplikasi, dan eksplorasi teknologi AI suara Nusantara.

Jika Anda ingin mendukung pengembangan KutaiVoice AI, silakan traktir saya melalui tautan berikut:

- 💖 [Trakteer](https://trakteer.id/prasspro)  
- 💖 [Saweria](https://saweria.co/prasspro)

Setiap dukungan sangat berarti 🙏

Terima kasih telah menggunakan, membagikan, dan mendukung KutaiVoice AI!

**Developed with ❤️ by Prasetya**
