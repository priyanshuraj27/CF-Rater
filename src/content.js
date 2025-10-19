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
  container.style.zIndex = '9999';
  container.style.fontFamily = 'sans-serif';
  container.style.minWidth = '200px';
  container.innerHTML = `
    <h3 style="margin: 0 0 8px 0; font-size: 16px;">CF Rater</h3>
    <div id="cf-rater-body" style="font-size: 13px;">Loading...</div>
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
  const myHandle = getLoggedInHandle();

  if (!myHandle) {
    body.innerHTML = 'Please log in to Codeforces to see predictions.';
    return;
  }

  try {
    const utils = await import(chrome.runtime.getURL('src/utils.js'));
    const ratingMod = await import(chrome.runtime.getURL('src/rating.js'));

    body.textContent = 'Fetching standings...';
    const participants = await utils.fetchContestStandings(contestId, 500);

    if (!participants.length) {
      body.textContent = 'Could not fetch standings. Contest may not have started.';
      return;
    }

    body.textContent = 'Computing predictions...';
    const predictions = ratingMod.estimateRatingChange(participants);
    const mine = predictions.find(p => p.handle === myHandle);

    if (mine) {
      const deltaColor = mine.delta > 0 ? '#00ff00' : mine.delta < 0 ? '#ff4444' : '#ffff00';
      body.innerHTML = `
        <p style="margin: 4px 0;"><strong>${myHandle}</strong></p>
        <p style="margin: 4px 0;">Current: ${mine.oldRating}</p>
        <p style="margin: 4px 0; color: ${deltaColor};">
          Predicted Δ: ${mine.delta > 0 ? '+' : ''}${mine.delta}
        </p>
        <p style="margin: 4px 0;"><strong>New: ${mine.newRating}</strong></p>
      `;
    } else {
      body.innerHTML = `Handle <strong>${myHandle}</strong> not found in top 500 participants.`;
    }

  } catch (err) {
    console.error('CF Rater error:', err);
    body.textContent = 'Error loading predictions. See console for details.';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCFRater);
} else {
  initCFRater();
}
