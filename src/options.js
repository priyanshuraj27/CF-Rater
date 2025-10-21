const elMax = document.getElementById('maxParticipants');
const btnSave = document.getElementById('save');

// Load saved value
chrome.storage.sync.get({ maxParticipants: 500 }, (items) => {
  elMax.value = items.maxParticipants;
});

btnSave.addEventListener('click', () => {
  const val = Number(elMax.value) || 500;
  chrome.storage.sync.set({ maxParticipants: val }, () => {
    alert('Saved');
  });
});