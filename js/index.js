/* ================================================
   Home screen — "Tap anywhere to start"
   Any tap/click on the home screen sends the guest
   to start.html, EXCEPT taps on the settings gear
   (kiosk operator access), which should just open
   admin.html normally instead of also navigating.
   ================================================ */

function goToStart(e) {
  // Don't hijack the settings link — let it open admin.html as normal
  if (e.target.closest(".settings-link")) return;

  window.location.href = "start.html";
}

document.addEventListener("click", goToStart);
document.addEventListener("touchstart", goToStart);
