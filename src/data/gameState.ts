// Game State Management for AdTech Quest

export interface PlayerProgress {
  level: number;
  xp: number;
  rank: string;
  questionsAnswered: number;
  correctAnswers: number;
  currentStreak: number;
  bestStreak: number;
  unlockedGlossary: string[];
  inventory: InventoryItem[];
  completedLevels: number[];
  achievements: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  type: 'weapon' | 'armor' | 'tool' | 'collectible';
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface LevelInfo {
  id: number;
  name: string;
  description: string;
  story: string;
  requiredXP: number;
  questionsToPass: number;
  unlocked: boolean;
  completed: boolean;
}

// Rank progression system
export const RANKS = [
  { name: 'Traffic Clerk', minXP: 0 },
  { name: 'Impression Scout', minXP: 500 },
  { name: 'Bid Warrior', minXP: 1500 },
  { name: 'Auction Knight', minXP: 3500 },
  { name: 'Programmatic Champion', minXP: 6000 },
  { name: 'AdOps Sentinel', minXP: 9000 },
  { name: 'Yield Master', minXP: 12500 },
  { name: 'Programmatic Architect', minXP: 17000 }
];

// Level configuration
export const LEVELS: LevelInfo[] = [
  {
    id: 1,
    name: 'The Brand Village',
    description: 'Learn the basics of brand goals, KPIs, and the marketing funnel.',
    story: 'Your journey begins in Brand Village. Align the campaign mission with clear goals and pick the right KPIs to earn trust.',
    requiredXP: 0,
    questionsToPass: 4,
    unlocked: true,
    completed: false
  },
  {
    id: 2,
    name: 'Audience Grove',
    description: 'Master segmentation, personas, and targeting fundamentals.',
    story: 'In Audience Grove, match the right message to the right people. Build personas and choose the best channels.',
    requiredXP: 400,
    questionsToPass: 4,
    unlocked: false,
    completed: false
  },
  {
    id: 3,
    name: 'Creative Forge',
    description: 'Craft creative strategy, messaging, and formats that convert.',
    story: 'At the Forge, shape a compelling story and choose the right formats to spark attention and intent.',
    requiredXP: 900,
    questionsToPass: 4,
    unlocked: false,
    completed: false
  },
  {
    id: 4,
    name: 'Channel Summit',
    description: 'Optimize paid, owned, and earned channels with smart budgets.',
    story: 'The Summit demands balance. Allocate budget wisely and tune performance in real time.',
    requiredXP: 1500,
    questionsToPass: 4,
    unlocked: false,
    completed: false
  },
  {
    id: 5,
    name: 'Launch Citadel',
    description: 'Execute the final launch and measure impact.',
    story: 'In the final citadel, deliver the campaign, track outcomes, and present a winning report to the council.',
    requiredXP: 2200,
    questionsToPass: 5,
    unlocked: false,
    completed: false
  }
];

// Inventory items that can be collected
export const COLLECTIBLE_ITEMS: InventoryItem[] = [
  { id: 'vast_armor', name: 'VAST Armor', description: 'Protects you from malformed video ads', type: 'armor', icon: '🛡️', rarity: 'rare' },
  { id: 'floor_price_shield', name: 'Floor Price Shield', description: 'Blocks low-value bids', type: 'weapon', icon: '⚔️', rarity: 'common' },
  { id: 'uid_grapple', name: 'Universal ID Grappling Hook', description: 'Maintains addressability without cookies', type: 'tool', icon: '🪝', rarity: 'epic' },
  { id: 'dmp_crystal', name: 'DMP Crystal', description: 'Reveals hidden audience segments', type: 'tool', icon: '💎', rarity: 'rare' },
  { id: 'golden_creative', name: 'The Golden Creative', description: 'The legendary ad that converts all who see it', type: 'collectible', icon: '✨', rarity: 'legendary' },
  { id: 'rtb_stopwatch', name: 'RTB Stopwatch', description: 'Grants extra time in auctions', type: 'tool', icon: '⏱️', rarity: 'rare' },
  { id: 'header_bidding_helm', name: 'Header Bidding Helm', description: 'See all bids simultaneously', type: 'armor', icon: '⛑️', rarity: 'epic' },
  { id: 'conversion_chime', name: 'Conversion Chime', description: 'Plays a magical sound upon success', type: 'collectible', icon: '🔔', rarity: 'common' }
];

// Default initial state
export const INITIAL_STATE: PlayerProgress = {
  level: 1,
  xp: 0,
  rank: 'Traffic Clerk',
  questionsAnswered: 0,
  correctAnswers: 0,
  currentStreak: 0,
  bestStreak: 0,
  unlockedGlossary: [],
  inventory: [],
  completedLevels: [],
  achievements: []
};

// Helper functions
export const getRankFromXP = (xp: number): string => {
  let currentRank = RANKS[0].name;
  for (const rank of RANKS) {
    if (xp >= rank.minXP) {
      currentRank = rank.name;
    }
  }
  return currentRank;
};

export const getNextRankXP = (xp: number): number => {
  for (const rank of RANKS) {
    if (xp < rank.minXP) {
      return rank.minXP;
    }
  }
  return RANKS[RANKS.length - 1].minXP;
};

export const getXPProgress = (xp: number): number => {
  const currentRankIndex = RANKS.findIndex((rank, index) => {
    const nextRank = RANKS[index + 1];
    return nextRank ? xp < nextRank.minXP : true;
  });
  
  if (currentRankIndex === RANKS.length - 1) return 100;
  
  const currentRankXP = RANKS[currentRankIndex].minXP;
  const nextRankXP = RANKS[currentRankIndex + 1].minXP;
  const xpInCurrentRank = xp - currentRankXP;
  const xpNeededForNextRank = nextRankXP - currentRankXP;
  
  return Math.floor((xpInCurrentRank / xpNeededForNextRank) * 100);
};

export const checkLevelUnlock = (levels: LevelInfo[], xp: number): LevelInfo[] => {
  return levels.map(level => ({
    ...level,
    unlocked: xp >= level.requiredXP
  }));
};

// Local storage helpers
const STORAGE_KEY = 'adtech_quest_save';

export const saveGame = (state: PlayerProgress): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
};

export const loadGame = (): PlayerProgress | null => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
  }
  return null;
};

export const resetGame = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
};
