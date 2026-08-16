/* ================================================
   Shared BedroBooth theme applier.
   Reads settings saved by admin.html (background
   image, logo image + color palette) and applies
   them to whichever page includes this script.
   ================================================ */

const SETTINGS_KEY = "bedrobooth_settings";

function applyTheme() {
  let settings;
  try {
    settings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
  } catch (e) {
    settings = null;
  }
  if (!settings) return;

  const root = document.documentElement.style;
  const colors = settings.colors || {};

  if (colors.velvet)     root.setProperty("--velvet", colors.velvet);
  if (colors.velvetDeep) root.setProperty("--velvet-deep", colors.velvetDeep);
  if (colors.gold)       root.setProperty("--gold", colors.gold);
  if (colors.rose)       root.setProperty("--rose", colors.rose);
  if (colors.ink)        root.setProperty("--ink", colors.ink);
  if (colors.flash)      root.setProperty("--flash", colors.flash);

  // Also write the resolved gradient directly onto body — on some
  // browsers a radial-gradient() built from var() doesn't reliably
  // repaint when only the variable changes with nothing else (like a
  // background-image swap) forcing a redraw. This guarantees the
  // color change is always visible, even with no background image set.
  if (colors.velvet || colors.velvetDeep) {
    const v = colors.velvet || "#2b0f16";
    const vd = colors.velvetDeep || "#150a0d";
    document.body.style.background =
      `radial-gradient(120% 90% at 50% 30%, ${v} 0%, ${vd} 65%, #0a0507 100%)`;
  }

  const bgImage = document.getElementById("bgImage");
  if (bgImage) {
    if (settings.bgImage) {
      bgImage.style.backgroundImage =
        `linear-gradient(rgba(21,10,13,0.55), rgba(10,5,7,0.8)), url("${settings.bgImage}")`;
    } else {
      bgImage.style.backgroundImage = "none";
    }
  }

  // Logo image: shown at the top whenever set. Only index.html has this
  // element, so this is a harmless no-op on start.html / camera.html.
  const logoImage = document.getElementById("logoImage");
  if (logoImage) {
    if (settings.logo) {
      logoImage.src = settings.logo;
      logoImage.hidden = false;
    } else {
      logoImage.hidden = true;
      logoImage.removeAttribute("src");
    }
  }

  // Brand text: independent of the logo — the admin can rename it
  // without the logo ever replacing it.
  const brandText = document.getElementById("brandText");
  if (brandText) {
    brandText.textContent = settings.brandName || "BedroBooth";
  }

  const taglineText = document.getElementById("taglineText");
  if (taglineText) {
    taglineText.textContent = settings.tagline || "Welcome to our coffee shop";
  }
}

applyTheme();