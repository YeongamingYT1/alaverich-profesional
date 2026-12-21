/* ===========================================================
   ALAVERICH — portfolio page: filter by service, detail modal,
   submit & display reviews. Semua data dari Firestore, otomatis
   mengikuti apa pun yang admin tambahkan lewat admin panel.
=========================================================== */

const FALLBACK_SERVICES_PF = [
  { id: "website", name: "Pembuatan Website" },
  { id: "redesign", name: "Redesign Website" },
  { id: "sosmed", name: "Desain Media Sosial" },
  { id: "video", name: "Video Editor" }
];

const FALLBACK_PORTFOLIO = [
  { id: "p1", serviceId: "website", title: "Website Toko Kue Manisku", description: "Website profil + katalog produk dengan form pemesanan langsung ke WhatsApp.", imageUrl: "" },
  { id: "p2", serviceId: "redesign", title: "Redesign Bengkel Jaya Motor", description: "Perombakan total tampilan lama jadi lebih modern dan mobile-friendly.", imageUrl: "" },
  { id: "p3", serviceId: "sosmed", title: "Feed Instagram Senja Clothing", description: "30 slot konten feed dengan tema warna konsisten dan template caption.", imageUrl: "" },
  { id: "p4", serviceId: "video", title: "Video Promosi Kopi Kayu Manis", description: "Video reels 30 detik untuk promosi menu baru.", imageUrl: "" },
  { id: "p5", serviceId: "website", title: "Website Klinik Sehat Bersama", description: "Website layanan klinik lengkap dengan jadwal praktik dokter.", imageUrl: "" },
  { id: "p6", serviceId: "video", title: "Company Profile CV Mitra Logam", description: "Video company profile 2 menit untuk keperluan presentasi tender.", imageUrl: "" }
];

const FALLBACK_REVIEWS_PF = [
  { serviceId: "website", name: "Rani — Toko Kue Manisku", rating: 5, comment: "Websitenya jadi cepat dan enak dilihat, pesanan online naik drastis." },
  { serviceId: "redesign", name: "Budi — Bengkel Jaya Motor", rating: 5, comment: "Redesign-nya bikin usaha terlihat lebih profesional." },
  { serviceId: "sosmed", name: "Sarah — Clothing Line Senja", rating: 4, comment: "Feed Instagram jadi rapi dan nyambung satu sama lain." }
];

const params = new URLSearchParams(location.search);
const initialFilter = params.get("layanan") || "all";
let currentFilter = initialFilter;
let serviceMap = {}; // id -> name

/* ---------- load services: build chips + review <select> ---------- */
function loadServices() {
  const finish = (services) => {
    services.forEach(s => serviceMap[s.id] = s.name);
    buildChips(services);
    buildReviewSelect(services);
    loadPortfolio();
    loadReviews();
  };
  try {
    db.collection(COL.services).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      items = items.filter(s => s.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
      finish(items.length ? items : FALLBACK_SERVICES_PF);
    }).catch(() => finish(FALLBACK_SERVICES_PF));
  } catch (e) { finish(FALLBACK_SERVICES_PF); }
}

function buildChips(services) {
  const wrap = document.getElementById("filter-chips");
  services.forEach(s => {
    const b = document.createElement("button");
    b.className = "chip";
    b.dataset.slug = s.id;
    b.textContent = s.name;
    wrap.appendChild(b);
  });
  const allChips = wrap.querySelectorAll(".chip");
  let matched = false;
  allChips.forEach(c => {
    c.classList.toggle("active", c.dataset.slug === currentFilter);
    if (c.dataset.slug === currentFilter) matched = true;
  });
  if (!matched) { currentFilter = "all"; wrap.querySelector('.chip[data-slug="all"]').classList.add("active"); }

  wrap.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    wrap.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    currentFilter = chip.dataset.slug;
    renderPortfolioGrid();
    renderReviewList();
  });
}

function buildReviewSelect(services) {
  const sel = document.getElementById("r-service");
  sel.innerHTML = services.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
  if (initialFilter !== "all" && serviceMap[initialFilter]) sel.value = initialFilter;
}

/* ---------- portfolio ---------- */
let portfolioCache = [];
function loadPortfolio() {
  const grid = document.getElementById("portfolio-grid");
  try {
    db.collection(COL.portfolio).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      portfolioCache = items.length ? items : FALLBACK_PORTFOLIO;
      renderPortfolioGrid();
    }).catch(() => { portfolioCache = FALLBACK_PORTFOLIO; renderPortfolioGrid(); });
  } catch (e) { portfolioCache = FALLBACK_PORTFOLIO; renderPortfolioGrid(); }
}

function portfolioCardHTML(p) {
  const img = p.imageUrl
    ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" style="border-radius:12px; margin-bottom:.8rem; aspect-ratio:16/10; object-fit:cover;">`
    : `<div style="border-radius:12px; margin-bottom:.8rem; aspect-ratio:16/10; background:linear-gradient(135deg,var(--gold-light),var(--bronze)); display:flex; align-items:center; justify-content:center; font-size:2.4rem;">🖼️</div>`;
  return `
    <button class="ticket-card quest-card reveal in" data-id="${esc(p.id)}" style="text-align:left; cursor:pointer; width:100%; border:none; font-family:var(--font-body);">
      ${img}
      <span class="badge" style="margin-bottom:.5rem;">${esc(serviceMap[p.serviceId] || "Layanan")}</span>
      <h3 style="margin-bottom:.3em;">${esc(p.title)}</h3>
      <p style="font-size:.9rem;">${esc((p.description || "").slice(0, 90))}${(p.description || "").length > 90 ? "…" : ""}</p>
    </button>`;
}

function renderPortfolioGrid() {
  const grid = document.getElementById("portfolio-grid");
  const emptyBox = document.getElementById("portfolio-empty");
  const filtered = currentFilter === "all" ? portfolioCache : portfolioCache.filter(p => p.serviceId === currentFilter);
  if (!filtered.length) {
    grid.innerHTML = "";
    emptyBox.style.display = "block";
    return;
  }
  emptyBox.style.display = "none";
  grid.innerHTML = filtered.map(portfolioCardHTML).join("");
  grid.querySelectorAll("[data-id]").forEach(card => {
    card.addEventListener("click", () => openPortfolioModal(card.dataset.id));
  });
}

function openPortfolioModal(id) {
  const p = portfolioCache.find(x => String(x.id) === String(id));
  if (!p) return;
  const backdrop = document.getElementById("modal-backdrop");
  const body = document.getElementById("modal-body");
  body.innerHTML = `
    <button class="modal-close" id="modal-close">✕</button>
    ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" style="border-radius:14px; margin-bottom:1rem;">` : ""}
    <span class="badge badge-teal" style="margin-bottom:.6rem;">${esc(serviceMap[p.serviceId] || "Layanan")}</span>
    <h2>${esc(p.title)}</h2>
    <p>${esc(p.description || "")}</p>
    <div style="display:flex; gap:.8rem; margin-top:1.2rem; flex-wrap:wrap;">
      <a href="daftar-klien.html?layanan=${encodeURIComponent(p.serviceId)}" class="btn btn-primary btn-sm">Pesan Layanan Serupa</a>
      ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Buka Tautan</a>` : ""}
    </div>`;
  backdrop.classList.add("open");
  document.getElementById("modal-close").addEventListener("click", () => backdrop.classList.remove("open"));
}
document.getElementById("modal-backdrop").addEventListener("click", (e) => {
  if (e.target.id === "modal-backdrop") e.currentTarget.classList.remove("open");
});

/* ---------- reviews: gem rating ---------- */
const gemWrap = document.getElementById("gem-rating");
gemWrap.querySelectorAll(".gem").forEach(g => {
  g.addEventListener("click", () => {
    const v = parseInt(g.dataset.v, 10);
    gemWrap.dataset.value = v;
    gemWrap.querySelectorAll(".gem").forEach(x => x.classList.toggle("lit", parseInt(x.dataset.v, 10) <= v));
  });
});

/* ---------- reviews: load + render ---------- */
let reviewsCache = [];
function loadReviews() {
  try {
    db.collection(COL.reviews).where("approved", "==", true).limit(40).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      reviewsCache = items.length ? items : FALLBACK_REVIEWS_PF;
      renderReviewList();
    }).catch(() => { reviewsCache = FALLBACK_REVIEWS_PF; renderReviewList(); });
  } catch (e) { reviewsCache = FALLBACK_REVIEWS_PF; renderReviewList(); }
}

function reviewItemHTML(r) {
  const gems = "💎".repeat(r.rating || 5) + "▫️".repeat(5 - (r.rating || 5));
  return `
    <div class="ticket-card reveal in">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:.4rem;">
        <strong style="font-family:var(--font-display);">${esc(r.name)}</strong>
        <span class="badge" style="font-size:.7rem;">${esc(serviceMap[r.serviceId] || "Layanan")}</span>
      </div>
      <div style="letter-spacing:2px; margin-bottom:.4rem;">${gems}</div>
      <p style="margin:0;">"${esc(r.comment)}"</p>
    </div>`;
}

function renderReviewList() {
  const list = document.getElementById("review-list");
  const filtered = currentFilter === "all" ? reviewsCache : reviewsCache.filter(r => r.serviceId === currentFilter);
  list.innerHTML = filtered.length
    ? filtered.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)).map(reviewItemHTML).join("")
    : `<div class="empty-state">Belum ada ulasan untuk layanan ini. Jadilah yang pertama menulis ulasan! ✨</div>`;
}

/* ---------- review form submit ---------- */
document.getElementById("review-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const btn = document.getElementById("review-submit-btn");
  const serviceId = document.getElementById("r-service").value;
  const rating = parseInt(gemWrap.dataset.value || "0", 10);
  const name = document.getElementById("r-name").value.trim();
  const comment = document.getElementById("r-comment").value.trim();

  if (!serviceId || !name || !comment || rating < 1) {
    showToast("Belum lengkap", "Pilih layanan, beri rating gem, dan isi nama & ulasan dulu ya.", "⚠️");
    return;
  }
  btn.disabled = true;
  btn.textContent = "Mengirim…";

  db.collection(COL.reviews).add({
    serviceId, name, comment, rating,
    approved: false,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  }).then(() => {
    confettiBurst(btn);
    showToast("Pencapaian terbuka!", "Ulasanmu terkirim dan akan tampil setelah disetujui admin.", "🏅");
    e.target.reset();
    gemWrap.dataset.value = 0;
    gemWrap.querySelectorAll(".gem").forEach(g => g.classList.remove("lit"));
  }).catch(() => {
    showToast("Gagal mengirim", "Koneksi Firebase belum terhubung dengan benar. Coba lagi nanti.", "❌");
  }).finally(() => {
    btn.disabled = false;
    btn.textContent = "Kirim Ulasan";
  });
});

loadServices();
