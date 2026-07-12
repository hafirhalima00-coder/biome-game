import { Hono } from 'hono';
import { redis } from '@devvit/web/server';
import { SharedBiome } from '@shared/api';

const app = new Hono();

// Share a biome
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { puzzleDate, organisms, score } = body;
    
    // Validate input
    if (!puzzleDate || !organisms || score === undefined) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    // Generate biome ID
    const biomeId = `biome_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // TODO: Get user ID and username from context
    const userId = 'anonymous';
    const username = 'Anonymous';
    
    // Create shared biome
    const sharedBiome: SharedBiome = {
      biomeId,
      userId,
      username,
      date: puzzleDate,
      terrain: [], // TODO: Get terrain from puzzle
      organisms,
      score,
      createdAt: new Date().toISOString(),
      remixes: 0,
    };
    
    // Store in Redis
    const key = `biome:shared:${biomeId}`;
    await redis.set(key, JSON.stringify(sharedBiome));
    
    // Generate share URL
    const shareUrl = `https://reddit.com/biome/${biomeId}`;
    
    return c.json({
      biomeId,
      shareUrl,
    });
  } catch (error) {
    console.error('Error sharing biome:', error);
    return c.json({ error: 'Failed to share biome' }, 500);
  }
});

// Get shared biome
app.get('/:biomeId', async (c) => {
  try {
    const biomeId = c.req.param('biomeId');
    
    const key = `biome:shared:${biomeId}`;
    const data = await redis.get(key);
    
    if (!data) {
      return c.json({ error: 'Biome not found' }, 404);
    }
    
    const biome: SharedBiome = JSON.parse(data);
    
    return c.json({
      biome,
      remixCount: biome.remixes,
    });
  } catch (error) {
    console.error('Error getting shared biome:', error);
    return c.json({ error: 'Failed to get biome' }, 500);
  }
});

// Remix a biome
app.post('/:biomeId/remix', async (c) => {
  try {
    const biomeId = c.req.param('biomeId');
    
    const key = `biome:shared:${biomeId}`;
    const data = await redis.get(key);
    
    if (!data) {
      return c.json({ error: 'Biome not found' }, 404);
    }
    
    const biome: SharedBiome = JSON.parse(data);
    biome.remixes++;
    
    await redis.set(key, JSON.stringify(biome));
    
    return c.json({
      success: true,
      remixCount: biome.remixes,
    });
  } catch (error) {
    console.error('Error remixing biome:', error);
    return c.json({ error: 'Failed to remix biome' }, 500);
  }
});

export { app as shareRouter };
