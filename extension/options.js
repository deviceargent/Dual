document.querySelectorAll("[data-i18n]").forEach((el) => {
  el.textContent = chrome.i18n.getMessage(el.getAttribute("data-i18n"));
});

const syncBox = document.getElementById("syncQueries");
const sameBox = document.getElementById("closeOtherOnSameTab");
const newBox = document.getElementById("closeBothOnNewTab");
const statusEl = document.getElementById("status");

chrome.storage.local.get(["syncQueries", "closeOtherOnSameTab", "closeBothOnNewTab"], (data) => {
  syncBox.checked = data.syncQueries ?? true;
  sameBox.checked = data.closeOtherOnSameTab ?? true;
  newBox.checked = data.closeBothOnNewTab ?? false;
});

function save() {
  chrome.storage.local.set({
    syncQueries: syncBox.checked,
    closeOtherOnSameTab: sameBox.checked,
    closeBothOnNewTab: newBox.checked
  }, () => {
    statusEl.textContent = chrome.i18n.getMessage("savedStatus");
    setTimeout(() => { statusEl.textContent = ""; }, 1500);
  });
}

syncBox.addEventListener("change", save);
sameBox.addEventListener("change", save);
newBox.addEventListener("change", save);
