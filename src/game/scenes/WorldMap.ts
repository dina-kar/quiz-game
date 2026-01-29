import { Scene, GameObjects } from 'phaser';
import { EventBus } from '../EventBus';
import { LEVELS, type LevelInfo } from '../../data/gameState';

interface LevelNode {
    info: LevelInfo;
    x: number;
    y: number;
    sprite: GameObjects.Container;
}

export class WorldMap extends Scene {
    private player!: GameObjects.Sprite;
    private levelNodes: LevelNode[] = [];
    private playerXP: number = 0;
    private currentLevel: number = 1;
    private hudContainer!: GameObjects.Container;
    private tooltipContainer!: GameObjects.Container;

    constructor() {
        super('WorldMap');
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Load player progress
        this.loadProgress();

        // Background
        this.cameras.main.setBackgroundColor(0xf8fafc);

        // Create the city grid background
        this.createCityBackground(width, height);

        // Create the "Bid Stream" - flowing data river
        this.createBidStream(width, height);

        // Create level nodes (locations in Programmatopolis)
        this.createLevelNodes(width, height);

        // Create connecting paths
        this.createPaths();

        // Create player
        this.createPlayer();

        // Create HUD
        this.createHUD(width);

        // Create tooltip (hidden by default)
        this.createTooltip();

        // Title
        this.add.text(width / 2, 40, 'MARKETOPIA', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '20px',
            color: '#0f172a'
        }).setOrigin(0.5);

        this.add.text(width / 2, 70, 'The Campaign Map', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#14b8a6'
        }).setOrigin(0.5);

        EventBus.emit('current-scene-ready', this);
    }

    loadProgress() {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('adtech_quest_save');
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    this.playerXP = data.xp || 0;
                    this.currentLevel = data.level || 1;
                } catch {
                    this.playerXP = 0;
                    this.currentLevel = 1;
                }
            }
        }
    }

    createCityBackground(width: number, height: number) {
        const graphics = this.add.graphics();
        // Hills
        graphics.fillStyle(0x14b8a6, 1);
        for (let i = 0; i < 6; i++) {
            const hx = i * 220 - 40;
            graphics.fillCircle(hx + 160, height - 120, 150);
        }

        // Ground
        graphics.fillStyle(0xe2e8f0, 1);
        graphics.fillRect(0, height - 90, width, 90);
        graphics.lineStyle(4, 0x94a3b8, 1);
        graphics.strokeRect(0, height - 90, width, 90);
    }

    createBidStream(_width: number, height: number) {
        // Create a dotted path across the map
        const streamY = height - 140;
        const streamGraphics = this.add.graphics();
        streamGraphics.lineStyle(6, 0xfbd000, 1);
        streamGraphics.lineBetween(40, streamY, 984, streamY);

        // Label
        this.add.text(100, streamY - 30, '← CAMPAIGN PATH', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#ffffff'
        }).setAlpha(0.9);
    }

    createLevelNodes(width: number, height: number) {
        const nodePositions = [
            { x: 150, y: 550 },     // Level 1: Publisher's Glade
            { x: 350, y: 400 },     // Level 2: Valley of SSPs
            { x: 550, y: 280 },     // Level 3: DSP Citadel
            { x: 750, y: 400 },     // Level 4: Ad Exchange Hub
            { x: 900, y: 200 }      // Level 5: The Walled Garden (Boss)
        ];

        const buildingSprites = [
            'building_publisher',
            'building_ssp',
            'building_dsp',
            'building_exchange',
            'building_boss'
        ];

        LEVELS.forEach((level, index) => {
            const pos = nodePositions[index];
            const isUnlocked = this.playerXP >= level.requiredXP;
            
            const container = this.add.container(pos.x, pos.y);

            // Glow effect for unlocked levels
            if (isUnlocked) {
                const glow = this.add.graphics();
                glow.fillStyle(index === 4 ? 0xff4444 : 0x00ffff, 0.2);
                glow.fillCircle(0, 0, 60);
                container.add(glow);

                this.tweens.add({
                    targets: glow,
                    alpha: { from: 0.3, to: 0.6 },
                    duration: 1000,
                    yoyo: true,
                    repeat: -1
                });
            }

            // Building sprite
            const building = this.add.image(0, -10, buildingSprites[index]);
            building.setScale(1.2);
            if (!isUnlocked) {
                building.setTint(0x444444);
            }
            container.add(building);

            // Level number badge
            const badge = this.add.graphics();
            badge.fillStyle(isUnlocked ? 0x00ffff : 0x444444, 1);
            badge.fillCircle(35, -40, 16);
            container.add(badge);

            const levelNum = this.add.text(35, -40, `${index + 1}`, {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '16px',
                color: '#000000',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            container.add(levelNum);

            // Level name
            const nameColor = isUnlocked ? '#ffffff' : '#666666';
            const nameText = this.add.text(0, 55, level.name, {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '12px',
                color: nameColor,
                align: 'center'
            }).setOrigin(0.5);
            container.add(nameText);

            // Lock icon for locked levels
            if (!isUnlocked) {
                const lockText = this.add.text(0, 20, '🔒', {
                    fontSize: '24px'
                }).setOrigin(0.5);
                container.add(lockText);

                const xpRequired = this.add.text(0, 80, `${level.requiredXP} XP`, {
                    fontFamily: '"Press Start 2P", cursive',
                    fontSize: '10px',
                    color: '#ff4444'
                }).setOrigin(0.5);
                container.add(xpRequired);
            }

            // Make interactive if unlocked
            if (isUnlocked) {
                container.setSize(80, 100);
                container.setInteractive({ useHandCursor: true });

                container.on('pointerover', () => {
                    this.showTooltip(level, pos.x, pos.y - 100);
                    this.tweens.add({
                        targets: container,
                        scaleX: 1.1,
                        scaleY: 1.1,
                        duration: 100
                    });
                });

                container.on('pointerout', () => {
                    this.hideTooltip();
                    this.tweens.add({
                        targets: container,
                        scaleX: 1,
                        scaleY: 1,
                        duration: 100
                    });
                });

                container.on('pointerdown', () => {
                    this.selectLevel(level);
                });
            }

            this.levelNodes.push({
                info: level,
                x: pos.x,
                y: pos.y,
                sprite: container
            });
        });
    }

    createPaths() {
        const pathGraphics = this.add.graphics();
        
        // Draw paths connecting level nodes
        for (let i = 0; i < this.levelNodes.length - 1; i++) {
            const from = this.levelNodes[i];
            const to = this.levelNodes[i + 1];
            const isUnlocked = this.playerXP >= to.info.requiredXP;

            // Path style based on unlock status
            if (isUnlocked) {
                pathGraphics.lineStyle(4, 0x00ffff, 0.6);
            } else {
                pathGraphics.lineStyle(2, 0x444444, 0.4);
            }

            // Draw straight line path (Phaser Graphics doesn't support quadraticCurveTo)
            pathGraphics.lineBetween(from.x, from.y - 40, to.x, to.y - 40);

            // Add glow to unlocked paths
            if (isUnlocked) {
                pathGraphics.lineStyle(8, 0x00ffff, 0.1);
                pathGraphics.lineBetween(from.x, from.y - 40, to.x, to.y - 40);
            }
        }

        // Send to back
        pathGraphics.setDepth(-1);
    }

    createPlayer() {
        // Place player at current level node
        const currentNode = this.levelNodes[Math.min(this.currentLevel - 1, this.levelNodes.length - 1)];
        
        this.player = this.add.sprite(currentNode.x, currentNode.y - 80, 'player');
        this.player.setScale(1.5);

        // Floating animation
        this.tweens.add({
            targets: this.player,
            y: currentNode.y - 90,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Glow effect
        const playerGlow = this.add.graphics();
        playerGlow.fillStyle(0x00ffff, 0.3);
        playerGlow.fillCircle(0, 0, 30);
        playerGlow.setPosition(currentNode.x, currentNode.y - 80);

        this.tweens.add({
            targets: playerGlow,
            alpha: { from: 0.3, to: 0.6 },
            scaleX: { from: 1, to: 1.2 },
            scaleY: { from: 1, to: 1.2 },
            duration: 800,
            yoyo: true,
            repeat: -1
        });
    }

    createHUD(width: number) {
        this.hudContainer = this.add.container(0, 0);

        // XP Bar background
        const xpBg = this.add.graphics();
        xpBg.fillStyle(0x151530, 0.9);
        xpBg.fillRoundedRect(width - 220, 15, 200, 40, 6);
        xpBg.lineStyle(2, 0x00ffff, 1);
        xpBg.strokeRoundedRect(width - 220, 15, 200, 40, 6);
        this.hudContainer.add(xpBg);

        // XP label
        const xpLabel = this.add.text(width - 210, 22, 'XP', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#00ffff'
        });
        this.hudContainer.add(xpLabel);

        // XP value
        const xpValue = this.add.text(width - 210, 36, `${this.playerXP}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '16px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        this.hudContainer.add(xpValue);

        // Menu button
        const menuBtn = this.createButton(70, 35, '☰ MENU', () => {
            this.scene.start('MainMenu');
        });
        this.hudContainer.add(menuBtn);

        // Codex button
        const codexBtn = this.createButton(180, 35, '📖 CODEX', () => {
            EventBus.emit('open-codex');
        });
        this.hudContainer.add(codexBtn);
    }

    createButton(x: number, y: number, text: string, callback: () => void): GameObjects.Container {
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x151530, 0.9);
        bg.fillRoundedRect(-50, -15, 100, 30, 4);
        bg.lineStyle(1, 0xff00ff, 0.8);
        bg.strokeRoundedRect(-50, -15, 100, 30, 4);

        const btnText = this.add.text(0, 0, text, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#ff00ff'
        }).setOrigin(0.5);

        container.add([bg, btnText]);
        container.setSize(100, 30);
        container.setInteractive({ useHandCursor: true });

        container.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0xff00ff, 0.2);
            bg.fillRoundedRect(-50, -15, 100, 30, 4);
            bg.lineStyle(2, 0xff00ff, 1);
            bg.strokeRoundedRect(-50, -15, 100, 30, 4);
        });

        container.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x151530, 0.9);
            bg.fillRoundedRect(-50, -15, 100, 30, 4);
            bg.lineStyle(1, 0xff00ff, 0.8);
            bg.strokeRoundedRect(-50, -15, 100, 30, 4);
        });

        container.on('pointerdown', callback);

        return container;
    }

    createTooltip() {
        this.tooltipContainer = this.add.container(0, 0);
        this.tooltipContainer.setVisible(false);
        this.tooltipContainer.setDepth(100);
    }

    showTooltip(level: LevelInfo, x: number, y: number) {
        this.tooltipContainer.removeAll(true);

        // Background
        const bg = this.add.graphics();
        bg.fillStyle(0x151530, 0.95);
        bg.fillRoundedRect(-150, -60, 300, 120, 8);
        bg.lineStyle(2, 0x00ffff, 1);
        bg.strokeRoundedRect(-150, -60, 300, 120, 8);
        this.tooltipContainer.add(bg);

        // Level name
        const title = this.add.text(0, -45, level.name, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '16px',
            color: '#00ffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.tooltipContainer.add(title);

        // Description
        const desc = this.add.text(0, -20, level.description, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '11px',
            color: '#ffffff',
            align: 'center',
            wordWrap: { width: 280 }
        }).setOrigin(0.5);
        this.tooltipContainer.add(desc);

        // Click to enter
        const action = this.add.text(0, 35, '▶ CLICK TO ENTER', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#00ff88'
        }).setOrigin(0.5);
        this.tooltipContainer.add(action);

        this.tweens.add({
            targets: action,
            alpha: { from: 0.5, to: 1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        this.tooltipContainer.setPosition(x, y);
        this.tooltipContainer.setVisible(true);

        // Entrance animation
        this.tooltipContainer.setAlpha(0);
        this.tooltipContainer.setScale(0.9);
        this.tweens.add({
            targets: this.tooltipContainer,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 150
        });
    }

    hideTooltip() {
        this.tweens.add({
            targets: this.tooltipContainer,
            alpha: 0,
            duration: 100,
            onComplete: () => {
                this.tooltipContainer.setVisible(false);
            }
        });
    }

    selectLevel(level: LevelInfo) {
        // Emit event to React for quiz handling
        EventBus.emit('level-selected', { level });
        
        // Start the level scene
        this.scene.start('Game', { levelId: level.id, levelName: level.name });
    }

    changeScene() {
        this.scene.start('MainMenu');
    }
}
