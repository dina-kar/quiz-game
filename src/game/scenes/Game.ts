import { EventBus } from '../EventBus';
import { Scene, GameObjects } from 'phaser';
import { LEVELS } from '../../data/gameState';

interface LevelData {
    levelId: number;
    levelName: string;
}

const THEMES = {
    1: { sky: 0xf8fafc, hills: 0x14b8a6, ground: 0xffffff, pipe: 0x14b8a6 }, // Brand Village (Day/Teal)
    2: { sky: 0x2e1065, hills: 0x7c3aed, ground: 0xddd6fe, pipe: 0x8b5cf6 }, // Audience Grove (Purple/Night)
    3: { sky: 0x450a0a, hills: 0xb91c1c, ground: 0xfecaca, pipe: 0xea580c }, // Creative Forge (Red/Lava)
    4: { sky: 0x0c4a6e, hills: 0x0ea5e9, ground: 0xe0f2fe, pipe: 0x38bdf8 }, // Channel Summit (Blue/Ice)
    5: { sky: 0x020617, hills: 0x334155, ground: 0x94a3b8, pipe: 0x475569 }  // Launch Citadel (Dark/Metal)
};

const LEVEL_OBJECTS = {
    1: { name: 'BRAND GOAL', texture: 'bid-request', color: 0x14b8a6 },
    2: { name: 'AUDIENCE', texture: 'bid-request', color: 0x8b5cf6 },
    3: { name: 'CREATIVE', texture: 'bid-request', color: 0xea580c },
    4: { name: 'CHANNEL', texture: 'bid-request', color: 0x38bdf8 },
    5: { name: 'LAUNCH PAD', texture: 'bid-request', color: 0x475569 }
};

export class Game extends Scene {
    private levelId: number = 1;
    private levelName: string = "The Publisher's Glade";
    private levelStory: string = "";
    private levelWidth: number = 2200;
    private player!: Phaser.Physics.Arcade.Sprite;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private platforms!: Phaser.Physics.Arcade.StaticGroup;
    private bidRequests!: Phaser.Physics.Arcade.StaticGroup;
    private impressions!: Phaser.Physics.Arcade.StaticGroup;
    private currentTerminal?: Phaser.Physics.Arcade.Sprite;
    private promptText?: GameObjects.Text;
    private isQuizActive: boolean = false;
    private questionsAnswered: number = 0;
    private correctAnswers: number = 0;
    private questionsNeeded: number = 4;
    private hudContainer!: GameObjects.Container;
    private progressText!: GameObjects.Text;
    private levelComplete: boolean = false;

    constructor() {
        super('Game');
    }

    init(data: LevelData) {
        this.levelId = data?.levelId || 1;
        const levelInfo = LEVELS.find((l) => l.id === this.levelId) || LEVELS[0];
        this.levelName = levelInfo.name;
        this.levelStory = levelInfo.story;
        
        this.questionsAnswered = 0;
        this.correctAnswers = 0;
        this.levelComplete = false;
        this.questionsNeeded = this.levelId === 5 ? 5 : 4; // Boss needs 5
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.levelWidth = Math.max(width * 2, 2200);
        this.physics.world.setBounds(0, 0, this.levelWidth, height);
        this.cameras.main.setBounds(0, 0, this.levelWidth, height);

        // Background based on level
        this.createLevelBackground(this.levelWidth, height);

        // Create level environment
        this.createEnvironment(this.levelWidth, height);

        // Create Bid Requests (quiz triggers)
        this.createBidRequests(height);

        // Create Impressions
        this.createImpressions(this.levelWidth, height);

        // Create player
        this.createPlayer(width, height);

        // Create HUD
        this.createHUD(width);

        // Level intro animation
        this.showLevelIntro(width, height);

        // Listen for quiz results from React
        EventBus.off('quiz-answer', this.handleQuizAnswer, this); // Clean up old listeners
        EventBus.on('quiz-answer', this.handleQuizAnswer, this);

        EventBus.emit('current-scene-ready', this);
    }

    createLevelBackground(width: number, height: number) {
        const theme = THEMES[this.levelId as keyof typeof THEMES] || THEMES[1];
        this.cameras.main.setBackgroundColor(theme.sky);

        // Clouds
        const clouds = this.add.graphics();
        clouds.fillStyle(0xffffff, 0.95); // Clouds always white-ish
        for (let i = 0; i < 8; i++) {
            const cx = 120 + i * 260;
            const cy = 120 + (i % 2) * 40;
            clouds.fillRoundedRect(cx, cy, 160, 50, 20);
            clouds.fillRoundedRect(cx + 30, cy - 20, 140, 50, 20);
        }

        // Hills
        const hills = this.add.graphics();
        hills.fillStyle(theme.hills, 1);
        for (let i = 0; i < 6; i++) {
            const hx = i * 380 - 60;
            hills.fillCircle(hx + 160, height - 120, 180);
        }
        hills.setAlpha(0.9);
    }

    createEnvironment(width: number, height: number) {
        this.platforms = this.physics.add.staticGroup();
        const theme = THEMES[this.levelId as keyof typeof THEMES] || THEMES[1];

        // Ground tiles
        for (let x = 0; x < width; x += 64) {
            const tile = this.platforms.create(x, height - 64, 'ground');
            tile.setOrigin(0, 0).refreshBody();
            tile.setTint(theme.ground);
        }

        // Pipes
        const pipePositions = [
            { x: 520, y: height - 96 },
            { x: 1020, y: height - 96 },
            { x: 1640, y: height - 96 }
        ];
        pipePositions.forEach((pos) => {
            const pipe = this.platforms.create(pos.x, pos.y, 'pipe');
            pipe.setOrigin(0, 0).refreshBody();
            pipe.setTint(theme.pipe);
        });
    }

    createPlayer(width: number, height: number) {
        this.player = this.physics.add.sprite(120, height - 140, 'knight-idle');
        this.player.setScale(2);
        this.player.setCollideWorldBounds(true);
        this.player.setGravityY(700);
        this.player.setDragX(1200);
        this.player.setMaxVelocity(220, 600);

        this.cursors = this.input.keyboard?.createCursorKeys()!;

        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.overlap(this.player, this.bidRequests, this.handleBidRequestOverlap as any, undefined, this);
        this.physics.add.overlap(this.player, this.impressions, this.handleImpressionOverlap as any, undefined, this);

        this.anims.create({
            key: 'knight-walk',
            frames: [
                { key: 'knight-walk-1' },
                { key: 'knight-walk-2' },
                { key: 'knight-walk-3' },
                { key: 'knight-walk-2' }
            ],
            frameRate: 10,
            repeat: -1
        });

        this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    }

    createBidRequests(height: number) {
        this.bidRequests = this.physics.add.staticGroup();
        const levelObj = LEVEL_OBJECTS[this.levelId as keyof typeof LEVEL_OBJECTS] || LEVEL_OBJECTS[1];

        const positions = [
            { x: 300, y: height - 96 },
            { x: 660, y: height - 96 },
            { x: 1040, y: height - 96 },
            { x: 1380, y: height - 96 },
            { x: 1760, y: height - 96 }
        ];

        for (let i = 0; i < this.questionsNeeded; i++) {
            const pos = positions[i % positions.length];
            const block = this.bidRequests.create(pos.x, pos.y, levelObj.texture);
            block.setOrigin(0.5, 0.5).refreshBody();
            block.body.setSize(50, 50, true);
            block.setData('questionIndex', i);
            block.setData('active', true);
            block.setTint(levelObj.color);

            const label = this.add.text(pos.x, pos.y - 36, levelObj.name, {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '8px',
                color: '#ffffff',
                backgroundColor: '#0f172a',
                padding: { x: 4, y: 2 }
            }).setOrigin(0.5);

            this.tweens.add({
                targets: label,
                y: pos.y - 42,
                duration: 700,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }

    }

    createImpressions(width: number, height: number) {
        this.impressions = this.physics.add.staticGroup();

        // Add some random impressions
        const spacing = 150;
        const startX = 300;
        const count = Math.floor((width - 400) / spacing);
        
        for (let i = 0; i < count; i++) {
            const x = startX + i * spacing;
            const y = height - (Phaser.Math.Between(2, 4) * 50); 
            
            if ( Phaser.Math.Between(0, 100) > 40 ) {
                 const imp = this.impressions.create(x, y, 'impression');
                 imp.body.setSize(32, 32);
                 imp.setOffset(0, 0); 
                 
                 // Float animation
                 this.tweens.add({
                     targets: imp,
                     y: y - 10,
                     duration: 1500,
                     yoyo: true,
                     repeat: -1,
                     ease: 'Sine.easeInOut',
                     delay: Math.random() * 1000
                 });
            }
        }
    }

    handleImpressionOverlap = (_player: Phaser.GameObjects.GameObject, imp: Phaser.GameObjects.GameObject) => {
        const impSprite = imp as Phaser.Physics.Arcade.Sprite;
        impSprite.disableBody(true, true);

        // Sound effect (visual)
        const x = impSprite.x;
        const y = impSprite.y;
        
        const scoreText = this.add.text(x, y - 20, '+50 IMP', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#049CD8'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: scoreText,
            y: y - 50,
            alpha: 0,
            duration: 800,
            onComplete: () => scoreText.destroy()
        });

        EventBus.emit('coin-collected');
    }

    handleBidRequestOverlap = (_player: Phaser.GameObjects.GameObject, block: Phaser.GameObjects.GameObject) => {
        const bidBlock = block as Phaser.Physics.Arcade.Sprite;
        if (this.isQuizActive || !bidBlock.getData('active')) {
            return;
        }

        this.activateTerminal(bidBlock);
    };

    activateTerminal(block: Phaser.Physics.Arcade.Sprite) {
        block.setData('active', false);
        block.setTexture('bid-request-done');
        block.body!.enable = false;

        this.isQuizActive = true;
        this.physics.pause();

        this.triggerQuestion(block.getData('questionIndex'));
    }

    createHUD(width: number) {
        this.hudContainer = this.add.container(0, 0);

        // Level name banner
        const banner = this.add.graphics();
        banner.fillStyle(0x0f172a, 0.9);
        banner.fillRoundedRect(width / 2 - 220, 10, 440, 54, 6);
        banner.lineStyle(3, 0xffffff, 1);
        banner.strokeRoundedRect(width / 2 - 220, 10, 440, 54, 6);
        this.hudContainer.add(banner);

        const levelLabel = this.add.text(width / 2, 26, `CAMPAIGN ${this.levelId}-1`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#14b8a6'
        }).setOrigin(0.5);
        this.hudContainer.add(levelLabel);

        const levelName = this.add.text(width / 2, 46, this.levelName.toUpperCase(), {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0.5);
        this.hudContainer.add(levelName);

        // Progress indicator
        const progressBg = this.add.graphics();
        progressBg.fillStyle(0x0f172a, 0.9);
        progressBg.fillRoundedRect(width - 190, 70, 170, 44, 6);
        progressBg.lineStyle(2, 0xffffff, 1);
        progressBg.strokeRoundedRect(width - 190, 70, 170, 44, 6);
        this.hudContainer.add(progressBg);

        this.progressText = this.add.text(width - 105, 92, `${this.questionsAnswered}/${this.questionsNeeded}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#14b8a6'
        }).setOrigin(0.5);
        this.hudContainer.add(this.progressText);

        // Back button
        const backBtn = this.createHUDButton(70, 90, '← BACK', () => {
            EventBus.off('quiz-answer', this.handleQuizAnswer, this);
            this.scene.start('WorldMap');
        });
        this.hudContainer.add(backBtn);

        const levelObj = LEVEL_OBJECTS[this.levelId as keyof typeof LEVEL_OBJECTS] || LEVEL_OBJECTS[1];
        const hint = this.add.text(20, 140, `ARROWS: MOVE / JUMP  |  INTERACT WITH ${levelObj.name}S`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '8px',
            color: '#ffffff'
        });
        hint.setScrollFactor(0);
        this.hudContainer.add(hint);
    }

    createHUDButton(x: number, y: number, text: string, callback: () => void): GameObjects.Container {
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x0f172a, 0.9);
        bg.fillRoundedRect(-56, -18, 112, 36, 4);
        bg.lineStyle(2, 0xffffff, 1);
        bg.strokeRoundedRect(-56, -18, 112, 36, 4);

        const btnText = this.add.text(0, 0, text, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#14b8a6'
        }).setOrigin(0.5);

        container.add([bg, btnText]);
        container.setSize(100, 30);
        container.setInteractive({ useHandCursor: true });

        container.on('pointerdown', callback);

        return container;
    }

    showLevelIntro(width: number, height: number) {
        // Dramatic level intro - Fixed to camera with ScrollFactor(0)
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
        overlay.setScrollFactor(0);
        
        const introText = this.add.text(width / 2, height / 2 - 80, `LEVEL ${this.levelId}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '28px',
            color: '#ffffff'
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        const nameText = this.add.text(width / 2, height / 2 - 30, this.levelName.toUpperCase(), {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '18px',
            color: '#fbd000'
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        const storyText = this.add.text(width / 2, height / 2 + 40, this.levelStory, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#cbd5e1',
            align: 'center',
            wordWrap: { width: width - 100 }
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        const levelObj = LEVEL_OBJECTS[this.levelId as keyof typeof LEVEL_OBJECTS] || LEVEL_OBJECTS[1];
        const missionText = this.add.text(width / 2, height / 2 + 100, `MISSION: ANSWER ${this.questionsNeeded} ${levelObj.name} QUESTIONS`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#4ade80'
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        // Animate intro
        this.tweens.add({
            targets: introText,
            alpha: 1,
            duration: 500,
            delay: 200
        });

        this.tweens.add({
            targets: nameText,
            alpha: 1,
            duration: 500,
            delay: 600
        });

        this.tweens.add({
            targets: storyText,
            alpha: 1,
            duration: 500,
            delay: 1000
        });

        this.tweens.add({
            targets: missionText,
            alpha: 1,
            duration: 500,
            delay: 1500
        });

        // Fade out intro
        this.time.delayedCall(4000, () => {
            this.tweens.add({
                targets: [overlay, introText, nameText, storyText, missionText],
                alpha: 0,
                duration: 800,
                onComplete: () => {
                    overlay.destroy();
                    introText.destroy();
                    nameText.destroy();
                    storyText.destroy();
                    missionText.destroy();
                }
            });
        });
    }

    triggerQuestion(npcIndex: number) {
        if (this.levelComplete) return;

        // Emit event to React to show quiz
        EventBus.emit('trigger-quiz', {
            level: this.levelId,
            npcIndex,
            isBoss: this.levelId === 5,
            timeLimit: this.levelId === 4 ? 15 : undefined // RTB level has timer
        });
    }

    handleQuizAnswer = (data: { correct: boolean; xpEarned: number }) => {
        this.isQuizActive = false;
        this.physics.resume();
        this.questionsAnswered++;
        
        if (data.correct) {
            this.correctAnswers++;
            this.showCorrectFeedback();
        } else {
            this.showIncorrectFeedback();
        }

        // Check for level completion based on total questions answered
        if (this.questionsAnswered >= this.questionsNeeded) {
            this.levelComplete = true;
            this.time.delayedCall(1000, () => {
                this.completeLevelSequence();
            });
        }

        // Update progress display
        this.progressText.setText(`${this.questionsAnswered}/${this.questionsNeeded}`);
    }

    showCorrectFeedback() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Success flash
        const flash = this.add.rectangle(width / 2, height / 2, width, height, 0x00ff88, 0.3);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 500,
            onComplete: () => flash.destroy()
        });

        // Success text
        const successText = this.add.text(width / 2, height / 2, '✓ CORRECT!', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '20px',
            color: '#43b047'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: successText,
            y: height / 2 - 50,
            alpha: 0,
            duration: 1000,
            delay: 500,
            onComplete: () => successText.destroy()
        });

        // Burst particles
        this.add.particles(width / 2, height / 2, 'particle', {
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            lifespan: 800,
            scale: { start: 1, end: 0 },
            tint: 0x00ff88,
            blendMode: 'ADD',
            quantity: 20
        }).explode(20);
    }

    showIncorrectFeedback() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Error flash
        const flash = this.add.rectangle(width / 2, height / 2, width, height, 0xff4444, 0.3);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 500,
            onComplete: () => flash.destroy()
        });

        // Error text
        const errorText = this.add.text(width / 2, height / 2, '✗ INCORRECT', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '18px',
            color: '#e52521'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: errorText,
            y: height / 2 - 50,
            alpha: 0,
            duration: 1000,
            delay: 500,
            onComplete: () => errorText.destroy()
        });

        // Camera shake
        this.cameras.main.shake(200, 0.01);
    }

    completeLevelSequence() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Visual fanfare - Camera Flash
        this.cameras.main.flash(500, 255, 255, 255);

        // Victory overlay - Fixed to camera
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);
        overlay.setScrollFactor(0);

        const victoryText = this.add.text(width / 2, height / 2 - 80, 
            this.levelId === 5 ? '🏆 CAMPAIGN COMPLETE! 🏆' : '⭐ LEVEL COMPLETE! ⭐', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '24px',
            color: '#fbd000',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        const levelObj = LEVEL_OBJECTS[this.levelId as keyof typeof LEVEL_OBJECTS] || LEVEL_OBJECTS[1];
        const statsText = this.add.text(width / 2, height / 2, 
            `${levelObj.name}S: ${this.correctAnswers}/${this.questionsAnswered} CORRECT\nAccuracy: ${Math.round((this.correctAnswers / this.questionsAnswered) * 100)}%`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#ffffff',
            align: 'center',
            lineSpacing: 10
        }).setOrigin(0.5).setAlpha(0).setScrollFactor(0);

        const continueBtn = this.add.text(width / 2, height / 2 + 80, '[ NEXT CAMPAIGN ]', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#049cd8',
            backgroundColor: '#0f172a',
            padding: { x: 10, y: 10 }
        }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true }).setScrollFactor(0);

        // Hover effect for button
        continueBtn.on('pointerover', () => continueBtn.setColor('#38bdf8'));
        continueBtn.on('pointerout', () => continueBtn.setColor('#049cd8'));

        continueBtn.on('pointerdown', () => {
            // Notify React of level completion
            EventBus.emit('level-complete', { 
                levelId: this.levelId,
                correctAnswers: this.correctAnswers,
                totalQuestions: this.questionsAnswered
            });
            EventBus.off('quiz-answer', this.handleQuizAnswer, this);
            
            if (this.levelId === 5) {
                this.scene.start('GameOver', { victory: true });
            } else {
                this.scene.start('WorldMap');
            }
        });

        // Animate victory screen
        this.tweens.add({
            targets: victoryText,
            alpha: 1,
            y: height / 2 - 100,
            duration: 500,
            ease: 'Back.out'
        });

        this.tweens.add({
            targets: statsText,
            alpha: 1,
            duration: 500,
            delay: 300
        });

        this.tweens.add({
            targets: continueBtn,
            alpha: 1,
            duration: 500,
            delay: 600
        });

        // Celebration particles (Global coordinates, need to trick or just ignore scroll for particles as they are fleeting)
        // Actually, we want particles to be visible. If they are in world space, we need to spawn them relative to camera scroll
        const scrollX = this.cameras.main.scrollX;
        
        this.time.addEvent({
            delay: 200,
            repeat: 12,
            callback: () => {
                const x = scrollX + Phaser.Math.Between(100, width - 100);
                const y = Phaser.Math.Between(height/2 - 100, height/2 + 100);
                
                this.add.particles(x, y, 'particle', {
                    speed: { min: 100, max: 250 },
                    angle: { min: 0, max: 360 },
                    lifespan: 1500,
                    scale: { start: 1, end: 0 },
                    tint: [0xffff00, 0x00ff88, 0xff00ff, 0x00ffff],
                    blendMode: 'ADD',
                    quantity: 8
                }).explode(8);
            }
        });
    }

    update() {
        if (!this.cursors || !this.player) return;

        if (this.isQuizActive) {
            this.player.setVelocityX(0);
            return;
        }

        const speed = 200;
        const accel = 900;
        const jumpSpeed = 380;

        if (this.cursors.left?.isDown) {
            this.player.setAccelerationX(-accel);
            this.player.setFlipX(true);
            this.player.anims.play('knight-walk', true);
        } else if (this.cursors.right?.isDown) {
            this.player.setAccelerationX(accel);
            this.player.setFlipX(false);
            this.player.anims.play('knight-walk', true);
        } else {
            this.player.setAccelerationX(0);
            this.player.anims.stop();
            this.player.setTexture('knight-idle');
        }

        if (this.cursors.up?.isDown && this.player.body?.blocked.down) {
            this.player.setVelocityY(-jumpSpeed);
        }

        if (this.currentTerminal && this.promptText) {
            this.promptText.setPosition(this.currentTerminal.x, this.currentTerminal.y - 52);
        }
    }

    changeScene() {
        EventBus.off('quiz-answer', this.handleQuizAnswer, this);
        this.scene.start('GameOver');
    }
}
