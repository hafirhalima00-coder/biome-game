import {
  TerrainType,
  OrganismType,
  PlacedOrganism,
  TERRAIN_CONFIG,
  ORGANISM_CONFIG,
  SYMBIOTIC_PAIRS,
  NeedLevel,
} from '@shared/api';

// Check if terrain satisfies organism need
function satisfiesNeed(terrain: TerrainType, need: NeedLevel): boolean {
  if (need === 'low') return true; // Low needs are always satisfied
  
  const terrainConfig = TERRAIN_CONFIG[terrain];
  
  // High needs require specific terrain
  if (need === 'high') {
    return (
      (terrain === 'sunlit') || // Sun
      (terrain === 'wet') ||    // Water
      (terrain === 'fertile')   // Nutrients
    );
  }
  
  // Medium needs are satisfied by most terrain except rocky
  if (need === 'medium') {
    return terrain !== 'rocky';
  }
  
  return false;
}

// Count how many needs are satisfied
function countSatisfiedNeeds(terrain: TerrainType, organism: OrganismType): number {
  const config = ORGANISM_CONFIG[organism];
  let count = 0;
  
  if (satisfiesNeed(terrain, config.sun)) count++;
  if (satisfiesNeed(terrain, config.water)) count++;
  if (satisfiesNeed(terrain, config.nutrients)) count++;
  
  return count;
}

// Check if two organisms form a symbiotic pair
function isSymbioticPair(org1: OrganismType, org2: OrganismType): boolean {
  return SYMBIOTIC_PAIRS.some(
    (pair) =>
      (pair.org1 === org1 && pair.org2 === org2) ||
      (pair.org1 === org2 && pair.org2 === org1)
  );
}

// Get adjacent indices (up, down, left, right)
function getAdjacentIndices(index: number): number[] {
  const row = Math.floor(index / 6);
  const col = index % 6;
  const adjacent: number[] = [];
  
  if (row > 0) adjacent.push(index - 6); // Up
  if (row < 5) adjacent.push(index + 6); // Down
  if (col > 0) adjacent.push(index - 1); // Left
  if (col < 5) adjacent.push(index + 1); // Right
  
  return adjacent;
}

// Calculate score for a single organism placement
export function calculateOrganismScore(
  placed: PlacedOrganism,
  terrain: TerrainType[],
  allPlaced: PlacedOrganism[]
): { base: number; perfect: number; symbiosis: number; wilting: number; total: number } {
  const organismType = placed.type;
  const tileTerrain = terrain[placed.index];
  const config = ORGANISM_CONFIG[organismType];
  
  // Base points
  const base = config.points;
  
  // Perfect placement (all 3 needs met)
  const satisfiedCount = countSatisfiedNeeds(tileTerrain, organismType);
  const perfect = satisfiedCount === 3 ? 1 : 0;
  
  // Symbiotic pair bonus
  let symbiosis = 0;
  const adjacentIndices = getAdjacentIndices(placed.index);
  
  for (const adjIndex of adjacentIndices) {
    const adjOrganism = allPlaced.find((p) => p.index === adjIndex);
    if (adjOrganism && isSymbioticPair(organismType, adjOrganism.type)) {
      symbiosis += 2;
      break; // Only count once per pair
    }
  }
  
  // Wilting penalty (0 needs met)
  const wilting = satisfiedCount === 0 ? -1 : 0;
  
  const total = base + perfect + symbiosis + wilting;
  
  return { base, perfect, symbiosis, wilting, total };
}

// Calculate total score for all placed organisms
export function calculateTotalScore(
  organisms: PlacedOrganism[],
  terrain: TerrainType[]
): number {
  let total = 0;
  
  for (const organism of organisms) {
    const score = calculateOrganismScore(organism, terrain, organisms);
    total += score.total;
  }
  
  return total;
}

// Validate score server-side
export function validateScore(
  organisms: PlacedOrganism[],
  terrain: TerrainType[],
  submittedScore: number
): boolean {
  const calculatedScore = calculateTotalScore(organisms, terrain);
  return calculatedScore === submittedScore;
}
