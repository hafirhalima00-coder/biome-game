import Phaser from 'phaser';
import { OrganismType, ORGANISM_CONFIG } from '@shared/api';

interface OrganismCardData {
  type: OrganismType;
  index: number;
}

export class Hand extends Phaser.GameObjects.Container {
  private cards: Phaser.GameObjects.Container[] = [];
  private organismPool: OrganismType[];
  private currentIndex: number = 0;
  private onSelectCallback: (type: OrganismType) => void;
  private selectedIndex: number = -1;

  constructor(scene: Phaser.Scene, organisms: OrganismType[]) {
    super(scene, 0, 0);
    
    this.organismPool = organisms;
    this.onSelectCallback = () => {};
    
    this.createCards();
    
    scene.add.existing(this);
  }

  private createCards() {
    const cardWidth = 80;
    const cardHeight = 100;
    const gap = 10;
    
    for (let i = 0; i < 3; i++) {
      const organism = this.organismPool[i];
      if (!organism) continue;
      
      const card = this.createCard(organism, i);
      card.setPosition(i * (cardWidth + gap), 0);
      this.cards.push(card);
      this.add(card);
    }
  }

  private createCard(organism: OrganismType, index: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(0, 0);
    
    const config = ORGANISM_CONFIG[organism];
    
    // Card background
    const bg = this.scene.add.rectangle(0, 0, 80, 100, 0x333333);
    bg.setOrigin(0.5);
    bg.setStrokeStyle(2, 0x555555);
    container.add(bg);
    
    // Organism icon
    const icon = this.scene.add.text(0, -20, config.icon, {
      fontSize: '32px',
    });
    icon.setOrigin(0.5);
    container.add(icon);
    
    // Points
    const points = this.scene.add.text(0, 20, `${config.points}`, {
      fontSize: '14px',
      color: '#FFD93D',
    });
    points.setOrigin(0.5);
    container.add(points);
    
    // Name
    const name = this.scene.add.text(0, 38, config.name, {
      fontSize: '10px',
      color: '#888888',
    });
    name.setOrigin(0.5);
    container.add(name);
    
    // Interactivity
    container.setSize(80, 100);
    container.setInteractive({ useHandCursor: true });
    
    container.on('pointerover', () => {
      if (this.selectedIndex !== index) {
        bg.setFillStyle(0x444444);
      }
    });
    
    container.on('pointerout', () => {
      if (this.selectedIndex !== index) {
        bg.setFillStyle(0x333333);
      }
    });
    
    container.on('pointerdown', () => {
      this.selectCard(index);
    });
    
    return container;
  }

  private selectCard(index: number) {
    // Deselect previous
    if (this.selectedIndex >= 0 && this.cards[this.selectedIndex]) {
      const prevBg = this.cards[this.selectedIndex].list[0] as Phaser.GameObjects.Rectangle;
      prevBg.setFillStyle(0x333333);
      prevBg.setStrokeStyle(2, 0x555555);
    }
    
    // Select new
    this.selectedIndex = index;
    const bg = this.cards[index].list[0] as Phaser.GameObjects.Rectangle;
    bg.setFillStyle(0x555555);
    bg.setStrokeStyle(3, 0xFFD93D);
    
    // Animate
    this.scene.tweens.add({
      targets: this.cards[index],
      scale: 1.1,
      duration: 200,
      ease: 'Back.easeOut',
    });
    
    // Reset other cards
    this.cards.forEach((card, i) => {
      if (i !== index) {
        this.scene.tweens.add({
          targets: card,
          scale: 1,
          duration: 200,
        });
      }
    });
    
    this.onSelectCallback(this.organismPool[index]);
  }

  drawNext() {
    this.currentIndex++;
    
    // Update cards with new organisms
    for (let i = 0; i < 3; i++) {
      const poolIndex = this.currentIndex + i;
      const organism = this.organismPool[poolIndex];
      
      if (organism && this.cards[i]) {
        const config = ORGANISM_CONFIG[organism];
        
        // Update card content
        const icon = this.cards[i].list[1] as Phaser.GameObjects.Text;
        const points = this.cards[i].list[2] as Phaser.GameObjects.Text;
        const name = this.cards[i].list[3] as Phaser.GameObjects.Text;
        
        icon.setText(config.icon);
        points.setText(`${config.points}`);
        name.setText(config.name);
        
        // Animate
        this.scene.tweens.add({
          targets: this.cards[i],
          scale: { from: 0.8, to: 1 },
          duration: 200,
        });
      }
    }
    
    // Reset selection
    this.selectedIndex = -1;
  }

  onSelect(callback: (type: OrganismType) => void) {
    this.onSelectCallback = callback;
  }
}
