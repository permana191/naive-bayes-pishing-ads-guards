const API_URL = "http://127.0.0.1:5000/check";

async function checkAndBlock(tabId, url) {
  if (!url) return;
  if (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("about:") ||
    url.startsWith("http://127.0.0.1:5000")
  ) {
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });

    if (!response.ok) return;
    const result = await response.json();

    chrome.storage.local.set({ lastCheck: result });

    if (result.is_phishing) {
      const blockedUrl =
        chrome.runtime.getURL("blocked.html") +
        `?url=${encodeURIComponent(result.url)}` +
        `&prob=${encodeURIComponent(result.probability)}` +
        `&reason=${encodeURIComponent(result.llm_analysis)}`;

      chrome.tabs.update(tabId, { url: blockedUrl });
    }
  } catch (err) {
    console.warn("Server Flask tidak dapat dijangkau:", err);
    chrome.storage.local.set({
      lastCheck: {
        url,
        probability: 0,
        is_phishing: false,
        llm_analysis: "Error: Server Flask (app.py) belum berjalan."
      }
    });
  }
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    checkAndBlock(tabId, changeInfo.url);
  } else if (changeInfo.status === "complete" && tab.url) {
    checkAndBlock(tabId, tab.url);
  }
});
