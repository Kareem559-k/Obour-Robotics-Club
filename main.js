/* =========================
   Helpers
========================= */
const $ = (id) => document.getElementById(id);

function safeOn(el, event, fn) {
  if (el) el.addEventListener(event, fn);
}

/* =========================
   Join Modal
========================= */
const joinModal = $("joinModal");
const openJoin = $("openJoin");
const openJoin2 = $("openJoin2");
const closeJoin = $("closeJoin");
const joinForm = $("joinForm");
const joinMsg = $("joinMsg");

function openModal() {
  if (!joinModal) return;
  joinModal.classList.add("show");
  document.body.classList.add("no-scroll");

  // focus first input if exists
  const firstInput = joinModal.querySelector("input, select, textarea, button");
  if (firstInput) firstInput.focus();
}

function closeModal() {
  if (!joinModal) return;
  joinModal.classList.remove("show");
  document.body.classList.remove("no-scroll");
}

safeOn(openJoin, "click", openModal);
safeOn(openJoin2, "click", openModal);
safeOn(closeJoin, "click", closeModal);

// Close when clicking outside modal box
safeOn(joinModal, "click", (e) => {
  if (e.target === joinModal) closeModal();
});

// Close on ESC
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Submit handler (front-end only)
if (joinForm) {
  joinForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const inputs = joinForm.querySelectorAll("input, select, textarea");
    const name = inputs?.[0]?.value?.trim?.() ?? "";
    const phone = inputs?.[1]?.value?.trim?.() ?? "";
    const interest = inputs?.[2]?.value ?? "";

    if (!name || !phone) {
      if (joinMsg) joinMsg.textContent = "Please fill your name and WhatsApp number.";
      return;
    }

    if (joinMsg) {
      joinMsg.textContent = `Submitted ✔  We'll contact you soon. (${interest})`;
    }

    joinForm.reset();

    // Auto close after a short delay
    setTimeout(() => {
      closeModal();
      if (joinMsg) joinMsg.textContent = "";
    }, 900);
  });
}

/* =========================
   Enter Platform Transition
========================= */
const enterPlatformBtn = $("enterPlatformBtn");

// If your HTML uses an <a href="platform.html"> without id,
// this safely does nothing unless the id exists.
if (enterPlatformBtn) {
  enterPlatformBtn.addEventListener("click", (e) => {
    // allow Ctrl/Cmd click open new tab
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    document.body.classList.add("page-exit");

    // navigate after fade
    setTimeout(() => {
      window.location.href = enterPlatformBtn.getAttribute("href") || "platform.html";
    }, 300);
  });
}

/* =========================
   Scroll Reveal (optional)
   Add class="reveal" on any element in HTML
========================= */
const reveals = Array.from(document.querySelectorAll(".reveal"));

function revealNow() {
  const vh = window.innerHeight || 800;
  reveals.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.9) el.classList.add("in");
  });
}

window.addEventListener("scroll", revealNow, { passive: true });
window.addEventListener("load", revealNow);
revealNow();

/* =========================
   Smooth anchor scrolling (optional)
========================= */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href || href === "#") return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
