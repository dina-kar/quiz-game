import { Scene } from 'phaser';

export class Preloader extends Scene {
    private progressBar!: Phaser.GameObjects.Graphics;
    private progressBox!: Phaser.GameObjects.Graphics;
    private loadingText!: Phaser.GameObjects.Text;
    private percentText!: Phaser.GameObjects.Text;
    private assetText!: Phaser.GameObjects.Text;

    constructor() {
        super('Preloader');
    }

    init() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Marketing-style loading screen
        this.cameras.main.setBackgroundColor(0xf8fafc);

        // Sky clouds
        const clouds = this.add.graphics();
        clouds.fillStyle(0xffffff, 0.9);
        clouds.fillRoundedRect(60, 80, 120, 40, 20);
        clouds.fillRoundedRect(100, 70, 140, 50, 25);
        clouds.fillRoundedRect(width - 260, 110, 130, 40, 20);
        clouds.fillRoundedRect(width - 220, 90, 150, 55, 28);

        // Ground strip
        const ground = this.add.graphics();
        ground.fillStyle(0xe2e8f0, 1);
        ground.fillRect(0, height - 90, width, 90);
        ground.lineStyle(4, 0x94a3b8, 1);
        ground.strokeRect(0, height - 90, width, 90);

        // Progress box (outer)
        this.progressBox = this.add.graphics();
        this.progressBox.fillStyle(0x0f172a, 0.85);
        this.progressBox.fillRect(width / 2 - 240, height / 2 - 25, 480, 50);
        this.progressBox.lineStyle(3, 0xffffff, 1);
        this.progressBox.strokeRect(width / 2 - 240, height / 2 - 25, 480, 50);

        // Progress bar (inner)
        this.progressBar = this.add.graphics();

        // Loading text
        this.loadingText = this.add.text(width / 2, height / 2 - 70, 'LOADING CAMPAIGN...', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '18px',
            color: '#ffffff'
        }).setOrigin(0.5, 0.5);

        // Percent text
        this.percentText = this.add.text(width / 2, height / 2, '0%', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '16px',
            color: '#14b8a6'
        }).setOrigin(0.5, 0.5);

        // Asset text
        this.assetText = this.add.text(width / 2, height / 2 + 50, '', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#ffffff'
        }).setOrigin(0.5, 0.5);

        // Game title
        this.add.text(width / 2, 140, 'AdTech QUEST', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '32px',
            color: '#0f172a'
        }).setOrigin(0.5, 0.5);

        this.add.text(width / 2, 190, 'THE BRAND KNIGHT', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '16px',
            color: '#14b8a6'
        }).setOrigin(0.5, 0.5);

        // Progress events
        this.load.on('progress', (value: number) => {
            this.percentText.setText(Math.floor(value * 100) + '%');
            this.progressBar.clear();
            this.progressBar.fillStyle(0x14b8a6, 1);
            this.progressBar.fillRect(width / 2 - 235, height / 2 - 20, 470 * value, 40);
        });

        this.load.on('fileprogress', (file: { key: string }) => {
            this.assetText.setText('Loading: ' + file.key);
        });

        this.load.on('complete', () => {
            this.progressBar.destroy();
            this.progressBox.destroy();
            this.loadingText.destroy();
            this.percentText.destroy();
            this.assetText.destroy();
        });
    }

    preload() {
        // Create all game textures programmatically
        this.createGameTextures();
    }

    createGameTextures() {
        // Create knight walk frames
        this.createKnightFrame('knight-idle', 0);
        this.createKnightFrame('knight-walk-1', 1);
        this.createKnightFrame('knight-walk-2', 2);
        this.createKnightFrame('knight-walk-3', 3);

        // Create impression/collectible (Eye icon)
        const impressionGraphics = this.make.graphics({ x: 0, y: 0 });
        impressionGraphics.fillStyle(0xffffff, 1); // White sclera
        impressionGraphics.fillCircle(16, 16, 14);
        impressionGraphics.fillStyle(0x049CD8, 1); // Blue iris
        impressionGraphics.fillCircle(16, 16, 7);
        impressionGraphics.fillStyle(0x000000, 1); // Pupil
        impressionGraphics.fillCircle(16, 16, 3);
        impressionGraphics.generateTexture('impression', 32, 32);
        impressionGraphics.destroy();

        // Create Bid Request (Floating Server/Packet)
        const bidRequestGraphics = this.make.graphics({ x: 0, y: 0 });
        
        // Server box
        bidRequestGraphics.fillStyle(0x475569, 1); // Slate gray
        bidRequestGraphics.fillRoundedRect(4, 4, 32, 32, 4);
        bidRequestGraphics.lineStyle(2, 0xffffff, 1);
        bidRequestGraphics.strokeRoundedRect(4, 4, 32, 32, 4);
        
        // Status lights
        bidRequestGraphics.fillStyle(0x10b981, 1); // Green light
        bidRequestGraphics.fillCircle(10, 10, 3);
        bidRequestGraphics.fillStyle(0xf59e0b, 1); // Amber light
        bidRequestGraphics.fillCircle(10, 20, 3);
        bidRequestGraphics.fillStyle(0xef4444, 1); // Red light
        bidRequestGraphics.fillCircle(10, 30, 3);

        // Data lines
        bidRequestGraphics.lineStyle(2, 0x94a3b8, 1);
        bidRequestGraphics.beginPath();
        bidRequestGraphics.moveTo(18, 12);
        bidRequestGraphics.lineTo(32, 12);
        bidRequestGraphics.moveTo(18, 20);
        bidRequestGraphics.lineTo(28, 20);
        bidRequestGraphics.moveTo(18, 28);
        bidRequestGraphics.lineTo(32, 28);
        bidRequestGraphics.strokePath();

        bidRequestGraphics.generateTexture('bid-request', 40, 40);
        bidRequestGraphics.destroy();

        // Bid Request Done State
        const bidDoneGraphics = this.make.graphics({ x: 0, y: 0 });
        bidDoneGraphics.fillStyle(0x334155, 0.8);
        bidDoneGraphics.fillRoundedRect(4, 4, 32, 32, 4);
        bidDoneGraphics.lineStyle(2, 0x64748b, 1);
        bidDoneGraphics.strokeRoundedRect(4, 4, 32, 32, 4);
        bidDoneGraphics.generateTexture('bid-request-done', 40, 40);
        bidDoneGraphics.destroy();

        // Create ground tile
        const groundGraphics = this.make.graphics({ x: 0, y: 0 });

        groundGraphics.fillStyle(0xe2e8f0, 1);
        groundGraphics.fillRect(0, 0, 64, 64);
        groundGraphics.lineStyle(2, 0x94a3b8, 1);
        for (let x = 0; x < 64; x += 16) {
            for (let y = 0; y < 64; y += 16) {
                groundGraphics.strokeRect(x, y, 16, 16);
            }
        }
        groundGraphics.generateTexture('ground', 64, 64);
        groundGraphics.destroy();

        // Create brick block
        const brickGraphics = this.make.graphics({ x: 0, y: 0 });
        brickGraphics.fillStyle(0x0f172a, 1);
        brickGraphics.fillRect(0, 0, 32, 32);
        brickGraphics.lineStyle(2, 0x475569, 1);
        brickGraphics.strokeRect(0, 0, 32, 32);
        brickGraphics.generateTexture('brick', 32, 32);
        brickGraphics.destroy();

        // Create pipe
        const pipeGraphics = this.make.graphics({ x: 0, y: 0 });
        pipeGraphics.fillStyle(0x14b8a6, 1);
        pipeGraphics.fillRect(0, 0, 64, 96);
        pipeGraphics.lineStyle(3, 0xffffff, 1);
        pipeGraphics.strokeRect(0, 0, 64, 96);
        pipeGraphics.fillStyle(0x0f766e, 1);
        pipeGraphics.fillRect(0, 0, 64, 16);
        pipeGraphics.generateTexture('pipe', 64, 96);
        pipeGraphics.destroy();

        // Create portal/level entry
        const portalGraphics = this.make.graphics({ x: 0, y: 0 });
        portalGraphics.lineStyle(4, 0xff00ff, 1);
        portalGraphics.strokeCircle(40, 40, 35);
        portalGraphics.lineStyle(2, 0x00ffff, 0.8);
        portalGraphics.strokeCircle(40, 40, 28);
        portalGraphics.fillStyle(0x6366f1, 0.3);
        portalGraphics.fillCircle(40, 40, 25);
        portalGraphics.generateTexture('portal', 80, 80);
        portalGraphics.destroy();

        // Create particle texture
        const particleGraphics = this.make.graphics({ x: 0, y: 0 });
        particleGraphics.fillStyle(0xffffff, 1);
        particleGraphics.fillCircle(4, 4, 4);
        particleGraphics.generateTexture('particle', 8, 8);
        particleGraphics.destroy();

        // Create building sprites for the world map
        this.createBuildingTexture('building_ssp', 0x00ff88);
        this.createBuildingTexture('building_dsp', 0xff00ff);
        this.createBuildingTexture('building_exchange', 0xffff00);
        this.createBuildingTexture('building_publisher', 0x00ffff);
        this.createBuildingTexture('building_boss', 0xff4444);
    }

    createKnightFrame(key: string, frame: number) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0x000000, 0);
        g.fillRect(0, 0, 32, 32);

        // Helmet
        g.fillStyle(0x94a3b8, 1);
        g.fillRect(8, 2, 16, 8);
        g.fillStyle(0x64748b, 1);
        g.fillRect(10, 10, 12, 6);

        // Visor
        g.fillStyle(0x0f172a, 1);
        g.fillRect(12, 12, 8, 4);

        // Armor
        g.fillStyle(0x334155, 1);
        g.fillRect(8, 16, 16, 8);
        g.fillStyle(0x14b8a6, 1);
        g.fillRect(10, 18, 12, 4);

        // Belt
        g.fillStyle(0xfbd000, 1);
        g.fillRect(9, 24, 14, 2);

        // Legs (animate by shifting)
        const legOffset = frame % 2 === 0 ? 0 : 2;
        g.fillStyle(0x1e293b, 1);
        g.fillRect(10, 26 + legOffset, 4, 6 - legOffset);
        g.fillRect(18, 26 + (2 - legOffset), 4, 6 - (2 - legOffset));

        // Boots
        g.fillStyle(0x0f172a, 1);
        g.fillRect(9, 30, 6, 2);
        g.fillRect(17, 30, 6, 2);

        g.generateTexture(key, 32, 32);
        g.destroy();
    }

    createBuildingTexture(key: string, color: number) {
        const graphics = this.make.graphics({ x: 0, y: 0 });
        
        // Building base
        graphics.fillStyle(0x151530, 1);
        graphics.fillRect(10, 30, 60, 50);
        
        // Building roof
        graphics.fillStyle(color, 0.8);
        graphics.beginPath();
        graphics.moveTo(5, 35);
        graphics.lineTo(40, 5);
        graphics.lineTo(75, 35);
        graphics.closePath();
        graphics.fill();
        
        // Windows (glowing)
        graphics.fillStyle(color, 1);
        graphics.fillRect(20, 45, 12, 12);
        graphics.fillRect(48, 45, 12, 12);
        graphics.fillRect(34, 60, 12, 15);
        
        // Outline
        graphics.lineStyle(2, color, 1);
        graphics.strokeRect(10, 30, 60, 50);
        
        graphics.generateTexture(key, 80, 85);
        graphics.destroy();
    }

    drawStar(graphics: Phaser.GameObjects.Graphics, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        graphics.beginPath();
        graphics.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            graphics.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            graphics.lineTo(x, y);
            rot += step;
        }
        
        graphics.lineTo(cx, cy - outerRadius);
        graphics.closePath();
        graphics.fill();
    }

    create() {
        // Simulate additional loading for effect
        this.time.delayedCall(500, () => {
            this.scene.start('MainMenu');
        });
    }
}
