# Project Plan: AdTech Quest - The 100ms Hero

## 1. Vision
An interactive, story-driven quiz game built with **Phaser 3** and **Next.js**. The game transforms the technical concepts of the "AdTech Book" into an epic journey through "The Programmatic Kingdom," making complex topics like RTB, DSPs, and SSPs engaging and fun.

## 2. The Story: "The Guardians of the Bid Stream"
**The Setting:** The digital world is powered by the *Bid Stream*, a shimmering river of data that flows through the city of *Programmatopolis*.
**The Conflict:** A dark force known as *The Walled Garden* has locked the data behind high walls, and the *Bot Legion* is polluting the stream with fraudulent impressions.
**The Hero:** You are a rookie **AdOps Knight**. Your mission is to escort the "Golden Creative" through the ecosystem to reach the "Ultimate User" in precisely 100ms.

---

## 3. Game Structure & Levels

### Level 1: The Publisher’s Glade (Basics)
*   **Concepts:** Ad Slots, Inventory (Premium vs Remnant), Impressions, CPM vs CPC.
*   **Story:** The local villagers (Publishers) are losing their harvest because they don't know how to value their land (Inventory).
*   **Challenge:** Help them categorize their land.
*   **Quiz Focus:** Differentiating between Ad Space and Ad Slots, understanding CPM.

### Level 2: The Valley of the SSPs
*   **Concepts:** Supply-Side Platforms, Floor Prices, Yield Optimization.
*   **Story:** The great waterfall of impressions is overflowing. You must use the "Floor Price Shield" to filter out low-value bids.
*   **Mini-game:** Drag and drop floor prices to match incoming bid requests.

### Level 3: The DSP Citadel
*   **Concepts:** Demand-Side Platforms, Targeting, Audience Segments (DMP).
*   **Story:** In the Citadel, the "Bidders" are choosing who to represent. You must help them find the "Perfect User Profile."
*   **Quiz Focus:** Role of the DSP, First-party vs Third-party data.

### Level 4: The Ad Exchange Hub (The Great Auction)
*   **Concepts:** RTB (Real-Time Bidding), 100ms Cycle, First-Price vs Second-Price Auctions.
*   **Story:** The final bridge to the user. You must navigate the auction in the heat of a 100ms timer.
*   **Challenge:** Fast-paced quiz where questions must be answered before the "Bid Timer" runs out.

### Boss Battle: The Walled Garden
*   **Concepts:** GAMA (Google, Apple, Meta, Amazon), Privacy Sandbox, Universal IDs.
*   **Story:** To reach the user, you must scale the walls and use "Universal ID Grappling Hooks" to maintain addressability without cookies.

---

## 4. Technical Architecture

### 4.1 UI & Logic (Next.js / React)
*   **State Management:** Track user XP, inventory (tools like "VAST Armor"), and progress.
*   **Quiz Engine:** A React-based overlay that pauses the Phaser game to present multiple-choice challenges.
*   **Leaderboard:** Global ranking using a backend or local storage.

### 4.2 Game World (Phaser 3)
*   **Visuals:** 2D RPG/Adventure style (Top-down or Side-scroller).
*   **Atmosphere:** Neon-cyberpunk aesthetic representing the digital ecosystem.
*   **Communication:** Use `EventBus.ts` to sync Phaser game events with React quiz triggers.

---

## 5. Feature List
- [ ] **Interactive Tutorial:** "The AdOps Handbook" (Intro to AdTech terminology).
- [ ] **Character Progression:** Level up from "Traffic Clerk" to "Programmatic Architect."
- [ ] **Dynamic Difficulty:** Quiz questions get harder based on the user's performance.
- [ ] **Collectibles:** Collect "Creatives" (PNG/GIF/HTML5) as inventory items.
- [ ] **Glossary:** A "Codex" that unlocks pages from the AdTech Book as you progress.

---

## 6. Development Milestones

### Phase 1: Foundation (Week 1)
- [ ] Set up the Project Structure (already initialized).
- [ ] Define the AdTech Question Bank (extracted from the book).
- [ ] Create the "Glossary/Codex" UI in React.

### Phase 2: Core Gameplay (Week 2)
- [ ] Implement the Phaser "World Map" (Programmatopolis).
- [ ] Build the Quiz Bridge (React <-> Phaser communication).
- [ ] Design Level 1 (The Publisher's Glade).

### Phase 3: Advanced Systems (Week 3)
- [ ] Implement the "100ms Auction" mini-game.
- [ ] Add the Story Dialogue system.
- [ ] Implement the boss battle mechanics.

### Phase 4: Polish & Launch (Week 4)
- [ ] Aesthetic refinement (Neon UI, AdTech-themed sprites).
- [ ] Sound effects (The "Click" sound, the "Conversion" chime).
- [ ] Final testing and deployment.
