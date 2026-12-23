chrome.storage.local.get("lastCheck", (data) => {
  if (data.lastCheck) {
    const c = data.lastCheck;
    const statusText = c.is_phishing ? "DIBLOKIR" : "AMAN";
    document.getElementById("info").innerHTML =
      `<b>Status:</b> ${statusText} | <b>Risiko:</b> ${c.probability}%`;
  }
});
