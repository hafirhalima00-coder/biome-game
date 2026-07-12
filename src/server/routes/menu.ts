import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';

const app = new Hono();

// Play Biome
app.get('/play', async (c) => {
  try {
    // Create a new post with the game
    const post = await reddit.submitCustomPost({
      title: '🌿 Biome - Daily Ecological Puzzle',
      subredditName: 'GameOnReddit',
    });
    
    return c.json({
      success: true,
      postId: post.id,
      url: `https://reddit.com/r/GameOnReddit/comments/${post.id}`,
    });
  } catch (error) {
    console.error('Error creating game post:', error);
    return c.json({ error: 'Failed to create post' }, 500);
  }
});

export { app as menuRouter };
