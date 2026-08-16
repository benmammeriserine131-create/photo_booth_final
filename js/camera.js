const camera = document.getElementById("camera");
const counter = document.getElementById("counter");
const startBtn = document.getElementById("startBtn");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const review = document.getElementById("review");
const photoGrid = document.getElementById("photoGrid");

const printBtn = document.getElementById("printBtn");
const doneBtn = document.getElementById("doneBtn");
const flash = document.getElementById("flash");
const backLink = document.getElementById("backLink");

// =======================
// Idle timeout — only active on the "Prêt ?" screen
// and the review screen, never during an active countdown/session
// =======================
const IDLE_TIMEOUT_MS = 45000;
// Longer window once we're on the print screen — a paper refill
// (open printer, load roll, close it, tap Imprimer again) can
// easily take longer than 45s, and shouldn't wipe the guest's
// photos out from under them mid-repair.
const REVIEW_IDLE_TIMEOUT_MS = 180000; // 3 minutes
let idleTimer;

function resetIdleTimer(durationMs) {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
        sessionStorage.removeItem(REVIEW_PHOTOS_KEY);
        sessionStorage.removeItem(COPY_COUNT_KEY);
        window.location.href = "homescreen.html";
    }, durationMs || IDLE_TIMEOUT_MS);
}

function stopIdleTimer() {
    clearTimeout(idleTimer);
}

// =======================
// How many photos this session takes
// Comes from start.html (sessionStorage), with a
// safe fallback in case someone lands here directly.
// =======================
const DEFAULT_PHOTO_COUNT = 4;

function getPhotoCount() {
    const stored = parseInt(sessionStorage.getItem("photoCount"), 10);
    if (Number.isInteger(stored) && stored > 0) return stored;
    return DEFAULT_PHOTO_COUNT;
}

// =======================
// Handoff to copies.html — after a session, photos + the chosen
// copy count travel through these two sessionStorage keys.
// =======================
const REVIEW_PHOTOS_KEY = "bedrobooth_reviewPhotos";
const COPY_COUNT_KEY = "bedrobooth_copyCount";

// =======================
// Store Photos
// =======================
const photos = [];

// =======================
// Sounds
// =======================
const sounds = {
    three: new Audio("../audio/3.mp3"),
    two: new Audio("../audio/2.mp3"),
    one: new Audio("../audio/1.mp3"),
    smile: new Audio("../audio/smile.mp3"),
    camera: new Audio("../audio/camera.mp3")
};

// =======================
// Safe Play Helper
// =======================
// Prevents a blocked/failed sound (missing file, browser
// autoplay restrictions, etc.) from throwing an uncaught
// rejection and silently killing the async countdown chain.
function safePlay(audio) {
    audio.currentTime = 0;
    return audio.play().catch(function (err) {
        console.warn("Sound blocked or failed:", err);
    });
}

// =======================
// Start Camera
// =======================
async function startCamera() {
   
    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        camera.srcObject = stream;

    } catch (error) {

        console.error(error);

    document.getElementById("cameraError").hidden = false;
    counter.style.display = "none";
    startBtn.disabled = true;
    stopIdleTimer(); // no point auto-resetting a broken camera screen

}

    }



// =======================
// Start Camera — unless we're coming BACK from copies.html
// with photos already taken and a copy count already chosen,
// in which case skip the camera entirely and go straight to
// the print screen.
// =======================
function getStoredReviewPhotos() {
    try {
        const raw = sessionStorage.getItem(REVIEW_PHOTOS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
    } catch (e) {
        return null;
    }
}

const storedPhotos = getStoredReviewPhotos();
const storedCopyCount = parseInt(sessionStorage.getItem(COPY_COUNT_KEY), 10);

if (storedPhotos && Number.isInteger(storedCopyCount) && storedCopyCount > 0) {

    // Returning from copies.html — load the photos back in and
    // jump straight to the print screen, no camera restart.
    photos.length = 0;
    photos.push(...storedPhotos);
    showReview(storedCopyCount);
    resetIdleTimer(REVIEW_IDLE_TIMEOUT_MS);

} else {

    // Normal flow — start camera when page opens
    startCamera();
    resetIdleTimer(); // start idle clock on the "Prêt ?" screen

}

// =======================
// Wait Function
// =======================
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// =======================
// Camera Flash Effect
// =======================
// Uses the shared .flash-white element (class "manual" keeps
// the ambient idle-screen animation off) and fires the one-shot
// "fire" animation defined in style.css.
async function flashEffect() {

    flash.classList.remove("fire");
    // force reflow so the animation can restart if triggered twice quickly
    void flash.offsetWidth;
    flash.classList.add("fire");

    await wait(500);

    flash.classList.remove("fire");

}

// =======================
// Countdown
// =======================
async function countdown(firstPhoto) {

    // 3
    counter.textContent = "3";
    await safePlay(sounds.three);
    await wait(1000);

    // 2
    counter.textContent = "2";
    await safePlay(sounds.two);
    await wait(1000);

    // 1
    counter.textContent = "1";
    await safePlay(sounds.one);
    await wait(1000);

    // Smile only on the first photo
    if (firstPhoto) {

        counter.textContent = "Souriez !";
        await safePlay(sounds.smile);
        await wait(700);

    }

}

// =======================
// Take Photo
// =======================
async function takePhoto() {

    canvas.width = camera.videoWidth;
    canvas.height = camera.videoHeight;

    // Flip horizontally so the saved photo matches the mirrored preview
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(camera, 0, 0);
    ctx.restore();

    // Show flash
    await flashEffect();

    // Play shutter sound
    safePlay(sounds.camera);

    // Get image pixels
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const pixels = imageData.data;

    // Convert to Black & White
    for (let i = 0; i < pixels.length; i += 4) {

        const gray =
            (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;

        pixels[i] = gray;
        pixels[i + 1] = gray;
        pixels[i + 2] = gray;

    }

    ctx.putImageData(imageData, 0, 0);

    // Save photo
    const photo = canvas.toDataURL("image/png");

    photos.push(photo);

    console.log("Photo " + photos.length + " saved!");

}

// =======================
// Review Screen
// numberOfCopies controls how many times the photo strip (each
// followed by its own footer) repeats in the printable output —
// that's what "copies" means for a receipt-roll photobooth printer:
// one continuous print job containing N back-to-back strips.
// =======================
function showReview(numberOfCopies) {

    const copies = Number.isInteger(numberOfCopies) && numberOfCopies > 0 ? numberOfCopies : 1;

    // Show review page
    review.style.display = "flex";

    // Hide camera page
    camera.style.display = "none";
    counter.style.display = "none";
    startBtn.style.display = "none";

    // Remove old content
    photoGrid.innerHTML = "";

    // Figure out the footer content (logo or brand name, + today's date)
    let settings;
    try {
        settings = JSON.parse(localStorage.getItem("bedrobooth_settings"));
    } catch (e) { settings = null; }

    const hasLogo = !!(settings && settings.logo);
    const brandName = (settings && settings.brandName) || "BedroBooth";

    const today = new Date();
    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yyyy = today.getFullYear();
    const dateText = `${dd}.${mm}.${yyyy}`;

    // Build one strip (photos + its own footer) per copy
    for (let c = 0; c < copies; c++) {

        const strip = document.createElement("div");
        strip.className = "photo-strip";

        photos.forEach(function (photo) {
            const img = document.createElement("img");
            img.src = photo;
            strip.appendChild(img);
        });

        const footer = document.createElement("div");
        footer.className = "print-footer";

        if (hasLogo) {
            const logoImg = document.createElement("img");
            logoImg.className = "print-logo";
            logoImg.src = settings.logo;
            logoImg.alt = "";
            footer.appendChild(logoImg);
        } else {
            const brandP = document.createElement("p");
            brandP.className = "print-brand";
            brandP.textContent = brandName;
            footer.appendChild(brandP);
        }

        const dateP = document.createElement("p");
        dateP.className = "print-date";
        dateP.textContent = dateText;
        footer.appendChild(dateP);

        strip.appendChild(footer);
        photoGrid.appendChild(strip);

    }

}

// =======================
// Take ONE Photo
// =======================
async function takeOnePhoto(firstPhoto) {

    await countdown(firstPhoto);

    await takePhoto();

}

// =======================
// Photo Session
// =======================
async function photoSession(numberOfPhotos) {

    // Remove old photos
    photos.length = 0;

    // Disable button + back link while session is running
    startBtn.disabled = true;
    startBtn.style.display = "none";
    if (backLink) {
        backLink.style.pointerEvents = "none";
        backLink.style.opacity = "0.25";
    }

    // Take all requested photos
    for (let i = 0; i < numberOfPhotos; i++) {

        // Show which photo is being taken
        counter.textContent = `Photo ${i + 1} / ${numberOfPhotos}`;

        await wait(800);

        // Only first photo says "Smile!"
        await takeOnePhoto(i === 0);

        // Small pause before next photo
        if (i < numberOfPhotos - 1) {
            await wait(700);
        }
    }

    console.log("All Photos:");
    console.log(photos);

    // Session over — restore back link
    if (backLink) {
        backLink.style.pointerEvents = "";
        backLink.style.opacity = "";
    }

    // Hand the photos off to copies.html so the guest can pick how
    // many copies to print, then come back here for the print screen
    sessionStorage.setItem(REVIEW_PHOTOS_KEY, JSON.stringify(photos));
    sessionStorage.removeItem(COPY_COUNT_KEY);
    window.location.href = "copies.html";
}

// =======================
// Start Button
// =======================
startBtn.addEventListener("click", function () {
stopIdleTimer();
    // Start session using the count chosen on start.html
    photoSession(getPhotoCount());

});


// =======================
// Print Button
// =======================
printBtn.addEventListener("click", function () {

    window.print();

    // Don't clear anything and don't redirect here — if the printer
    // was out of paper, the guest/staff needs to be able to refill
    // it and tap Imprimer again with the same photos still loaded.
    // Give them a fresh window of time on this screen.
    resetIdleTimer(REVIEW_IDLE_TIMEOUT_MS);

});

// =======================
// Done Button — the ONLY thing that clears the session and
// sends the kiosk back to the home screen for the next customer.
// Tap this once the print actually came out fine.
// =======================
doneBtn.addEventListener("click", function () {

    sessionStorage.removeItem(REVIEW_PHOTOS_KEY);
    sessionStorage.removeItem(COPY_COUNT_KEY);
    window.location.href = "homescreen.html";

});
