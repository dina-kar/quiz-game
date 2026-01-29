import { useRef, useState, useEffect } from 'react';
import { IRefPhaserGame, PhaserGame } from './PhaserGame';
import { QuizModal, Codex } from './components/QuizModal';
import { EventBus } from './game/EventBus';
import { loadGame, saveGame, INITIAL_STATE, getRankFromXP, PlayerProgress, LEVELS } from './data/gameState';

// 8bitcn Components
import { Badge } from '@/components/ui/8bit/badge';
import { Card, CardContent } from '@/components/ui/8bit/card';

function App() {
    const phaserRef = useRef<IRefPhaserGame | null>(null);
    
    // Game state
    const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(INITIAL_STATE);
    
    // UI state
    const [showQuiz, setShowQuiz] = useState(false);
    const [showCodex, setShowCodex] = useState(false);
    const [currentQuizLevel, setCurrentQuizLevel] = useState(1);
    const [isBossLevel, setIsBossLevel] = useState(false);
    const [quizTimeLimit, setQuizTimeLimit] = useState<number | undefined>(undefined);

    // Load saved progress on mount
    useEffect(() => {
        const saved = loadGame();
        if (saved) {
            setPlayerProgress(saved);
        }
    }, []);

    // Event listeners for Phaser -> React communication
    useEffect(() => {
        // Quiz trigger from game
        const handleTriggerQuiz = (data: { level: number; isBoss?: boolean; timeLimit?: number }) => {
            setCurrentQuizLevel(data.level);
            setIsBossLevel(data.isBoss || false);
            setQuizTimeLimit(data.timeLimit);
            setShowQuiz(true);
        };

        // Open codex
        const handleOpenCodex = () => {
            setShowCodex(true);
        };

        // Level completed
        const handleLevelComplete = (data: { levelId: number; correctAnswers: number; totalQuestions: number }) => {
            const saved = loadGame() || INITIAL_STATE;
            const newProgress: PlayerProgress = {
                ...saved,
                level: Math.max(saved.level, data.levelId + 1),
                completedLevels: saved.completedLevels.includes(data.levelId) 
                    ? saved.completedLevels 
                    : [...saved.completedLevels, data.levelId]
            };
            saveGame(newProgress);
            setPlayerProgress(newProgress);
        };

        // Game started
        const handleGameStarted = (data: { continueGame: boolean }) => {
            if (!data.continueGame) {
                setPlayerProgress(INITIAL_STATE);
            }
        };

        // Coin collected
        const handleCoinCollected = () => {
            setPlayerProgress(prev => {
                const newXp = prev.xp + 50; // 50 XP per coin
                const newProgress = {
                    ...prev,
                    xp: newXp,
                    rank: getRankFromXP(newXp)
                };
                saveGame(newProgress);
                return newProgress;
            });
        };

        EventBus.on('trigger-quiz', handleTriggerQuiz);
        EventBus.on('open-codex', handleOpenCodex);
        EventBus.on('level-complete', handleLevelComplete);
        EventBus.on('game-started', handleGameStarted);
        EventBus.on('coin-collected', handleCoinCollected);

        return () => {
            EventBus.off('trigger-quiz', handleTriggerQuiz);
            EventBus.off('open-codex', handleOpenCodex);
            EventBus.off('level-complete', handleLevelComplete);
            EventBus.off('game-started', handleGameStarted);
            EventBus.off('coin-collected', handleCoinCollected);
        };
    }, []);

    const handleQuizClose = () => {
        setShowQuiz(false);
        // Reload progress after quiz
        const saved = loadGame();
        if (saved) {
            setPlayerProgress(saved);
        }
    };

    const handleCodexClose = () => {
        setShowCodex(false);
    };

    // Get current level info
    const currentLevelInfo = LEVELS.find(l => l.id === playerProgress.level) || LEVELS[0];

    return (
        <div id="app" className="dark">
            {/* Phaser Game Container */}
            <PhaserGame ref={phaserRef} currentActiveScene={() => {}} />
            
            {/* Mario-Style HUD Overlay */}
            <div className="fixed top-0 left-0 right-0 z-50 p-3 pointer-events-none"
                style={{
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 80%, transparent 100%)'
                }}
            >
                <div className="flex items-center justify-between max-w-[1200px] mx-auto pointer-events-auto">
                    {/* Left: Rank & World */}
                    <div className="flex items-center gap-3">
                        {/* World/Level Indicator */}
                        <Card className="bg-[#0f172a] border-white shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
                            <CardContent className="px-4 py-2">
                                <span className="text-[6px] text-white/70 block retro">CAMPAIGN</span>
                                <span className="text-[12px] text-white retro">{playerProgress.level}-1</span>
                            </CardContent>
                        </Card>
                        
                        {/* Rank Badge */}
                        <Badge className="px-3 py-2 bg-[#049CD8] text-white border-white text-[7px]">
                            🏆 {playerProgress.rank}
                        </Badge>
                    </div>

                    {/* Right: XP, Streak, Best */}
                    <div className="flex items-center gap-3">
                        {/* Coins (XP) */}
                        <Card className="bg-[#14b8a6] border-white animate-question shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
                            <CardContent className="px-4 py-2">
                                <span className="text-[6px] text-white block retro text-center">BRAND</span>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-[12px] animate-coin">📣</span>
                                    <span className="text-[12px] text-white retro">{playerProgress.xp.toString().padStart(6, '0')}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Fire Flower Streak */}
                        <Card className="bg-[#f59e0b] border-white shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
                            <CardContent className="px-4 py-2">
                                <span className="text-[6px] text-white/70 block retro">MOMENTUM</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-[12px] animate-powerup">⚡</span>
                                    <span className="text-[12px] text-white retro">x{playerProgress.currentStreak}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Best Streak */}
                        <Card className="bg-[#0ea5e9] border-white shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
                            <CardContent className="px-4 py-2">
                                <span className="text-[6px] text-white/70 block retro">BEST</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-[12px]">🏁</span>
                                    <span className="text-[12px] text-white retro">x{playerProgress.bestStreak}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Quiz Modal */}
            <QuizModal
                isOpen={showQuiz}
                onClose={handleQuizClose}
                level={currentQuizLevel}
                isBoss={isBossLevel}
                timeLimit={quizTimeLimit}
            />

            {/* Codex Modal */}
            <Codex
                isOpen={showCodex}
                onClose={handleCodexClose}
            />
        </div>
    );
}

export default App;
