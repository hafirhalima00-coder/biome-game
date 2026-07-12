import Phaser from 'phaser';
import { TerrainType, OrganismType, TERRAIN_CONFIG } from '@shared/api';

export class Tile extends Phaser.GameObjects.Container {
  public index: number;
  public terrain: TerrainType;
  public isLocked: boolean;
  public organism: OrganismType | null = null;
  private bg: Phaser.GameObjects.Rectangle;
  private icon: Phaser.GameObjects.Text;
  private organismSprite: Phaser.GameObjects.Text;
  private highlight: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, index: number, terrain: TerrainType, isLocked: boolean) {
    super(scene, 0, 0);
    
    this.index = index;
    this.terrain = terrain;
    this.isLocked = isLocked;
    
    const size = 64;
    const config = TERRAIN_CONFIG[terrain];
    
    // Background
    this.bg = scene.add.rectangle(0, 0, size, size, Phaser.Display.Color.HexStringToColor(config.color).color);
    this.bg.setOrigin(0.5);
    this.add(this.bg);
    
    // Terrain icon
    this.icon = scene.add.text(0, -8, config.icon, {
      fontSize: '24px',
    });
    this.icon.setOrigin(0.5);
    this.add(this.icon);
    
    // Organism sprite (hidden initially)
    this.organismSprite = scene.add.text(0, 8, '', {
      fontSize: '28px',
    });
    this.organismSprite.setOrigin(0.5);
    this.organismSprite.setAlpha(0);
    this.add(this.organismSprite);
    
    // Highlight (for valid placement)
    this.highlight = scene.add.rectangle(0, 0, size + 4, size + 4);
    this.highlight.setStrokeStyle(3, 0xFFD93D);
    this.highlight.setAlpha(0);
    this.add(this.highlight);
    
    // Locked overlay
    if (isLocked) {
      const lock = scene.add.text(0, 0, '🪨', {
        fontSize: '32px',
      });
      lock.setOrigin(0.5);
      lock.setAlpha(0.7);
      this.add(lock);
      this.bg.setFillStyle(0x444444);
    }
    
    // Interactivity
    if (!isLocked) {
      this.setSize(size, size);
      this.setInteractive({ useHandCursor: true });
      
      this.on('pointerover', () => {
        if (!this.organism) {
          this.bg.setFillStyle(Phaser.Display.Color.HexStringToColor(config.color).color, 0.8);
        }
      });
      
      this.on('pointerout', () => {
        if (!this.organism) {
          this.bg.setFillStyle(Phaser.Display.Color.HexStringToColor(config.color).color);
        }
      });
    }
    
    scene.add.existing(this);
  }

  showHighlight() {
    this.scene.tweens.add({
      targets: this.highlight,
      alpha: 1,
      duration: 200,
    });
  }

  hideHighlight() {
    this.scene.tweens.add({
      targets: this.highlight,
      alpha: 0,
      duration: 200,
    });
  }

  placeOrganism(organism: OrganismType) {
    this.organism = organism;
    
    const organismIcons: Record<OrganismType, string> = {
      sunflower: '🌻',
      pine: '🌲',
      mushroom: '🍄',
      lily: '🌊',
      cactus: '🌵',
      fern: '🌿',
    };
    
    this.organismSprite.setText(organismIcons[organism]);
    
    // Animate placement
    this.scene.tweens.add({
      targets: this.organismSprite,
      alpha: 1,
      scale: { from: 0, to: 1 },
      duration: 300,
      ease: 'Back.easeOut',
    });
    
    // Dim terrain icon
    this.scene.tweens.add({
      targets: this.icon,
      alpha: 0.3,
      duration: 200,
    });
  }
}
