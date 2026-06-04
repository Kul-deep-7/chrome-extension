const API_URL = "http://localhost:5000/api/usage";

let activeTabInfo = {
  hostname: null,
  startTime: null,
};

// Auto-save every 10 seconds even without tab switch
setInterval(async () => {
  if (activeTabInfo.hostname && activeTabInfo.startTime) {
    await saveUsage(activeTabInfo.hostname, activeTabInfo.startTime);
    activeTabInfo.startTime = Date.now(); // Reset timer after save
  }
}, 10000);

// Extract hostname from a URL, returns null for internal/invalid pages
function getHostname(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (["chrome:", "chrome-extension:", "about:", "edge:"].includes(parsed.protocol)) {
      return null;
    }
    return parsed.hostname;
  } catch {
    return null;
  }
}

// Calculate duration in seconds and send to backend
async function saveUsage(hostname, startTime) {
  if (!hostname || !startTime) return;

  const duration = Math.round((Date.now() - startTime) / 1000);
  if (duration < 1) return;

  try {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ website: hostname, duration }),
    });
  } catch (err) {
    // Backend might not be running — silently skip
    console.warn("[ProductivityTracker] Could not reach backend:", err.message);
  }

  // Also persist to chrome.storage for popup display
  chrome.storage.local.get(["todayUsage", "lastSavedDate"], (data) => {
    const today = new Date().toDateString();
    let todayUsage = data.todayUsage || {};

    // Reset if it's a new day
    if (data.lastSavedDate !== today) {
      todayUsage = {};
    }

    todayUsage[hostname] = (todayUsage[hostname] || 0) + duration;

    chrome.storage.local.set({ todayUsage, lastSavedDate: today });
  });
}

// Called on every tab activation or URL update
async function handleTabChange(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    const newHostname = getHostname(tab.url);

    // Save time for previous site
    if (activeTabInfo.hostname && activeTabInfo.startTime) {
      await saveUsage(activeTabInfo.hostname, activeTabInfo.startTime);
    }

    // Start tracking new site
    activeTabInfo = {
      hostname: newHostname,
      startTime: newHostname ? Date.now() : null,
    };
  } catch {
    // Tab might have been closed between events
  }
}

// Tab switched
chrome.tabs.onActivated.addListener(({ tabId }) => {
  handleTabChange(tabId);
});

// URL changed in same tab (e.g., navigating within same tab)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.active) {
    handleTabChange(tabId);
  }
});

// Window focus changed
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    // Browser lost focus — save current usage
    if (activeTabInfo.hostname && activeTabInfo.startTime) {
      await saveUsage(activeTabInfo.hostname, activeTabInfo.startTime);
      activeTabInfo.startTime = Date.now(); // Reset timer
    }
    return;
  }

  // Get active tab in the focused window
  const [tab] = await chrome.tabs.query({ active: true, windowId });
  if (tab) handleTabChange(tab.id);
});