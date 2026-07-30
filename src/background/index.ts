// FormBridge Background Service Worker (Manifest V3)

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[FormBridge] Installed successfully.');
  } else if (details.reason === 'update') {
    console.log('[FormBridge] Updated to version:', chrome.runtime.getManifest().version);
  }
});

// Central background message router
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ status: 'ok', time: new Date().toISOString() });
    return true;
  }
});
