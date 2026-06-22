/* ============================================
   SOUNDS.JS — Web Audio API Sound Manager
   Procedural tone generation (no audio files)
   ============================================ */

const SoundManager = (function () {
    "use strict";

    let audioCtx = null;
    let enabled = true;
    let volume = 0.3;

    function getCtx() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playTone(frequency, duration, type = "sine", fadeOut = true) {
        if (!enabled) return;
        try {
            const ctx = getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(frequency, ctx.currentTime);
            gain.gain.setValueAtTime(volume, ctx.currentTime);

            if (fadeOut) {
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            }

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
        } catch (e) {
            // Silently fail if audio not available
        }
    }

    function playChord(frequencies, duration, type = "sine") {
        frequencies.forEach((f, i) => {
            setTimeout(() => playTone(f, duration, type), i * 50);
        });
    }

    return {
        /** Toggle sound on/off */
        toggle() {
            enabled = !enabled;
            return enabled;
        },

        /** Get current enabled state */
        isEnabled() {
            return enabled;
        },

        /** Set volume (0-1) */
        setVolume(v) {
            volume = Math.max(0, Math.min(1, v));
        },

        /** UI button click */
        click() {
            playTone(800, 0.08, "sine");
        },

        /** Guess submitted */
        guess() {
            playTone(440, 0.15, "triangle");
        },

        /** Wrong guess — lower */
        wrongLow() {
            playTone(300, 0.2, "sawtooth");
            setTimeout(() => playTone(250, 0.15, "sawtooth"), 100);
        },

        /** Wrong guess — higher */
        wrongHigh() {
            playTone(500, 0.2, "sawtooth");
            setTimeout(() => playTone(550, 0.15, "sawtooth"), 100);
        },

        /** Close guess (hot) */
        hot() {
            playTone(600, 0.12, "sine");
            setTimeout(() => playTone(700, 0.12, "sine"), 80);
        },

        /** Correct guess — win fanfare */
        win() {
            const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
            notes.forEach((f, i) => {
                setTimeout(() => playTone(f, 0.4, "sine"), i * 120);
            });
        },

        /** Lose sound */
        lose() {
            playTone(300, 0.3, "sawtooth");
            setTimeout(() => playTone(250, 0.3, "sawtooth"), 150);
            setTimeout(() => playTone(200, 0.5, "sawtooth"), 300);
        },

        /** Timer warning tick */
        tick() {
            playTone(1000, 0.05, "square");
        },

        /** Achievement unlocked */
        achievement() {
            playChord([523, 659, 784], 0.3, "sine");
            setTimeout(() => playTone(1047, 0.4, "sine"), 200);
        },

        /** Game start */
        start() {
            playTone(440, 0.1, "sine");
            setTimeout(() => playTone(554, 0.1, "sine"), 100);
            setTimeout(() => playTone(659, 0.15, "sine"), 200);
        },

        /** Initialize audio context on user interaction */
        init() {
            getCtx();
        }
    };
})();
