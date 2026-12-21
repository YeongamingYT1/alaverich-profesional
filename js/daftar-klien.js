/* ===========================================================
   ALAVERICH — client registration page
   Daftar layanan diambil dari Firestore (koleksi "services"),
   jadi begitu admin menambah layanan baru lewat admin panel,
   opsi ini otomatis muncul di sini juga.
=========================================================== */

const FALLBACK_SERVICES_CK = [
  { id: "website", name: "Pembuatan Website" },
  { id: "redesign", name: "Redesign Website" },
  { id: "sosmed", name: "Desain Media Sosial" },
  { id: "video", name: "Video Editor" }
];

const ckParams = new URLSearchParams(location.search);
const preselect = ckParams.get("layanan") || "";
let ckServiceMap = {};

function buildServiceChips(services) {
  const wrap = document.getElementById("service-chips");
  const hidden = document.getElementById("service-id");
  wrap.innerHTML = services.map(s =>
    `<button type="button" class="chip" data-id="${esc(s.id)}">${esc(s.name)}</button>`
  ).join("");
  services.forEach(s => ckServiceMap[s.id] = s.name);

  wrap.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    wrap.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    hidden.value = chip.dataset.id;
  });

  if (preselect && ckServiceMap[preselect]) {
    const match = wrap.querySelector(`[data-id="${CSS.escape(preselect)}"]`);
    if (match) { match.classList.add("active"); hidden.value = preselect; }
  }
}

(function loadServicesForForm() {
  try {
    db.collection(COL.services).get().then(snap => {
      let items = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      items = items.filter(s => s.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
      buildServiceChips(items.length ? items : FALLBACK_SERVICES_CK);
    }).catch(() => buildServiceChips(FALLBACK_SERVICES_CK));
  } catch (e) { buildServiceChips(FALLBACK_SERVICES_CK); }
})();

document.getElementById("client-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const btn = document.getElementById("client-submit-btn");
  const serviceId = document.getElementById("service-id").value;

  if (!serviceId) {
    showToast("Pilih layanan dulu", "Tap salah satu kartu layanan di atas sebelum lanjut.", "⚠️");
    return;
  }

  const data = {
    serviceId,
    serviceName: ckServiceMap[serviceId] || serviceId,
    name: document.getElementById("c-name").value.trim(),
    business: document.getElementById("c-business").value.trim(),
    email: document.getElementById("c-email").value.trim(),
    phone: document.getElementById("c-phone").value.trim(),
    budget: document.getElementById("c-budget").value,
    message: document.getElementById("c-message").value.trim(),
    status: "baru",
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  btn.disabled = true;
  btn.textContent = "Mengirim…";

  db.collection(COL.clients).add(data).then(() => {
    const form = document.getElementById("client-form");
    const success = document.getElementById("client-success");
    form.style.display = "none";
    success.style.display = "block";
    success.classList.add("in");
    confettiBurst(success);
    showToast("Quest diterima!", "Pendaftaranmu berhasil masuk ke papan quest kami.", "🏆");
  }).catch(() => {
    showToast("Gagal mengirim", "Koneksi Firebase belum terhubung dengan benar. Coba lagi nanti.", "❌");
  }).finally(() => {
    btn.disabled = false;
    btn.textContent = "Daftar & Mulai Quest";
  });
});
