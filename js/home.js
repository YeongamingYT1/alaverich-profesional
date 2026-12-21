/* ===========================================================
   ALAVERICH — home page: quest grid (services) & review preview
   Mengambil data langsung dari Firestore, jadi kalau admin
   menambah/mengubah layanan atau menyetujui ulasan, halaman ini
   otomatis ikut berubah tanpa perlu ubah kode.
=========================================================== */

const FALLBACK_SERVICES = [
  { id: "website", icon: "🖥️", name: "Pembuatan Website", desc: "Website baru dari nol, rapi dan siap pakai.", priceLabel: "Mulai Rp1.500.000" },
  { id: "redesign", icon: "🎨", name: "Redesign Website", desc: "Tampilan baru untuk website lama yang sudah kurang menarik.", priceLabel: "Mulai Rp900.000" },
  { id: "sosmed", icon: "📱", name: "Desain Media Sosial", desc: "Konten feed & story Instagram/TikTok yang konsisten.", priceLabel: "Mulai Rp300.000" },
  { id: "video", icon: "🎬", name: "Video Editor", desc: "Edit video promosi, reels, hingga company profile.", priceLabel: "Mulai Rp500.000" }
];

const FALLBACK_REVIEWS = [
  { name: "Rani — Toko Kue Manisku", rating: 5, comment: "Websitenya jadi cepat dan enak dilihat, pesanan online naik drastis." },
  { name: "Budi — Bengkel Jaya Motor", rating: 5, comment: "Redesign-nya bikin usaha terlihat lebih profesional, prosesnya juga cepat." },
  { name: "Sarah — Clothing Line Senja", rating: 4, comment: "Feed Instagram jadi rapi dan nyambung satu sama lain, banyak yang nanya siapa yang desain." }
];

function questCardHTML(s) {
  const icon = s.icon || "✨";
  const price = s.priceLabel || (typeof s.price === "number" ? formatRupiah(s.price) : "Hubungi kami");
  const slug = s.slug || s.id;
  return `
    <a href="portfolio.html?layanan=${encodeURIComponent(slug)}" class="ticket-card quest-card reveal in">
      <div class="quest-icon" style="font-size:2.2rem; margin-bottom:.6rem;">${icon}</div>
      <h3 style="margin-bottom:.3em;">${esc(s.name)}</h3>
      <p style="font-size:.9rem; min-height:48px;">${esc(s.desc || s.description || "")}</p>
      <span class="badge badge-teal">${esc(price)}</span>
    </a>`;
}

function reviewCardHTML(r) {
  const stars = "💎".repeat(r.rating || 5) + "▫️".repeat(5 - (r.rating || 5));
  return `
    <div class="ticket-card reveal in">
      <div style="font-size:1rem; letter-spacing:2px; margin-bottom:.5rem;">${stars}</div>
      <p style="font-style:normal;">"${esc(r.comment)}"</p>
      <strong style="font-family:var(--font-display); font-size:.92rem;">${esc(r.name)}</strong>
    </div>`;
}

(function loadQuestGrid() {
  const grid = document.getElementById("quest-grid");
  if (!grid) return;
  try {
    db.collection(COL.services).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      items = items.filter(s => s.active !== false);
      if (!items.length) { grid.innerHTML = FALLBACK_SERVICES.map(questCardHTML).join(""); return; }
      items.sort((a, b) => (a.order || 0) - (b.order || 0));
      grid.innerHTML = items.map(questCardHTML).join("");
    }).catch(() => { grid.innerHTML = FALLBACK_SERVICES.map(questCardHTML).join(""); });
  } catch (e) { grid.innerHTML = FALLBACK_SERVICES.map(questCardHTML).join(""); }
})();

(function loadReviews() {
  const grid = document.getElementById("review-grid");
  if (!grid) return;
  try {
    db.collection(COL.reviews).where("approved", "==", true).limit(20).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      if (!items.length) { grid.innerHTML = FALLBACK_REVIEWS.map(reviewCardHTML).join(""); return; }
      items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      grid.innerHTML = items.slice(0, 3).map(reviewCardHTML).join("");
    }).catch(() => { grid.innerHTML = FALLBACK_REVIEWS.map(reviewCardHTML).join(""); });
  } catch (e) { grid.innerHTML = FALLBACK_REVIEWS.map(reviewCardHTML).join(""); }
})();
