const apiCache = new Map();

export async function fetchContestStandings(contestId, count = 500) {
  if (apiCache.has(contestId)) return apiCache.get(contestId);

  const url = `https://codeforces.com/api/contest.standings?contestId=${contestId}&from=1&count=${count}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "OK") throw new Error(data.comment || "Bad API response");

    const participants = data.result.rows.map((row) => {
      const member = row.party.members[0];
      const rawRating = row.party && row.party.rating;
      const oldRating = Number.isFinite(rawRating) ? rawRating : 1500;
      return {
        handle: member.handle,
        rank: row.rank ?? 0,
        oldRating,
      };
    });

    apiCache.set(contestId, participants);

    return participants;
  } catch (err) {
    console.error("fetchContestStandings error:", err);
    return [];
  }
}
