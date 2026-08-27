// ==========================================
// SYNERGY LAB - Groupwork Dynamics & Graph Engine
// Fullscreen Background Dynamics + Interactive Performance Analytics
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    try { initCustomCursor(); } catch (e) { console.warn('Cursor error:', e); }
    try { initThemeManager(); } catch (e) { console.warn('Theme error:', e); }
    try { initLiveClock(); } catch (e) { console.warn('Clock error:', e); }
    try { initBackgroundCanvas(); } catch (e) { console.warn('Background canvas error:', e); }
    try { initGraphCanvas(); } catch (e) { console.warn('Graph canvas error:', e); }
    try { initReflectionChecklist(); } catch (e) { console.warn('Reflection error:', e); }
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

    const hoverables = document.querySelectorAll('a, button, input, .lesson-card, .reflection-item, .studio-graph-card, .author-text-content');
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
        try { localStorage.setItem('synergy-theme', theme); } catch (e) { }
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

// Shared State for Dynamics & Graph
const globalState = {
    diversity: 4,
    synergy: 0.8,
    mode: 'synergy'
};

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
    const resetBtn = document.getElementById('btn-reset-studio');
    const modeButtons = document.querySelectorAll('.mode-btn');

    let width = 0, height = 0;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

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

    if (diversityInput) {
        diversityInput.addEventListener('input', (e) => {
            globalState.diversity = parseInt(e.target.value, 10);
            const labels = ['Low', 'Moderate', 'Balanced', 'High', 'Maximum'];
            if (valDiversity) valDiversity.textContent = labels[globalState.diversity - 1] || 'Balanced';
            createNodes();
            window.dispatchEvent(new Event('paramChange'));
        });
    }

    if (synergyInput) {
        synergyInput.addEventListener('input', (e) => {
            globalState.synergy = parseFloat(e.target.value);
            if (valSynergy) valSynergy.textContent = globalState.synergy.toFixed(1);
            window.dispatchEvent(new Event('paramChange'));
        });
    }

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            globalState.mode = btn.getAttribute('data-mode') || 'synergy';
            if (statEntropy) {
                statEntropy.textContent = globalState.mode === 'chaos' ? 'CHAOS (HIGH)' : (globalState.mode === 'harmony' ? 'HARMONIC' : 'OPTIMAL');
            }
            window.dispatchEvent(new Event('paramChange'));
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (diversityInput) diversityInput.value = 4;
            if (synergyInput) synergyInput.value = 0.8;
            globalState.diversity = 4;
            globalState.synergy = 0.8;
            globalState.mode = 'synergy';
            if (valDiversity) valDiversity.textContent = 'High';
            if (valSynergy) valSynergy.textContent = '0.8';
            if (statEntropy) statEntropy.textContent = 'OPTIMAL';
            modeButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === 'synergy'));
            createNodes();
            window.dispatchEvent(new Event('paramChange'));
        });
    }

    let nodes = [];
    function createNodes() {
        nodes = [];
        const count = Math.min(Math.floor((width * height) / 9000), 160);

        for (let i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * (1 + globalState.diversity * 0.4),
                vy: (Math.random() - 0.5) * (1 + globalState.diversity * 0.4),
                radius: Math.random() * 2.5 + 1.2,
            });
        }
    }
    resize();

    let chaosState = { x: 0.1, y: 0.1, z: 0.1 };
    let chaosPoints = [];
    let step = 0;

    function render() {
        step += 0.01 * globalState.synergy;
        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';
        const strokeColor = theme === 'dark' ? 'rgba(212, 163, 115, ' : 'rgba(184, 92, 55, ';

        if (globalState.mode === 'synergy') {
            const maxDist = 120 * globalState.synergy;

            nodes.forEach((n, idx) => {
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                const mDist = Math.hypot(mouseX - n.x, mouseY - n.y);
                if (mDist < 160) {
                    n.x += (mouseX - n.x) * 0.01;
                    n.y += (mouseY - n.y) * 0.01;
                }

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
        } else if (globalState.mode === 'chaos') {
            const sigma = 10, rho = 28, beta = 8 / 3;
            const dt = 0.008 * globalState.synergy;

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
        } else if (globalState.mode === 'harmony') {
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

// ------------------------------------------
// 5. Teamwork Dynamics Analytics & Performance Graph
// ------------------------------------------
function initGraphCanvas() {
    const canvas = document.getElementById('graph-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const statScore = document.getElementById('stat-score');
    const statEntropy = document.getElementById('stat-entropy');
    const graphBadge = document.getElementById('graph-badge');
    const graphMeta = document.getElementById('graph-meta');

    let width = 0, height = 0;

    function resize() {
        const parent = canvas.parentElement;
        if (!parent) return;
        width = canvas.width = parent.offsetWidth;
        height = canvas.height = parent.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function updateAnalytics() {
        const synergy = globalState.synergy;
        const diversity = globalState.diversity;

        let score = Math.round(
            100 * Math.exp(-Math.pow(synergy - 1.1, 2) / 0.5) * (0.6 + (diversity / 5) * 0.4)
        );
        if (globalState.mode === 'chaos') score = Math.max(35, score - 25);
        if (globalState.mode === 'harmony') score = Math.min(95, score + 5);

        if (statScore) statScore.textContent = `${score} / 100`;

        let badgeText = '共創高パフォーマンス領域';
        let entropyText = 'OPTIMAL';

        if (synergy < 0.4) {
            badgeText = '思考停止・対話不足領域 (Low Synergy)';
            entropyText = 'STAGNANT';
        } else if (synergy > 1.6) {
            badgeText = '過度な衝突・発散領域 (High Friction)';
            entropyText = 'HIGH FRICTION';
        } else if (globalState.mode === 'chaos') {
            badgeText = '混沌・混乱状態 (Chaotic State)';
            entropyText = 'CHAOS';
        }

        if (graphBadge) graphBadge.textContent = badgeText;
        if (statEntropy) statEntropy.textContent = entropyText;
        if (graphMeta) graphMeta.textContent = `X: Synergy (${synergy.toFixed(1)}) | Y: Performance (${score}%)`;
    }

    window.addEventListener('paramChange', updateAnalytics);
    updateAnalytics();

    let step = 0;

    function render() {
        step += 0.03;
        if (!width || !height) {
            requestAnimationFrame(render);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';
        const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
        const textColor = theme === 'dark' ? '#908d88' : '#6e6c67';

        const padding = { top: 30, right: 30, bottom: 40, left: 50 };
        const graphW = width - padding.left - padding.right;
        const graphH = height - padding.top - padding.bottom;

        ctx.lineWidth = 1;
        ctx.strokeStyle = gridColor;
        ctx.fillStyle = textColor;
        ctx.font = '10px "JetBrains Mono", monospace';

        for (let i = 0; i <= 4; i++) {
            const y = padding.top + (graphH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();

            const val = 100 - i * 25;
            ctx.fillText(`${val}%`, padding.left - 35, y + 3);
        }

        for (let j = 0; j <= 4; j++) {
            const x = padding.left + (graphW / 4) * j;
            ctx.beginPath();
            ctx.moveTo(x, padding.top);
            ctx.lineTo(x, height - padding.bottom);
            ctx.stroke();

            const xVal = (j * 0.5).toFixed(1);
            ctx.fillText(`Syn ${xVal}`, x - 15, height - padding.bottom + 20);
        }

        ctx.beginPath();
        const pts = 60;

        for (let k = 0; k <= pts; k++) {
            const ratio = k / pts;
            const synVal = ratio * 2.0;
            const divVal = globalState.diversity;

            let perf = Math.exp(-Math.pow(synVal - 1.1, 2) / 0.5) * (0.6 + (divVal / 5) * 0.4);
            perf += Math.sin(step + ratio * Math.PI * 4) * 0.02;

            const px = padding.left + ratio * graphW;
            const py = height - padding.bottom - perf * graphH;

            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }

        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
        gradient.addColorStop(0, theme === 'dark' ? 'rgba(212, 163, 115, 0.25)' : 'rgba(184, 92, 55, 0.25)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.lineTo(width - padding.right, height - padding.bottom);
        ctx.lineTo(padding.left, height - padding.bottom);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        const activeRatio = Math.min(Math.max(globalState.synergy / 2.0, 0), 1);
        const activeSyn = globalState.synergy;
        const activeDiv = globalState.diversity;
        let activePerf = Math.exp(-Math.pow(activeSyn - 1.1, 2) / 0.5) * (0.6 + (activeDiv / 5) * 0.4);
        activePerf = Math.min(Math.max(activePerf, 0.05), 0.98);

        const pointX = padding.left + activeRatio * graphW;
        const pointY = height - padding.bottom - activePerf * graphH;

        const pulseR = 6 + Math.sin(step * 3) * 2;
        ctx.beginPath();
        ctx.arc(pointX, pointY, pulseR + 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(82, 183, 136, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pointX, pointY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#52b788';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        requestAnimationFrame(render);
    }
    render();
}

// ------------------------------------------
// 6. Self-Reflection Checklist & Hackathon GO Trigger
// ------------------------------------------
function initReflectionChecklist() {
    const checkboxes = document.querySelectorAll('.reflection-item input[type="checkbox"]');
    const triggerBox = document.getElementById('hackathon-trigger-box');
    const goBtn = document.getElementById('btn-hackathon-go');

    if (!checkboxes.length || !triggerBox) return;

    function checkAllCompleted() {
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);

        if (allChecked) {
            if (!triggerBox.classList.contains('active')) {
                triggerBox.classList.add('active');
                triggerBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                launchConfetti();
            }
        } else {
            triggerBox.classList.remove('active');
        }
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', checkAllCompleted);
    });

    if (goBtn) {
        goBtn.addEventListener('click', () => {
            launchConfetti();
            alert('🚀 【出撃準備完了！】\n\n奇跡の天才革命家 T.K. と共に、ハッカソンでの大勝利へ向けて出撃します！！\n散っていった仲間の想いを胸に、最高のチームワークで奇跡を起こそう！✨ \nチームワークの合言葉は複雑系解析論に!');
        });
    }
}

// Party Confetti Celebration Animation
function launchConfetti() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const confettiCount = 120;
    const colors = ['#d4a373', '#e07a5f', '#f4a261', '#2a9d8f', '#e76f51', '#ffffff', '#52b788'];
    const confetti = [];

    for (let i = 0; i < confettiCount; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: canvas.height + Math.random() * 50,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 6,
            vy: -(Math.random() * 12 + 10),
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.2
        });
    }

    let frames = 0;
    function animateConfetti() {
        frames++;
        confetti.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.3; // Gravity
            p.rotation += p.vRot;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });

        if (frames < 180) {
            requestAnimationFrame(animateConfetti);
        }
    }
    animateConfetti();
}
