import { redis, reddit, context } from '@devvit/web/server';
import { DailyPuzzle, UserProfile, StreakData } from '@shared/api';
import { generateDailyPuzzle, getToday } from '@shared/seed';

// Get or create daily puzzle
export async function getDailyPuzzle(): Promise<DailyPuzzle> {
  const today = getToday();
  const key = `biome:daily:${today}`;
  
  // Try to get from cache
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Generate new puzzle
  const puzzle = generateDailyPuzzle(today);
  
  // Cache for 24 hours
  await redis.set(key, JSON.stringify(puzzle));
  await redis.expire(key, 86400);
  
  return puzzle;
}

// Get user profile
export async function getUserProfile(userId: string): Promise<UserProfile> {
  const key = `biome:user:${userId}`;
  
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Create new profile
  // Use userId as username placeholder (will be updated on first load)
  const username = `user_${userId.slice(0, 8)}`;
  const profile: UserProfile = {
    userId,
    username,
    level: 1,
    xp: 0,
    totalGames: 0,
    totalScore: 0,
    perfectPlacements: 0,
    symbioticPairs: 0,
    joinDate: new Date().toISOString(),
  };
  
  await redis.set(key, JSON.stringify(profile));
  
  return profile;
}

// Update user profile
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<UserProfile> {
  const profile = await getUserProfile(userId);
  const updatedProfile = { ...profile, ...updates };
  
  const key = `biome:user:${userId}`;
  await redis.set(key, JSON.stringify(updatedProfile));
  
  return updatedProfile;
}

// Get or create streak data
export async function getStreakData(userId: string): Promise<StreakData> {
  const key = `biome:user:${userId}:streak`;
  
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  const streak: StreakData = {
    current: 0,
    best: 0,
    lastPlayed: '',
    milestones: [],
  };
  
  await redis.set(key, JSON.stringify(streak));
  
  return streak;
}

// Update streak
export async function updateStreak(userId: string): Promise<StreakData> {
  const streak = await getStreakData(userId);
  const today = getToday();
  
  if (streak.lastPlayed === today) {
    // Already played today
    return streak;
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (streak.lastPlayed === yesterdayStr) {
    // Consecutive day
    streak.current++;
  } else {
    // Streak broken
    streak.current = 1;
  }
  
  // Update best streak
  if (streak.current > streak.best) {
    streak.best = streak.current;
  }
  
  streak.lastPlayed = today;
  
  // Check milestones
  const milestones = ['3', '7', '14', '30'];
  for (const milestone of milestones) {
    if (streak.current >= parseInt(milestone) && !streak.milestones.includes(milestone)) {
      streak.milestones.push(milestone);
    }
  }
  
  const key = `biome:user:${userId}:streak`;
  await redis.set(key, JSON.stringify(streak));
  
  return streak;
}
