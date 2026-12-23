const API_URL = "http://127.0.0.1:5000/check";
const checkedUrls = new Map();
let scanTimeout = null;

// Ambil URL asli jika dibungkus oleh redirect Gmail (https://www.google.com/url?q=...)
function extractRealUrl(rawHref) {
  try {
    const parsed = new URL(rawHref);
    if (
      (parsed.hostname === "www.google.com" || parsed.hostname === "google.com") &&
      parsed.pathname === "/url"
    ) {
      const target = parsed.searchParams.get("q") || parsed.searchParams.get("url");
      if (target && target.startsWith("http")) return target;
    }
  } catch (e) {
    // Abaikan jika URL tidak valid
  }
  return rawHref;
}

// Abaikan link internal UI Google/Gmail agar tidak memenuhi log terminal Flask
function isInternalGoogleUrl(url) {
  try {
    const host = new URL(url).hostname;
    return (
      host === "mail.google.com" ||
      host === "accounts.google.com" ||
      host === "support.google.com" ||
      host === "drive.google.com" ||
      host === "calendar.google.com"
    );
  } catch {
    return true;
  }
}

async function checkUrlWithBackend(url) {
  if (checkedUrls.has(url)) return checkedUrls.get(url);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const result = {
      isPhishing: Boolean(data.is_phishing),
      probability: data.probability ?? 0,
      llmAnalysis: data.llm_analysis || ""
    };
    checkedUrls.set(url, result);
    return result;
  } catch (err) {
    console.error("[Phishing Adblock] Gagal cek URL Gmail:", err);
    return { isPhishing: false, probability: 0, llmAnalysis: "" };
  }
}

function markLinkAsPhishing(link, realUrl, probability, llmAnalysis) {
  link.classList.add("pg-phishing-link");
  link.title = `PERINGATAN PHISHING (${probability}%)\nURL Asli: ${realUrl}\nAnalisis: ${llmAnalysis}`;

  if (!link.nextElementSibling?.classList.contains("pg-warning-badge")) {
    const badge = document.createElement("span");
    badge.className = "pg-warning-badge";
    badge.textContent = `⚠️ PHISHING (${probability}%)`;
    badge.title = llmAnalysis;
    link.after(badge);
  }

  link.addEventListener("click", (e) => {
    const proceed = confirm(
      `PERINGATAN PHISHING!\n\nLink ini terdeteksi berbahaya:\n${realUrl}\n\nSkor Naive Bayes: ${probability}%\nAnalisis: ${llmAnalysis}\n\nYakin tetap ingin membukanya?`
    );
    if (!proceed) e.preventDefault();
  });
}

async function scanGmailLinks() {
  // .a3s adalah container isi email di Gmail; fallback ke [role="main"]
  const links = document.querySelectorAll(
    '.a3s a[href^="http"]:not([data-pg-checked]), [role="main"] a[data-saferedirecturl]:not([data-pg-checked])'
  );

  for (const link of links) {
    link.dataset.pgChecked = "true";

    const candidate = link.getAttribute("data-saferedirecturl") || link.href;
    const realUrl = extractRealUrl(candidate);

    if (!realUrl.startsWith("http") || isInternalGoogleUrl(realUrl)) continue;

    const result = await checkUrlWithBackend(realUrl);
    if (result.isPhishing) {
      markLinkAsPhishing(link, realUrl, result.probability, result.llmAnalysis);
    }
  }
}

function scheduleScan() {
  clearTimeout(scanTimeout);
  scanTimeout = setTimeout(scanGmailLinks, 500);
}

// Jalankan pertama kali & pantau perubahan saat membuka email baru di Gmail
scheduleScan();
const observer = new MutationObserver(() => scheduleScan());
observer.observe(document.body, { childList: true, subtree: true });
