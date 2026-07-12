import { Hono } from 'hono';
import { redis } from '@devvit/web/server';
import { LeaderboardEntry } from '@shared/api';
import { getToday } from '@shared/seed';

const app = new Hono();

// Get daily leaderboard
app.get('/daily', async (c) => {
  try {
    const date = c.req.query('date') || getToday();
    const key = `biome:daily:${date}:scores`;
    
    // Get scores (stored as JSON array)
    const data = await redis.get(key);
    const scores: LeaderboardEntry[] = data ? JSON.parse(data) : [];
    
    // Sort by score descending and take top 10
    const entries = scores
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));
    
    const totalPlayers = scores.length;
    
    return c.json({
      entries,
      totalPlayers,
    });
  } catch (error) {
    console.error('Error getting daily leaderboard:', error);
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

// Get all-time leaderboard
app.get('/alltime', async (c) => {
  try {
    const key = 'biome:leaderboard:alltime';
    
    const data = await redis.get(key);
    const scores: LeaderboardEntry[] = data ? JSON.parse(data) : [];
    
    const entries = scores
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));
    
    return c.json({
      entries,
    });
  } catch (error) {
    console.error('Error getting alltime leaderboard:', error);
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

// Get streak leaderboard
app.get('/streak', async (c) => {
  try {
    const key = 'biome:leaderboard:streak';
    
    const data = await redis.get(key);
    const streaks: LeaderboardEntry[] = data ? JSON.parse(data) : [];
    
    const entries = streaks
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));
    
    return c.json({
      entries,
    });
  } catch (error) {
    console.error('Error getting streak leaderboard:', error);
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

export { app as leaderboardRouter };
