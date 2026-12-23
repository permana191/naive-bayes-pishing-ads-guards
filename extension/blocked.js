const params = new URLSearchParams(window.location.search);
const url = params.get("url") || "-";
const prob = parseFloat(params.get("prob") || "0");
const reason =
  params.get("reason") ||
  "URL terindikasi phishing berdasarkan pola karakter.";

document.getElementById("target-url").textContent = `🔒 URL: ${url}`;
document.getElementById("risk-prob").textContent = `${prob.toFixed(1)}%`;
document.getElementById("risk-bar").style.width = `${Math.min(prob, 100)}%`;
document.getElementById("risk-label").textContent =
  prob >= 80 ? "BAHAYA TINGGI" : "PERINGATAN";
document.getElementById("llm-reason").textContent = reason;

document.getElementById("btn-back").addEventListener("click", () => {
  if (history.length > 1) {
    history.back();
  } else {
    window.location.href = "https://www.google.com";
  }
});

document.getElementById("btn-detail").addEventListener("click", () => {
  alert(
    `Detail Ancaman:\n\nURL: ${url}\nSkor Naive Bayes: ${prob.toFixed(1)}%\nAnalisis: ${reason}`
  );
});
