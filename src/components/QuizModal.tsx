import React, { useState, useEffect, useCallback } from 'react';
import { Question, getRandomQuestion, glossaryTerms, GlossaryTerm } from '../data/questions';
import { 
    PlayerProgress, 
    INITIAL_STATE, 
    saveGame, 
    loadGame, 
    getRankFromXP,
    LEVELS
} from '../data/gameState';
import { EventBus } from '../game/EventBus';

// 8bitcn Components
import { Button } from '@/components/ui/8bit/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/8bit/card';
import { Badge } from '@/components/ui/8bit/badge';
import { Progress } from '@/components/ui/8bit/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/8bit/dialog';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/8bit/alert';

interface QuizModalProps {
    isOpen: boolean;
    onClose: () => void;
    level: number;
    isBoss?: boolean;
    timeLimit?: number;
}

export const QuizModal: React.FC<QuizModalProps> = ({ 
    isOpen, 
    onClose, 
    level, 
    isBoss = false,
    timeLimit 
}) => {
    const [question, setQuestion] = useState<Question | null>(null);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [timeLeft, setTimeLeft] = useState(timeLimit || 0);
    const [answeredIds, setAnsweredIds] = useState<string[]>([]);
    const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(INITIAL_STATE);

    // Load player progress
    useEffect(() => {
        const saved = loadGame();
        if (saved) {
            setPlayerProgress(saved);
        }
    }, []);

    // Get new question when modal opens
    useEffect(() => {
        if (isOpen && !question) {
            let newQuestion = getRandomQuestion(level, answeredIds);
            
            // Fallback: If ran out of unique questions, allow repeats
            if (!newQuestion) {
                newQuestion = getRandomQuestion(level, []);
            }

            setQuestion(newQuestion);
            setSelectedAnswer(null);
            setShowResult(false);
            setTimeLeft(timeLimit || (newQuestion?.timeLimit || 0));
        }
        
        // Clear question when closed
        if (!isOpen) {
            setQuestion(null);
        }
    }, [isOpen, level, timeLimit]); // Removed answeredIds from dependencies to prevent auto-refresh

    // Timer for timed questions
    useEffect(() => {
        if (!isOpen || !timeLeft || showResult) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    handleSubmit(-1);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, timeLeft, showResult]);

    const handleSubmit = useCallback((answerIndex: number) => {
        if (!question || showResult) return;

        const correct = answerIndex === question.correctAnswer;
        setIsCorrect(correct);
        setSelectedAnswer(answerIndex);
        setShowResult(true);
        setAnsweredIds(prev => [...prev, question.id]);

        // Update player progress
        const xpEarned = correct ? question.xpReward : 0;
        const newProgress: PlayerProgress = {
            ...playerProgress,
            xp: playerProgress.xp + xpEarned,
            questionsAnswered: playerProgress.questionsAnswered + 1,
            correctAnswers: correct ? playerProgress.correctAnswers + 1 : playerProgress.correctAnswers,
            currentStreak: correct ? playerProgress.currentStreak + 1 : 0,
            bestStreak: correct 
                ? Math.max(playerProgress.bestStreak, playerProgress.currentStreak + 1)
                : playerProgress.bestStreak,
            rank: getRankFromXP(playerProgress.xp + xpEarned)
        };

        // Unlock glossary term related to the question
        const relatedTerm = glossaryTerms.find(t => 
            t.category === question.category && !newProgress.unlockedGlossary.includes(t.id)
        );
        if (relatedTerm && correct) {
            newProgress.unlockedGlossary = [...newProgress.unlockedGlossary, relatedTerm.id];
        }

        setPlayerProgress(newProgress);
        saveGame(newProgress);

        // Emit result to Phaser
        EventBus.emit('quiz-answer', { correct, xpEarned });
    }, [question, showResult, playerProgress]);

    const handleContinue = () => {
        onClose();
    };

    if (!isOpen || !question) return null;

    const timerPercent = timeLimit ? (timeLeft / timeLimit) * 100 : 0;

    // Get option button style based on state
    const getOptionStyle = (index: number) => {
        if (showResult) {
            if (index === question.correctAnswer) {
                return 'bg-[#43B047] border-white hover:bg-[#43B047]';
            }
            if (index === selectedAnswer && index !== question.correctAnswer) {
                return 'bg-[#E52521] border-white hover:bg-[#E52521]';
            }
            return 'bg-[#8B4513]/50 border-[#5a2d0a]';
        }
        return 'bg-[#8B4513] border-white hover:bg-[#a0522d] hover:translate-y-[-2px]';
    };

    const optionLabels = ['A', 'B', 'C', 'D'];

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center">
            {/* Backdrop with Mario underground theme */}
            <div 
                className="absolute inset-0 bg-black/90"
                style={{
                    backgroundImage: `
                        repeating-linear-gradient(
                            90deg,
                            #1a1a2e 0px,
                            #1a1a2e 30px,
                            #151525 30px,
                            #151525 32px
                        ),
                        repeating-linear-gradient(
                            0deg,
                            #1a1a2e 0px,
                            #1a1a2e 14px,
                            #151525 14px,
                            #151525 16px
                        )
                    `,
                    backgroundSize: '64px 32px'
                }}
            />

            {/* Main Modal Card */}
            <Card className={`relative z-10 w-[95%] max-w-[900px] max-h-[90vh] overflow-y-auto
                ${isBoss 
                    ? 'bg-gradient-to-b from-[#4a1010] to-[#2a0808] border-[#E52521]' 
                    : 'bg-gradient-to-b from-[#2a2a4a] to-[#1a1a2e] border-[#F8B800]'
                }
                border-[6px] shadow-[8px_8px_0_rgba(0,0,0,0.5)]
            `}>
                <CardHeader className="pb-2">
                    {/* Header Badges */}
                    <div className="flex flex-wrap gap-3 mb-4">
                        <Badge 
                            className={`text-[8px] px-3 py-2 ${
                                isBoss 
                                    ? 'bg-[#E52521] text-white border-white' 
                                    : 'bg-[#F8B800] text-[#8B4513] border-white'
                            }`}
                        >
                            {isBoss ? '👾 BOSS' : `⭐ WORLD ${level}`}
                        </Badge>
                        <Badge className="text-[8px] px-3 py-2 bg-[#049CD8] text-white border-white">
                            {question.category.toUpperCase()}
                        </Badge>
                        <Badge 
                            className={`text-[8px] px-3 py-2 border-white ${
                                question.difficulty === 'easy' 
                                    ? 'bg-[#43B047] text-white' 
                                    : question.difficulty === 'medium' 
                                        ? 'bg-[#F5A623] text-[#8B4513]' 
                                        : 'bg-[#E52521] text-white'
                            }`}
                        >
                            {question.difficulty === 'easy' ? '🍄' : question.difficulty === 'medium' ? '🔥' : '⭐'} {question.difficulty.toUpperCase()}
                        </Badge>
                    </div>

                    {/* Timer Progress Bar */}
                    {timeLimit && !showResult && (
                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[8px] text-white retro">⏱️ TIME</span>
                                <span 
                                    className={`text-[10px] retro ${
                                        timeLeft <= 5 ? 'text-[#E52521] animate-blink' : 
                                        timeLeft <= 10 ? 'text-[#F5A623]' : 'text-[#43B047]'
                                    }`}
                                >
                                    {timeLeft}s
                                </span>
                            </div>
                            <Progress 
                                value={timerPercent} 
                                variant="retro"
                                className="h-4"
                                progressBg={
                                    timeLeft <= 5 ? 'bg-[#E52521]' : 
                                    timeLeft <= 10 ? 'bg-[#F5A623]' : 'bg-[#43B047]'
                                }
                            />
                        </div>
                    )}

                    {/* Campaign Brief Header */}
                    <div 
                        className="p-4 mb-2"
                        style={{
                            background: '#0f172a',
                            border: '4px solid #fff',
                            boxShadow: 'inset 4px 4px 0 rgba(255,255,255,0.2), inset -4px -4px 0 rgba(0,0,0,0.3), 4px 4px 0 rgba(0,0,0,0.4)'
                        }}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] text-white retro">📣 CAMPAIGN BRIEF</span>
                            <span className="text-[10px] text-[#14b8a6] retro">AUDIENCE INSIGHT</span>
                        </div>
                    </div>
                </CardHeader>

                <CardContent>
                    {/* Question Text */}
                    <div className="mb-6 p-4 bg-[#1a1a2e] border-4 border-[#8B4513]" style={{
                        boxShadow: 'inset 2px 2px 0 rgba(0,0,0,0.5)'
                    }}>
                        <h2 className="text-[12px] leading-relaxed text-white retro">
                            {question.question}
                        </h2>
                    </div>

                    {/* Answer Options - Mario Brick Style */}
                    <div className="flex flex-col gap-3 mb-6">
                        {question.options.map((option, index) => (
                            <Button
                                key={index}
                                onClick={() => !showResult && handleSubmit(index)}
                                disabled={showResult}
                                className={`
                                    w-full py-4 px-4 text-left flex items-center gap-4
                                    border-4 transition-all duration-100
                                    ${getOptionStyle(index)}
                                    ${showResult ? 'cursor-default' : 'cursor-pointer active:translate-y-[2px]'}
                                `}
                                style={{
                                    boxShadow: showResult 
                                        ? '2px 2px 0 rgba(0,0,0,0.5)' 
                                        : '4px 4px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.2)'
                                }}
                            >
                                {/* Option Letter Block */}
                                <div 
                                    className="w-10 h-10 flex items-center justify-center bg-[#F8B800] border-2 border-white text-[#8B4513] text-[12px] retro flex-shrink-0"
                                    style={{
                                        boxShadow: 'inset 2px 2px 0 rgba(255,255,255,0.4)'
                                    }}
                                >
                                    {optionLabels[index]}
                                </div>
                                
                                {/* Option Text */}
                                <span className="text-[10px] text-white retro flex-1">
                                    {option}
                                </span>

                                {/* Result Icons */}
                                {showResult && index === question.correctAnswer && (
                                    <span className="text-[20px] animate-powerup">✓</span>
                                )}
                                {showResult && index === selectedAnswer && index !== question.correctAnswer && (
                                    <span className="text-[20px]">✗</span>
                                )}
                            </Button>
                        ))}
                    </div>

                    {/* Result Alert */}
                    {showResult && (
                        <Alert 
                            className={`mb-4 ${
                                isCorrect 
                                    ? 'bg-[#43B047]/20 border-[#43B047]' 
                                    : 'bg-[#E52521]/20 border-[#E52521]'
                            }`}
                            variant={isCorrect ? 'default' : 'destructive'}
                        >
                            <AlertTitle className="text-[14px] mb-3 retro">
                                {isCorrect ? (
                                    <span className="text-[#43B047]">
                                        🍄 POWER UP! CORRECT!
                                    </span>
                                ) : (
                                    <span className="text-[#E52521]">
                                        💀 GAME OVER... WRONG!
                                    </span>
                                )}
                            </AlertTitle>
                            <AlertDescription className="text-[9px] leading-relaxed text-white/80 retro mb-4">
                                {question.explanation}
                            </AlertDescription>
                            
                            {isCorrect && (
                                <div className="inline-block px-4 py-2 bg-[#FFD700] border-4 border-white text-[#8B4513] animate-coin mb-4"
                                    style={{
                                        boxShadow: '4px 4px 0 rgba(0,0,0,0.4)'
                                    }}
                                >
                                    <span className="text-[12px] retro">🪙 +{question.xpReward} COINS</span>
                                </div>
                            )}

                            <Button 
                                onClick={handleContinue}
                                className="w-full py-3 bg-[#43B047] border-4 border-white text-white hover:bg-[#52c956] text-[10px]"
                                style={{
                                    boxShadow: '4px 4px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.3)'
                                }}
                            >
                                🎮 CONTINUE
                            </Button>
                        </Alert>
                    )}
                </CardContent>

                {/* Footer Stats - Mario Style HUD */}
                <CardFooter className="flex justify-between items-center pt-4 border-t-4 border-[#8B4513]">
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] text-[#E52521] retro">🏆</span>
                        <span className="text-[8px] text-white retro">{playerProgress.rank}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] text-[#FFD700] retro">🪙</span>
                        <span className="text-[8px] text-white retro">{playerProgress.xp}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] text-[#F5A623] retro">🔥</span>
                        <span className="text-[8px] text-white retro">{playerProgress.currentStreak}x</span>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

// Codex/Glossary Component - Mario Style Encyclopedia
interface CodexProps {
    isOpen: boolean;
    onClose: () => void;
}

export const Codex: React.FC<CodexProps> = ({ isOpen, onClose }) => {
    const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(INITIAL_STATE);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);

    useEffect(() => {
        const saved = loadGame();
        if (saved) {
            setPlayerProgress(saved);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const categories = ['all', 'basics', 'ssp', 'dsp', 'rtb', 'boss'];
    const categoryNames: Record<string, string> = {
        all: '🌍 ALL',
        basics: '🍄 BASICS',
        ssp: '🏰 SSP',
        dsp: '⚔️ DSP',
        rtb: '⚡ RTB',
        boss: '👾 BOSS'
    };

    const filteredTerms = glossaryTerms.filter(term => 
        selectedCategory === 'all' || term.category === selectedCategory
    );

    const unlockedCount = glossaryTerms.filter(t => 
        playerProgress.unlockedGlossary.includes(t.id)
    ).length;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center">
            {/* Backdrop - Castle Theme */}
            <div 
                className="absolute inset-0 bg-black/95"
                onClick={onClose}
                style={{
                    backgroundImage: `
                        repeating-linear-gradient(
                            90deg,
                            #2a1a1a 0px,
                            #2a1a1a 30px,
                            #1a0a0a 30px,
                            #1a0a0a 32px
                        ),
                        repeating-linear-gradient(
                            0deg,
                            #2a1a1a 0px,
                            #2a1a1a 14px,
                            #1a0a0a 14px,
                            #1a0a0a 16px
                        )
                    `,
                    backgroundSize: '64px 32px'
                }}
            />

            {/* Codex Modal */}
            <Card className="relative z-10 w-[95%] max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col
                bg-gradient-to-b from-[#4a2a2a] to-[#2a1a1a] border-[6px] border-[#E52521]
                shadow-[8px_8px_0_rgba(0,0,0,0.5)]"
            >
                <CardHeader className="relative text-center pb-4 border-b-4 border-[#8B4513]">
                    <CardTitle className="text-[16px] text-[#FFD700] retro flex items-center justify-center gap-3">
                        <span className="text-[24px]">📖</span>
                        THE CODEX
                        <span className="text-[24px]">📖</span>
                    </CardTitle>
                    <p className="text-[8px] text-white/70 retro mt-2">
                        🗺️ KNOWLEDGE ARCHIVE • {unlockedCount}/{glossaryTerms.length} UNLOCKED
                    </p>
                    
                    {/* Close Button */}
                    <Button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-10 h-10 p-0 bg-[#E52521] border-2 border-white hover:bg-[#ff3333]"
                        style={{
                            boxShadow: '2px 2px 0 rgba(0,0,0,0.5)'
                        }}
                    >
                        <span className="text-[14px]">✕</span>
                    </Button>
                </CardHeader>

                {/* Category Tabs - Pipe Style */}
                <div className="flex flex-wrap gap-2 p-4 justify-center border-b-4 border-[#8B4513]">
                    {categories.map(cat => (
                        <Button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`text-[7px] px-3 py-2 border-4 transition-all
                                ${selectedCategory === cat 
                                    ? 'bg-[#43B047] border-white text-white' 
                                    : 'bg-[#8B4513] border-[#5a2d0a] text-white/70 hover:bg-[#a0522d]'
                                }
                            `}
                            style={{
                                boxShadow: selectedCategory === cat 
                                    ? '4px 4px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.3)' 
                                    : '2px 2px 0 rgba(0,0,0,0.3)'
                            }}
                        >
                            {categoryNames[cat]}
                        </Button>
                    ))}
                </div>

                {/* Terms Grid */}
                <CardContent className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
                        {filteredTerms.map(term => {
                            const isUnlocked = playerProgress.unlockedGlossary.includes(term.id);
                            return (
                                <div
                                    key={term.id}
                                    onClick={() => isUnlocked && setSelectedTerm(term)}
                                    className={`p-4 min-h-[100px] flex flex-col items-center justify-center text-center
                                        border-4 transition-all cursor-pointer
                                        ${isUnlocked 
                                            ? 'bg-[#F8B800] border-white hover:translate-y-[-4px] animate-question' 
                                            : 'bg-[#333] border-[#555] cursor-default'
                                        }
                                    `}
                                    style={{
                                        boxShadow: isUnlocked 
                                            ? '4px 4px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.3)' 
                                            : '2px 2px 0 rgba(0,0,0,0.3)'
                                    }}
                                >
                                    {isUnlocked ? (
                                        <>
                                            <span className="text-[20px] mb-2">❓</span>
                                            <h3 className="text-[8px] text-[#8B4513] retro mb-2">{term.term}</h3>
                                            <Badge className="text-[6px] px-2 py-1 bg-[#8B4513] text-white border-[#5a2d0a]">
                                                {term.category.toUpperCase()}
                                            </Badge>
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-[28px] mb-2 opacity-30">🔒</span>
                                            <p className="text-[6px] text-white/40 retro">
                                                ANSWER QUESTIONS TO UNLOCK
                                            </p>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Term Detail Popup */}
                    {selectedTerm && (
                        <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4">
                            <div 
                                className="absolute inset-0 bg-black/80" 
                                onClick={() => setSelectedTerm(null)}
                            />
                            <Card className="relative z-10 max-w-[500px] w-full p-6
                                bg-gradient-to-b from-[#049CD8] to-[#026a9a] border-[6px] border-white
                                shadow-[8px_8px_0_rgba(0,0,0,0.5)]"
                            >
                                <Button
                                    onClick={() => setSelectedTerm(null)}
                                    className="absolute top-3 right-3 w-8 h-8 p-0 bg-[#E52521] border-2 border-white hover:bg-[#ff3333]"
                                >
                                    <span className="text-[12px]">✕</span>
                                </Button>
                                
                                <div className="text-center mb-4">
                                    <span className="text-[32px] block mb-2">📚</span>
                                    <h2 className="text-[14px] text-white retro mb-2">{selectedTerm.term}</h2>
                                    <Badge className="text-[7px] px-3 py-1 bg-[#E52521] text-white border-white">
                                        {selectedTerm.category.toUpperCase()}
                                    </Badge>
                                </div>
                                
                                <div className="p-4 bg-[#1a1a2e] border-4 border-[#8B4513]">
                                    <p className="text-[9px] text-white/90 retro leading-relaxed">
                                        {selectedTerm.definition}
                                    </p>
                                </div>
                            </Card>
                        </div>
                    )}
                </CardContent>

                {/* Footer Stats */}
                <CardFooter className="flex justify-around items-center p-4 border-t-4 border-[#8B4513] bg-[#1a0a0a]">
                    <div className="text-center">
                        <span className="text-[6px] text-white/50 block retro">RANK</span>
                        <span className="text-[10px] text-[#E52521] retro">{playerProgress.rank}</span>
                    </div>
                    <div className="text-center">
                        <span className="text-[6px] text-white/50 block retro">COINS</span>
                        <span className="text-[10px] text-[#FFD700] retro">🪙 {playerProgress.xp}</span>
                    </div>
                    <div className="text-center">
                        <span className="text-[6px] text-white/50 block retro">ACCURACY</span>
                        <span className="text-[10px] text-[#43B047] retro">
                            {playerProgress.questionsAnswered > 0 
                                ? Math.round((playerProgress.correctAnswers / playerProgress.questionsAnswered) * 100)
                                : 0}%
                        </span>
                    </div>
                    <div className="text-center">
                        <span className="text-[6px] text-white/50 block retro">BEST STREAK</span>
                        <span className="text-[10px] text-[#F5A623] retro">🔥 {playerProgress.bestStreak}</span>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default QuizModal;
