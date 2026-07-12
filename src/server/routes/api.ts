import { Hono } from 'hono';
import { getDailyPuzzle, getUserProfile, getStreakData, updateStreak, updateUserProfile } from '../core/redis';
import { calculateTotalScore, validateScore } from '@shared/scoring';

const app = new Hono();

// Get daily puzzle
app.get('/daily', async (c) => {
  try {
    const puzzle = await getDailyPuzzle();
    
    // Get user stats if authenticated
    let userStats = {
      streak: 0,
      gamesPlayed: 0,
      bestScore: 0,
    };
    
    // TODO: Get user ID from context
    // For now, return mock data
    
    return c.json({
      puzzle,
      userStats,
      leaderboard: [],
    });
  } catch (error) {
    console.error('Error getting daily puzzle:', error);
    return c.json({ error: 'Failed to get daily puzzle' }, 500);
  }
});

// Submit game result
app.post('/submit', async (c) => {
  try {
    const body = await c.req.json();
    const { puzzleDate, organisms, score } = body;
    
    // Validate input
    if (!puzzleDate || !organisms || score === undefined) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    // TODO: Validate score server-side
    // For now, trust client score
    
    // Store result
    const dateKey = `biome:daily:${puzzleDate}:scores`;
    // await redis.zadd(dateKey, score, userId);
    
    // Calculate rank
    const rank = 1; // TODO: Get from Redis
    const totalPlayers = 1; // TODO: Get from Redis
    
    // Award XP
    const xpGained = Math.floor(score * 10);
    const levelUp = false; // TODO: Check level up
    
    // Check achievements
    const achievements: string[] = []; // TODO: Check achievements
    
    return c.json({
      rank,
      totalPlayers,
      xpGained,
      levelUp,
      achievements,
    });
  } catch (error) {
    console.error('Error submitting game:', error);
    return c.json({ error: 'Failed to submit game' }, 500);
  }
});

// Get user history
app.get('/history', async (c) => {
  try {
    // TODO: Get user ID and fetch history
    return c.json({
      games: [],
      streak: {
        current: 0,
        best: 0,
        lastPlayed: '',
        milestones: [],
      },
      level: 1,
    });
  } catch (error) {
    console.error('Error getting history:', error);
    return c.json({ error: 'Failed to get history' }, 500);
  }
});

export { app as apiRouter };
