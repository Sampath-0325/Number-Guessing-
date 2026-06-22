/* ============================================
   GAME.JS — Core Game Engine
   Full rewrite with proper state management,
   keyboard support, modal system, heat bar,
   guess history, and sound integration
   ============================================ */

(function () {
    "use strict";

    /* --- Game State --- */
    const state = {
        secretNumber: 0,
        maxRange: 100,
        maxAttempts: 10,
        attempts: 0,
        score: 0,
        timer: 60,
        timerInterval: null,
        playerName: "",
        difficulty: "medium",
        gameStarted: false,
        gameOver: false,
        guesses: [],           // Array of { value, direction }
        narrowLow: 1,          // Current narrowed range low
        narrowHigh: 100,       // Current narrowed range high
    };

    /* --- Difficulty Config --- */
    const DIFFICULTY = {
        easy:   { range: 50,   attempts: 15, timer: 90,  label: "Easy" },
        medium: { range: 100,  attempts: 10, timer: 60,  label: "Medium" },
        hard:   { range: 500,  attempts: 15, timer: 75,  label: "Hard" },
        expert: { range: 1000, attempts: 20, timer: 90,  label: "Expert" },
    };

    /* --- DOM References --- */
    const DOM = {
        startBtn:       document.getElementById("startBtn"),
        guessBtn:       document.getElementById("guessBtn"),
        guessInput:     document.getElementById("guessInput"),
        playerName:     document.getElementById("playerName"),
        difficulty:     document.getElementById("difficulty"),
        score:          document.getElementById("score"),
        scoreSub:       document.getElementById("scoreSub"),
        attempts:       document.getElementById("attempts"),
        attemptsSub:    document.getElementById("attemptsSub"),
        timer:          document.getElementById("timer"),
        timerCard:      document.querySelector(".stat-card--timer"),
        rangeText:      document.getElementById("rangeText"),
        rangeDetail:    document.getElementById("rangeDetail"),
        hint:           document.getElementById("hint"),
        heatFill:       document.getElementById("heatFill"),
        guessHistory:   document.getElementById("guessHistory"),
        // Modal
        modal:          document.getElementById("gameModal"),
        modalIcon:      document.getElementById("modalIcon"),
        modalTitle:     document.getElementById("modalTitle"),
        modalSubtitle:  document.getElementById("modalSubtitle"),
        modalScore:     document.getElementById("modalScore"),
        modalAttempts:  document.getElementById("modalAttempts"),
        modalTime:      document.getElementById("modalTime"),
        modalPlayAgain: document.getElementById("modalPlayAgain"),
        modalClose:     document.getElementById("modalClose"),
        // Sound
        soundToggle:    document.getElementById("soundToggle"),
    };

    /* --- Event Listeners --- */
    DOM.startBtn.addEventListener("click", () => { SoundManager.click(); startGame(); });
    DOM.guessBtn.addEventListener("click", () => { SoundManager.click(); makeGuess(); });

    // Enter to submit, R to restart, Esc to close modal
    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            if (DOM.modal.classList.contains("active")) {
                closeModal();
                startGame();
            } else if (state.gameStarted && !state.gameOver) {
                SoundManager.click();
                makeGuess();
            } else if (!state.gameStarted) {
                SoundManager.click();
                startGame();
            }
        }

        if (e.key === "r" || e.key === "R") {
            // Only if not typing in an input
            if (document.activeElement.tagName !== "INPUT") {
                SoundManager.click();
                if (DOM.modal.classList.contains("active")) closeModal();
                startGame();
            }
        }

        if (e.key === "Escape") {
            if (DOM.modal.classList.contains("active")) {
                closeModal();
            }
        }
    });

    // Modal buttons
    DOM.modalPlayAgain.addEventListener("click", () => {
        SoundManager.click();
        closeModal();
        startGame();
    });

    DOM.modalClose.addEventListener("click", () => {
        SoundManager.click();
        closeModal();
    });

    // Sound toggle
    DOM.soundToggle.addEventListener("click", () => {
        const enabled = SoundManager.toggle();
        DOM.soundToggle.textContent = enabled ? "🔊" : "🔇";
        DOM.soundToggle.title = enabled ? "Sound On" : "Sound Off";
    });

    // Initialize audio on first user interaction
    document.addEventListener("click", () => SoundManager.init(), { once: true });

    /* --- Start Game --- */
    function startGame() {
        const name = DOM.playerName.value.trim();
        if (!name) {
            showToast("Please enter your name first!", "warning");
            DOM.playerName.focus();
            return;
        }

        const diff = DOM.difficulty.value;
        const config = DIFFICULTY[diff];

        // Set state
        state.playerName = name;
        state.difficulty = diff;
        state.maxRange = config.range;
        state.maxAttempts = config.attempts;
        state.timer = config.timer;
        state.secretNumber = Math.floor(Math.random() * config.range) + 1;
        state.attempts = 0;
        state.score = 0;
        state.gameStarted = true;
        state.gameOver = false;
        state.guesses = [];
        state.narrowLow = 1;
        state.narrowHigh = config.range;

        // Update UI
        DOM.score.textContent = "0";
        DOM.scoreSub.textContent = config.label + " mode";
        DOM.attempts.textContent = "0";
        DOM.attemptsSub.textContent = `0 / ${config.attempts}`;
        DOM.timer.textContent = config.timer;
        DOM.rangeText.textContent = `Guess a number between 1 and ${config.range}`;
        DOM.rangeDetail.textContent = `Range: 1 — ${config.range}`;
        DOM.hint.textContent = "🎮 Game Started! Make your first guess.";
        DOM.hint.className = "hint-display";
        DOM.heatFill.style.width = "0%";
        DOM.guessHistory.innerHTML = "";

        // Enable inputs
        DOM.guessInput.disabled = false;
        DOM.guessBtn.disabled = false;
        DOM.guessInput.value = "";
        DOM.guessInput.max = config.range;
        DOM.guessInput.min = 1;
        DOM.guessInput.focus();

        // Reset timer card state
        DOM.timerCard.classList.remove("warning", "danger");

        // Start timer
        startTimer();

        SoundManager.start();
    }

    /* --- Timer --- */
    function startTimer() {
        clearInterval(state.timerInterval);

        state.timerInterval = setInterval(() => {
            state.timer--;
            DOM.timer.textContent = state.timer;

            // Warning states
            if (state.timer <= 10 && state.timer > 5) {
                DOM.timerCard.classList.add("warning");
                DOM.timerCard.classList.remove("danger");
                SoundManager.tick();
            } else if (state.timer <= 5 && state.timer > 0) {
                DOM.timerCard.classList.remove("warning");
                DOM.timerCard.classList.add("danger");
                SoundManager.tick();
            }

            if (state.timer <= 0) {
                clearInterval(state.timerInterval);
                endGame(false, "⏰ Time's Up!");
            }
        }, 1000);
    }

    /* --- Make Guess --- */
    function makeGuess() {
        if (!state.gameStarted || state.gameOver) return;

        const value = parseInt(DOM.guessInput.value, 10);

        if (isNaN(value) || value < 1 || value > state.maxRange) {
            showToast(`Enter a number between 1 and ${state.maxRange}`, "error");
            DOM.guessInput.value = "";
            DOM.guessInput.focus();
            return;
        }

        state.attempts++;
        const diff = Math.abs(value - state.secretNumber);

        // Update attempts display
        DOM.attempts.textContent = state.attempts;
        DOM.attemptsSub.textContent = `${state.attempts} / ${state.maxAttempts}`;

        // Check win
        if (value === state.secretNumber) {
            addGuessChip(value, "correct");
            endGame(true);
            return;
        }

        // Direction
        const direction = value > state.secretNumber ? "high" : "low";
        addGuessChip(value, direction);

        // Narrow range
        if (direction === "high" && value < state.narrowHigh) {
            state.narrowHigh = value - 1;
        } else if (direction === "low" && value > state.narrowLow) {
            state.narrowLow = value + 1;
        }
        DOM.rangeDetail.textContent = `Range: ${state.narrowLow} — ${state.narrowHigh}`;

        // Generate hint
        generateHint(value, diff, direction);

        // Update heat bar
        updateHeatBar(diff);

        // Check if out of attempts
        if (state.attempts >= state.maxAttempts) {
            endGame(false, `Out of attempts! The number was ${state.secretNumber}`);
            return;
        }

        // Sound
        if (diff <= 5) {
            SoundManager.hot();
        } else if (direction === "high") {
            SoundManager.wrongHigh();
        } else {
            SoundManager.wrongLow();
        }

        // Clear and focus
        DOM.guessInput.value = "";
        DOM.guessInput.focus();
    }

    /* --- Hint Generation --- */
    function generateHint(guess, diff, direction) {
        let message = "";
        let hintClass = "";

        const arrow = direction === "high" ? "⬇️" : "⬆️";
        const dirLabel = direction === "high" ? "Lower" : "Higher";

        if (diff <= 2) {
            message = `🔥 Extremely Close! Go ${dirLabel} ${arrow}`;
            hintClass = "hint--hot";
        } else if (diff <= 5) {
            message = `🔥 Very Close! Go ${dirLabel} ${arrow}`;
            hintClass = "hint--hot";
        } else if (diff <= 15) {
            message = `🎯 Getting Warm! Go ${dirLabel} ${arrow}`;
            hintClass = "hint--warm";
        } else if (diff <= 30) {
            message = `🌡️ Lukewarm. Go ${dirLabel} ${arrow}`;
            hintClass = "hint--warm";
        } else {
            message = `❄️ Cold. Go ${dirLabel} ${arrow}`;
            hintClass = "hint--cold";
        }

        DOM.hint.textContent = message;
        DOM.hint.className = `hint-display ${hintClass}`;
    }

    /* --- Heat Bar --- */
    function updateHeatBar(diff) {
        // Proximity percentage: 100% when diff=0, 0% when diff >= maxRange
        const proximity = Math.max(0, 1 - diff / (state.maxRange * 0.3));
        const percentage = Math.round(proximity * 100);
        DOM.heatFill.style.width = percentage + "%";
    }

    /* --- Guess History Chip --- */
    function addGuessChip(value, type) {
        const chip = document.createElement("li");
        chip.className = `guess-chip guess-chip--${type}`;

        const arrow = type === "high" ? "↓" : type === "low" ? "↑" : "✓";
        chip.innerHTML = `<span>${arrow}</span> <span>${value}</span>`;

        DOM.guessHistory.appendChild(chip);

        // Scroll to bottom
        DOM.guessHistory.scrollTop = DOM.guessHistory.scrollHeight;

        state.guesses.push({ value, type });
    }

    /* --- End Game --- */
    function endGame(win, loseMessage = "") {
        clearInterval(state.timerInterval);
        state.gameOver = true;

        // Disable inputs
        DOM.guessInput.disabled = true;
        DOM.guessBtn.disabled = true;

        if (win) {
            // Calculate score
            const attemptBonus = (state.maxAttempts - state.attempts) * 10;
            const timeBonus = state.timer * 2;
            const diffMultiplier = { easy: 1, medium: 1.5, hard: 2.5, expert: 4 };
            const baseScore = 100;
            state.score = Math.round((baseScore + attemptBonus + timeBonus) * (diffMultiplier[state.difficulty] || 1));

            DOM.score.textContent = state.score;
            DOM.hint.textContent = `🎉 Correct! The number was ${state.secretNumber}`;
            DOM.hint.className = "hint-display hint--win";
            DOM.heatFill.style.width = "100%";

            // Confetti
            launchConfetti();
            SoundManager.win();

            // Save stats & leaderboard
            StatsManager.save(true, state.score);
            LeaderboardManager.save(
                state.playerName,
                state.score,
                DIFFICULTY[state.difficulty].label
            );

            // Show win modal
            showModal(true);

        } else {
            DOM.hint.textContent = `😔 ${loseMessage}`;
            DOM.hint.className = "hint-display";

            SoundManager.lose();
            StatsManager.save(false, 0);

            // Show lose modal
            showModal(false, loseMessage);
        }

        // Check achievements
        const stats = StatsManager.get();
        checkAchievements({
            win,
            score: state.score,
            attempts: state.attempts,
            timeLeft: state.timer,
            difficulty: state.difficulty,
            streak: stats.currentStreak,
            gamesPlayed: stats.gamesPlayed,
        });
    }

    /* --- Modal --- */
    function showModal(win, loseMessage = "") {
        if (win) {
            DOM.modalIcon.textContent = "🎉";
            DOM.modalTitle.textContent = `Congratulations, ${state.playerName}!`;
            DOM.modalTitle.className = "modal__title modal__title--win";
            DOM.modalSubtitle.textContent = `You guessed ${state.secretNumber} correctly!`;
        } else {
            DOM.modalIcon.textContent = "😔";
            DOM.modalTitle.textContent = "Game Over";
            DOM.modalTitle.className = "modal__title modal__title--lose";
            DOM.modalSubtitle.textContent = loseMessage || `The number was ${state.secretNumber}`;
        }

        DOM.modalScore.textContent = state.score;
        DOM.modalAttempts.textContent = state.attempts;
        DOM.modalTime.textContent = state.timer + "s";

        // Show
        DOM.modal.classList.add("active");
    }

    function closeModal() {
        DOM.modal.classList.remove("active");
    }

    /* --- Confetti --- */
    function launchConfetti() {
        if (typeof confetti !== "function") return;

        // First burst
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#818cf8", "#c084fc", "#34d399", "#fbbf24", "#fb7185"],
        });

        // Side cannons
        setTimeout(() => {
            confetti({
                particleCount: 80,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.65 },
                colors: ["#818cf8", "#c084fc", "#34d399"],
            });
            confetti({
                particleCount: 80,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.65 },
                colors: ["#fbbf24", "#fb7185", "#22d3ee"],
            });
        }, 250);
    }

})();