import Phaser from 'phaser';
import { TerrainType, OrganismType } from '@shared/api';
import { Tile } from './Tile';

export class Grid extends Phaser.GameObjects.Container {
  private tiles: Tile[] = [];
  private terrain: TerrainType[];
  private lockedTiles: number[];
  private tileSize: number = 64;
  private gap: number = 4;
  private onTileClickCallback: (index: number) => void;

  constructor(scene: Phaser.Scene, terrain: TerrainType[], lockedTiles: number[]) {
    super(scene, 0, 0);
    
    this.terrain = terrain;
    this.lockedTiles = lockedTiles;
    this.onTileClickCallback = () => {};
    
    this.createGrid();
    
    scene.add.existing(this);
  }

  private createGrid() {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const index = row * 6 + col;
        const x = col * (this.tileSize + this.gap);
        const y = row * (this.tileSize + this.gap);
        
        const tile = new Tile(
          this.scene,
          index,
          this.terrain[index],
          this.lockedTiles.includes(index)
        );
        
        tile.setPosition(x, y);
        tile.on('pointerdown', () => {
          this.onTileClickCallback(index);
        });
        
        this.tiles.push(tile);
        this.add(tile);
      }
    }
  }

  onTileClick(callback: (index: number) => void) {
    this.onTileClickCallback = callback;
  }

  highlightValidTiles(organism: OrganismType, terrain: TerrainType[]) {
    // For now, highlight all non-locked, non-occupied tiles
    this.tiles.forEach((tile) => {
      if (!tile.isLocked && !tile.organism) {
        tile.showHighlight();
      }
    });
  }

  clearHighlights() {
    this.tiles.forEach((tile) => {
      tile.hideHighlight();
    });
  }

  placeOrganism(index: number, organism: OrganismType) {
    this.tiles[index].placeOrganism(organism);
  }

  // Alias for the event system
  on(event: string, callback: Function, context?: any): this {
    if (event === 'tile-click') {
      this.onTileClickCallback = callback.bind(context);
    }
    return this;
  }
}
