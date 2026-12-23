// Sembunyikan banner iklan overlay di YouTube
const style = document.createElement("style");
style.textContent = `
  .ytp-ad-overlay-container,
  .ytp-ad-message-container,
  ytd-ad-slot-renderer,
  ytd-banner-promo-renderer {
    display: none !important;
  }
`;
document.head.appendChild(style);

// Cek dan lewati iklan video secara otomatis
setInterval(() => {
  const skipBtn = document.querySelector(
    ".ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern"
  );
  if (skipBtn) {
    skipBtn.click();
  }

  const adShowing = document.querySelector(".ad-showing");
  const video = document.querySelector("video");
  if (adShowing && video && !isNaN(video.duration)) {
    video.muted = true;
    video.currentTime = video.duration;
  }
}, 500);
