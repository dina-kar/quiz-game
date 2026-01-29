// AdTech Question Bank - Extracted from the AdTech Book concepts

export interface Question {
  id: string;
  level: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  xpReward: number;
  timeLimit?: number; // in seconds, for timed challenges
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  category: string;
  unlocked: boolean;
}

// Level 1: The Publisher's Glade (Basics)
export const level1Questions: Question[] = [
  {
    id: 'l1q1',
    level: 1,
    category: 'basics',
    difficulty: 'easy',
    question: 'What is an "Ad Slot"?',
    options: [
      'A time period when ads are shown',
      'A specific location on a webpage where an ad can be displayed',
      'A type of advertising contract',
      'The price of an advertisement'
    ],
    correctAnswer: 1,
    explanation: 'An Ad Slot is a designated space on a webpage or app where advertisements can be displayed.',
    xpReward: 100
  },
  {
    id: 'l1q2',
    level: 1,
    category: 'basics',
    difficulty: 'easy',
    question: 'What does "Inventory" refer to in advertising?',
    options: [
      'Physical products in a warehouse',
      'The total available ad space a publisher can sell',
      'A list of advertisers',
      'User data collected by websites'
    ],
    correctAnswer: 1,
    explanation: 'Inventory refers to the total available ad space or impressions that a publisher has to sell to advertisers.',
    xpReward: 100
  },
  {
    id: 'l1q3',
    level: 1,
    category: 'basics',
    difficulty: 'easy',
    question: 'What is "Premium Inventory"?',
    options: [
      'Cheap ad space sold at discount',
      'High-quality, high-visibility ad placements that command higher prices',
      'Inventory that expires quickly',
      'Ad space on mobile devices only'
    ],
    correctAnswer: 1,
    explanation: 'Premium Inventory refers to high-quality, high-visibility ad placements (like homepage banners) that command higher CPMs.',
    xpReward: 100
  },
  {
    id: 'l1q4',
    level: 1,
    category: 'basics',
    difficulty: 'medium',
    question: 'What does CPM stand for?',
    options: [
      'Cost Per Mile',
      'Clicks Per Minute',
      'Cost Per Mille (thousand impressions)',
      'Conversion Performance Metric'
    ],
    correctAnswer: 2,
    explanation: 'CPM stands for "Cost Per Mille" (mille = thousand in Latin). It\'s the cost an advertiser pays for 1,000 ad impressions.',
    xpReward: 150
  },
  {
    id: 'l1q5',
    level: 1,
    category: 'basics',
    difficulty: 'medium',
    question: 'What is the difference between an "Impression" and a "Click"?',
    options: [
      'There is no difference',
      'An impression is when an ad loads; a click is when a user interacts with it',
      'A click is when an ad loads; an impression is user interaction',
      'Impressions are for video ads; clicks are for banner ads'
    ],
    correctAnswer: 1,
    explanation: 'An impression occurs when an ad is displayed to a user. A click happens when the user actively engages by clicking on the ad.',
    xpReward: 150
  },
  {
    id: 'l1q6',
    level: 1,
    category: 'basics',
    difficulty: 'hard',
    question: 'What is "Remnant Inventory"?',
    options: [
      'Premium ad space on the homepage',
      'Unsold ad inventory, typically sold at lower prices through programmatic channels',
      'Inventory reserved for specific advertisers',
      'Video ad space only'
    ],
    correctAnswer: 1,
    explanation: 'Remnant Inventory is unsold ad space that publishers sell at lower prices, often through programmatic channels to maximize revenue.',
    xpReward: 200
  }
];

// Level 2: The Valley of the SSPs
export const level2Questions: Question[] = [
  {
    id: 'l2q1',
    level: 2,
    category: 'ssp',
    difficulty: 'easy',
    question: 'What does SSP stand for?',
    options: [
      'Server Side Programming',
      'Supply-Side Platform',
      'Standard Selling Protocol',
      'Secure Sales Pipeline'
    ],
    correctAnswer: 1,
    explanation: 'SSP stands for Supply-Side Platform, a technology platform that helps publishers manage and sell their ad inventory.',
    xpReward: 100
  },
  {
    id: 'l2q2',
    level: 2,
    category: 'ssp',
    difficulty: 'medium',
    question: 'What is a "Floor Price" in programmatic advertising?',
    options: [
      'The lowest floor of a building where ads are displayed',
      'The minimum price a publisher will accept for an ad impression',
      'The average price of all ads',
      'The maximum bid an advertiser can make'
    ],
    correctAnswer: 1,
    explanation: 'A Floor Price is the minimum bid amount a publisher will accept. Bids below this threshold are rejected.',
    xpReward: 150
  },
  {
    id: 'l2q3',
    level: 2,
    category: 'ssp',
    difficulty: 'medium',
    question: 'What is "Yield Optimization"?',
    options: [
      'Making crops grow faster',
      'Strategies to maximize revenue from ad inventory',
      'Reducing the number of ads shown',
      'Increasing website loading speed'
    ],
    correctAnswer: 1,
    explanation: 'Yield Optimization involves strategies and technologies to maximize the revenue generated from available ad inventory.',
    xpReward: 150
  },
  {
    id: 'l2q4',
    level: 2,
    category: 'ssp',
    difficulty: 'hard',
    question: 'How does an SSP help publishers?',
    options: [
      'It creates advertisements for them',
      'It connects inventory to multiple demand sources to maximize competition and revenue',
      'It blocks all advertisements',
      'It designs websites'
    ],
    correctAnswer: 1,
    explanation: 'An SSP connects publisher inventory to multiple demand sources (DSPs, Ad Exchanges) to increase competition and maximize revenue.',
    xpReward: 200
  },
  {
    id: 'l2q5',
    level: 2,
    category: 'ssp',
    difficulty: 'hard',
    question: 'What is "Header Bidding"?',
    options: [
      'Bidding that happens in the header of an email',
      'An advanced technique where multiple demand sources bid simultaneously before the ad server',
      'The first bid in an auction',
      'A type of display advertisement'
    ],
    correctAnswer: 1,
    explanation: 'Header Bidding allows multiple demand sources to bid on inventory simultaneously before the primary ad server, increasing competition.',
    xpReward: 200
  }
];

// Level 3: The DSP Citadel
export const level3Questions: Question[] = [
  {
    id: 'l3q1',
    level: 3,
    category: 'dsp',
    difficulty: 'easy',
    question: 'What does DSP stand for?',
    options: [
      'Digital Signal Processing',
      'Demand-Side Platform',
      'Data Storage Protocol',
      'Display Service Provider'
    ],
    correctAnswer: 1,
    explanation: 'DSP stands for Demand-Side Platform, a technology that allows advertisers to buy ad inventory programmatically.',
    xpReward: 100
  },
  {
    id: 'l3q2',
    level: 3,
    category: 'dsp',
    difficulty: 'medium',
    question: 'What is "Audience Targeting"?',
    options: [
      'Shooting arrows at an audience',
      'Showing ads to specific groups based on demographics, interests, or behaviors',
      'Counting the number of people on a website',
      'Blocking certain users from seeing ads'
    ],
    correctAnswer: 1,
    explanation: 'Audience Targeting involves showing ads to specific user segments based on their characteristics, behaviors, or interests.',
    xpReward: 150
  },
  {
    id: 'l3q3',
    level: 3,
    category: 'dsp',
    difficulty: 'medium',
    question: 'What is a DMP?',
    options: [
      'Digital Marketing Protocol',
      'Data Management Platform - a system that collects and organizes audience data',
      'Display Media Player',
      'Demand Matching Process'
    ],
    correctAnswer: 1,
    explanation: 'A DMP (Data Management Platform) collects, organizes, and activates first, second, and third-party audience data.',
    xpReward: 150
  },
  {
    id: 'l3q4',
    level: 3,
    category: 'dsp',
    difficulty: 'hard',
    question: 'What is the difference between First-Party and Third-Party data?',
    options: [
      'First-party data is collected by the advertiser/publisher; third-party is bought from external sources',
      'Third-party data is more accurate',
      'First-party data is illegal to use',
      'There is no difference'
    ],
    correctAnswer: 0,
    explanation: 'First-party data is collected directly by the company from its own audience. Third-party data is aggregated from external sources.',
    xpReward: 200
  },
  {
    id: 'l3q5',
    level: 3,
    category: 'dsp',
    difficulty: 'hard',
    question: 'What is "Retargeting"?',
    options: [
      'Changing the target of an ad campaign',
      'Showing ads to users who previously visited your website or interacted with your brand',
      'Targeting ads to multiple countries',
      'A type of ad fraud'
    ],
    correctAnswer: 1,
    explanation: 'Retargeting (or remarketing) shows ads to users who have previously interacted with your website, app, or brand.',
    xpReward: 200
  }
];

// Level 4: The Ad Exchange Hub (The Great Auction)
export const level4Questions: Question[] = [
  {
    id: 'l4q1',
    level: 4,
    category: 'rtb',
    difficulty: 'easy',
    question: 'What does RTB stand for?',
    options: [
      'Real-Time Broadcasting',
      'Real-Time Bidding',
      'Rapid Transaction Business',
      'Return To Base'
    ],
    correctAnswer: 1,
    explanation: 'RTB stands for Real-Time Bidding, the instantaneous auction process for buying and selling ad impressions.',
    xpReward: 100,
    timeLimit: 15
  },
  {
    id: 'l4q2',
    level: 4,
    category: 'rtb',
    difficulty: 'medium',
    question: 'How long does a typical RTB auction take?',
    options: [
      'About 1 second',
      'Less than 100 milliseconds',
      'About 10 seconds',
      '1 minute'
    ],
    correctAnswer: 1,
    explanation: 'RTB auctions typically complete in under 100 milliseconds - faster than the blink of an eye!',
    xpReward: 150,
    timeLimit: 12
  },
  {
    id: 'l4q3',
    level: 4,
    category: 'rtb',
    difficulty: 'medium',
    question: 'In a First-Price Auction, what does the winner pay?',
    options: [
      'The second-highest bid plus one cent',
      'Exactly what they bid',
      'Half of what they bid',
      'A fixed price set by the publisher'
    ],
    correctAnswer: 1,
    explanation: 'In a First-Price Auction, the winner pays exactly what they bid. This is now the dominant auction model in programmatic.',
    xpReward: 150,
    timeLimit: 12
  },
  {
    id: 'l4q4',
    level: 4,
    category: 'rtb',
    difficulty: 'hard',
    question: 'In a Second-Price Auction, what does the winner pay?',
    options: [
      'Exactly what they bid',
      'Double what they bid',
      'The second-highest bid plus a small increment',
      'The average of all bids'
    ],
    correctAnswer: 2,
    explanation: 'In a Second-Price Auction, the winner pays slightly more than the second-highest bid, not their full bid amount.',
    xpReward: 200,
    timeLimit: 10
  },
  {
    id: 'l4q5',
    level: 4,
    category: 'rtb',
    difficulty: 'hard',
    question: 'What is an Ad Exchange?',
    options: [
      'A physical marketplace where ads are traded',
      'A digital marketplace connecting SSPs and DSPs for real-time ad transactions',
      'A type of advertising agency',
      'A file format for advertisements'
    ],
    correctAnswer: 1,
    explanation: 'An Ad Exchange is a digital marketplace that facilitates the buying and selling of ad inventory between SSPs and DSPs in real-time.',
    xpReward: 200,
    timeLimit: 10
  }
];

// Boss Battle: The Walled Garden
export const bossQuestions: Question[] = [
  {
    id: 'b1',
    level: 5,
    category: 'boss',
    difficulty: 'hard',
    question: 'What does GAMA refer to in AdTech?',
    options: [
      'General Advertising Management Association',
      'Google, Apple, Meta, and Amazon - the major "Walled Gardens"',
      'Global Advertising Metrics Agency',
      'Guaranteed Ad Matching Algorithm'
    ],
    correctAnswer: 1,
    explanation: 'GAMA refers to Google, Apple, Meta (Facebook), and Amazon - the tech giants that control significant portions of the digital ad ecosystem.',
    xpReward: 300
  },
  {
    id: 'b2',
    level: 5,
    category: 'boss',
    difficulty: 'hard',
    question: 'What is a "Walled Garden" in advertising?',
    options: [
      'A type of garden used in ad photoshoots',
      'A closed ecosystem where a company controls all data and transactions within it',
      'An anti-virus software for advertisers',
      'A premium ad placement'
    ],
    correctAnswer: 1,
    explanation: 'A Walled Garden is a closed ecosystem (like Facebook or Google) where the company controls the technology, data, and transactions.',
    xpReward: 300
  },
  {
    id: 'b3',
    level: 5,
    category: 'boss',
    difficulty: 'hard',
    question: 'What is Google\'s "Privacy Sandbox"?',
    options: [
      'A children\'s playground sponsored by Google',
      'An initiative to create privacy-preserving advertising alternatives to third-party cookies',
      'A secure data storage solution',
      'A type of malware protection'
    ],
    correctAnswer: 1,
    explanation: 'Privacy Sandbox is Google\'s initiative to develop privacy-preserving technologies for advertising in a post-cookie world.',
    xpReward: 300
  },
  {
    id: 'b4',
    level: 5,
    category: 'boss',
    difficulty: 'hard',
    question: 'What is a "Universal ID" in advertising?',
    options: [
      'A government-issued identification',
      'A persistent identifier that can track users across the web without third-party cookies',
      'A type of ad format',
      'A universal pricing system'
    ],
    correctAnswer: 1,
    explanation: 'Universal IDs (like UID 2.0, LiveRamp) are identity solutions that enable user tracking and addressability without relying on third-party cookies.',
    xpReward: 300
  },
  {
    id: 'b5',
    level: 5,
    category: 'boss',
    difficulty: 'hard',
    question: 'Why are third-party cookies being deprecated?',
    options: [
      'They use too much computer memory',
      'Privacy concerns and browser restrictions to protect user data',
      'They slow down websites',
      'They are too expensive to maintain'
    ],
    correctAnswer: 1,
    explanation: 'Third-party cookies are being phased out due to privacy concerns and regulatory pressure (GDPR, CCPA), as well as browser restrictions.',
    xpReward: 300
  }
];

// Complete question bank
export const allQuestions: Question[] = [
  ...level1Questions,
  ...level2Questions,
  ...level3Questions,
  ...level4Questions,
  ...bossQuestions
];

// Glossary/Codex entries
export const glossaryTerms: GlossaryTerm[] = [
  // Basics
  { id: 'g1', term: 'Ad Slot', definition: 'A specific location on a webpage where an advertisement can be displayed.', category: 'basics', unlocked: false },
  { id: 'g2', term: 'Inventory', definition: 'The total available ad space or impressions that a publisher has to sell.', category: 'basics', unlocked: false },
  { id: 'g3', term: 'Impression', definition: 'A single instance of an ad being displayed to a user.', category: 'basics', unlocked: false },
  { id: 'g4', term: 'CPM', definition: 'Cost Per Mille - the cost an advertiser pays for 1,000 ad impressions.', category: 'basics', unlocked: false },
  { id: 'g5', term: 'CPC', definition: 'Cost Per Click - the price paid each time a user clicks on an ad.', category: 'basics', unlocked: false },
  { id: 'g6', term: 'Premium Inventory', definition: 'High-quality, high-visibility ad placements that command higher prices.', category: 'basics', unlocked: false },
  { id: 'g7', term: 'Remnant Inventory', definition: 'Unsold ad space sold at lower prices through programmatic channels.', category: 'basics', unlocked: false },
  
  // SSP
  { id: 'g8', term: 'SSP', definition: 'Supply-Side Platform - technology that helps publishers manage and monetize their ad inventory.', category: 'ssp', unlocked: false },
  { id: 'g9', term: 'Floor Price', definition: 'The minimum bid a publisher will accept for an ad impression.', category: 'ssp', unlocked: false },
  { id: 'g10', term: 'Yield Optimization', definition: 'Strategies to maximize revenue generated from available ad inventory.', category: 'ssp', unlocked: false },
  { id: 'g11', term: 'Header Bidding', definition: 'Advanced technique where multiple demand sources bid simultaneously before the ad server.', category: 'ssp', unlocked: false },
  
  // DSP
  { id: 'g12', term: 'DSP', definition: 'Demand-Side Platform - technology that allows advertisers to buy ad inventory programmatically.', category: 'dsp', unlocked: false },
  { id: 'g13', term: 'DMP', definition: 'Data Management Platform - collects, organizes, and activates audience data.', category: 'dsp', unlocked: false },
  { id: 'g14', term: 'Audience Targeting', definition: 'Showing ads to specific user segments based on their characteristics or behaviors.', category: 'dsp', unlocked: false },
  { id: 'g15', term: 'Retargeting', definition: 'Showing ads to users who previously interacted with your website or brand.', category: 'dsp', unlocked: false },
  { id: 'g16', term: 'First-Party Data', definition: 'Data collected directly by a company from its own audience.', category: 'dsp', unlocked: false },
  { id: 'g17', term: 'Third-Party Data', definition: 'Data aggregated from external sources and sold to advertisers.', category: 'dsp', unlocked: false },
  
  // RTB
  { id: 'g18', term: 'RTB', definition: 'Real-Time Bidding - instantaneous auction process for buying and selling ad impressions.', category: 'rtb', unlocked: false },
  { id: 'g19', term: 'Ad Exchange', definition: 'Digital marketplace facilitating real-time ad transactions between SSPs and DSPs.', category: 'rtb', unlocked: false },
  { id: 'g20', term: 'First-Price Auction', definition: 'Auction where the winner pays exactly what they bid.', category: 'rtb', unlocked: false },
  { id: 'g21', term: 'Second-Price Auction', definition: 'Auction where the winner pays slightly more than the second-highest bid.', category: 'rtb', unlocked: false },
  
  // Boss/Advanced
  { id: 'g22', term: 'Walled Garden', definition: 'Closed ecosystem where a company controls all data and transactions.', category: 'boss', unlocked: false },
  { id: 'g23', term: 'GAMA', definition: 'Google, Apple, Meta, Amazon - the major tech giants in advertising.', category: 'boss', unlocked: false },
  { id: 'g24', term: 'Privacy Sandbox', definition: 'Google\'s initiative to create privacy-preserving alternatives to third-party cookies.', category: 'boss', unlocked: false },
  { id: 'g25', term: 'Universal ID', definition: 'Persistent identifier enabling user tracking without third-party cookies.', category: 'boss', unlocked: false }
];

export const getLevelQuestions = (level: number): Question[] => {
  switch (level) {
    case 1: return level1Questions;
    case 2: return level2Questions;
    case 3: return level3Questions;
    case 4: return level4Questions;
    case 5: return bossQuestions;
    default: return level1Questions;
  }
};

export const getRandomQuestion = (level: number, excludeIds: string[] = []): Question | null => {
  const questions = getLevelQuestions(level).filter(q => !excludeIds.includes(q.id));
  if (questions.length === 0) return null;
  return questions[Math.floor(Math.random() * questions.length)];
};
