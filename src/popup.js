document.addEventListener('DOMContentLoaded', () => {
  const status = document.getElementById('status');
  status.textContent = 'CF Rater ready';

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url?.includes('codeforces.com')) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'showOverlay' }, (response) => {
        if (chrome.runtime.lastError) {
          status.textContent = 'Error: Could not connect to page';
          status.style.color = 'red';
        }
      });
    } else {
      status.textContent = 'Not on Codeforces';
      status.style.color = 'orange';
    }
  });

  document.getElementById('open-settings').addEventListener('click', () => {
    try {
      if (chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      } else {
        const url = chrome.runtime.getURL('options.html');
        window.open(url, '_blank');
      }
    } catch (err) {
      const url = chrome.runtime.getURL('options.html');
      window.open(url, '_blank');
    }
  });
});
