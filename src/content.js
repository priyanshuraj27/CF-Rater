function createOverlay() {
  if (document.getElementById('cf-rater-overlay')) return;

  const container = document.createElement('div');
  container.id = 'cf-rater-overlay';
  container.style.position = 'fixed';
  container.style.top = '80px';
  container.style.right = '20px';
  container.style.background = '#1e1e2e';
  container.style.color = 'white';
  container.style.padding = '12px 16px';
  container.style.borderRadius = '8px';
  container.style.boxShadow = '0 0 12px rgba(0,0,0,0.3)';
  container.style.zIndex = 9999;
  container.style.fontFamily = 'sans-serif';
  container.innerHTML = `
    <h3>CF Rater</h3>
    <div id="cf-rater-body">Loading...</div>
  `;
  document.body.appendChild(container);
}

function getLoggedInHandle() {
  const el = document.querySelector('.lang-chooser ~ a[href*="/profile/"]');
  if (!el) return null;
  return el.textContent.trim();
}

async function initCFRater() {
  createOverlay();
  const body = document.getElementById('cf-rater-body');

  const match = window.location.pathname.match(/contest\/(\d+)/);
  if (!match) {
    body.textContent = 'Not a contest page.';
    return;
  }
  const contestId = match[1];
  const myHandle = getLoggedInHandle() || 'YourHandle';

  try {
    const utils = await import(chrome.runtime.getURL('src/utils.js'));
    const ratingMod = await import(chrome.runtime.getURL('src/rating.js'));

    const participants = await utils.fetchContestStandings(contestId, 500);

    if (!participants.length) {
      body.textContent = 'Could not fetch contest standings.';
      return;
    }

    const predictions = ratingMod.estimateRatingChange(participants);
    const mine = predictions.find(p => p.handle === myHandle);

    if (mine) {
      body.innerHTML = `
        <p><strong>${myHandle}</strong></p>
        <p>Current Rating: ${mine.oldRating}</p>
        <p>Predicted Δ: ${mine.delta > 0 ? '+' : ''}${mine.delta}</p>
        <p>New Rating: ${mine.newRating}</p>
      `;
    } else {
      body.innerHTML = 'Your handle not found in top participants.';
    }

  } catch (err) {
    console.error('CF Rater error:', err);
    body.textContent = 'Error loading predictions.';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCFRater);
} else {
  initCFRater();
}
