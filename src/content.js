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
  const selectors = [
    '.lang-chooser ~ a[href*="/profile/"]',
    'a[href*="/profile/"]:not([href*="logout"])',
    '#header a[href^="/profile/"]',
    '.user-info a[href^="/profile/"]',
    'a.rated-user',
    'a.user-link'
  ];
  
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el && el.textContent.trim()) {
      return el.textContent.trim();
    }
  }
  
  const profileLinks = Array.from(document.querySelectorAll('a[href*="/profile/"]'));
  for (const link of profileLinks) {
    const href = link.getAttribute('href');
    if (href && !href.includes('logout')) {
      const match = href.match(/\/profile\/([^/?#]+)/);
      if (match) {
        return match[1];
      }
    }
  }
  
  return null;
}

function scrapeStandingsFromPage() {
  const isFriendsView = window.location.pathname.includes('/friends/');
  const isRoomView = window.location.pathname.includes('/room/');
  
  if (isFriendsView || isRoomView) {
    return null;
  }
  
  const participants = [];
  
  let rows = document.querySelectorAll('table.standings tr[participantid]');
  
  if (rows.length === 0) {
    rows = document.querySelectorAll('table tr[data-contestid]');
  }
  
  if (rows.length === 0) {
    rows = document.querySelectorAll('table.standings tbody tr');
  }
  
  if (rows.length === 0) {
    return null;
  }
  
  if (rows.length < 50) {
    return null;
  }
  
  rows.forEach((row, index) => {
    try {
      if (row.querySelector('th')) return;
      
      let rank = 0;
      const rankCell = row.querySelector('td:first-child') || row.querySelector('.standings-cell');
      if (rankCell) {
        const rankText = rankCell.textContent.trim();
        rank = parseInt(rankText) || (index + 1);
      }
      
      const handleLink = row.querySelector('a[href*="/profile/"]') || 
                        row.querySelector('a.rated-user') ||
                        row.querySelector('td[data-participantid] a');
      
      if (!handleLink) return;
      
      const handle = handleLink.textContent.trim();
      
      let oldRating = 1500;
      const title = handleLink.getAttribute('title');
      if (title) {
        const ratingMatch = title.match(/\d{3,4}/);
        if (ratingMatch) {
          oldRating = parseInt(ratingMatch[0]);
        }
      }
      
      if (oldRating === 1500) {
        const classList = handleLink.className || '';
        if (classList.includes('legendary')) oldRating = 3000;
        else if (classList.includes('red') || classList.includes('user-red')) oldRating = 2400;
        else if (classList.includes('orange') || classList.includes('user-orange')) oldRating = 2100;
        else if (classList.includes('violet') || classList.includes('user-violet')) oldRating = 1900;
        else if (classList.includes('blue') || classList.includes('user-blue')) oldRating = 1600;
        else if (classList.includes('cyan') || classList.includes('user-cyan')) oldRating = 1400;
        else if (classList.includes('green') || classList.includes('user-green')) oldRating = 1200;
        else if (classList.includes('gray') || classList.includes('user-gray')) oldRating = 1000;
      }
      
      if (handle) {
        participants.push({ handle, rank: rank || (index + 1), oldRating });
      }
    } catch (err) {
      console.error('Error parsing row:', err);
    }
  });
  
  return participants;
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
    body.innerHTML = `
      <p style="margin: 4px 0;">Could not detect your handle.</p>
      <p style="margin: 4px 0; font-size: 11px;">Make sure you're logged in to Codeforces.</p>
      <input id="cf-manual-handle" type="text" placeholder="Or enter handle" 
        style="width: 90%; padding: 4px; margin: 4px 0; border-radius: 4px; border: 1px solid #666; background: #333; color: white;" />
      <button id="cf-submit-handle" 
        style="width: 95%; padding: 4px; margin: 4px 0; background: #4a4a6a; border: none; border-radius: 4px; color: white; cursor: pointer;">
        Show Predictions
      </button>
    `;
    document.getElementById('cf-submit-handle').addEventListener('click', () => {
      const manualHandle = document.getElementById('cf-manual-handle').value.trim();
      if (manualHandle) {
        initCFRaterWithHandle(contestId, manualHandle, body);
      }
    });
    return;
  }

  await initCFRaterWithHandle(contestId, myHandle, body);
}

async function initCFRaterWithHandle(contestId, myHandle, body) {
  try {
    const ratingMod = await import(chrome.runtime.getURL('src/rating.js'));
    const utils = await import(chrome.runtime.getURL('src/utils.js'));

    body.textContent = 'Reading standings from page...';
    let participants = scrapeStandingsFromPage();

    if (!participants || !participants.length) {
      body.textContent = 'Fetching full standings from API...';
      
      try {
        const standingsResponse = await fetch(`https://codeforces.com/api/contest.standings?contestId=${contestId}&from=1&count=10000`);
        const standingsData = await standingsResponse.json();
        
        if (standingsData.status === 'OK') {
          participants = standingsData.result.rows.map(row => ({
            handle: row.party.members[0].handle,
            rank: row.rank,
            oldRating: row.party.members[0].rating || 1500
          }));
        } else {
          body.innerHTML = 'Could not fetch standings from API.<br>Error: ' + standingsData.comment;
          return;
        }
      } catch (apiErr) {
        body.innerHTML = 'Could not read standings from page or API.<br>Make sure you are on the standings tab.';
        return;
      }
    }

    if (!participants.length) {
      body.innerHTML = 'No participants found in standings.';
      return;
    }

    body.textContent = 'Fetching ratings from API...';
    
    let contestFinished = false;
    let ratingChangesMap = new Map();
    
    try {
      const contestResponse = await fetch(`https://codeforces.com/api/contest.standings?contestId=${contestId}&from=1&count=1`);
      const contestData = await contestResponse.json();
      if (contestData.status === 'OK') {
        const contest = contestData.result.contest;
        contestFinished = contest.phase === 'FINISHED';
        
        if (contestFinished) {
          try {
            const changesResponse = await fetch(`https://codeforces.com/api/contest.ratingChanges?contestId=${contestId}`);
            const changesData = await changesResponse.json();
            if (changesData.status === 'OK') {
              changesData.result.forEach(change => {
                ratingChangesMap.set(change.handle, {
                  oldRating: change.oldRating,
                  newRating: change.newRating,
                  delta: change.newRating - change.oldRating
                });
              });
            }
          } catch (err) {}
        }
      }
    } catch (err) {}
    
    body.textContent = 'Fetching participant ratings...';
    const batchSize = 500;
    const userMap = new Map();
    
    for (let i = 0; i < participants.length; i += batchSize) {
      const batch = participants.slice(i, i + batchSize);
      const handles = batch.map(p => p.handle).join(';');
      
      try {
        const response = await fetch(`https://codeforces.com/api/user.info?handles=${handles}`);
        const data = await response.json();
        
        if (data.status === 'OK') {
          data.result.forEach(u => userMap.set(u.handle, u.rating || 1500));
        }
        
        if (i + batchSize < participants.length) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      } catch (batchErr) {}
    }
    
    participants.forEach(p => {
      if (contestFinished && ratingChangesMap.has(p.handle)) {
        p.oldRating = ratingChangesMap.get(p.handle).oldRating;
      } else if (userMap.has(p.handle)) {
        p.oldRating = userMap.get(p.handle);
      }
    });

    body.textContent = 'Computing predictions...';
    const predictions = ratingMod.estimateRatingChange(participants);
    const mine = predictions.find(p => p.handle === myHandle);

    if (mine) {
      const deltaColor = mine.delta > 0 ? '#00ff00' : mine.delta < 0 ? '#ff4444' : '#ffff00';
      const statusText = contestFinished ? '✅ Prediction (Contest Finished)' : '📊 Prediction (Contest Running)';
      const statusColor = contestFinished ? '#00ff00' : '#ffaa00';
      
      let actualDeltaHTML = '';
      if (contestFinished && ratingChangesMap.has(myHandle)) {
        const actual = ratingChangesMap.get(myHandle);
        const actualDeltaColor = actual.delta > 0 ? '#00ff00' : actual.delta < 0 ? '#ff4444' : '#ffff00';
        actualDeltaHTML = `
          <p style="margin: 4px 0; font-size: 11px; color: #aaa;">─────────</p>
          <p style="margin: 4px 0; font-size: 11px;">Actual Result:</p>
          <p style="margin: 4px 0; color: ${actualDeltaColor};">
            Actual Δ: ${actual.delta > 0 ? '+' : ''}${actual.delta}
          </p>
          <p style="margin: 4px 0;">Final: ${actual.newRating}</p>
        `;
      }
      
      body.innerHTML = `
        <p style="margin: 4px 0;"><strong>${myHandle}</strong></p>
        <p style="margin: 4px 0; font-size: 11px; color: ${statusColor};">${statusText}</p>
        <p style="margin: 4px 0;">Pre-contest: ${mine.oldRating}</p>
        <p style="margin: 4px 0; color: ${deltaColor};">
          Predicted Δ: ${mine.delta > 0 ? '+' : ''}${mine.delta}
        </p>
        <p style="margin: 4px 0;"><strong>Estimated: ${mine.newRating}</strong></p>
        ${actualDeltaHTML}
      `;
    } else {
      body.innerHTML = `Handle <strong>${myHandle}</strong> not found in visible standings.`;
    }

  } catch (err) {
    console.error('CF Rater error:', err);
    body.textContent = 'Error loading predictions. See console for details.';
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'showOverlay') {
    try {
      initCFRater();
      sendResponse({ success: true });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  }
  return true;
});
