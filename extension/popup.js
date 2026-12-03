document.querySelectorAll("[data-i18n]").forEach((el) => {
  el.textContent = chrome.i18n.getMessage(el.getAttribute("data-i18n"));
});

const toggle = document.getElementById("enabledToggle");
const statusLabel = document.getElementById("statusLabel");
const primarySelect = document.getElementById("primarySelect");
const secondarySelect = document.getElementById("secondarySelect");

function updateStatusText(enabled) {
  statusLabel.textContent = chrome.i18n.getMessage(enabled ? "statusActive" : "statusPaused");
}

chrome.storage.local.get(["enabled", "primaryEngine", "secondaryEngine"], (data) => {
  const enabled = data.enabled ?? true;
  toggle.checked = enabled;
  updateStatusText(enabled);
  primarySelect.value = data.primaryEngine || "bing";
  secondarySelect.value = data.secondaryEngine || "google";
});

toggle.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: toggle.checked });
  updateStatusText(toggle.checked);
});

primarySelect.addEventListener("change", () => {
  chrome.storage.local.set({ primaryEngine: primarySelect.value });
});

secondarySelect.addEventListener("change", () => {
  chrome.storage.local.set({ secondaryEngine: secondarySelect.value });
});

document.getElementById("openOptions").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});
