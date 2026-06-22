/* ============================================
   ACHIEVEMENTS.JS — Achievement System
   Toast notifications, progress, unlock anims
   ============================================ */

/* --- Toast Notification System --- */
function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Auto-dismiss after 3.5 seconds
    setTimeout(() => {
        toast.classList.add("toast-out");
        toast.addEventListener("animationend", () => toast.remove());
    }, 3500);
}

/* --- Achievement Definitions --- */
const achievements = [
    {
        id: "firstWin",
        icon: "🏆",
        title: "First Victory",
        desc: "Win your first game",
        unlocked: false,
    },
    {
        id: "sharpShooter",
        icon: "🎯",
        title: "Sharp Shooter",
        desc: "Win in 3 or fewer attempts",
        unlocked: false,
    },
    {
        id: "speedMaster",
        icon: "⚡",
        title: "Speed Master",
        desc: "Win with 30+ seconds remaining",
        unlocked: false,
    },
    {
        id: "streak5",
        icon: "👑",
        title: "5-Win Streak",
        desc: "Win 5 games in a row",
        unlocked: false,
    },
    {
        id: "perfectGame",
        icon: "💎",
        title: "Perfect Game",
        desc: "Win on the first guess",
        unlocked: false,
    },
    {
        id: "centurion",
        icon: "💯",
        title: "Centurion",
        desc: "Score 200+ points in one game",
        unlocked: false,
    },
    {
        id: "hardModeHero",
        icon: "🦸",
        title: "Hard Mode Hero",
        desc: "Win on Hard or Expert difficulty",
        unlocked: false,
    },
    {
        id: "persistent",
        icon: "🔁",
        title: "Persistence",
        desc: "Play 10 games total",
        unlocked: false,
    },
];

const ACHIEVEMENTS_KEY = "ngp_achievements";

/* --- Load from localStorage --- */
function loadAchievements() {
    try {
        const saved = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY));
        if (saved) {
            achievements.forEach((a) => {
                const found = saved.find((x) => x.id === a.id);
                if (found && found.unlocked) {
                    a.unlocked = true;
                }
            });
        }
    } catch {
        // Fresh start
    }
    renderAchievements();
}

/* --- Render Badges --- */
function renderAchievements() {
    const container = document.getElementById("achievementContainer");
    if (!container) return;

    container.innerHTML = "";

    achievements.forEach((a) => {
        const badge = document.createElement("div");
        badge.className = a.unlocked ? "badge unlocked" : "badge";
        badge.setAttribute("data-achievement-id", a.id);
        badge.title = a.unlocked ? `${a.title} — Unlocked!` : `${a.title} — ${a.desc}`;

        badge.innerHTML = `
            <span class="badge__icon">${a.icon}</span>
            <div class="badge__info">
                <span class="badge__title">${a.title}</span>
                <span class="badge__desc">${a.desc}</span>
            </div>
        `;

        container.appendChild(badge);
    });
}

/* --- Unlock Achievement --- */
function unlockAchievement(id) {
    const achievement = achievements.find((a) => a.id === id);
    if (!achievement || achievement.unlocked) return;

    achievement.unlocked = true;

    // Save to localStorage
    localStorage.setItem(
        ACHIEVEMENTS_KEY,
        JSON.stringify(achievements.map((a) => ({ id: a.id, unlocked: a.unlocked })))
    );

    renderAchievements();

    // Bounce animation on the badge
    const badgeEl = document.querySelector(`[data-achievement-id="${id}"]`);
    if (badgeEl) {
        badgeEl.classList.add("just-unlocked");
        badgeEl.addEventListener("animationend", () => {
            badgeEl.classList.remove("just-unlocked");
        }, { once: true });
    }

    // Toast + Sound
    showToast(`🏅 ${achievement.title} Unlocked!`, "achievement");
    SoundManager.achievement();
}

/* --- Check Achievement Conditions --- */
function checkAchievements(gameData) {
    // gameData: { win, score, attempts, timeLeft, difficulty, streak, gamesPlayed }

    if (gameData.win) {
        unlockAchievement("firstWin");

        if (gameData.attempts <= 3) {
            unlockAchievement("sharpShooter");
        }

        if (gameData.attempts === 1) {
            unlockAchievement("perfectGame");
        }

        if (gameData.timeLeft >= 30) {
            unlockAchievement("speedMaster");
        }

        if (gameData.score >= 200) {
            unlockAchievement("centurion");
        }

        if (gameData.difficulty === "hard" || gameData.difficulty === "expert") {
            unlockAchievement("hardModeHero");
        }

        if (gameData.streak >= 5) {
            unlockAchievement("streak5");
        }
    }

    if (gameData.gamesPlayed >= 10) {
        unlockAchievement("persistent");
    }
}

// Initialize
loadAchievements();