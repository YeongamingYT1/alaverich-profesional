/* ===========================================================
   ALAVERICH — shared front-end behaviour
=========================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- loading bar ---------- */
  const loader = document.getElementById("loader");
  if (loader) {
    const bar = loader.querySelector(".loader-bar span");
    let p = 0;
    const tick = setInterval(() => {
      p += Math.random() * 18 + 8;
      if (p >= 100) { p = 100; clearInterval(tick); }
      if (bar) bar.style.width = p + "%";
      if (p >= 100) {
        setTimeout(() => loader.classList.add("hide"), 220);
      }
    }, 110);
  }

  /* ---------- mobile nav ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      navToggle.textContent = navLinks.classList.contains("open") ? "✕" : "☰";
    });
    navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.textContent = "☰";
    }));
  }

  /* ---------- highlight active nav link ---------- */
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    const href = a.getAttribute("href");
    if (href === here) a.classList.add("active");
  });

  /* ---------- cursor coin (desktop) ---------- */
  const coin = document.getElementById("cursor-coin");
  if (coin && matchMedia("(hover:hover)").matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", e => {
      tx = e.clientX; ty = e.clientY;
      coin.style.opacity = "1";
    });
    window.addEventListener("mouseleave", () => coin.style.opacity = "0");
    (function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      coin.style.left = cx + "px";
      coin.style.top = cy + "px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a,button,.chip,.gem").forEach(el => {
      el.addEventListener("mouseenter", () => coin.style.transform = "translate(-50%,-50%) scale(1.8)");
      el.addEventListener("mouseleave", () => coin.style.transform = "translate(-50%,-50%) scale(1)");
    });
  }

  /* ---------- hero parallax on mouse move ---------- */
  const parallaxWrap = document.querySelector("[data-parallax]");
  if (parallaxWrap && matchMedia("(hover:hover)").matches) {
    const items = parallaxWrap.querySelectorAll("[data-depth]");
    parallaxWrap.addEventListener("mousemove", e => {
      const r = parallaxWrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      items.forEach(it => {
        const depth = parseFloat(it.dataset.depth || 1);
        it.style.transform = `translate(${px * 24 * depth}px, ${py * 24 * depth}px)`;
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in"));
  }

  /* ---------- stat bar fill ---------- */
  document.querySelectorAll(".stat-bar span[data-fill]").forEach(el => {
    const io3 = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { el.style.width = el.dataset.fill + "%"; io3.unobserve(el); }
      });
    }, { threshold: .4 });
    io3.observe(el);
  });

  /* ---------- count-up stats ---------- */
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          let cur = 0;
          const step = Math.max(1, Math.ceil(target / 60));
          const t = setInterval(() => {
            cur += step;
            if (cur >= target) { cur = target; clearInterval(t); }
            el.textContent = cur.toLocaleString("id-ID");
          }, 20);
          io2.unobserve(el);
        }
      });
    }, { threshold: .4 });
    io2.observe(el);
  });
});

/* ---------- achievement toast (reusable) ---------- */
function showToast(title, text, icon = "🏆") {
  let toast = document.getElementById("toast");
  if (!toast) return;
  toast.querySelector(".toast-icon").textContent = icon;
  toast.querySelector(".toast-title").textContent = title;
  toast.querySelector(".toast-text").textContent = text;
  toast.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("show"), 4200);
}

/* ---------- small confetti burst from an element ---------- */
function confettiBurst(originEl) {
  const colors = ["#F0B429", "#A66A2E", "#11998E", "#FF6B57", "#FFD873"];
  const rect = originEl.getBoundingClientRect();
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = (rect.left + rect.width / 2 + (Math.random() * 60 - 30)) + "px";
    p.style.top = (rect.top + window.scrollY) + "px";
    p.style.background = colors[i % colors.length];
    p.style.position = "fixed";
    p.style.left = (rect.left + rect.width / 2 + (Math.random() * 80 - 40)) + "px";
    p.style.top = rect.top + "px";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

/* ---------- escape helper to avoid injecting raw HTML from Firestore text ---------- */
function esc(str) {
  if (str === undefined || str === null) return "";
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function formatRupiah(n) {
  if (typeof n !== "number") return n || "";
  return "Rp" + n.toLocaleString("id-ID");
}
