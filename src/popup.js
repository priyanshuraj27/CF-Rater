document.addEventListener('DOMContentLoaded', () => {
  const status = document.getElementById('status');
  status.textContent = 'CF Rater ready';

  document.getElementById('open-settings').addEventListener('click', () => {
    chrome.runtime.openOptionsPage?.();
  });
});
