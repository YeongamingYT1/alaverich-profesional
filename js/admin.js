/* ===========================================================
   ALAVERICH — admin panel logic
   Login via Firebase Auth, data via Firestore realtime listener
   supaya perubahan langsung terlihat tanpa refresh.
=========================================================== */

let servicesCache = [];
let portfolioCache = [];
let clientsCache = [];
let reviewsCache = [];
let unsubFns = [];

/* ---------- auth ---------- */
auth.onAuthStateChanged(user => {
  const loginView = document.getElementById("admin-login");
  const shell = document.getElementById("admin-shell");
  if (user) {
    loginView.style.display = "none";
    shell.classList.add("active");
    document.getElementById("admin-email-badge").textContent = user.email;
    startListeners();
  } else {
    loginView.style.display = "flex";
    shell.classList.remove("active");
    unsubFns.forEach(fn => fn && fn());
    unsubFns = [];
  }
});

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value;
  const errBox = document.getElementById("admin-error");
  errBox.textContent = "";
  auth.signInWithEmailAndPassword(email, pass).catch(err => {
    const map = {
      "auth/invalid-email": "Format email tidak valid.",
      "auth/user-not-found": "Akun admin tidak ditemukan.",
      "auth/wrong-password": "Kata sandi salah.",
      "auth/invalid-credential": "Email atau kata sandi salah.",
      "auth/too-many-requests": "Terlalu banyak percobaan, coba lagi nanti."
    };
    errBox.textContent = map[err.code] || ("Gagal masuk: " + err.message);
  });
});

document.getElementById("logout-btn").addEventListener("click", () => auth.signOut());

/* ---------- tabs ---------- */
document.querySelectorAll(".admin-tab[data-tab]").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab[data-tab]").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
    document.getElementById("panel-" + tab.dataset.tab).classList.add("active");
  });
});

/* ---------- modal helpers ---------- */
const modalBackdrop = document.getElementById("admin-modal-backdrop");
const modalBody = document.getElementById("admin-modal-body");
function openModal(html) { modalBody.innerHTML = html; modalBackdrop.classList.add("open"); }
function closeModal() { modalBackdrop.classList.remove("open"); }
modalBackdrop.addEventListener("click", e => { if (e.target === modalBackdrop) closeModal(); });

function fmtDate(ts) {
  if (!ts || !ts.toDate) return "–";
  return ts.toDate().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
    " " + ts.toDate().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

/* ---------- realtime listeners ---------- */
function startListeners() {
  unsubFns.push(db.collection(COL.services).onSnapshot(snap => {
    servicesCache = [];
    snap.forEach(d => servicesCache.push({ id: d.id, ...d.data() }));
    servicesCache.sort((a, b) => (a.order || 0) - (b.order || 0));
    renderServicesTable();
    renderPortfolioTable();
    renderReviewsTable();
    updateStats();
  }, () => showToast("Gagal memuat", "Periksa konfigurasi Firebase di js/firebase-config.js", "❌")));

  unsubFns.push(db.collection(COL.portfolio).onSnapshot(snap => {
    portfolioCache = [];
    snap.forEach(d => portfolioCache.push({ id: d.id, ...d.data() }));
    renderPortfolioTable();
    updateStats();
  }));

  unsubFns.push(db.collection(COL.clients).onSnapshot(snap => {
    clientsCache = [];
    snap.forEach(d => clientsCache.push({ id: d.id, ...d.data() }));
    clientsCache.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    renderClientsTable();
    updateStats();
  }));

  unsubFns.push(db.collection(COL.reviews).onSnapshot(snap => {
    reviewsCache = [];
    snap.forEach(d => reviewsCache.push({ id: d.id, ...d.data() }));
    reviewsCache.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    renderReviewsTable();
    updateStats();
  }));
}

function updateStats() {
  document.getElementById("stat-layanan").textContent = servicesCache.filter(s => s.active !== false).length;
  document.getElementById("stat-portofolio").textContent = portfolioCache.length;
  document.getElementById("stat-klien-baru").textContent = clientsCache.filter(c => c.status === "baru").length;
  document.getElementById("stat-ulasan-pending").textContent = reviewsCache.filter(r => !r.approved).length;
}

function serviceName(id) { const s = servicesCache.find(x => x.id === id); return s ? s.name : "(layanan dihapus)"; }

/* =========================================================
   LAYANAN (services)
========================================================= */
function renderServicesTable() {
  const tbody = document.getElementById("services-tbody");
  if (!servicesCache.length) { tbody.innerHTML = `<tr><td colspan="6">Belum ada layanan. Klik "Tambah Layanan" untuk mulai.</td></tr>`; return; }
  tbody.innerHTML = servicesCache.map(s => `
    <tr>
      <td style="font-size:1.3rem">${esc(s.icon || "✨")}</td>
      <td><strong>${esc(s.name)}</strong><div style="color:var(--ink-soft); font-size:.8rem">${esc((s.description || "").slice(0, 60))}</div></td>
      <td>${esc(s.priceLabel || "–")}</td>
      <td>${esc(s.order ?? 0)}</td>
      <td><button class="toggle-pill ${s.active !== false ? "toggle-on" : "toggle-off"}" data-toggle="${s.id}">${s.active !== false ? "Aktif" : "Nonaktif"}</button></td>
      <td class="row-actions">
        <button data-edit="${s.id}">Ubah</button>
        <button class="danger" data-del="${s.id}">Hapus</button>
      </td>
    </tr>`).join("");

  tbody.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => openServiceForm(servicesCache.find(s => s.id === b.dataset.edit))));
  tbody.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (confirm("Hapus layanan ini? Portofolio/ulasan yang terhubung tidak ikut terhapus.")) {
      db.collection(COL.services).doc(b.dataset.del).delete().then(() => showToast("Terhapus", "Layanan berhasil dihapus.", "🗑️"));
    }
  }));
  tbody.querySelectorAll("[data-toggle]").forEach(b => b.addEventListener("click", () => {
    const s = servicesCache.find(x => x.id === b.dataset.toggle);
    db.collection(COL.services).doc(s.id).update({ active: !(s.active !== false) });
  }));
}

function openServiceForm(existing) {
  const s = existing || {};
  openModal(`
    <button class="modal-close" id="modal-close-x">✕</button>
    <h2>${existing ? "Ubah Layanan" : "Tambah Layanan Baru"}</h2>
    <form id="service-form">
      <div class="form-row">
        <div class="field"><label>Ikon (emoji)</label><input type="text" id="svc-icon" value="${esc(s.icon || "✨")}" maxlength="4"></div>
        <div class="field"><label>Urutan tampil</label><input type="number" id="svc-order" value="${esc(s.order ?? servicesCache.length)}"></div>
      </div>
      <div class="field"><label>Nama layanan</label><input type="text" id="svc-name" required value="${esc(s.name || "")}" placeholder="Contoh: Pembuatan Website"></div>
      <div class="field"><label>Deskripsi singkat</label><textarea id="svc-desc" placeholder="Muncul di kartu quest halaman Beranda">${esc(s.description || "")}</textarea></div>
      <div class="field"><label>Label harga</label><input type="text" id="svc-price" value="${esc(s.priceLabel || "")}" placeholder="Contoh: Mulai Rp1.500.000"></div>
      <div class="field"><label style="display:flex; align-items:center; gap:.5rem; font-weight:600;"><input type="checkbox" id="svc-active" style="width:auto" ${s.active !== false ? "checked" : ""}> Tampilkan di website</label></div>
      <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">${existing ? "Simpan Perubahan" : "Tambah Layanan"}</button>
    </form>`);
  document.getElementById("modal-close-x").addEventListener("click", closeModal);
  document.getElementById("service-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      icon: document.getElementById("svc-icon").value.trim() || "✨",
      order: parseInt(document.getElementById("svc-order").value, 10) || 0,
      name: document.getElementById("svc-name").value.trim(),
      description: document.getElementById("svc-desc").value.trim(),
      priceLabel: document.getElementById("svc-price").value.trim(),
      active: document.getElementById("svc-active").checked
    };
    const action = existing ? db.collection(COL.services).doc(existing.id).update(payload) : db.collection(COL.services).add(payload);
    action.then(() => { closeModal(); showToast(existing ? "Tersimpan" : "Berhasil ditambah", "Layanan otomatis tampil di seluruh halaman website.", "🧩"); });
  });
}
document.getElementById("add-service-btn").addEventListener("click", () => openServiceForm(null));

/* =========================================================
   PORTOFOLIO
========================================================= */
function renderPortfolioTable() {
  const tbody = document.getElementById("portfolio-tbody");
  if (!portfolioCache.length) { tbody.innerHTML = `<tr><td colspan="4">Belum ada portofolio.</td></tr>`; return; }
  tbody.innerHTML = portfolioCache.map(p => `
    <tr>
      <td><strong>${esc(p.title)}</strong></td>
      <td>${esc(serviceName(p.serviceId))}</td>
      <td>${esc((p.description || "").slice(0, 70))}</td>
      <td class="row-actions">
        <button data-edit="${p.id}">Ubah</button>
        <button class="danger" data-del="${p.id}">Hapus</button>
      </td>
    </tr>`).join("");
  tbody.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => openPortfolioForm(portfolioCache.find(p => p.id === b.dataset.edit))));
  tbody.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (confirm("Hapus item portofolio ini?")) db.collection(COL.portfolio).doc(b.dataset.del).delete().then(() => showToast("Terhapus", "Item portofolio dihapus.", "🗑️"));
  }));
}

function openPortfolioForm(existing) {
  const p = existing || {};
  if (!servicesCache.length) { showToast("Belum ada layanan", "Tambahkan minimal satu layanan dulu di tab Layanan.", "⚠️"); return; }
  openModal(`
    <button class="modal-close" id="modal-close-x">✕</button>
    <h2>${existing ? "Ubah Portofolio" : "Tambah Portofolio"}</h2>
    <form id="portfolio-form">
      <div class="field"><label>Judul pekerjaan</label><input type="text" id="pf-title" required value="${esc(p.title || "")}" placeholder="Contoh: Website Toko Kue Manisku"></div>
      <div class="field"><label>Layanan terkait</label>
        <select id="pf-service" required>${servicesCache.map(s => `<option value="${esc(s.id)}" ${p.serviceId === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Deskripsi</label><textarea id="pf-desc" placeholder="Ceritakan singkat pekerjaan ini">${esc(p.description || "")}</textarea></div>
      <div class="field"><label>URL gambar (opsional)</label><input type="text" id="pf-image" value="${esc(p.imageUrl || "")}" placeholder="https://…"></div>
      <div class="field"><label>Tautan proyek (opsional)</label><input type="text" id="pf-link" value="${esc(p.link || "")}" placeholder="https://…"></div>
      <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">${existing ? "Simpan Perubahan" : "Tambah Portofolio"}</button>
    </form>`);
  document.getElementById("modal-close-x").addEventListener("click", closeModal);
  document.getElementById("portfolio-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById("pf-title").value.trim(),
      serviceId: document.getElementById("pf-service").value,
      description: document.getElementById("pf-desc").value.trim(),
      imageUrl: document.getElementById("pf-image").value.trim(),
      link: document.getElementById("pf-link").value.trim(),
      createdAt: existing ? (existing.createdAt || firebase.firestore.FieldValue.serverTimestamp()) : firebase.firestore.FieldValue.serverTimestamp()
    };
    const action = existing ? db.collection(COL.portfolio).doc(existing.id).update(payload) : db.collection(COL.portfolio).add(payload);
    action.then(() => { closeModal(); showToast(existing ? "Tersimpan" : "Berhasil ditambah", "Portofolio otomatis tampil di halaman Portofolio.", "🖼️"); });
  });
}
document.getElementById("add-portfolio-btn").addEventListener("click", () => openPortfolioForm(null));

/* =========================================================
   PENDAFTARAN KLIEN (messages)
========================================================= */
function renderClientsTable() {
  const tbody = document.getElementById("clients-tbody");
  if (!clientsCache.length) { tbody.innerHTML = `<tr><td colspan="7">Belum ada pendaftaran klien.</td></tr>`; return; }
  tbody.innerHTML = clientsCache.map(c => `
    <tr>
      <td style="white-space:nowrap">${fmtDate(c.createdAt)}</td>
      <td><strong>${esc(c.name)}</strong>${c.business ? `<div style="font-size:.8rem; color:var(--ink-soft)">${esc(c.business)}</div>` : ""}</td>
      <td>${esc(c.email || "")}<div style="font-size:.8rem; color:var(--ink-soft)">${esc(c.phone || "")}</div></td>
      <td>${esc(c.serviceName || serviceName(c.serviceId))}</td>
      <td style="max-width:220px">${esc((c.message || "").slice(0, 90))}${(c.message || "").length > 90 ? "…" : ""}</td>
      <td>
        <select class="status-select" data-status="${c.id}">
          <option value="baru" ${c.status === "baru" ? "selected" : ""}>Baru</option>
          <option value="diproses" ${c.status === "diproses" ? "selected" : ""}>Diproses</option>
          <option value="selesai" ${c.status === "selesai" ? "selected" : ""}>Selesai</option>
        </select>
      </td>
      <td class="row-actions">
        <button data-view="${c.id}">Lihat</button>
        <button class="danger" data-del="${c.id}">Hapus</button>
      </td>
    </tr>`).join("");

  tbody.querySelectorAll("[data-status]").forEach(sel => sel.addEventListener("change", () => {
    db.collection(COL.clients).doc(sel.dataset.status).update({ status: sel.value });
  }));
  tbody.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (confirm("Hapus data pendaftaran ini?")) db.collection(COL.clients).doc(b.dataset.del).delete();
  }));
  tbody.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
    const c = clientsCache.find(x => x.id === b.dataset.view);
    openModal(`
      <button class="modal-close" id="modal-close-x">✕</button>
      <h2>${esc(c.name)}</h2>
      <p><strong>Usaha:</strong> ${esc(c.business || "–")}</p>
      <p><strong>Email:</strong> ${esc(c.email)} &nbsp; <strong>WhatsApp:</strong> ${esc(c.phone)}</p>
      <p><strong>Layanan:</strong> ${esc(c.serviceName || serviceName(c.serviceId))}</p>
      <p><strong>Anggaran:</strong> ${esc(c.budget || "Tidak diisi")}</p>
      <p><strong>Pesan:</strong></p>
      <p style="white-space:pre-wrap">${esc(c.message)}</p>
      <p style="font-size:.8rem; color:var(--ink-soft)">Dikirim: ${fmtDate(c.createdAt)}</p>`);
    document.getElementById("modal-close-x").addEventListener("click", closeModal);
  }));
}

/* =========================================================
   ULASAN (reviews)
========================================================= */
function renderReviewsTable() {
  const tbody = document.getElementById("reviews-tbody");
  if (!reviewsCache.length) { tbody.innerHTML = `<tr><td colspan="6">Belum ada ulasan.</td></tr>`; return; }
  tbody.innerHTML = reviewsCache.map(r => `
    <tr>
      <td><strong>${esc(r.name)}</strong></td>
      <td>${esc(serviceName(r.serviceId))}</td>
      <td>${"💎".repeat(r.rating || 0)}</td>
      <td style="max-width:240px">${esc((r.comment || "").slice(0, 90))}${(r.comment || "").length > 90 ? "…" : ""}</td>
      <td><span class="badge ${r.approved ? "badge-teal" : "badge-coral"}">${r.approved ? "Disetujui" : "Menunggu"}</span></td>
      <td class="row-actions">
        ${r.approved
          ? `<button data-unapprove="${r.id}">Batalkan</button>`
          : `<button class="ok" data-approve="${r.id}">Setujui</button>`}
        <button class="danger" data-del="${r.id}">Hapus</button>
      </td>
    </tr>`).join("");

  tbody.querySelectorAll("[data-approve]").forEach(b => b.addEventListener("click", () => {
    db.collection(COL.reviews).doc(b.dataset.approve).update({ approved: true }).then(() => showToast("Disetujui", "Ulasan kini tampil di website.", "💎"));
  }));
  tbody.querySelectorAll("[data-unapprove]").forEach(b => b.addEventListener("click", () => {
    db.collection(COL.reviews).doc(b.dataset.unapprove).update({ approved: false });
  }));
  tbody.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (confirm("Hapus ulasan ini?")) db.collection(COL.reviews).doc(b.dataset.del).delete();
  }));
}
