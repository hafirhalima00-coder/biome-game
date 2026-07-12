import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { apiRouter } from './routes/api';
import { shareRouter } from './routes/share';
import { leaderboardRouter } from './routes/leaderboard';
import { userRouter } from './routes/user';
import { menuRouter } from './routes/menu';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors());

// Routes
app.route('/api', apiRouter);
app.route('/api/share', shareRouter);
app.route('/api/leaderboard', leaderboardRouter);
app.route('/api/user', userRouter);
app.route('/internal/menu', menuRouter);

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
