
function getWinProbability(ratingA, ratingB) {
  return 1.0 / (1.0 + Math.pow(10, (ratingB - ratingA) / 400.0));
}

function computeSeed(participants, index) {
  let seed = 1.0;
  const myRating = participants[index].oldRating;
  
  for (let j = 0; j < participants.length; j++) {
    if (j === index) continue;
    const theirRating = participants[j].oldRating;
    seed += getWinProbability(theirRating, myRating);
  }
  
  return seed;
}

function calculateRawChange(participants, index) {
  const actualRank = participants[index].rank;
  const seed = computeSeed(participants, index);
  const oldRating = participants[index].oldRating;
  const N = participants.length;
  
  const performanceRating = calculatePerformanceRating(participants, index, seed, actualRank);
  
  let delta = performanceRating - oldRating;
  
  const dampeningFactor = calculateDampeningFactor(N, oldRating);
  delta *= dampeningFactor;
  
  return delta;
}

function calculatePerformanceRating(participants, index, seed, actualRank) {
  const oldRating = participants[index].oldRating;
  
  const rankDifference = actualRank - seed;
  
  const N = participants.length;
  let pointsPerRank;
  
  if (N > 5000) {
    pointsPerRank = 6;
  } else if (N > 2000) {
    pointsPerRank = 8;
  } else if (N > 500) {
    pointsPerRank = 10;
  } else {
    pointsPerRank = 12;
  }
  
  const performanceRating = oldRating - (rankDifference * pointsPerRank);
  
  return performanceRating;
}

function calculateDampeningFactor(contestSize, rating) {
  let factor = 1.0;
  
  if (contestSize > 5000) {
    factor *= 0.4;
  } else if (contestSize > 2000) {
    factor *= 0.5;
  } else if (contestSize > 1000) {
    factor *= 0.6;
  } else if (contestSize > 500) {
    factor *= 0.7;
  } else if (contestSize > 200) {
    factor *= 0.8;
  }
  
  if (rating >= 2400) {
    factor *= 0.5;
  } else if (rating >= 2100) {
    factor *= 0.6;
  } else if (rating >= 1900) {
    factor *= 0.7;
  } else if (rating >= 1600) {
    factor *= 0.8;
  } else if (rating >= 1400) {
    factor *= 0.9;
  } else if (rating >= 1200) {
    factor *= 1.0;
  } else if (rating >= 800) {
    factor *= 1.1;
  } else {
    factor *= 1.2;
  }
  
  return factor;
}

function applyNewbieProtection(oldRating, delta) {
  if (oldRating < 1000 && delta < -100) {
    const excess = delta + 100;
    return -100 + excess * 0.5;
  }
  
  return delta;
}

function applyRatingBounds(oldRating, delta) {
  const newRating = oldRating + delta;
  
  if (newRating < 0) {
    return -oldRating;
  }
  
  if (delta > 500) {
    return 500;
  }
  if (delta < -500) {
    return -500;
  }
  
  return delta;
}

export function estimateRatingChange(participants) {
  if (!participants || participants.length === 0) return [];

  const N = participants.length;
  const deltas = [];
  
  for (let i = 0; i < N; i++) {
    const seed = computeSeed(participants, i);
    let delta = calculateRawChange(participants, i);
    
    delta = applyNewbieProtection(participants[i].oldRating, delta);
    delta = applyRatingBounds(participants[i].oldRating, delta);
    
    deltas[i] = delta;
  }
  
  const totalDelta = deltas.reduce((sum, d) => sum + d, 0);
  const averageDelta = totalDelta / N;
  
  for (let i = 0; i < N; i++) {
    deltas[i] -= averageDelta;
  }
  
  for (let i = 0; i < N; i++) {
    const oldRating = participants[i].oldRating;
    
    let maxChange;
    
    if (N > 5000) {
      maxChange = 80;
      if (oldRating >= 2400) maxChange = 60;
      if (oldRating < 1000) maxChange = 120;
    } else if (N > 2000) {
      maxChange = 120;
      if (oldRating >= 2400) maxChange = 80;
      if (oldRating < 1000) maxChange = 180;
    } else if (N > 1000) {
      maxChange = 160;
      if (oldRating >= 2400) maxChange = 100;
      if (oldRating < 1000) maxChange = 240;
    } else if (N > 500) {
      maxChange = 200;
      if (oldRating >= 2400) maxChange = 120;
      if (oldRating < 1000) maxChange = 300;
    } else {
      maxChange = 250;
      if (oldRating >= 2400) maxChange = 150;
      if (oldRating < 1000) maxChange = 400;
    }
    
    if (Math.abs(deltas[i]) > maxChange) {
      const sign = deltas[i] > 0 ? 1 : -1;
      const excess = Math.abs(deltas[i]) - maxChange;
      deltas[i] = sign * (maxChange + excess * 0.1);
    }
  }
  
  const totalAfterCap = deltas.reduce((sum, d) => sum + d, 0);
  const adjustmentAfterCap = totalAfterCap / N;
  
  for (let i = 0; i < N; i++) {
    deltas[i] -= adjustmentAfterCap;
  }
  
  for (let i = 0; i < N; i++) {
    deltas[i] = applyRatingBounds(participants[i].oldRating, deltas[i]);
  }
  
  for (let i = 0; i < N; i++) {
    deltas[i] = deltas[i] / 10;
  }
  
  return participants.map((p, i) => ({
    ...p,
    delta: Math.round(deltas[i]),
    newRating: p.oldRating + Math.round(deltas[i]),
  }));
}
