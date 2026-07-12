import Phaser from 'phaser';

interface GameOverData {
  score: number;
  rank: number;
  totalPlayers: number;
  xpGained: number;
  levelUp: boolean;
}

export class GameOver extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create(data: GameOverData) {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    this.cameras.main.setBackgroundColor('#1a1a2e');
    
    // Title
    const title = this.add.text(width / 2, height * 0.15, '🎉 GAME OVER', {
      fontSize: '32px',
      color: '#FFD93D',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5);
    title.setAlpha(0);
    
    // Score
    const scoreText = this.add.text(width / 2, height * 0.3, `Score: ${data.score}`, {
      fontSize: '48px',
      color: '#FFD93D',
    });
    scoreText.setOrigin(0.5);
    scoreText.setAlpha(0);
    
    // Rank
    const rankText = this.add.text(width / 2, height * 0.4, `Rank: #${data.rank} of ${data.totalPlayers}`, {
      fontSize: '20px',
      color: '#5B9BD5',
    });
    rankText.setOrigin(0.5);
    rankText.setAlpha(0);
    
    // XP
    const xpText = this.add.text(width / 2, height * 0.48, `+${data.xpGained} XP`, {
      fontSize: '18px',
      color: '#7CB342',
    });
    xpText.setOrigin(0.5);
    xpText.setAlpha(0);
    
    // Level up
    if (data.levelUp) {
      const levelUpText = this.add.text(width / 2, height * 0.55, '⬆️ LEVEL UP!', {
        fontSize: '24px',
        color: '#FFD93D',
      });
      levelUpText.setOrigin(0.5);
      levelUpText.setAlpha(0);
      
      this.tweens.add({
        targets: levelUpText,
        alpha: 1,
        y: levelUpText.y - 10,
        duration: 500,
        delay: 1500,
        ease: 'Back.easeOut',
      });
    }
    
    // Share button
    const shareButton = this.add.text(width / 2, height * 0.65, '📤 SHARE', {
      fontSize: '20px',
      color: '#ffffff',
      backgroundColor: '#FF4500',
      padding: { x: 30, y: 15 },
    });
    shareButton.setOrigin(0.5);
    shareButton.setAlpha(0);
    shareButton.setInteractive({ useHandCursor: true });
    
    shareButton.on('pointerover', () => {
      shareButton.setStyle({ backgroundColor: '#FF5722' });
    });
    
    shareButton.on('pointerout', () => {
      shareButton.setStyle({ backgroundColor: '#FF4500' });
    });
    
    shareButton.on('pointerdown', () => {
      // TODO: Implement sharing
      console.log('Share clicked');
    });
    
    // Play again button
    const playAgainButton = this.add.text(width / 2, height * 0.75, '▶  PLAY AGAIN', {
      fontSize: '18px',
      color: '#5B9BD5',
      padding: { x: 20, y: 10 },
    });
    playAgainButton.setOrigin(0.5);
    playAgainButton.setAlpha(0);
    playAgainButton.setInteractive({ useHandCursor: true });
    
    playAgainButton.on('pointerover', () => {
      playAgainButton.setStyle({ color: '#7CB342' });
    });
    
    playAgainButton.on('pointerout', () => {
      playAgainButton.setStyle({ color: '#5B9BD5' });
    });
    
    playAgainButton.on('pointerdown', () => {
      this.scene.start('Game');
    });
    
    // Main menu button
    const menuButton = this.add.text(width / 2, height * 0.85, '🏠 MENU', {
      fontSize: '16px',
      color: '#888888',
    });
    menuButton.setOrigin(0.5);
    menuButton.setAlpha(0);
    menuButton.setInteractive({ useHandCursor: true });
    
    menuButton.on('pointerover', () => {
      menuButton.setStyle({ color: '#ffffff' });
    });
    
    menuButton.on('pointerout', () => {
      menuButton.setStyle({ color: '#888888' });
    });
    
    menuButton.on('pointerdown', () => {
      this.scene.start('MainMenu');
    });
    
    // Animate entry
    this.tweens.add({
      targets: [title, scoreText, rankText, xpText, shareButton, playAgainButton, menuButton],
      alpha: 1,
      duration: 500,
      stagger: 200,
      ease: 'Power2',
    });
    
    this.tweens.add({
      targets: scoreText,
      scale: { from: 0.5, to: 1 },
      duration: 500,
      delay: 300,
      ease: 'Back.easeOut',
    });
  }
}
