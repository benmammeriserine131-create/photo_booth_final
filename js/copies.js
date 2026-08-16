/* ================================================
   Copies selection — reads the photos camera.js just
   stashed in sessionStorage, shows them as a preview,
   lets the guest pick how many copies to print, then
   sends them back to camera.html to show the print
   screen (camera.html detects the stored copy count
   and skips straight to it, no camera restart).
   ================================================ */

const REVIEW_PHOTOS_KEY = "bedrobooth_reviewPhotos";
const COPY_COUNT_KEY = "bedrobooth_copyCount";

const decreaseBtn = document.getElementById("decreaseBtn");
const increaseBtn = document.getElementById("increaseBtn");
const copyCountDisplay = document.getElementById("copyCountDisplay");
const confirmCopyBtn = document.getElementById("confirmCopyBtn");
const copiesPhotoStrip = document.getElementById("copiesPhotoStrip");

// =======================
// Idle timeout — same pattern as the other pages.
// If nobody picks a copy count within the window,
// send the kiosk back home for the next customer.
// =======================
const IDLE_TIMEOUT_MS = 45000;
let idleTimer;

function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
        sessionStorage.removeItem(REVIEW_PHOTOS_KEY);
        sessionStorage.removeItem(COPY_COUNT_KEY);
        window.location.href = "homescreen.html";
    }, IDLE_TIMEOUT_MS);
}

["click", "touchstart"].forEach(evt =>
    document.addEventListener(evt, resetIdleTimer)
);

// =======================
// Load the photos taken on camera.html
// =======================
function getPhotos() {
    try {
        const raw = sessionStorage.getItem(REVIEW_PHOTOS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

const photos = getPhotos();

function renderPreview() {
    copiesPhotoStrip.innerHTML = "";

    if (photos.length === 0) {
        // Nobody should land here without photos, but just in case
        // (direct URL visit, refresh weirdness) show a friendly note
        // instead of an empty box.
        const note = document.createElement("p");
        note.className = "empty-note";
        note.textContent = "Aucune photo trouvée — retourne prendre des photos.";
        copiesPhotoStrip.appendChild(note);
        return;
    }

    photos.forEach(function (photo) {
        const img = document.createElement("img");
        img.src = photo;
        img.alt = "";
        copiesPhotoStrip.appendChild(img);
    });
}

renderPreview();

// =======================
// Stepper — plus/minus adjust the count, confirm button
// saves it and sends the guest back to camera.html for
// the print screen.
// =======================
const MIN_COPIES = 1;
const MAX_COPIES = 20;
let copyCount = 1;

function updateStepperDisplay() {
    copyCountDisplay.textContent = copyCount;
    decreaseBtn.disabled = copyCount <= MIN_COPIES;
    increaseBtn.disabled = copyCount >= MAX_COPIES;
}

decreaseBtn.addEventListener("click", function () {
    if (copyCount > MIN_COPIES) {
        copyCount--;
        updateStepperDisplay();
    }
});

increaseBtn.addEventListener("click", function () {
    if (copyCount < MAX_COPIES) {
        copyCount++;
        updateStepperDisplay();
    }
});

function chooseCopyCount(count) {
    if (!Number.isInteger(count) || count <= 0) return;
    if (photos.length === 0) return; // nothing to print, ignore

    sessionStorage.setItem(COPY_COUNT_KEY, String(count));
    window.location.href = "camera.html";
}

confirmCopyBtn.addEventListener("click", function () {
    chooseCopyCount(copyCount);
});

updateStepperDisplay();

resetIdleTimer(); // start the clock as soon as the page loads
