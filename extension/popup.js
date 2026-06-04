function formatDuration(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  return remainingMins > 0 ? `${hrs}h ${remainingMins}m` : `${hrs}h`;
}

function renderUsage(usageData) {
  const listEl = document.getElementById("usageList");

  if (!usageData || Object.keys(usageData).length === 0) {
    listEl.innerHTML = '<div class="empty">No usage tracked today yet.<br/>Start browsing!</div>';
    return;
  }

  // Sort by duration descending, take top 8
  const sorted = Object.entries(usageData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  listEl.innerHTML = sorted
    .map(
      ([site, duration], index) => `
      <div class="usage-item">
        <div class="site-info">
          <span class="rank">#${index + 1}</span>
          <span class="site-name" title="${site}">${site}</span>
        </div>
        <span class="site-duration">${formatDuration(duration)}</span>
      </div>
    `
    )
    .join("");
}

// Load from chrome.storage.local
chrome.storage.local.get(["todayUsage", "lastSavedDate"], (data) => {
  const today = new Date().toDateString();

  // If data is from a previous day, show empty
  if (data.lastSavedDate !== today) {
    renderUsage({});
  } else {
    renderUsage(data.todayUsage || {});
  }
});
