#  Number Guessing

A premium, production-grade number guessing game built entirely with standard web technologies (HTML, CSS, Vanilla JS). Test your intuition across multiple difficulty levels, climb the local leaderboard, and unlock achievements!

##  Features

*   ** 4 Difficulty Levels:** Easy (1-50), Medium (1-100), Hard (1-500), and Expert (1-1000).
*   ** Premium Glassmorphism UI:** Stunning frosted glass effects, smooth animations, and a responsive layout.
*   ** Dual Theme System:** Toggle between meticulously crafted Light and Dark modes.
*   ** Animated Particle Background:** Interactive canvas-based background that reacts to your mouse movements.
*   ** Procedural Sound Effects:** Fully immersive audio experience powered by the Web Audio API (no external sound files required).
*   ** Achievement System:** 8 unique unlockable badges to earn (e.g., "Sharp Shooter", "Perfect Game", "Centurion").
*   ** Detailed Statistics:** Tracks your win rate, games played, current streak, and best streak.
*   ** Local Leaderboard:** Saves your top scores locally with gold, silver, and bronze medal rankings.
*   ** Visual Feedback:** Interactive heat bar indicating proximity to the answer and a detailed guess history with directional arrows.
*   ** Keyboard Support:** Play fast using `Enter` to submit guesses, `R` to restart, and `Esc` to close modals.

##  How to Play

1.  **No installation or build step required.**
2.  Simply double-click the `index.html` file to open it in your favorite modern web browser.
3.  Enter your name and select a difficulty.
4.  Click **Start Game** and try to guess the secret number before time runs out or you use all your attempts!
5.  Use the "Higher/Lower" hints and the visual Heat Bar to guide your next guess.

##  Technologies Used

*   **HTML5:** Semantic structure, accessible inputs, and modal systems.
*   **CSS3:** Custom properties (CSS variables), Flexbox, CSS Grid, complex animations (`@keyframes`), and responsive design breakpoints.
*   **Vanilla JavaScript (ES6+):** Clean, modular architecture divided into specialized files (`game.js`, `stats.js`, `leaderboard.js`, `achievements.js`, `sounds.js`, `theme.js`, `particles.js`).
*   **Web Audio API:** For synthesizing game sounds on the fly.
*   **HTML Canvas:** For rendering the high-performance particle background.

##  Project Structure

```text
Number_Guessing/
├── index.html          # Main application file
├── README.md           # Project documentation
├── css/
│   └── style.css       # Complete design token system and styles
└── js/
    ├── achievements.js # Achievement tracking and toast notifications
    ├── game.js         # Core game loop and state management
    ├── leaderboard.js  # Leaderboard rendering and storage
    ├── particles.js    # Canvas particle background system
    ├── sounds.js       # Web Audio API sound manager
    ├── stats.js        # Player statistics and streaks
    └── theme.js        # Light/Dark theme toggler
```

---
