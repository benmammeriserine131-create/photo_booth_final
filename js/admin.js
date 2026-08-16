const SETTINGS_KEY = "bedrobooth_settings";

const DEFAULTS = {
  brandName: "BedroBooth",
    tagline: "Welcome to our coffee shop",
  bgImage: "",
  logo: "",
  colors: {
    velvet: "#2b0f16",
    velvetDeep: "#150a0d",
    gold: "#f2b705",
    rose: "#ff7a94",
    ink: "#ffffff",
    flash: "#fff6df"
  }
};

const PRESETS = {
  velvet: DEFAULTS.colors,
  neon: {
    velvet: "#0d1b1e",
    velvetDeep: "#06100f",
    gold: "#38f2c8",
    rose: "#ff4fa3",
    ink: "#eafffb",
    flash: "#e8fffb"
  },
  pastel: {
    velvet: "#2e1f33",
    velvetDeep: "#180f1c",
    gold: "#ffd88a",
    rose: "#ffb6d5",
    ink: "#fff5f8",
    flash: "#fff0f6"
  }
};

const els = {
  brandNameInput: document.getElementById("brandNameInput"),
  taglineInput: document.getElementById("taglineInput"),
  
  logoFileInput: document.getElementById("logoFileInput"),
  logoDropzone: document.getElementById("logoDropzone"),
  logoDropzoneLabel: document.getElementById("logoDropzoneLabel"),
  logoUrlInput: document.getElementById("logoUrlInput"),
  clearLogoBtn: document.getElementById("clearLogoBtn"),

  bgFileInput: document.getElementById("bgFileInput"),
  dropzone: document.getElementById("dropzone"),
  dropzoneLabel: document.getElementById("dropzoneLabel"),
  bgUrlInput: document.getElementById("bgUrlInput"),
  clearBgBtn: document.getElementById("clearBgBtn"),

  presets: document.getElementById("presets"),
  colorVelvet: document.getElementById("colorVelvet"),
  colorVelvetDeep: document.getElementById("colorVelvetDeep"),
  colorGold: document.getElementById("colorGold"),
  colorRose: document.getElementById("colorRose"),
  colorInk: document.getElementById("colorInk"),
  colorFlash: document.getElementById("colorFlash"),

  saveBtn: document.getElementById("saveBtn"),
  resetBtn: document.getElementById("resetBtn"),
  saveStatus: document.getElementById("saveStatus"),

  // inline live preview elements
  miniStage: document.getElementById("miniStage"),
  miniBgImage: document.getElementById("miniBgImage"),
  miniLogoImage: document.getElementById("miniLogoImage"),
  miniBrandText: document.getElementById("miniBrandText"),
  miniTaglineText: document.getElementById("miniTaglineText"),
};

let current = loadSettings();

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (saved && saved.colors) {
      return {
        brandName: saved.brandName || DEFAULTS.brandName,
        tagline: saved.tagline || DEFAULTS.tagline,
        bgImage: saved.bgImage || "",
        logo: saved.logo || "",
        colors: { ...DEFAULTS.colors, ...saved.colors }
      };
    }
  } catch (e) { /* ignore corrupt storage */ }
  return structuredCloneSafe(DEFAULTS);
}

function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// =======================
// Live preview — updates the inline .mini-stage instantly.
// No reload, no iframe, no cross-origin restrictions.
// =======================
function renderPreview() {
  const c = current.colors;

  // Set the custom properties too, since other rules (the gold
  // underline, bokeh, flash, filmstrip) still read them via var().
  els.miniStage.style.setProperty("--velvet", c.velvet);
  els.miniStage.style.setProperty("--velvet-deep", c.velvetDeep);
  els.miniStage.style.setProperty("--gold", c.gold);
  els.miniStage.style.setProperty("--rose", c.rose);
  els.miniStage.style.setProperty("--ink", c.ink);
  els.miniStage.style.setProperty("--flash", c.flash);

  // But write the resolved gradient directly as well — on some
  // browsers a radial-gradient() built from var() doesn't reliably
  // repaint when only the variable changes and nothing else (like a
  // background-image swap) forces a redraw. Setting the background
  // outright guarantees the color change is always visible.
  els.miniStage.style.background =
    `radial-gradient(120% 90% at 50% 30%, ${c.velvet} 0%, ${c.velvetDeep} 65%, #0a0507 100%)`;

  els.miniBgImage.style.backgroundImage = current.bgImage
    ? `linear-gradient(rgba(21,10,13,0.55), rgba(10,5,7,0.8)), url("${current.bgImage}")`
    : "none";

  if (current.logo) {
    els.miniLogoImage.src = current.logo;
    els.miniLogoImage.hidden = false;
  } else {
    els.miniLogoImage.hidden = true;
    els.miniLogoImage.removeAttribute("src");
  }

  els.miniBrandText.textContent = current.brandName || DEFAULTS.brandName;
  els.miniTaglineText.textContent = current.tagline || DEFAULTS.tagline;
}

function populateForm() {
  els.brandNameInput.value = current.brandName || "";
  els.taglineInput.value = current.tagline || "";

  els.colorVelvet.value = current.colors.velvet;
  els.colorVelvetDeep.value = current.colors.velvetDeep;
  els.colorGold.value = current.colors.gold;
  els.colorRose.value = current.colors.rose;
  els.colorInk.value = current.colors.ink;
  els.colorFlash.value = current.colors.flash;

  els.bgUrlInput.value = current.bgImage && !current.bgImage.startsWith("data:") ? current.bgImage : "";
  els.dropzoneLabel.textContent = current.bgImage
    ? "Image sélectionnée — clique pour changer"
    : "Glisse une image ici, ou clique pour choisir";

  els.logoUrlInput.value = current.logo && !current.logo.startsWith("data:") ? current.logo : "";
  els.logoDropzoneLabel.textContent = current.logo
    ? "Logo sélectionné — clique pour changer"
    : "Glisse ton logo ici, ou clique pour choisir";

  renderPreview();
}

function markUnsaved() {
  els.saveStatus.textContent = "Modifications non enregistrées";
  els.saveStatus.style.opacity = "1";
}

// ---- brand name ----
els.brandNameInput.addEventListener("input", () => {
  current.brandName = els.brandNameInput.value;
  renderPreview();
  markUnsaved();
});

// ---- tagline ----
els.taglineInput.addEventListener("input", () => {
  current.tagline = els.taglineInput.value;
  renderPreview();
  markUnsaved();
});

// ---- logo: file upload ----
els.logoDropzone.addEventListener("click", () => els.logoFileInput.click());

els.logoFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) readLogoFile(file);
});

["dragover", "dragenter"].forEach(evt =>
  els.logoDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.logoDropzone.classList.add("dragover");
  })
);
["dragleave", "drop"].forEach(evt =>
  els.logoDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.logoDropzone.classList.remove("dragover");
  })
);
els.logoDropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) readLogoFile(file);
});

function readLogoFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    current.logo = reader.result;
    els.logoUrlInput.value = "";
    populateForm();
    markUnsaved();
  };
  reader.readAsDataURL(file);
}

els.logoUrlInput.addEventListener("input", () => {
  current.logo = els.logoUrlInput.value.trim();
  renderPreview();
  markUnsaved();
});

els.clearLogoBtn.addEventListener("click", () => {
  current.logo = "";
  els.logoFileInput.value = "";
  populateForm();
  markUnsaved();
});

// ---- background image: file upload ----
els.dropzone.addEventListener("click", () => els.bgFileInput.click());

els.bgFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) readImageFile(file);
});

["dragover", "dragenter"].forEach(evt =>
  els.dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.dropzone.classList.add("dragover");
  })
);
["dragleave", "drop"].forEach(evt =>
  els.dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    els.dropzone.classList.remove("dragover");
  })
);
els.dropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) readImageFile(file);
});

function readImageFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    current.bgImage = reader.result;
    els.bgUrlInput.value = "";
    populateForm();
    markUnsaved();
  };
  reader.readAsDataURL(file);
}

els.bgUrlInput.addEventListener("input", () => {
  current.bgImage = els.bgUrlInput.value.trim();
  renderPreview();
  markUnsaved();
});

els.clearBgBtn.addEventListener("click", () => {
  current.bgImage = "";
  els.bgFileInput.value = "";
  populateForm();
  markUnsaved();
});

// ---- color pickers ----
function bindColor(input, key) {
  input.addEventListener("input", () => {
    current.colors[key] = input.value;
    renderPreview();
    markUnsaved();
  });
}
bindColor(els.colorVelvet, "velvet");
bindColor(els.colorVelvetDeep, "velvetDeep");
bindColor(els.colorGold, "gold");
bindColor(els.colorRose, "rose");
bindColor(els.colorInk, "ink");
bindColor(els.colorFlash, "flash");

// ---- presets ----
els.presets.addEventListener("click", (e) => {
  const btn = e.target.closest(".preset-swatch");
  if (!btn) return;
  const preset = PRESETS[btn.dataset.preset];
  if (!preset) return;
  current.colors = { ...preset };
  populateForm();
  markUnsaved();
});

// ---- save / reset ----
els.saveBtn.addEventListener("click", () => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(current));
  els.saveStatus.textContent = "Enregistré ✓";
  setTimeout(() => { els.saveStatus.style.opacity = "0.6"; }, 1500);
});

els.resetBtn.addEventListener("click", () => {
  current = structuredCloneSafe(DEFAULTS);
  localStorage.removeItem(SETTINGS_KEY);
  populateForm();
  els.saveStatus.textContent = "Réinitialisé";
  setTimeout(() => { els.saveStatus.style.opacity = "0.6"; }, 1500);
});

// ---- init ----
populateForm();