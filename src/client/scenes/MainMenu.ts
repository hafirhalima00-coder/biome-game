import Phaser from 'phaser';

export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    // Background
    this.cameras.main.setBackgroundColor('#1a1a2e');
    
    // Title
    const title = this.add.text(width / 2, height * 0.25, '🌿 BIOME', {
      fontSize: '48px',
      color: '#7CB342',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);
    
    // Subtitle
    const subtitle = this.add.text(width / 2, height * 0.35, 'Grow the perfect ecosystem', {
      fontSize: '18px',
      color: '#888888',
    });
    subtitle.setOrigin(0.5);
    
    // Play button
    const playButton = this.add.text(width / 2, height * 0.55, '▶  PLAY', {
      fontSize: '24px',
      color: '#ffffff',
      backgroundColor: '#FF4500',
      padding: { x: 30, y: 15 },
    });
    playButton.setOrigin(0.5);
    playButton.setInteractive({ useHandCursor: true });
    
    playButton.on('pointerover', () => {
      playButton.setStyle({ backgroundColor: '#FF5722' });
    });
    
    playButton.on('pointerout', () => {
      playButton.setStyle({ backgroundColor: '#FF4500' });
    });
    
    playButton.on('pointerdown', () => {
      this.scene.start('Game');
    });
    
    // Daily info placeholder
    const dailyInfo = this.add.text(width / 2, height * 0.7, 'Loading daily puzzle...', {
      fontSize: '14px',
      color: '#666666',
    });
    dailyInfo.setOrigin(0.5);
    
    // Load daily stats
    this.loadDailyStats(dailyInfo);
  }

  private async loadDailyStats(text: Phaser.GameObjects.Text) {
    try {
      const response = await fetch('/api/daily');
      const data = await response.json();
      
      const difficulty = data.puzzle?.difficulty || 'meadow';
      const streak = data.userStats?.streak || 0;
      
      text.setText(`Today: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} | Streak: ${streak} 🔥`);
      text.setStyle({ color: '#7CB342' });
    } catch {
      text.setText('Start your first game!');
    }
  }
}
