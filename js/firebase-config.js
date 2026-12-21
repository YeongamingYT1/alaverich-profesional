/* ===========================================================
   ALAVERICH — Firebase configuration
   Ganti nilai di bawah ini dengan konfigurasi project Firebase
   kamu sendiri. Ambil dari: Firebase Console > Project settings
   > General > "Your apps" > SDK setup and configuration.
=========================================================== */

const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY",
  authDomain: "GANTI_DENGAN_PROJECT.firebaseapp.com",
  projectId: "GANTI_DENGAN_PROJECT_ID",
  storageBucket: "GANTI_DENGAN_PROJECT.appspot.com",
  messagingSenderId: "GANTI_DENGAN_SENDER_ID",
  appId: "GANTI_DENGAN_APP_ID"
};

firebase.initializeApp(firebaseConfig);

// Dipakai bersama oleh semua halaman
const db = firebase.firestore();
const auth = firebase.auth();

/* ---------- Nama koleksi Firestore (jangan diubah) ---------- */
const COL = {
  services: "services",     // daftar layanan jasa (nama, harga, deskripsi, ikon)
  portfolio: "portfolio",   // item portofolio, terhubung ke serviceId
  reviews: "reviews",       // ulasan klien, terhubung ke serviceId
  clients: "clients"        // data pendaftaran klien / pesan masuk
};
