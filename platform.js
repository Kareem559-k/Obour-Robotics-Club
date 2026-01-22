/* =========================
   Helpers / Storage
========================= */
const LS = {
  get(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(str) {
  return String(str).replaceAll('"', "%22");
}

/* =========================
   Welcome Screen
========================= */
const welcome = $("welcomeScreen");
const welcomeContinue = $("welcomeContinue");
const welcomeSkip = $("welcomeSkip");

function hideWelcome() {
  if (!welcome) return;
  welcome.classList.add("hide");
  setTimeout(() => {
    if (welcome) welcome.style.display = "none";
  }, 360);
}

if (welcomeContinue) welcomeContinue.addEventListener("click", hideWelcome);
if (welcomeSkip) welcomeSkip.addEventListener("click", hideWelcome);

// Auto hide after a short delay (cinematic feel)
if (welcome) {
  setTimeout(hideWelcome, 1400);
}

/* =========================
   Neon Cursor
========================= */
const dot = $("cursorDot");
const ring = $("cursorRing");

let cx = window.innerWidth / 2;
let cy = window.innerHeight / 2;
let tx = cx,
  ty = cy;

window.addEventListener("mousemove", (e) => {
  tx = e.clientX;
  ty = e.clientY;
});

function cursorLoop() {
  cx += (tx - cx) * 0.2;
  cy += (ty - cy) * 0.2;

  if (dot) {
    dot.style.left = tx + "px";
    dot.style.top = ty + "px";
  }
  if (ring) {
    ring.style.left = cx + "px";
    ring.style.top = cy + "px";
  }
  requestAnimationFrame(cursorLoop);
}
cursorLoop();

/* Grow ring on interactive hover */
document.addEventListener("mouseover", (e) => {
  const inter = e.target.closest(
    "button, a, input, select, textarea, .res-item, .panel"
  );
  if (!ring) return;
  if (inter) {
    ring.style.width = "52px";
    ring.style.height = "52px";
    ring.style.borderColor = "rgba(110,231,255,.55)";
  } else {
    ring.style.width = "36px";
    ring.style.height = "36px";
    ring.style.borderColor = "rgba(110,231,255,.35)";
  }
});

/* =========================
   Track Config
========================= */
const TRACKS = {
  arduino: { title: "Arduino", subtitle: "Sensors, actuators, embedded basics." },
  ai: { title: "AI", subtitle: "Vision, ML basics, smart behaviors." },
  mechanical: { title: "Mechanical", subtitle: "CAD, design, assembly, testing." },
  ros: { title: "ROS / Control", subtitle: "Control logic, navigation, robotics stack." },
  general: { title: "General", subtitle: "Announcements, onboarding, links." }
};

let currentTrack = "arduino";

/* =========================
   DOM Refs
========================= */
const topTabs = Array.from(document.querySelectorAll(".tab-btn"));
const catTitle = $("catTitle");
const catSubtitle = $("catSubtitle");

const videoArea = $("videoArea");
const filesArea = $("filesArea");
const extrasArea = $("extrasArea");

const addModal = $("addModal");
const openAdd = $("openAdd");
const closeAdd = $("closeAdd");
const closeAddX = $("closeAddX");

const addForm = $("addForm");
const addMsg = $("addMsg");

const mCat = $("mCat");
const mType = $("mType");
const mTitle = $("mTitle");
const mDesc = $("mDesc");
const mLink = $("mLink");

const clearCatBtn = $("clearCat");

/* Quick add buttons inside panels */
document.querySelectorAll("[data-open-type]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const type = btn.getAttribute("data-open-type"); // video/file/extra
    openAddModal({ type });
  });
});

/* =========================
   Storage Model
   per category: { video:[], file:[], extra:[] }
========================= */
function keyForTrack(track) {
  return `orc_platform_${track}`;
}

function getTrackData(track) {
  return LS.get(keyForTrack(track), { video: [], file: [], extra: [] });
}

function setTrackData(track, data) {
  LS.set(keyForTrack(track), data);
}

/* =========================
   UI: Tabs (Categories)
========================= */
function setActiveTab(cat) {
  topTabs.forEach((b) => b.classList.remove("active"));
  const el = topTabs.find((b) => b.getAttribute("data-cat") === cat);
  if (el) el.classList.add("active");
}

function openCategory(cat) {
  if (!TRACKS[cat]) cat = "arduino";
  currentTrack = cat;

  setActiveTab(cat);

  if (catTitle) catTitle.textContent = TRACKS[cat].title;
  if (catSubtitle) catSubtitle.textContent = TRACKS[cat].subtitle;

  if (mCat) mCat.value = cat;

  renderAll();
}

topTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.getAttribute("data-cat");
    openCategory(cat);
  });
});

/* =========================
   Rendering
========================= */
function renderAll() {
  const data = getTrackData(currentTrack);
  renderSection("video", data.video, videoArea);
  renderSection("file", data.file, filesArea);
  renderSection("extra", data.extra, extrasArea);
}

function renderSection(type, arr, mount) {
  if (!mount) return;

  if (!arr || !arr.length) {
    const emptyText =
      type === "video"
        ? "No video content yet. Add a YouTube/Drive link or explanation text."
        : type === "file"
        ? "No files yet. Add PDFs, docs, drive links, or attachments."
        : "Add anything: notes, announcements, useful links, project steps, etc.";

    mount.innerHTML = `<div class="empty">${emptyText}</div>`;
    return;
  }

  mount.innerHTML = arr
    .map((item, idx) => {
      const title = escapeHtml(item.title || "Untitled");
      const desc = item.desc ? escapeHtml(item.desc) : "";
      const link = item.link ? escapeAttr(item.link) : "";
      const hasLink = !!item.link;

      return `
        <div class="res-item">
          <div class="res-top">
            <div class="res-title">${title}</div>
            <button class="mini-danger" data-del="${type}:${idx}" aria-label="Delete">Delete</button>
          </div>

          ${desc ? `<div class="res-desc">${desc}</div>` : ""}

          ${
            hasLink
              ? `<a class="res-link" href="${link}" target="_blank" rel="noreferrer">Open Link</a>`
              : `<div class="res-muted">No link provided</div>`
          }
        </div>
      `;
    })
    .join("");

  /* bind deletes */
  mount.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [t, iStr] = btn.getAttribute("data-del").split(":");
      const i = Number(iStr);
      deleteItem(t, i);
    });
  });
}

function deleteItem(type, index) {
  const data = getTrackData(currentTrack);
  if (!data[type]) return;
  data[type].splice(index, 1);
  setTrackData(currentTrack, data);
  renderAll();
}

/* =========================
   Modal Open/Close
========================= */
function openAddModal({ type } = {}) {
  if (!addModal) return;

  addModal.classList.add("show");
  document.body.classList.add("no-scroll");

  // defaults
  if (mCat) mCat.value = currentTrack;
  if (mType && type) mType.value = type;

  if (addMsg) addMsg.textContent = "";
  if (mTitle) mTitle.focus();
}

function closeAddModal() {
  if (!addModal) return;

  addModal.classList.remove("show");
  document.body.classList.remove("no-scroll");
}

if (openAdd) openAdd.addEventListener("click", () => openAddModal());
if (closeAdd) closeAdd.addEventListener("click", closeAddModal);
if (closeAddX) closeAddX.addEventListener("click", closeAddModal);

if (addModal) {
  addModal.addEventListener("click", (e) => {
    if (e.target === addModal) closeAddModal();
  });
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAddModal();
});

/* =========================
   Add Content Form
========================= */
if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const cat = mCat ? mCat.value : currentTrack;
    const type = mType ? mType.value : "extra";

    const title = (mTitle?.value || "").trim();
    const desc = (mDesc?.value || "").trim();
    const link = (mLink?.value || "").trim();

    if (!title) {
      if (addMsg) addMsg.textContent = "Please enter a title.";
      return;
    }

    const data = getTrackData(cat);
    if (!data[type]) data[type] = [];

    data[type].unshift({
      title,
      desc,
      link,
      createdAt: new Date().toISOString()
    });

    setTrackData(cat, data);

    if (addMsg) addMsg.textContent = "Saved ✔";
    addForm.reset();

    // stay on same category but re-render
    openCategory(cat);

    // close after short delay (clean feel)
    setTimeout(() => {
      closeAddModal();
      if (addMsg) addMsg.textContent = "";
    }, 350);
  });
}

/* =========================
   Clear Category
========================= */
if (clearCatBtn) {
  clearCatBtn.addEventListener("click", () => {
    const cat = mCat ? mCat.value : currentTrack;
    const ok = confirm(`Clear all content in "${TRACKS[cat]?.title || cat}"?`);
    if (!ok) return;

    setTrackData(cat, { video: [], file: [], extra: [] });
    openCategory(cat);
    if (addMsg) addMsg.textContent = "Category cleared ✔";
  });
}

/* =========================
   Init
========================= */
openCategory("arduino");
