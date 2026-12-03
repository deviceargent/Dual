const SEARCH_ENGINES = {
  bing: {
    hostMatch: "bing.com",
    paths: ["/search", "/images/search", "/videos/search", "/news/search"],
    queryParam: "q",
    buildUrl: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`
  },
  google: {
    hostMatch: "google.",
    paths: ["/search"],
    queryParam: "q",
    buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`
  },
  duckduckgo: {
    hostMatch: "duckduckgo.com",
    paths: ["/"],
    queryParam: "q",
    buildUrl: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`
  },
  brave: {
    hostMatch: "search.brave.com",
    paths: ["/search"],
    queryParam: "q",
    buildUrl: (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}`
  },
  yahoo: {
    hostMatch: "search.yahoo.com",
    paths: ["/search"],
    queryParam: "p",
    buildUrl: (q) => `https://search.yahoo.com/search?p=${encodeURIComponent(q)}`
  }
};

function updateActionIcon(isEnabled) {
  const prefix = isEnabled ? "icons/icon-" : "icons/icon-gray-";
  chrome.action.setIcon({
    path: {
      "16": `${prefix}16.png`,
      "32": `${prefix}32.png`,
      "48": `${prefix}48.png`,
      "128": `${prefix}128.png`
    }
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get([
    "enabled", "primaryEngine", "secondaryEngine",
    "syncQueries", "closeOtherOnSameTab", "closeBothOnNewTab"
  ]);
  const enabled = current.enabled ?? true;
  await chrome.storage.local.set({
    enabled,
    primaryEngine: current.primaryEngine ?? "bing",
    secondaryEngine: current.secondaryEngine ?? "google",
    syncQueries: current.syncQueries ?? true,
    closeOtherOnSameTab: current.closeOtherOnSameTab ?? true,
    closeBothOnNewTab: current.closeBothOnNewTab ?? false,
    activeSplits: {}
  });
  updateActionIcon(enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const { enabled = true } = await chrome.storage.local.get("enabled");
  await chrome.storage.local.set({ activeSplits: {} });
  updateActionIcon(enabled);
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    updateActionIcon(changes.enabled.newValue);
  }
});

function matchEngine(urlObj, engineKey) {
  const engine = SEARCH_ENGINES[engineKey];
  if (!engine) return null;
  if (urlObj.hostname.includes(engine.hostMatch) && engine.paths.includes(urlObj.pathname)) {
    return urlObj.searchParams.get(engine.queryParam);
  }
  return null;
}

async function registerSplitPair(leftTabId, rightTabId, leftEngine, rightEngine, lastQuery) {
  const { activeSplits = {} } = await chrome.storage.local.get("activeSplits");
  const pair = { leftTabId, rightTabId, leftEngine, rightEngine, lastQuery };
  activeSplits[leftTabId] = pair;
  activeSplits[rightTabId] = pair;
  await chrome.storage.local.set({ activeSplits });
}

async function removeSplitPair(pair) {
  const { activeSplits = {} } = await chrome.storage.local.get("activeSplits");
  delete activeSplits[pair.leftTabId];
  delete activeSplits[pair.rightTabId];
  await chrome.storage.local.set({ activeSplits });
}

chrome.webNavigation.onCommitted.addListener(async (details) => {
  if (details.frameId !== 0) return;

  const settings = await chrome.storage.local.get([
    "enabled", "primaryEngine", "secondaryEngine",
    "syncQueries", "closeOtherOnSameTab", "activeSplits"
  ]);

  if (settings.enabled === false) return;

  const url = new URL(details.url);
  const activeSplits = settings.activeSplits || {};
  const existingPair = activeSplits[details.tabId];

  if (existingPair) {
    const isLeft = details.tabId === existingPair.leftTabId;
    const currentEngineKey = isLeft ? existingPair.leftEngine : existingPair.rightEngine;
    const otherEngineKey = isLeft ? existingPair.rightEngine : existingPair.leftEngine;
    const otherTabId = isLeft ? existingPair.rightTabId : existingPair.leftTabId;

    const newQuery = matchEngine(url, currentEngineKey);

    if (newQuery !== null) {
      if (settings.syncQueries && newQuery && newQuery !== existingPair.lastQuery) {
        existingPair.lastQuery = newQuery;
        activeSplits[existingPair.leftTabId] = existingPair;
        activeSplits[existingPair.rightTabId] = existingPair;
        await chrome.storage.local.set({ activeSplits });
        try {
          await chrome.tabs.update(otherTabId, {
            url: SEARCH_ENGINES[otherEngineKey].buildUrl(newQuery)
          });
        } catch (e) {}
      }
      return;
    }

    if (details.url.startsWith("http")) {
      if (settings.closeOtherOnSameTab) {
        try {
          await chrome.tabs.remove(otherTabId);
        } catch (e) {}
      }
      await removeSplitPair(existingPair);
    }
    return;
  }

  const primaryKey = settings.primaryEngine || "bing";
  const secondaryKey = settings.secondaryEngine || "google";
  if (primaryKey === secondaryKey) return;

  const query = matchEngine(url, primaryKey);
  if (query) {
    const tab = await chrome.tabs.get(details.tabId);
    if (tab.splitViewId === -1) {
      const rightTab = await chrome.tabs.create({
        url: SEARCH_ENGINES[secondaryKey].buildUrl(query),
        splitWithTabId: tab.id
      });
      await registerSplitPair(tab.id, rightTab.id, primaryKey, secondaryKey, query);
    }
  }
});

chrome.tabs.onCreated.addListener(async (newTab) => {
  if (!newTab.openerTabId) return;
  const pending = newTab.pendingUrl || newTab.url || "";
  if (pending.startsWith("chrome://newtab") || pending.startsWith("edge://newtab")) return;

  const { activeSplits = {}, closeBothOnNewTab } = await chrome.storage.local.get([
    "activeSplits", "closeBothOnNewTab"
  ]);

  const pair = activeSplits[newTab.openerTabId];
  if (pair) {
    if (newTab.id === pair.rightTabId) return;
    if (closeBothOnNewTab) {
      try {
        await chrome.tabs.remove([pair.leftTabId, pair.rightTabId]);
      } catch (e) {}
    }
    await removeSplitPair(pair);
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { activeSplits = {} } = await chrome.storage.local.get("activeSplits");
  if (activeSplits[tabId]) {
    await removeSplitPair(activeSplits[tabId]);
  }
});
