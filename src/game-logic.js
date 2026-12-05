export const DECADES = ['1960','1970','1980','1990','2000','2010','2020'];

export function detectDecade(path) {
  const y = String(path).match(/\b(1960|1970|1980|1990|2000|2010|2020)\b/);
  return y?.[1] || '';
}

/** Round-robin decade selection. Each decade contributes one song per pass. */
export function balancedDraw(items, count, random = Math.random) {
  const byDecade = new Map();
  for (const item of items) {
    if (!byDecade.has(item.decade)) byDecade.set(item.decade, []);
    byDecade.get(item.decade).push(item);
  }
  for (const bucket of byDecade.values()) bucket.sort(() => random() - 0.5);
  const decades = [...byDecade.keys()].sort(() => random() - 0.5);
  const result = [];
  while (result.length < count) {
    let progressed = false;
    for (const decade of decades) {
      const item = byDecade.get(decade).shift();
      if (item) {
        result.push(item);
        progressed = true;
        if (result.length === count) break;
      }
    }
    if (!progressed) break;
  }
  return result;
}

export function remainingPenalty(milliseconds, startedAt, now = Date.now()) {
  const remaining = Number(milliseconds || 0);
  return Math.max(0, remaining - (startedAt ? now - new Date(startedAt).getTime() : 0));
}
