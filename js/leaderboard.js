/* ============================================
   LEADERBOARD.JS — Top 10 Leaderboard
   Medals, difficulty tags, formatting
   ============================================ */

const LeaderboardManager = (function () {
    "use strict";

    const STORAGE_KEY = "ngp_leaderboard";
    const MAX_ENTRIES = 10;

    const RANK_MEDALS = ["🥇", "🥈", "🥉"];

    function getBoard() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function setBoard(board) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    }

    function formatScore(score) {
        return score.toLocaleString();
    }

    function render() {
        const board = getBoard();
        const list = document.getElementById("leaderboardList");
        const footer = document.getElementById("leaderboardFooter");

        if (!list) return;

        list.innerHTML = "";

        if (board.length === 0) {
            list.innerHTML = `<div class="leaderboard-empty">
                <p>🏆 No scores yet</p>
                <p>Be the first to make the leaderboard!</p>
            </div>`;
            if (footer) footer.innerHTML = "";
            return;
        }

        board.forEach((entry, index) => {
            const li = document.createElement("li");
            const rankClass = index === 0 ? "leaderboard-item--gold"
                : index === 1 ? "leaderboard-item--silver"
                : index === 2 ? "leaderboard-item--bronze"
                : "";

            li.className = `leaderboard-item ${rankClass}`;
            li.innerHTML = `
                <span class="leaderboard-item__rank">${RANK_MEDALS[index] || (index + 1)}</span>
                <span class="leaderboard-item__name">${escapeHtml(entry.name)}</span>
                <span class="leaderboard-item__score">${formatScore(entry.score)}</span>
                ${entry.difficulty ? `<span class="leaderboard-item__difficulty">${entry.difficulty}</span>` : ""}
            `;
            list.appendChild(li);
        });

        // Clear button
        if (footer && board.length > 0) {
            footer.innerHTML = `<button class="btn btn--ghost btn--sm" id="clearLeaderboard">🗑️ Clear</button>`;
            document.getElementById("clearLeaderboard").addEventListener("click", () => {
                if (confirm("Clear all leaderboard data?")) {
                    setBoard([]);
                    render();
                    if (typeof showToast === "function") {
                        showToast("Leaderboard cleared", "warning");
                    }
                }
            });
        }
    }

    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    return {
        /** Save a new entry */
        save(name, score, difficulty = "") {
            const board = getBoard();

            board.push({
                name: name.substring(0, 20),
                score,
                difficulty,
                date: new Date().toISOString(),
            });

            board.sort((a, b) => b.score - a.score);
            const trimmed = board.slice(0, MAX_ENTRIES);

            setBoard(trimmed);
            render();
        },

        /** Load and render */
        load() {
            render();
        },
    };
})();

// Initialize on load
LeaderboardManager.load();