/* ============================================
   THEME.JS — Dual Theme System
   Uses data-theme attribute on <html>
   ============================================ */

(function () {
    "use strict";

    const toggle = document.getElementById("themeToggle");
    const root = document.documentElement;

    // Load saved theme or default to dark
    const saved = localStorage.getItem("theme") || "dark";
    applyTheme(saved);

    toggle.addEventListener("click", () => {
        const current = root.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("theme", next);

        SoundManager.click();
    });

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);

        // Update toggle icon
        toggle.textContent = theme === "dark" ? "🌙" : "☀️";
        toggle.setAttribute("title", theme === "dark" ? "Switch to Light" : "Switch to Dark");

        // Update meta theme color
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.content = theme === "dark" ? "#0a0e1a" : "#f8fafc";
        }

        // Dispatch event for particles and other listeners
        window.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme } }));
    }
})();