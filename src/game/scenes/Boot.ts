import { Scene } from 'phaser';

export class Boot extends Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        // Load minimal assets for the preloader
        this.load.setPath('assets');
        
        // We'll create graphics programmatically in the preloader
    }

    create() {
        // Set up the neon cyberpunk color palette
        this.registry.set('colors', {
            neonCyan: 0x00ffff,
            neonPink: 0xff00ff,
            neonGreen: 0x00ff88,
            neonYellow: 0xffff00,
            neonOrange: 0xff8800,
            darkBg: 0x0a0a1a,
            darkPanel: 0x151530,
            accent: 0x6366f1
        });

        this.scene.start('Preloader');
    }
}
