const K_FACTOR = 20;

function getWinProbability(ratingA, ratingB) {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

function computeSeed(i, participants) {
  let s = 1;
  for (let j = 0; j < participants.length; j++) {
    if (i === j) continue;
    s += getWinProbability(participants[j].oldRating, participants[i].oldRating);
  }
  return s;
}

function computeTargetRating(i, participants, seed) {
  let left = 1, right = 8000;
  const targetRank = Math.sqrt(seed[i] * participants[i].rank);

  while (right - left > 1e-4) {
    const mid = (left + right) / 2;
    let s = 1;
    for (let j = 0; j < participants.length; j++) {
      if (i === j) continue;
      s += getWinProbability(participants[j].oldRating, mid);
    }
    if (s < targetRank) right = mid;
    else left = mid;
  }

  return left;
}

export function estimateRatingChange(participants) {
  if (!participants || participants.length === 0) return [];

  const n = participants.length;
  const seeds = participants.map((_, i) => computeSeed(i, participants));

  const deltas = [];
  for (let i = 0; i < n; i++) {
    const targetRating = computeTargetRating(i, participants, seeds);
    deltas[i] = Math.round((targetRating - participants[i].oldRating) / 2);
  }

  const totalChange = deltas.reduce((a, b) => a + b, 0);
  const avgChange = Math.round(totalChange / n);
  for (let i = 0; i < n; i++) deltas[i] -= avgChange;

  const topCount = Math.min(n, Math.round(4 * Math.sqrt(n)));
  const topSum = deltas.slice(0, topCount).reduce((a, b) => a + b, 0);
  const adjust = Math.min(0, -Math.round(topSum / topCount));
  for (let i = 0; i < n; i++) deltas[i] += adjust;

  return participants.map((p, i) => ({
    ...p,
    delta: deltas[i],
    newRating: p.oldRating + deltas[i],
  }));
}
