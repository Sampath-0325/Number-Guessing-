/* ============================================
   STATS.JS — Player Statistics
   Win rate, streaks, animated counters
   ============================================ */

const StatsManager = (function () {
    "use strict";

    const STORAGE_KEY = "ngp_stats";

    const defaultStats = {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        bestScore: 0,
        totalScore: 0,
        currentStreak: 0,
        bestStreak: 0,
    };

    function getStats() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return saved ? { ...defaultStats, ...saved } : { ...defaultStats };
        } catch {
            return { ...defaultStats };
        }
    }

    function setStats(stats) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    }

    /** Animate a number counter from current to target */
    function animateValue(el, target) {
        const current = parseInt(el.textContent) || 0;
        if (current === target) return;

        const duration = 600;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            el.textContent = Math.round(current + (target - current) * eased);
            if (progress < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
    }

    function renderStats() {
        const stats = getStats();

        const els = {
            gamesPlayed: document.getElementById("gamesPlayed"),
            wins: document.getElementById("wins"),
            losses: document.getElementById("losses"),
            bestScore: document.getElementById("bestScore"),
            winStreak: document.getElementById("winStreak"),
            bestStreak: document.getElementById("bestStreak"),
            winRateFill: document.getElementById("winRateFill"),
            winRateLabel: document.getElementById("winRateLabel"),
        };

        if (els.gamesPlayed) animateValue(els.gamesPlayed, stats.gamesPlayed);
        if (els.wins) animateValue(els.wins, stats.wins);
        if (els.losses) animateValue(els.losses, stats.losses);
        if (els.bestScore) animateValue(els.bestScore, stats.bestScore);
        if (els.winStreak) animateValue(els.winStreak, stats.currentStreak);
        if (els.bestStreak) animateValue(els.bestStreak, stats.bestStreak);

        // Win rate bar
        const winRate = stats.gamesPlayed > 0
            ? Math.round((stats.wins / stats.gamesPlayed) * 100)
            : 0;

        if (els.winRateFill) {
            els.winRateFill.style.width = winRate + "%";
        }
        if (els.winRateLabel) {
            els.winRateLabel.textContent = `Win Rate: ${winRate}% (${stats.wins}W / ${stats.losses}L)`;
        }
    }

    return {
        /** Save a game result */
        save(win, score) {
            const stats = getStats();
            stats.gamesPlayed++;

            if (win) {
                stats.wins++;
                stats.currentStreak++;
                stats.totalScore += score;
                if (stats.currentStreak > stats.bestStreak) {
                    stats.bestStreak = stats.currentStreak;
                }
            } else {
                stats.losses++;
                stats.currentStreak = 0;
            }

            if (score > stats.bestScore) {
                stats.bestScore = score;
            }

            setStats(stats);
            renderStats();
        },

        /** Load and render current stats */
        load() {
            renderStats();
        },

        /** Get raw stats object */
        get() {
            return getStats();
        },
    };
})();

// Initialize on load
StatsManager.load();