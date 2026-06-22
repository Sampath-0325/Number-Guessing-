/* ============================================
   PARTICLES.JS — Animated Canvas Background
   Performance-optimized, theme-aware
   ============================================ */

(function () {
    "use strict";

    const canvas = document.getElementById("particleCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let particles = [];
    let animationId = null;
    let width = 0;
    let height = 0;

    const CONFIG = {
        count: 60,
        minSize: 1,
        maxSize: 3,
        minSpeed: 0.15,
        maxSpeed: 0.5,
        connectionDistance: 140,
        connectionOpacity: 0.06,
        mouseRadius: 180,
        mouseForce: 0.02,
    };

    // Reduce particles on mobile
    if (window.innerWidth < 768) {
        CONFIG.count = 30;
        CONFIG.connectionDistance = 100;
    }

    let mouse = { x: -1000, y: -1000 };

    function getThemeColors() {
        const theme = document.documentElement.getAttribute("data-theme");
        if (theme === "light") {
            return {
                particle: ["rgba(99,102,241,0.3)", "rgba(168,85,247,0.25)", "rgba(16,185,129,0.2)"],
                line: "rgba(99,102,241,",
            };
        }
        return {
            particle: ["rgba(129,140,248,0.35)", "rgba(192,132,252,0.25)", "rgba(52,211,153,0.2)"],
            line: "rgba(129,140,248,",
        };
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = CONFIG.minSize + Math.random() * (CONFIG.maxSize - CONFIG.minSize);
            this.speedX = (Math.random() - 0.5) * CONFIG.maxSpeed;
            this.speedY = (Math.random() - 0.5) * CONFIG.maxSpeed;
            const colors = getThemeColors().particle;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.baseOpacity = 0.3 + Math.random() * 0.5;
            this.opacity = this.baseOpacity;
            this.pulseSpeed = 0.005 + Math.random() * 0.01;
            this.pulseOffset = Math.random() * Math.PI * 2;
        }

        update(time) {
            // Pulse opacity
            this.opacity = this.baseOpacity + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.15;

            // Mouse interaction
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < CONFIG.mouseRadius) {
                const force = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius * CONFIG.mouseForce;
                this.speedX -= dx * force;
                this.speedY -= dy * force;
            }

            // Dampen speed
            this.speedX *= 0.999;
            this.speedY *= 0.999;

            // Minimum speed
            const speed = Math.sqrt(this.speedX * this.speedX + this.speedY * this.speedY);
            if (speed < CONFIG.minSpeed) {
                const angle = Math.atan2(this.speedY, this.speedX);
                this.speedX = Math.cos(angle) * CONFIG.minSpeed;
                this.speedY = Math.sin(angle) * CONFIG.minSpeed;
            }

            this.x += this.speedX;
            this.y += this.speedY;

            // Wrap around edges
            if (this.x < -10) this.x = width + 10;
            if (this.x > width + 10) this.x = -10;
            if (this.y < -10) this.y = height + 10;
            if (this.y > height + 10) this.y = -10;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    function init() {
        resize();
        particles = [];
        for (let i = 0; i < CONFIG.count; i++) {
            particles.push(new Particle());
        }
    }

    function drawConnections() {
        const lineColor = getThemeColors().line;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < CONFIG.connectionDistance) {
                    const opacity = (1 - dist / CONFIG.connectionDistance) * CONFIG.connectionOpacity;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = lineColor + opacity + ")";
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate(time) {
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
            p.update(time);
            p.draw();
        }

        drawConnections();

        animationId = requestAnimationFrame(animate);
    }

    // Event listeners
    window.addEventListener("resize", () => {
        resize();
        // Reposition out-of-bounds particles
        for (const p of particles) {
            if (p.x > width) p.x = Math.random() * width;
            if (p.y > height) p.y = Math.random() * height;
        }
    });

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener("mouseleave", () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    // Re-color particles on theme change
    window.addEventListener("themeChanged", () => {
        for (const p of particles) {
            const colors = getThemeColors().particle;
            p.color = colors[Math.floor(Math.random() * colors.length)];
        }
    });

    // Start
    init();
    animate(0);

    // Expose for cleanup if needed
    window._particleSystem = {
        stop: () => cancelAnimationFrame(animationId),
        restart: () => { init(); animate(0); }
    };
})();
