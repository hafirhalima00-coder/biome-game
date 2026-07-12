import { Hono } from 'hono';
import { getUserProfile, getStreakData } from '../core/redis';
import { Achievement } from '@shared/api';

const app = new Hono();

// Get user profile
app.get('/profile', async (c) => {
  try {
    // TODO: Get user ID from context
    const userId = 'anonymous';
    
    const profile = await getUserProfile(userId);
    const streak = await getStreakData(userId);
    
    return c.json({
      profile,
      streak,
      recentGames: [],
    });
  } catch (error) {
    console.error('Error getting user profile:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Get user achievements
app.get('/achievements', async (c) => {
  try {
    // TODO: Get user ID from context
    const userId = 'anonymous';
    
    // Define all achievements
    const allAchievements: Achievement[] = [
      { id: 'first_game', name: 'First Steps', description: 'Play your first game', icon: '🌱', unlocked: true },
      { id: 'perfect_3', name: 'Perfect Planner', description: 'Get 3 perfect placements', icon: '✨', unlocked: false, progress: 0, target: 3 },
      { id: 'streak_7', name: 'Weekly Warrior', description: '7-day streak', icon: '🔥', unlocked: false, progress: 0, target: 7 },
      { id: 'score_100', name: 'Century', description: 'Score 100 points in a game', icon: '💯', unlocked: false, progress: 0, target: 100 },
      { id: 'symbiosis_10', name: 'Symbiotic Master', description: 'Get 10 symbiotic pairs', icon: '🌿', unlocked: false, progress: 0, target: 10 },
      { id: 'games_50', name: 'Dedicated Gardener', description: 'Play 50 games', icon: '🌻', unlocked: false, progress: 0, target: 50 },
      { id: 'streak_30', name: 'Monthly Master', description: '30-day streak', icon: '👑', unlocked: false, progress: 0, target: 30 },
      { id: 'level_10', name: 'Forest Keeper', description: 'Reach level 10', icon: '🌲', unlocked: false, progress: 0, target: 10 },
      { id: 'share_10', name: 'Community Star', description: 'Share 10 biomes', icon: '⭐', unlocked: false, progress: 0, target: 10 },
      { id: 'rank_1', name: 'Champion', description: 'Reach #1 on daily leaderboard', icon: '🏆', unlocked: false },
    ];
    
    // TODO: Get user's actual achievement progress
    const unlocked = allAchievements.filter(a => a.unlocked);
    const locked = allAchievements.filter(a => !a.unlocked);
    
    return c.json({
      unlocked,
      locked,
      progress: {},
    });
  } catch (error) {
    console.error('Error getting achievements:', error);
    return c.json({ error: 'Failed to get achievements' }, 500);
  }
});

export { app as userRouter };
