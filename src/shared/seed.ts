import { TerrainType, DailyPuzzle, OrganismType } from '@shared/api';

// Deterministic random number generator
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

// Generate daily seed from date string
export function generateDailySeed(date: string): number {
  let hash = 0;
  for (let i = 0; i < date.length; i++) {
    const char = date.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// Weighted random selection
function weightedRandom(rng: () => number, weights: Record<string, number>): string {
  const entries = Object.entries(weights);
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  let random = rng() * totalWeight;
  
  for (const [key, weight] of entries) {
    random -= weight;
    if (random <= 0) return key;
  }
  
  return entries[entries.length - 1][0];
}

// Generate terrain from seed
export function generateTerrain(seed: number): TerrainType[] {
  const rng = seededRandom(seed);
  const terrain: TerrainType[] = [];
  
  const weights: Record<TerrainType, number> = {
    sunlit: 6,
    shaded: 6,
    wet: 6,
    dry: 5,
    fertile: 7,
    rocky: 6,
  };
  
  for (let i = 0; i < 36; i++) {
    terrain.push(weightedRandom(rng, weights) as TerrainType);
  }
  
  return terrain;
}

// Generate locked tiles (obstacles)
export function generateLockedTiles(seed: number, count: number): number[] {
  const rng = seededRandom(seed + 1000);
  const locked: Set<number> = new Set();
  
  while (locked.size < count) {
    locked.add(Math.floor(rng() * 36));
  }
  
  return Array.from(locked);
}

// Generate organism pool
export function generateOrganismPool(seed: number): OrganismType[] {
  const rng = seededRandom(seed + 2000);
  const allOrganisms: OrganismType[] = ['sunflower', 'pine', 'mushroom', 'lily', 'cactus', 'fern'];
  const pool: OrganismType[] = [];
  
  // Generate 18 organisms (3 sets of 6) for 6 turns
  for (let i = 0; i < 18; i++) {
    pool.push(allOrganisms[Math.floor(rng() * allOrganisms.length)]);
  }
  
  return pool;
}

// Get today's date string (UTC)
export function getToday(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

// Generate daily puzzle
export function generateDailyPuzzle(date?: string): DailyPuzzle {
  const puzzleDate = date || getToday();
  const seed = generateDailySeed(puzzleDate);
  
  // Determine difficulty based on day of month
  const dayOfMonth = parseInt(puzzleDate.split('-')[2]);
  let difficulty: 'meadow' | 'forest' | 'desert';
  let lockedCount: number;
  
  if (dayOfMonth % 3 === 1) {
    difficulty = 'meadow';
    lockedCount = 0;
  } else if (dayOfMonth % 3 === 2) {
    difficulty = 'forest';
    lockedCount = 2;
  } else {
    difficulty = 'desert';
    lockedCount = 4;
  }
  
  return {
    date: puzzleDate,
    seed,
    terrain: generateTerrain(seed),
    lockedTiles: generateLockedTiles(seed, lockedCount),
    organismPool: generateOrganismPool(seed),
    difficulty,
  };
}
