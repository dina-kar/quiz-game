import { EventBus } from '../EventBus';
import { Scene, GameObjects } from 'phaser';

interface GameOverData {
    victory?: boolean;
}

export class GameOver extends Scene {
    private victory: boolean = false;

    constructor() {
        super('GameOver');
    }

    init(data: GameOverData) {
        this.victory = data?.victory || false;
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background
        this.cameras.main.setBackgroundColor(this.victory ? 0x0a1a0a : 0x1a0a0a);

        // Grid
        const graphics = this.add.graphics();
        const gridColor = this.victory ? 0x00ff88 : 0xff4444;
        graphics.lineStyle(1, gridColor, 0.05);
        for (let x = 0; x < width; x += 40) {
            graphics.lineBetween(x, 0, x, height);
        }
        for (let y = 0; y < height; y += 40) {
            graphics.lineBetween(0, y, width, y);
        }

        if (this.victory) {
            this.createVictoryScreen(width, height);
        } else {
            this.createGameOverScreen(width, height);
        }

        EventBus.emit('current-scene-ready', this);
    }

    createVictoryScreen(width: number, height: number) {
        // Trophy animation
        const trophy = this.add.text(width / 2, 150, '🏆', {
            fontSize: '120px'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: trophy,
            y: 140,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Victory title
        const title = this.add.text(width / 2, 280, 'PROGRAMMATIC ARCHITECT', {
            fontFamily: '"Courier New", monospace',
            fontSize: '36px',
            color: '#ffff00',
            shadow: { offsetX: 0, offsetY: 0, color: '#ffff00', blur: 20, fill: true }
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(width / 2, 330, 'You have mastered the Programmatic Kingdom!', {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            color: '#00ff88'
        }).setOrigin(0.5);

        // Story conclusion
        const conclusion = this.add.text(width / 2, 420, 
            'The Walled Garden has been breached.\n' +
            'The Golden Creative reached the Ultimate User.\n' +
            'The Bid Stream flows free once more.\n\n' +
            'You are now a true AdTech Hero!',
            {
                fontFamily: '"Courier New", monospace',
                fontSize: '14px',
                color: '#ffffff',
                align: 'center',
                lineSpacing: 8
            }
        ).setOrigin(0.5).setAlpha(0.8);

        // Buttons
        this.createMenuButton(width / 2, 550, 'PLAY AGAIN', () => {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('adtech_quest_save');
            }
            this.scene.start('MainMenu');
        });

        this.createMenuButton(width / 2, 620, 'VIEW CODEX', () => {
            EventBus.emit('open-codex');
        });

        // Celebration particles
        this.add.particles(width / 2, 0, 'particle', {
            x: { min: -width / 2, max: width / 2 },
            lifespan: 4000,
            speedY: { min: 50, max: 100 },
            speedX: { min: -50, max: 50 },
            scale: { start: 0.6, end: 0 },
            tint: [0xffff00, 0x00ff88, 0x00ffff, 0xff00ff],
            frequency: 100,
            blendMode: 'ADD'
        });
    }

    createGameOverScreen(width: number, height: number) {
        // Glitch effect title
        const title = this.add.text(width / 2, 200, 'SYSTEM FAILURE', {
            fontFamily: '"Courier New", monospace',
            fontSize: '56px',
            color: '#ff4444',
            shadow: { offsetX: 0, offsetY: 0, color: '#ff4444', blur: 30, fill: true }
        }).setOrigin(0.5);

        // Glitch animation
        this.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => {
                title.setX(width / 2 + Phaser.Math.Between(-3, 3));
            }
        });

        // Error message
        this.add.text(width / 2, 280, 'The bid was rejected...', {
            fontFamily: '"Courier New", monospace',
            fontSize: '20px',
            color: '#888888'
        }).setOrigin(0.5);

        // Error code styling
        const errorBox = this.add.graphics();
        errorBox.fillStyle(0x151530, 0.9);
        errorBox.fillRoundedRect(width / 2 - 200, 320, 400, 120, 8);
        errorBox.lineStyle(2, 0xff4444, 0.5);
        errorBox.strokeRoundedRect(width / 2 - 200, 320, 400, 120, 8);

        this.add.text(width / 2, 380, 
            'ERROR 408: Bid Timeout\n' +
            'The auction completed without you.\n' +
            'Try again, AdOps Knight!',
            {
                fontFamily: '"Courier New", monospace',
                fontSize: '14px',
                color: '#ff4444',
                align: 'center'
            }
        ).setOrigin(0.5);

        // Retry button
        this.createMenuButton(width / 2, 500, 'TRY AGAIN', () => {
            this.scene.start('WorldMap');
        });

        this.createMenuButton(width / 2, 570, 'MAIN MENU', () => {
            this.scene.start('MainMenu');
        });

        // Static noise particles
        this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: width },
            y: { min: 0, max: height },
            lifespan: 200,
            speedX: 0,
            speedY: 0,
            scale: { start: 0.2, end: 0 },
            alpha: { start: 0.3, end: 0 },
            tint: 0xff4444,
            frequency: 50,
            blendMode: 'ADD'
        });
    }

    createMenuButton(x: number, y: number, text: string, callback: () => void): GameObjects.Container {
        const container = this.add.container(x, y);
        const accentColor = this.victory ? 0x00ffff : 0xff4444;

        const bg = this.add.graphics();
        bg.fillStyle(0x151530, 0.9);
        bg.fillRoundedRect(-120, -25, 240, 50, 8);
        bg.lineStyle(2, accentColor, 1);
        bg.strokeRoundedRect(-120, -25, 240, 50, 8);

        const btnText = this.add.text(0, 0, text, {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            color: this.victory ? '#00ffff' : '#ff4444'
        }).setOrigin(0.5);

        container.add([bg, btnText]);
        container.setSize(240, 50);
        container.setInteractive({ useHandCursor: true });

        container.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(accentColor, 0.2);
            bg.fillRoundedRect(-120, -25, 240, 50, 8);
            bg.lineStyle(3, accentColor, 1);
            bg.strokeRoundedRect(-120, -25, 240, 50, 8);
            btnText.setColor('#ffffff');
        });

        container.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x151530, 0.9);
            bg.fillRoundedRect(-120, -25, 240, 50, 8);
            bg.lineStyle(2, accentColor, 1);
            bg.strokeRoundedRect(-120, -25, 240, 50, 8);
            btnText.setColor(this.victory ? '#00ffff' : '#ff4444');
        });

        container.on('pointerdown', callback);

        // Entrance animation
        container.setAlpha(0);
        container.setScale(0.8);
        this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            delay: 500,
            ease: 'Back.easeOut'
        });

        return container;
    }

    changeScene() {
        this.scene.start('MainMenu');
    }
}
