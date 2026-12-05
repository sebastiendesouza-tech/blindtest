export const DECADES = ['1960','1970','1980','1990','2000','2010','2020'];

export function detectDecade(path) {
  const y = String(path).match(/\b(1960|1970|1980|1990|2000|2010|2020)\b/);
  return y?.[1] || '';
}

/** Round-robin decade selection. Each decade contributes one song per pass. */
export function balancedDraw(items, count, random = Math.random) {
  const shuffle = values => {
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  };
  const byDecade = new Map();
  // A library can contain the same YouTube video more than once (for example,
  // when a host adds a song already present in the starter catalog). Keep only
  // one copy before shuffling so it cannot be selected twice in a game.
  const seen = new Set();
  for (const item of items) {
    const key = String(item.videoId || item.id || item.url || `${item.decade}:${item.artist}:${item.title}`);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!byDecade.has(item.decade)) byDecade.set(item.decade, []);
    byDecade.get(item.decade).push(item);
  }
  for (const [decade, bucket] of byDecade) byDecade.set(decade, shuffle(bucket));
  const decades = shuffle([...byDecade.keys()]);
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

export function parseYouTubeUrl(input) {
  let url;
  try { url = new URL(String(input).trim()); } catch { return null; }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  let id = '';
  if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
  else if (['youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com'].includes(host)) {
    id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || '';
  }
  if (!/^[\w-]{11}$/.test(id)) return null;
  return { provider:'youtube', videoId:id, url:`https://www.youtube.com/watch?v=${id}` };
}

export function clipStartSeconds(duration, mode, random = Math.random) {
  if (mode === 'beginning') return 0;
  return Math.floor(random() * Math.max(0, Math.floor(Number(duration || 180) - 60) + 1));
}
