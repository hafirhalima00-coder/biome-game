import Phaser from 'phaser';

export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    // Generate placeholder sprites programmatically
    this.generateSprites();
  }

  private generateSprites() {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    
    // Generate tile sprites (16x16)
    const tileColors: Record<string, number> = {
      sunlit: 0xFFD93D,
      shaded: 0x6B705C,
      wet: 0x5B9BD5,
      dry: 0xE8A87C,
      fertile: 0x7CB342,
      rocky: 0x8D8D8D,
    };
    
    for (const [name, color] of Object.entries(tileColors)) {
      graphics.clear();
      graphics.fillStyle(color, 1);
      graphics.fillRect(0, 0, 64, 64);
      graphics.lineStyle(2, 0x000000, 0.3);
      graphics.strokeRect(0, 0, 64, 64);
      graphics.generateTexture(`tile_${name}`, 64, 64);
    }
    
    // Generate organism sprites (48x48)
    const organismColors: Record<string, number> = {
      sunflower: 0xFFD93D,
      pine: 0x228B22,
      mushroom: 0xDC143C,
      lily: 0x32CD32,
      cactus: 0x2E8B57,
      fern: 0x006400,
    };
    
    for (const [name, color] of Object.entries(organismColors)) {
      graphics.clear();
      graphics.fillStyle(color, 1);
      graphics.fillCircle(24, 24, 20);
      graphics.generateTexture(`organism_${name}`, 48, 48);
    }
    
    // Generate UI elements
    graphics.clear();
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.fillCircle(16, 16, 16);
    graphics.generateTexture('particle', 32, 32);
    
    graphics.destroy();
  }

  create() {
    this.scene.start('MainMenu');
  }
}
