// Client-side rarity engine — samples N random Normies, builds frequency map, caches in sessionStorage

const BASE = "https://api.normies.art";
const SAMPLE_SIZE = 200;
const CACHE_KEY = "normies_rarity_v1";

export type RarityMap = Record<string, Record<string, number>>; // trait_type -> value -> count

let _cache: RarityMap | null = null;
let _loading: Promise<RarityMap> | null = null;

function randomIds(n: number): number[] {
  const ids = new Set<number>();
  while (ids.size < n) ids.add(Math.floor(Math.random() * 10000));
  return [...ids];
}

async function buildRarityMap(): Promise<RarityMap> {
  if (_cache) return _cache;

  // Check session cache
  try {
    const stored = sessionStorage.getItem(CACHE_KEY);
    if (stored) {
      _cache = JSON.parse(stored);
      return _cache!;
    }
  } catch {}

  const ids = randomIds(SAMPLE_SIZE);
  const map: RarityMap = {};

  // Batch fetch with rate limiting (60 req/min = 1/sec, we'll do 5 concurrent)
  const BATCH = 5;
  for (let i = 0; i < ids.length; i += BATCH) {
    const batch = ids.slice(i, i + BATCH);
    await Promise.all(
      batch.map(async (id) => {
        try {
          const res = await fetch(`${BASE}/normie/${id}/traits`);
          if (!res.ok) return;
          const data = await res.json();
          for (const attr of data.attributes) {
            if (!map[attr.trait_type]) map[attr.trait_type] = {};
            map[attr.trait_type][attr.value] = (map[attr.trait_type][attr.value] || 0) + 1;
          }
        } catch {}
      })
    );
    if (i + BATCH < ids.length) await new Promise((r) => setTimeout(r, 300));
  }

  _cache = map;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {}

  return map;
}

export function getRarityEngine(): Promise<RarityMap> {
  if (!_loading) _loading = buildRarityMap();
  return _loading;
}

export function getRarityPct(map: RarityMap, traitType: string, value: string): number {
  const cat = map[traitType];
  if (!cat) return 0;
  const total = Object.values(cat).reduce((a, b) => a + b, 0);
  const count = cat[value] || 0;
  return total > 0 ? Math.round((count / total) * 100) : 0;
}

export function getRarityLabel(pct: number): { label: string; color: string } {
  if (pct <= 5) return { label: "Legendary", color: "#C4832A" };   // amber glow
  if (pct <= 15) return { label: "Rare", color: "#5C7A3E" };        // green glow
  if (pct <= 35) return { label: "Uncommon", color: "#4A6B8A" };    // blue glow
  return { label: "Common", color: "#7A7163" };                      // muted
}