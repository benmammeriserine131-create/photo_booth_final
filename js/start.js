// =======================
// Photo count selection
// Stores the chosen count, then goes to the camera page
// =======================

const countGrid = document.getElementById("countGrid");

countGrid.addEventListener("click", function (e) {

    const btn = e.target.closest(".countBtn");
    if (!btn) return;

    const count = parseInt(btn.dataset.count, 10);

    // store the choice so camera.html can read it
    sessionStorage.setItem("photoCount", count);

    // go take the photos
    window.location.href = "camera.html";

});
// =======================
// Idle timeout — return to home screen if nobody interacts
// =======================
const IDLE_TIMEOUT_MS = 45000; // 45 seconds, adjust to taste

let idleTimer;

function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
        window.location.href = "homescreen.html";
    }, IDLE_TIMEOUT_MS);
}

["click", "touchstart"].forEach(evt =>
    document.addEventListener(evt, resetIdleTimer)
);

resetIdleTimer(); // start the clock as soon as the page loads