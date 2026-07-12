# Biome - Project Story

## Inspiration

I noticed that the most successful Reddit games share a common trait: they give players a reason to come back tomorrow. Wordle did this for words, but there was nothing doing it for nature and ecology. I wanted to create a game that combines the addictive daily puzzle format with the beauty of ecosystems — a game where every placement matters, and every day brings a new challenge.

The concept of **symbiosis** fascinated me. In nature, organisms thrive not just by meeting their own needs, but by complementing their neighbors. A sunflower next to a pine tree creates something greater than either alone. I wanted players to feel that same satisfaction of building harmonious communities — one tile at a time.

## What I Learned

- **Phaser + Devvit integration**: Building game loops that work within Reddit's iframe constraints taught me to optimize for both performance and mobile
- **Deterministic generation**: Creating the same daily puzzle for all players using seed-based terrain generation — no server state needed
- **Scoring design**: Balancing simple rules with deep strategy. The perfect placement bonus (+1) and symbiotic pairs (+2) create meaningful decisions without overwhelming new players
- **Redis patterns**: Storing game state, leaderboards, and user progress efficiently without WebSockets

## How I Built It

**Tech Stack:**
- **Frontend**: Phaser 3 for game rendering, HTML/CSS for UI overlay
- **Backend**: Devvit server with Hono framework
- **Storage**: Redis for daily puzzles, user profiles, and leaderboards
- **Build**: Vite + TypeScript

**Core Architecture:**

The game uses a **6x6 grid** with 6 terrain types (Sunlit, Shaded, Wet, Dry, Fertile, Rocky) and 6 organisms (Sunflower, Pine Tree, Mushroom, Lily Pad, Cactus, Fern). Each organism has 3 needs: Sun, Water, and Nutrients.

**Daily Puzzle System:**
```
Seed = hash(today's date)
Terrain = seededRandom(seed)
Organisms = seededRandom(seed + offset)
```

Every player gets the same puzzle — no server-side generation needed.

**Scoring Formula:**
$$\text{Score} = \sum_{i=1}^{6} (\text{Base}_i + \text{Perfect}_i + \text{Symbiosis}_i - \text{Wilting}_i)$$

Where:
- Base = organism point value (2-4)
- Perfect = +1 if all 3 needs met
- Symbiosis = +2 if adjacent to a compatible organism
- Wilting = -1 if 0 needs met

**Symbiotic Pairs:**
- Sunflower ↔ Pine Tree (shade + light)
- Mushroom ↔ Pine Tree (shade + nutrients)
- Lily Pad ↔ Fern (water + nutrients)
- Cactus ↔ Sunflower (dry tolerance)

## Challenges

1. **No WebSockets**: Reddit Devvit doesn't support real-time connections. I designed the entire game around single request/response cycles — fetch puzzle, submit score, get leaderboard.

2. **Mobile-first**: The 6x6 grid had to work on both desktop and mobile. I used responsive scaling in Phaser and touch-friendly organism cards.

3. **Score validation**: Without server-side game state, I had to implement client-side scoring with server-side verification using the deterministic puzzle seed.

4. **Retention mechanics**: Going beyond "just a game" to create daily streaks, achievements, and progression that make players want to return.

---

## Built With

`phaser` `typescript` `hono` `redis` `devvit` `vite` `html5` `css3` `pixel-art` `game-dev` `reddit-api`

---

## Try It Out

- [Play on Reddit](https://reddit.com/r/GameOnReddit) (once published)
- [GitHub Repository](https://github.com/your-username/biome-game)

---

*Built for the Reddit "Games with a Hook" Hackathon 2026*
