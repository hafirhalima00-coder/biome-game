// Shared types for Biome game

// Terrain types
export type TerrainType = 'sunlit' | 'shaded' | 'wet' | 'dry' | 'fertile' | 'rocky';

export const TERRAIN_CONFIG: Record<TerrainType, { color: string; icon: string; name: string }> = {
  sunlit: { color: '#FFD93D', icon: '☀️', name: 'Sunlit' },
  shaded: { color: '#6B705C', icon: '🌑', name: 'Shaded' },
  wet: { color: '#5B9BD5', icon: '💧', name: 'Wet' },
  dry: { color: '#E8A87C', icon: '🏜️', name: 'Dry' },
  fertile: { color: '#7CB342', icon: '🌿', name: 'Fertile' },
  rocky: { color: '#8D8D8D', icon: '🪨', name: 'Rocky' },
};

// Organism types
export type OrganismType = 'sunflower' | 'pine' | 'mushroom' | 'lily' | 'cactus' | 'fern';

export type NeedLevel = 'high' | 'medium' | 'low';

export interface OrganismConfig {
  name: string;
  icon: string;
  points: number;
  sun: NeedLevel;
  water: NeedLevel;
  nutrients: NeedLevel;
}

export const ORGANISM_CONFIG: Record<OrganismType, OrganismConfig> = {
  sunflower: { name: 'Sunflower', icon: '🌻', points: 3, sun: 'high', water: 'low', nutrients: 'medium' },
  pine: { name: 'Pine Tree', icon: '🌲', points: 4, sun: 'medium', water: 'low', nutrients: 'high' },
  mushroom: { name: 'Mushroom', icon: '🍄', points: 3, sun: 'low', water: 'high', nutrients: 'high' },
  lily: { name: 'Lily Pad', icon: '🌊', points: 2, sun: 'low', water: 'high', nutrients: 'low' },
  cactus: { name: 'Cactus', icon: '🌵', points: 2, sun: 'high', water: 'low', nutrients: 'low' },
  fern: { name: 'Fern', icon: '🌿', points: 3, sun: 'low', water: 'medium', nutrients: 'high' },
};

// Symbiotic pairs
export interface SymbioticPair {
  org1: OrganismType;
  org2: OrganismType;
  bonus: number;
}

export const SYMBIOTIC_PAIRS: SymbioticPair[] = [
  { org1: 'sunflower', org2: 'pine', bonus: 2 },
  { org1: 'mushroom', org2: 'pine', bonus: 2 },
  { org1: 'lily', org2: 'fern', bonus: 2 },
  { org1: 'cactus', org2: 'sunflower', bonus: 2 },
];

// Placed organism
export interface PlacedOrganism {
  type: OrganismType;
  index: number; // Grid index (0-35)
}

// Daily puzzle
export interface DailyPuzzle {
  date: string;
  seed: number;
  terrain: TerrainType[];
  lockedTiles: number[];
  organismPool: OrganismType[];
  difficulty: 'meadow' | 'forest' | 'desert';
}

// User profile
export interface UserProfile {
  userId: string;
  username: string;
  level: number;
  xp: number;
  totalGames: number;
  totalScore: number;
  perfectPlacements: number;
  symbioticPairs: number;
  joinDate: string;
}

// Streak data
export interface StreakData {
  current: number;
  best: number;
  lastPlayed: string;
  milestones: string[];
}

// Shared biome
export interface SharedBiome {
  biomeId: string;
  userId: string;
  username: string;
  date: string;
  terrain: TerrainType[];
  organisms: PlacedOrganism[];
  score: number;
  createdAt: string;
  remixes: number;
}

// Leaderboard entry
export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  rank: number;
}

// API responses
export interface DailyResponse {
  puzzle: DailyPuzzle;
  userStats: {
    streak: number;
    gamesPlayed: number;
    bestScore: number;
  };
  leaderboard: LeaderboardEntry[];
}

export interface SubmitRequest {
  puzzleDate: string;
  organisms: PlacedOrganism[];
  score: number;
}

export interface SubmitResponse {
  rank: number;
  totalPlayers: number;
  xpGained: number;
  levelUp: boolean;
  achievements: string[];
}

export interface ShareRequest {
  puzzleDate: string;
  organisms: PlacedOrganism[];
  score: number;
}

export interface ShareResponse {
  biomeId: string;
  shareUrl: string;
}

// Achievement
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

// Game history
export interface GameHistory {
  date: string;
  score: number;
  rank: number;
  organisms: PlacedOrganism[];
}
