// ==========================================
// SYNERGY LAB - Groupwork Dynamics Engine
// Fullscreen Background Dynamics & Interaction
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    try { initCustomCursor(); } catch (e) { console.warn('Cursor error:', e); }
    try { initThemeManager(); } catch (e) { console.warn('Theme error:', e); }
    try { initLiveClock(); } catch (e) { console.warn('Clock error:', e); }
    try { initBackgroundCanvas(); } catch (e) { console.warn('Background canvas error:', e); }
});

// ------------------------------------------
// 1. Custom Cursor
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

    const hoverables = document.querySelectorAll('a, button, input, .lesson-card, .reflection-item');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
}

// ------------------------------------------
// 2. Theme Manager
// ------------------------------------------
function initThemeManager() {
    const themeBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    const savedTheme = localStorage.getItem('synergy-theme');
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
        try { localStorage.setItem('synergy-theme', theme); } catch (e) {}
        window.dispatchEvent(new CustomEvent('themeChange', { detail: { theme } }));
    }
}

// ------------------------------------------
// 3. Live JST Clock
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
// 4. Fullscreen Background Dynamics Engine
// ------------------------------------------
function initBackgroundCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const diversityInput = document.getElementById('param-diversity');
    const synergyInput = document.getElementById('param-synergy');
    const valDiversity = document.getElementById('val-diversity');
    const valSynergy = document.getElementById('val-synergy');
    const statEntropy = document.getElementById('stat-entropy');
    const statNodes = document.getElementById('stat-nodes');
    const resetBtn = document.getElementById('btn-reset-studio');
    const modeButtons = document.querySelectorAll('.mode-btn');

    let width = 0, height = 0;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let diversityVal = diversityInput ? parseInt(diversityInput.value, 10) : 4;
    let synergyMult = synergyInput ? parseFloat(synergyInput.value) : 0.8;
    let currentMode = 'synergy';

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        createNodes();
    }

    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Controls
    if (diversityInput) {
        diversityInput.addEventListener('input', (e) => {
            diversityVal = parseInt(e.target.value, 10);
            const labels = ['Low', 'Moderate', 'Balanced', 'High', 'Maximum'];
            if (valDiversity) valDiversity.textContent = labels[diversityVal - 1] || 'Balanced';
            createNodes();
        });
    }

    if (synergyInput) {
        synergyInput.addEventListener('input', (e) => {
            synergyMult = parseFloat(e.target.value);
            if (valSynergy) valSynergy.textContent = synergyMult.toFixed(1);
        });
    }

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.getAttribute('data-mode') || 'synergy';
            if (statEntropy) {
                statEntropy.textContent = currentMode === 'chaos' ? 'HIGH (CHAOS)' : (currentMode === 'harmony' ? 'HARMONIC' : 'BALANCED');
            }
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (diversityInput) diversityInput.value = 4;
            if (synergyInput) synergyInput.value = 0.8;
            diversityVal = 4;
            synergyMult = 0.8;
            currentMode = 'synergy';
            if (valDiversity) valDiversity.textContent = 'High';
            if (valSynergy) valSynergy.textContent = '0.8';
            if (statEntropy) statEntropy.textContent = 'BALANCED';
            modeButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === 'synergy'));
            createNodes();
        });
    }

    // Nodes (Team Members Dynamics Model)
    let nodes = [];
    function createNodes() {
        nodes = [];
        const count = Math.min(Math.floor((width * height) / 9000), 160);
        if (statNodes) statNodes.textContent = count;

        for (let i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * (1 + diversityVal * 0.4),
                vy: (Math.random() - 0.5) * (1 + diversityVal * 0.4),
                radius: Math.random() * 2.5 + 1.2,
                phase: Math.random() * Math.PI * 2
            });
        }
    }
    resize();

    // Attractor 3D Points for Chaos Mode
    let chaosState = { x: 0.1, y: 0.1, z: 0.1 };
    let chaosPoints = [];

    let step = 0;
    function render() {
        step += 0.01 * synergyMult;
        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';
        const strokeColor = theme === 'dark' ? 'rgba(212, 163, 115, ' : 'rgba(184, 92, 55, ';

        if (currentMode === 'synergy') {
            // Synergy Network Mode
            const maxDist = 120 * synergyMult;

            nodes.forEach((n, idx) => {
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                // Mouse interaction attraction
                const mDist = Math.hypot(mouseX - n.x, mouseY - n.y);
                if (mDist < 160) {
                    n.x += (mouseX - n.x) * 0.01;
                    n.y += (mouseY - n.y) * 0.01;
                }

                // Connections
                for (let j = idx + 1; j < nodes.length; j++) {
                    const n2 = nodes[j];
                    const dist = Math.hypot(n.x - n2.x, n.y - n2.y);
                    if (dist < maxDist) {
                        const alpha = (1 - dist / maxDist) * 0.25;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(n2.x, n2.y);
                        ctx.strokeStyle = `${strokeColor}${alpha})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
                ctx.fillStyle = primaryColor;
                ctx.fill();
            });
        } else if (currentMode === 'chaos') {
            // Chaos Attractor Mode (Lorenz Dynamics)
            const sigma = 10, rho = 28, beta = 8 / 3;
            const dt = 0.008 * synergyMult;

            for (let k = 0; k < 3; k++) {
                const dx = sigma * (chaosState.y - chaosState.x) * dt;
                const dy = (chaosState.x * (rho - chaosState.z) - chaosState.y) * dt;
                const dz = (chaosState.x * chaosState.y - beta * chaosState.z) * dt;
                chaosState.x += dx;
                chaosState.y += dy;
                chaosState.z += dz;
                chaosPoints.push({ x: chaosState.x, y: chaosState.y, z: chaosState.z });
            }

            if (chaosPoints.length > 1200) chaosPoints.splice(0, 3);

            const cx = width / 2;
            const cy = height / 2;
            const scale = Math.min(width, height) / 55;

            ctx.beginPath();
            for (let i = 0; i < chaosPoints.length; i++) {
                const p = chaosPoints[i];
                const pz = p.z - 25;
                const cosY = Math.cos(step * 0.3);
                const sinY = Math.sin(step * 0.3);

                const rx = p.x * cosY + pz * sinY;
                const ry = p.y;

                const sx = cx + rx * scale;
                const sy = cy + ry * scale;

                if (i === 0) ctx.moveTo(sx, sy);
                else ctx.lineTo(sx, sy);
            }
            ctx.strokeStyle = `${strokeColor}0.35)`;
            ctx.lineWidth = 1.0;
            ctx.stroke();
        } else if (currentMode === 'harmony') {
            // Harmonic Wave Oscillators
            const lines = 12;
            ctx.lineWidth = 1.2;

            for (let l = 0; l < lines; l++) {
                ctx.beginPath();
                const yBase = (height / (lines + 1)) * (l + 1);

                for (let x = 0; x <= width; x += 15) {
                    const wave1 = Math.sin(x * 0.005 + step + l * 0.4) * 35;
                    const wave2 = Math.cos(x * 0.01 - step * 0.5) * 20;
                    const y = yBase + wave1 + wave2;

                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }

                ctx.strokeStyle = `${strokeColor}0.2)`;
                ctx.stroke();
            }
        }

        requestAnimationFrame(render);
    }
    render();
}
