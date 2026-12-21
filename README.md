# Alaverich Jasa Digital — Website + Admin Panel

Website interaktif bertema "quest/treasure" (sesuai warna bronze & emas logo Alaverich) untuk jasa:
Pembuatan Website, Redesign Website, Desain Media Sosial, dan Video Editor — lengkap dengan
fitur ulasan publik dan admin panel berbasis Firebase (tanpa perlu coding untuk mengelola konten).

## Struktur folder

```
alaverich/
├── index.html           Halaman utama (hero, daftar layanan, statistik, preview ulasan)
├── portfolio.html        Portofolio per layanan + form & daftar ulasan
├── about.html             Tentang kami, alur pengerjaan, nilai, FAQ
├── daftar-klien.html     Form pendaftaran klien baru
├── admin.html             Admin panel (login + dashboard kelola konten)
├── assets/
│   ├── logo-icon.png        Lambang "AV" bersayap — dipakai di navbar, favicon, loader, medali hero
│   └── logo-lockup-dark.png Logo lengkap + tulisan "ALAVERICH" (untuk latar gelap) — dipakai di footer & layar login admin
├── css/
│   ├── style.css          Variabel warna, tipografi, layout, komponen
│   └── animations.css     Semua animasi bergaya game
├── js/
│   ├── firebase-config.js  ⚠️ WAJIB diisi dengan konfigurasi project Firebase kamu
│   ├── main.js              Perilaku bersama: loader, nav, kursor koin, scroll reveal, toast
│   ├── home.js               Memuat layanan & ulasan untuk halaman utama
│   ├── portfolio.js          Filter portofolio, modal detail, kirim & tampilkan ulasan
│   ├── daftar-klien.js       Form pendaftaran klien
│   └── admin.js               Logika admin panel (auth + CRUD realtime)
├── firestore.rules        Aturan keamanan Firestore yang direkomendasikan
├── firebase.json          Konfigurasi opsional untuk deploy via Firebase Hosting
└── README.md              File ini
```

## 1. Buat project Firebase

1. Buka https://console.firebase.google.com → **Add project** → ikuti langkah-langkahnya (boleh matikan Google Analytics kalau tidak perlu).
2. Di dalam project, buka **Build → Firestore Database** → **Create database** → pilih mode **Production** → pilih lokasi server (misalnya `asia-southeast2`).
3. Buka **Build → Authentication** → tab **Sign-in method** → aktifkan provider **Email/Password**.
4. Masih di Authentication, buka tab **Users** → **Add user** → masukkan email & password untuk akun admin kamu sendiri (akun inilah yang dipakai login di `admin.html`).
5. Buka **Project settings** (ikon gerigi) → scroll ke **Your apps** → klik ikon **</>** (Web) → beri nama aplikasi → **Register app**. Firebase akan menampilkan objek `firebaseConfig`.

## 2. Pasang konfigurasi ke website

Buka `js/firebase-config.js`, lalu ganti seluruh isi `firebaseConfig` dengan nilai yang didapat dari langkah 1.5 di atas, contohnya:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "alaverich-xxxx.firebaseapp.com",
  projectId: "alaverich-xxxx",
  storageBucket: "alaverich-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

Simpan file. Tidak ada langkah build/compile — website ini murni HTML/CSS/JS.

## 3. Pasang aturan keamanan Firestore

Supaya data aman (misalnya pesan klien tidak bisa dibaca sembarang orang), pasang isi `firestore.rules`:

- **Cara mudah (tanpa CLI):** buka Firestore Database → tab **Rules** di Firebase Console → salin-tempel isi file `firestore.rules` dari proyek ini → **Publish**.
- **Cara dengan Firebase CLI:** jalankan `firebase deploy --only firestore:rules` dari folder ini (lihat bagian hosting di bawah).

Ringkasan aturan: siapa saja boleh *membaca* layanan & portofolio (karena memang ditampilkan publik), siapa saja boleh *mengirim* ulasan baru & pendaftaran klien baru, tapi hanya akun admin yang login yang boleh mengubah/menghapus data atau membaca pesan klien dan ulasan yang belum disetujui.

## 4. Jalankan / deploy website

**Coba lokal dulu:** buka `index.html` langsung di browser, atau jalankan server statis sederhana (contoh dengan Python: `python3 -m http.server`, lalu buka `http://localhost:8000`). Catatan: beberapa browser membatasi fitur tertentu saat dibuka langsung dari file (`file://`) — menjalankan lewat server lokal lebih aman.

**Deploy ke Firebase Hosting (gratis, direkomendasikan):**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting     # pilih project yang sama, public directory = "." (folder ini)
firebase deploy
```
Website akan online di `https://NAMA-PROJECT.web.app`.

Kamu juga bisa meng-upload folder ini ke hosting statis lain (Netlify, Vercel, cPanel, dll) — tidak ada ketergantungan khusus selain koneksi ke Firebase lewat internet.

## 5. Mulai isi konten lewat Admin Panel

1. Buka `admin.html` (misalnya `https://NAMA-PROJECT.web.app/admin.html`) → login dengan akun admin yang dibuat di langkah 1.4.
2. Tab **Layanan** → klik **+ Tambah Layanan** untuk menambahkan 4 layanan utama (Pembuatan Website, Redesign Website, Desain Media Sosial, Video Editor) atau layanan lain sesuai kebutuhan. Isi ikon (emoji), nama, deskripsi singkat, dan label harga (bebas teks, misalnya "Mulai Rp1.500.000").
   - Layanan yang ditambahkan **otomatis muncul** di halaman Beranda (kartu quest), halaman Portofolio (filter & dropdown ulasan), dan halaman Daftar Klien (pilihan layanan) — tanpa perlu ubah kode sama sekali.
3. Tab **Portofolio** → klik **+ Tambah Portofolio**, pilih layanan terkait, isi judul, deskripsi, dan (opsional) URL gambar/tautan proyek. Gambar memakai URL biasa (misalnya hasil upload ke layanan gambar apa pun atau Firebase Storage) — bukan upload file langsung, supaya tetap ringan.
4. Tab **Pendaftaran Klien** → semua orang yang mengisi form di `daftar-klien.html` akan muncul di sini. Kamu bisa mengubah status (Baru / Diproses / Selesai) dan melihat detail pesan.
5. Tab **Ulasan** → semua ulasan yang dikirim lewat `portfolio.html` masuk dengan status "Menunggu". Klik **Setujui** supaya ulasan tampil publik di halaman Beranda & Portofolio, atau **Hapus** untuk membuangnya.

Selama belum ada data di Firestore, website akan menampilkan beberapa **contoh data bawaan** (fallback) supaya halaman tidak terlihat kosong — begitu kamu menambah data asli lewat admin panel, contoh ini otomatis tergantikan.

## Mengganti logo

Logo asli kamu sudah dipasang di `assets/logo-icon.png` (lambang saja, dipakai di navbar/favicon/loader/medali hero) dan `assets/logo-lockup-dark.png` (lambang + tulisan "ALAVERICH", khusus untuk latar gelap seperti footer dan layar login admin — tulisannya berwarna krem sehingga tidak akan terlihat di latar terang). Kalau suatu saat ingin mengganti logo, cukup timpa (replace) kedua file PNG ini dengan nama file yang sama; seluruh halaman akan otomatis ikut berubah.

## Mengganti warna / tulisan

Semua warna diatur sebagai variabel CSS di bagian atas `css/style.css` (`:root { --bronze: ...; --gold: ...; }` dst.) — ubah di satu tempat, berlaku ke seluruh halaman. Teks statis (judul, deskripsi halaman) bisa diedit langsung di masing-masing file `.html`.

## Catatan keamanan

- Jangan bagikan email & password admin ke publik. Halaman `admin.html` sudah diberi tag `noindex` supaya tidak muncul di hasil pencarian, tapi tetap bisa diakses siapa pun yang tahu URL-nya — keamanan sesungguhnya ada di proses login Firebase Authentication + `firestore.rules`.
- Ingin lebih dari satu admin? Tambahkan email lain lewat Firebase Console → Authentication → Users.
