// ==========================================
// ATELIER MONOCHROME - Interactive Engine (Defensive & Robust)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    try { initCustomCursor(); } catch (e) { console.warn('Cursor init warning:', e); }
    try { initThemeManager(); } catch (e) { console.warn('Theme init warning:', e); }
    try { initLiveClock(); } catch (e) { console.warn('Clock init warning:', e); }
    try { initHeroCanvas(); } catch (e) { console.warn('Hero canvas init warning:', e); }
    try { initStudioCanvas(); } catch (e) { console.warn('Studio canvas init warning:', e); }
});

// ------------------------------------------
// 1. Custom Cursor Follower
// ------------------------------------------
function initCustomCursor() {
    const dot = document.getElementById('cursor-dot');
    const follower = document.getElementById('cursor-follower');

    if (!dot || !follower || window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    function animateCursor() {
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;
        follower.style.left = `${followerX}px`;
        follower.style.top = `${followerY}px`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const hoverables = document.querySelectorAll('a, button, input, .craft-card');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
}

// ------------------------------------------
// 2. Theme Manager (Dark / Light)
// ------------------------------------------
function initThemeManager() {
    const themeBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    const savedTheme = localStorage.getItem('atelier-theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemDark ? 'dark' : 'light');

    setTheme(initialTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme);
        });
    }

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        try {
            localStorage.setItem('atelier-theme', theme);
        } catch (e) {
            // クッキー制限やプライベートモード対策
        }
        window.dispatchEvent(new CustomEvent('themeChange', { detail: { theme } }));
    }
}

// ------------------------------------------
// 3. Live Clock in Header
// ------------------------------------------
function initLiveClock() {
    const clockEl = document.getElementById('live-clock');
    if (!clockEl) return;

    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ja-JP', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        clockEl.textContent = `${timeString} JST`;
    }
    updateTime();
    setInterval(updateTime, 1000);
}

// ------------------------------------------
// 4. Hero Background Canvas
// ------------------------------------------
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0;
    let mouseX = 0, mouseY = 0;

    function resize() {
        width = canvas.width = canvas.offsetWidth || 300;
        height = canvas.height = canvas.offsetHeight || 150;
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    let step = 0;
    function render() {
        if (width === 0 || height === 0) {
            requestAnimationFrame(render);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const lineColor = theme === 'dark' ? 'rgba(212, 163, 115, 0.15)' : 'rgba(184, 92, 55, 0.12)';
        const accentColor = theme === 'dark' ? 'rgba(212, 163, 115, 0.4)' : 'rgba(184, 92, 55, 0.35)';

        step += 0.008;

        const cols = 24;
        const rows = 6;
        const cellW = width / cols;
        const cellH = height / rows;

        for (let i = 0; i <= cols; i++) {
            for (let j = 0; j <= rows; j++) {
                const x = i * cellW;
                const y = j * cellH;

                const dist = Math.hypot(mouseX - x, mouseY - y);
                const offset = Math.sin(step + dist * 0.01) * 8;

                ctx.beginPath();
                ctx.arc(x, y + offset, dist < 120 ? 3 : 1.5, 0, Math.PI * 2);
                ctx.fillStyle = dist < 120 ? accentColor : lineColor;
                ctx.fill();

                if (i < cols && j < rows) {
                    ctx.beginPath();
                    ctx.moveTo(x, y + offset);
                    ctx.lineTo(x + cellW, y + cellH + Math.sin(step + (i + 1) * 0.3) * 8);
                    ctx.strokeStyle = lineColor;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(render);
    }
    render();
}

// ------------------------------------------
// 5. Studio Interactive Canvas
// ------------------------------------------
function initStudioCanvas() {
    const canvas = document.getElementById('studio-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const densityInput = document.getElementById('param-density');
    const speedInput = document.getElementById('param-speed');
    const valDensity = document.getElementById('val-density');
    const valSpeed = document.getElementById('val-speed');
    const fpsCounter = document.getElementById('fps-counter');
    const resIndicator = document.getElementById('res-indicator');
    const mouseCoordsEl = document.getElementById('mouse-coords');
    const resetBtn = document.getElementById('btn-reset-studio');
    const modeButtons = document.querySelectorAll('.mode-btn');

    let width = 0, height = 0;
    let particleCount = densityInput ? parseInt(densityInput.value, 10) : 120;
    let speedMult = speedInput ? parseFloat(speedInput.value) : 1.0;
    let currentMode = 'grid';
    let mouseX = 0, mouseY = 0;

    function resize() {
        const parent = canvas.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        width = canvas.width = rect.width || 600;
        height = canvas.height = rect.height || 400;
        if (resIndicator) resIndicator.textContent = `${Math.round(width)}x${Math.round(height)}`;
    }
    resize();
    window.addEventListener('resize', resize);

    if (canvas.parentElement) {
        canvas.parentElement.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
            if (mouseCoordsEl) {
                mouseCoordsEl.textContent = `X: ${Math.round(mouseX).toString().padStart(3, '0')} | Y: ${Math.round(mouseY).toString().padStart(3, '0')}`;
            }
        });
    }

    if (densityInput) {
        densityInput.addEventListener('input', (e) => {
            particleCount = parseInt(e.target.value, 10);
            if (valDensity) valDensity.textContent = particleCount;
            createParticles();
        });
    }

    if (speedInput) {
        speedInput.addEventListener('input', (e) => {
            speedMult = parseFloat(e.target.value);
            if (valSpeed) valSpeed.textContent = speedMult.toFixed(1);
        });
    }

    if (modeButtons.length > 0) {
        modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                modeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMode = btn.getAttribute('data-mode') || 'grid';
            });
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (densityInput) densityInput.value = 120;
            if (speedInput) speedInput.value = 1.0;
            particleCount = 120;
            speedMult = 1.0;
            if (valDensity) valDensity.textContent = '120';
            if (valSpeed) valSpeed.textContent = '1.0';
            currentMode = 'grid';
            modeButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === 'grid'));
            createParticles();
        });
    }

    let particles = [];
    function createParticles() {
        particles = [];
        const count = width > 0 ? particleCount : 50;
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * (width || 600),
                y: Math.random() * (height || 400),
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                size: Math.random() * 2 + 1,
                angle: Math.random() * Math.PI * 2
            });
        }
    }
    createParticles();

    let lastTime = performance.now();
    let frameCount = 0;

    function render(currentTime) {
        frameCount++;
        if (currentTime - lastTime >= 1000) {
            if (fpsCounter) fpsCounter.textContent = frameCount;
            frameCount = 0;
            lastTime = currentTime;
        }

        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';
        const lineStroke = theme === 'dark' ? 'rgba(212, 163, 115, 0.12)' : 'rgba(184, 92, 55, 0.1)';

        particles.forEach((p, idx) => {
            if (currentMode === 'grid') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                for (let j = idx + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (dist < 90) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = lineStroke;
                        ctx.lineWidth = 1 - dist / 90;
                        ctx.stroke();
                    }
                }
            } else if (currentMode === 'wave') {
                p.angle += 0.02 * speedMult;
                p.x += Math.cos(p.angle) * 1.2 * speedMult;
                p.y += Math.sin(p.angle + idx) * 0.8 * speedMult;
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;
            } else if (currentMode === 'vortex') {
                const dx = mouseX - p.x;
                const dy = mouseY - p.y;
                const dist = Math.hypot(dx, dy);
                const angle = Math.atan2(dy, dx) + Math.PI / 2;

                p.x += Math.cos(angle) * (150 / (dist + 30)) * 2 * speedMult;
                p.y += Math.sin(angle) * (150 / (dist + 30)) * 2 * speedMult;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = primaryColor;
            ctx.fill();
        });

        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}
