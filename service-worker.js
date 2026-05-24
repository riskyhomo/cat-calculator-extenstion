chrome.action.onClicked.addListener((tab) => {
  if (!tab.id || !tab.url || /^chrome:|^edge:|^about:|^chrome-extension:/i.test(tab.url)) {
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: "CAT_CALCULATOR_SHOW" }, (response) => {
    if (!chrome.runtime.lastError && response?.ok) return;

    chrome.scripting.insertCSS(
      {
        target: { tabId: tab.id },
        files: ["content.css"]
      },
      () => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content.js"]
        });
      }
    );
  });
});
