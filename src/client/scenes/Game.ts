import Phaser from 'phaser';
import { Grid } from '../objects/Grid';
import { Hand } from '../objects/Hand';
import { DailyPuzzle, PlacedOrganism, TerrainType, OrganismType } from '@shared/api';
import { calculateTotalScore, calculateOrganismScore } from '@shared/scoring';

export class Game extends Phaser.Scene {
  private grid!: Grid;
  private hand!: Hand;
  private puzzle!: DailyPuzzle;
  private organisms: PlacedOrganism[] = [];
  private currentTurn: number = 0;
  private score: number = 0;
  private selectedOrganism: OrganismType | null = null;
  
  // UI elements
  private scoreText!: Phaser.GameObjects.Text;
  private turnText!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private dayText!: Phaser.GameObjects.Text;

  constructor() {
    super('Game');
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    this.cameras.main.setBackgroundColor('#1a1a2e');
    
    // Generate mock puzzle for now (will fetch from server)
    this.puzzle = this.generateMockPuzzle();
    
    // Create grid
    this.grid = new Grid(this, this.puzzle.terrain, this.puzzle.lockedTiles);
    this.grid.setPosition(width * 0.1, height * 0.15);
    this.grid.on('tile-click', this.onTileClick, this);
    
    // Create hand
    this.hand = new Hand(this, this.puzzle.organismPool.slice(0, 3));
    this.hand.setPosition(width * 0.1, height * 0.75);
    this.hand.on('select', this.onOrganismSelect, this);
    
    // Create UI
    this.createUI();
    
    // Animate entry
    this.cameras.main.fadeIn(500);
  }

  private createUI() {
    const width = this.cameras.main.width;
    
    // Title
    this.add.text(width * 0.5, 20, '🌿 BIOME', {
      fontSize: '24px',
      color: '#7CB342',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0);
    
    // Day
    this.dayText = this.add.text(width * 0.1, 20, `Day ${this.puzzle.date}`, {
      fontSize: '14px',
      color: '#888888',
    });
    
    // Difficulty
    const diffColors: Record<string, string> = {
      meadow: '#7CB342',
      forest: '#228B22',
      desert: '#E8A87C',
    };
    this.add.text(width * 0.9, 20, this.puzzle.difficulty.toUpperCase(), {
      fontSize: '14px',
      color: diffColors[this.puzzle.difficulty] || '#7CB342',
    }).setOrigin(1, 0);
    
    // Score
    this.scoreText = this.add.text(width * 0.5, 60, 'Score: 0', {
      fontSize: '20px',
      color: '#FFD93D',
    }).setOrigin(0.5, 0);
    
    // Turn
    this.turnText = this.add.text(width * 0.5, 90, 'Turn 1/6', {
      fontSize: '16px',
      color: '#5B9BD5',
    }).setOrigin(0.5, 0);
    
    // Feedback
    this.feedbackText = this.add.text(width * 0.5, 120, '', {
      fontSize: '16px',
      color: '#ffffff',
    }).setOrigin(0.5, 0);
    this.feedbackText.setAlpha(0);
  }

  private generateMockPuzzle(): DailyPuzzle {
    const terrain: TerrainType[] = [
      'sunlit', 'shaded', 'wet', 'fertile', 'sunlit', 'rocky',
      'dry', 'fertile', 'shaded', 'wet', 'dry', 'fertile',
      'wet', 'sunlit', 'rocky', 'dry', 'fertile', 'shaded',
      'fertile', 'dry', 'wet', 'sunlit', 'shaded', 'rocky',
      'sunlit', 'fertile', 'dry', 'shaded', 'wet', 'fertile',
      'rocky', 'wet', 'fertile', 'sunlit', 'dry', 'shaded',
    ];
    
    return {
      date: new Date().toISOString().split('T')[0],
      seed: Date.now(),
      terrain,
      lockedTiles: [7, 22],
      organismPool: ['sunflower', 'pine', 'mushroom', 'lily', 'cactus', 'fern', 'sunflower', 'pine', 'mushroom'],
      difficulty: 'meadow',
    };
  }

  private onOrganismSelect(organism: OrganismType) {
    this.selectedOrganism = organism;
    this.grid.highlightValidTiles(organism, this.puzzle.terrain);
    this.showFeedback('Select a tile to place', 'default');
  }

  private onTileClick(index: number) {
    if (!this.selectedOrganism) {
      this.showFeedback('Select an organism first', 'default');
      return;
    }
    
    if (this.puzzle.lockedTiles.includes(index)) {
      this.showFeedback('Cannot place on locked tile', 'wilting');
      return;
    }
    
    // Place organism
    const placed: PlacedOrganism = {
      type: this.selectedOrganism,
      index,
    };
    
    this.organisms.push(placed);
    
    // Calculate score for this placement
    const scoreResult = calculateOrganismScore(placed, this.puzzle.terrain, this.organisms);
    this.score = calculateTotalScore(this.organisms, this.puzzle.terrain);
    
    // Show feedback
    if (scoreResult.perfect > 0) {
      this.showFeedback('Perfect! ✨', 'perfect');
    } else if (scoreResult.symbiosis > 0) {
      this.showFeedback('Symbiotic! 🌿', 'symbiotic');
    } else if (scoreResult.wilting < 0) {
      this.showFeedback('Wilting... 💀', 'wilting');
    } else {
      this.showFeedback(`+${scoreResult.total}`, 'default');
    }
    
    // Update UI
    this.scoreText.setText(`Score: ${this.score}`);
    this.currentTurn++;
    this.turnText.setText(`Turn ${this.currentTurn + 1}/6`);
    
    // Place on grid
    this.grid.placeOrganism(index, this.selectedOrganism);
    
    // Reset selection
    this.selectedOrganism = null;
    this.grid.clearHighlights();
    
    // Draw next organism
    this.hand.drawNext();
    
    // Check game over
    if (this.currentTurn >= 6) {
      this.time.delayedCall(1000, () => {
        this.endGame();
      });
    }
  }

  private showFeedback(message: string, type: 'perfect' | 'symbiotic' | 'wilting' | 'default') {
    const colors: Record<string, string> = {
      perfect: '#FFD93D',
      symbiotic: '#7CB342',
      wilting: '#E57373',
      default: '#ffffff',
    };
    
    this.feedbackText.setText(message);
    this.feedbackText.setStyle({ color: colors[type] });
    this.feedbackText.setAlpha(1);
    
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      y: this.feedbackText.y - 20,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => {
        this.feedbackText.y += 20;
      },
    });
  }

  private async endGame() {
    // TODO: Submit to server
    // For now, just go to game over
    this.scene.start('GameOver', {
      score: this.score,
      rank: 1,
      totalPlayers: 1,
      xpGained: this.score * 10,
      levelUp: false,
    });
  }
}
