import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../EventBus';

export class MainMenu extends Scene {
    private titleText!: GameObjects.Text;
    private subtitleText!: GameObjects.Text;
    private startButton!: GameObjects.Container;
    private continueButton!: GameObjects.Container;
    private codexButton!: GameObjects.Container;
    private particles!: Phaser.GameObjects.Particles.ParticleEmitter;
    private gridGraphics!: GameObjects.Graphics;
    private hasSaveData: boolean = false;

    constructor() {
        super('MainMenu');
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Check for save data
        this.hasSaveData = this.checkForSaveData();

        // Background
        this.cameras.main.setBackgroundColor(0xf8fafc);

        // Animated grid background
        this.createAnimatedGrid(width, height);

        // Particle effects
        this.createParticleEffects(width, height);

        // Title with neon glow effect
        this.titleText = this.add.text(width / 2, 120, 'AdTech QUEST', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '32px',
            color: '#0f172a'
        }).setOrigin(0.5);

        // Animate title glow
        this.tweens.add({
            targets: this.titleText,
            alpha: { from: 0.9, to: 1 },
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Subtitle
        this.subtitleText = this.add.text(width / 2, 185, 'THE BRAND KNIGHT', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '16px',
            color: '#14b8a6'
        }).setOrigin(0.5);

        // Story intro text
        const storyText = this.add.text(width / 2, 280, 
            'Brands need brave creative champions.\n' +
            'Navigate the funnel, unlock insights,\n' +
            'and deliver campaigns that convert.',
            {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '10px',
                color: '#0f172a',
                align: 'center',
                lineSpacing: 8
            }
        ).setOrigin(0.5).setAlpha(0.8);

        const howToPlay = this.add.text(width / 2, 360,
            'HOW TO PLAY\n' +
            '→ MOVE  ↑ JUMP\n' +
            'WALK TO A MENTOR TO START A QUIZ\n' +
            'ANSWER BRIEFS TO ADVANCE LEVELS',
            {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '8px',
                color: '#14b8a6',
                align: 'center',
                lineSpacing: 6
            }
        ).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: howToPlay,
            alpha: 1,
            duration: 1200,
            delay: 800,
            ease: 'Power2'
        });

        // Animate story text
        this.tweens.add({
            targets: storyText,
            alpha: { from: 0, to: 0.8 },
            duration: 2000,
            ease: 'Power2'
        });

        // Menu buttons
        const buttonY = 450;
        const buttonSpacing = 70;

        if (this.hasSaveData) {
            this.continueButton = this.createMenuButton(width / 2, buttonY, 'CONTINUE', () => {
                this.startGame(true);
            });

            this.startButton = this.createMenuButton(width / 2, buttonY + buttonSpacing, 'NEW GAME', () => {
                this.startGame(false);
            });

            this.codexButton = this.createMenuButton(width / 2, buttonY + buttonSpacing * 2, 'CODEX', () => {
                EventBus.emit('open-codex');
            });
        } else {
            this.startButton = this.createMenuButton(width / 2, buttonY, 'START QUEST', () => {
                this.startGame(false);
            });

            this.codexButton = this.createMenuButton(width / 2, buttonY + buttonSpacing, 'CODEX', () => {
                EventBus.emit('open-codex');
            });
        }

        // Version and credits
        this.add.text(width / 2, height - 40, 'v1.0 | Build Legendary Campaigns', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '8px',
            color: '#0f172a'
        }).setOrigin(0.5);

        // Decorative elements
        this.createDecorativeElements(width, height);

        EventBus.emit('current-scene-ready', this);
    }

    createAnimatedGrid(width: number, height: number) {
        this.gridGraphics = this.add.graphics();
        this.gridGraphics.fillStyle(0xffffff, 0.95);

        const cloud1 = this.add.rectangle(200, 120, 200, 60, 0xffffff, 0.95);
        const cloud2 = this.add.rectangle(width - 200, 180, 180, 50, 0xffffff, 0.9);

        this.tweens.add({
            targets: cloud1,
            x: width + 200,
            duration: 18000,
            repeat: -1,
            ease: 'Linear'
        });

        this.tweens.add({
            targets: cloud2,
            x: -200,
            duration: 22000,
            repeat: -1,
            ease: 'Linear'
        });
    }

    createParticleEffects(width: number, height: number) {
        // Floating coins
        this.particles = this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: width },
            y: height - 80,
            lifespan: 4000,
            speedY: { min: -20, max: -60 },
            speedX: { min: -10, max: 10 },
            scale: { start: 0.6, end: 0 },
            alpha: { start: 0.8, end: 0 },
            tint: [0xfbd000, 0xffe135],
            frequency: 300,
            blendMode: 'NORMAL'
        });
    }

    createMenuButton(x: number, y: number, text: string, callback: () => void): GameObjects.Container {
        const container = this.add.container(x, y);

        // Button background
        const bg = this.add.graphics();
        bg.fillStyle(0x14b8a6, 1);
        bg.fillRoundedRect(-150, -30, 300, 60, 6);
        bg.lineStyle(3, 0xffffff, 1);
        bg.strokeRoundedRect(-150, -30, 300, 60, 6);

        // Button text
        const buttonText = this.add.text(0, 0, text, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#ffffff'
        }).setOrigin(0.5);

        container.add([bg, buttonText]);
        container.setSize(300, 60);
        container.setInteractive({ useHandCursor: true });

        // Hover effects
        container.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0x0f766e, 1);
            bg.fillRoundedRect(-150, -30, 300, 60, 6);
            bg.lineStyle(3, 0xffffff, 1);
            bg.strokeRoundedRect(-150, -30, 300, 60, 6);
            buttonText.setColor('#ffffff');
            this.tweens.add({
                targets: container,
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 100
            });
        });

        container.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x14b8a6, 1);
            bg.fillRoundedRect(-150, -30, 300, 60, 6);
            bg.lineStyle(3, 0xffffff, 1);
            bg.strokeRoundedRect(-150, -30, 300, 60, 6);
            buttonText.setColor('#ffffff');
            this.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        container.on('pointerdown', () => {
            this.tweens.add({
                targets: container,
                scaleX: 0.95,
                scaleY: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: callback
            });
        });

        // Entrance animation
        container.setAlpha(0);
        container.setScale(0.8);
        this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 500,
            delay: 500 + (y - 450) * 2,
            ease: 'Back.easeOut'
        });

        return container;
    }

    createDecorativeElements(width: number, height: number) {
        // Corner decorations
        const corners = [
            { x: 30, y: 30, rot: 0 },
            { x: width - 30, y: 30, rot: Math.PI / 2 },
            { x: width - 30, y: height - 30, rot: Math.PI },
            { x: 30, y: height - 30, rot: -Math.PI / 2 }
        ];

        corners.forEach(corner => {
            const deco = this.add.graphics();
            deco.lineStyle(2, 0xff00ff, 0.6);
            deco.lineBetween(0, 0, 40, 0);
            deco.lineBetween(0, 0, 0, 40);
            deco.setPosition(corner.x, corner.y);
            deco.setRotation(corner.rot);
        });

        // Side decorations - data flow indicators
        for (let i = 0; i < 3; i++) {
            const indicator = this.add.text(width - 20, 200 + i * 30, '>>>', {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '10px',
                color: '#ffffff'
            }).setOrigin(1, 0.5).setAlpha(0.5);

            this.tweens.add({
                targets: indicator,
                alpha: { from: 0.2, to: 0.8 },
                duration: 500,
                delay: i * 200,
                yoyo: true,
                repeat: -1
            });
        }
    }

    checkForSaveData(): boolean {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('adtech_quest_save') !== null;
        }
        return false;
    }

    startGame(continueGame: boolean) {
        if (!continueGame) {
            // Clear save data for new game
            if (typeof window !== 'undefined') {
                localStorage.removeItem('adtech_quest_save');
            }
        }
        
        EventBus.emit('game-started', { continueGame });
        this.scene.start('WorldMap');
    }

    changeScene() {
        this.scene.start('WorldMap');
    }
}
