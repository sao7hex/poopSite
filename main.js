// ==========================================
// ATELIER MONOCHROME - Complex Systems Dynamics Engine
// Nonlinear Systems, Chaos Theory & Strange Attractors
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    try { initCustomCursor(); } catch (e) { console.warn('Cursor error:', e); }
    try { initThemeManager(); } catch (e) { console.warn('Theme error:', e); }
    try { initLiveClock(); } catch (e) { console.warn('Clock error:', e); }
    try { initHeroCanvas(); } catch (e) { console.warn('Hero canvas error:', e); }
    try { initStudioCanvas(); } catch (e) { console.warn('Studio canvas error:', e); }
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

    const hoverables = document.querySelectorAll('a, button, input, .craft-card');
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
        try { localStorage.setItem('atelier-theme', theme); } catch (e) {}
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
// 4. Hero Section: 3D Lorenz Attractor Simulation
// ------------------------------------------
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0;
    let angleX = 0.5, angleY = 0.5;
    let isDragging = false;
    let lastMouseX = 0, lastMouseY = 0;

    const container = canvas.parentElement;

    function resize() {
        width = canvas.width = container ? container.offsetWidth : 800;
        height = canvas.height = container ? container.offsetHeight : 320;
    }
    resize();
    window.addEventListener('resize', resize);

    if (container) {
        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        });

        window.addEventListener('mouseup', () => isDragging = false);

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - lastMouseX;
            const dy = e.clientY - lastMouseY;
            angleY += dx * 0.005;
            angleX += dy * 0.005;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        });
    }

    // Lorenz Attractor Parameters
    const sigma = 10;
    const rho = 28;
    const beta = 8 / 3;

    let x = 0.1, y = 0, z = 0;
    const points = [];
    const maxPoints = 1200;

    function render() {
        if (!width || !height) {
            requestAnimationFrame(render);
            return;
        }

        // Compute Lorenz Differential Equations
        const dt = 0.008;
        const dx = sigma * (y - x) * dt;
        const dy = (x * (rho - z) - y) * dt;
        const dz = (x * y - beta * z) * dt;

        x += dx;
        y += dy;
        z += dz;

        points.push({ x, y, z });
        if (points.length > maxPoints) points.shift();

        // Slow auto rotation when not dragging
        if (!isDragging) {
            angleY += 0.003;
        }

        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';

        ctx.lineWidth = 1.2;

        const scale = Math.min(width, height) / 65;
        const cx = width / 2;
        const cy = height / 2 + 10;

        const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
        const cosY = Math.cos(angleY), sinY = Math.sin(angleY);

        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const pz = p.z - 25; // center around attractor balance point

            // 3D Rotation
            const rx1 = p.x * cosY + pz * sinY;
            const ry1 = p.y;
            const rz1 = -p.x * sinY + pz * cosY;

            const rx2 = rx1;
            const ry2 = ry1 * cosX - rz1 * sinX;

            const screenX = cx + rx2 * scale;
            const screenY = cy + ry2 * scale;

            if (i === 0) {
                ctx.moveTo(screenX, screenY);
            } else {
                ctx.lineTo(screenX, screenY);
            }
        }

        const alpha = theme === 'dark' ? 0.75 : 0.85;
        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = alpha;
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Head glowing particle
        if (points.length > 0) {
            const lastP = points[points.length - 1];
            const pz = lastP.z - 25;
            const rx1 = lastP.x * cosY + pz * sinY;
            const ry1 = lastP.y;
            const rz1 = -lastP.x * sinY + pz * cosY;
            const rx2 = rx1;
            const ry2 = ry1 * cosX - rz1 * sinX;

            const headX = cx + rx2 * scale;
            const headY = cy + ry2 * scale;

            ctx.beginPath();
            ctx.arc(headX, headY, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = primaryColor;
            ctx.fill();
        }

        requestAnimationFrame(render);
    }
    render();
}

// ------------------------------------------
// 5. Complex Systems Laboratory Studio
// (Lorenz, Clifford, Thomas Attractors)
// ------------------------------------------
function initStudioCanvas() {
    const canvas = document.getElementById('studio-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const speedInput = document.getElementById('param-speed');
    const trailInput = document.getElementById('param-trail');
    const valSpeed = document.getElementById('val-speed');
    const valTrail = document.getElementById('val-trail');
    const fpsCounter = document.getElementById('fps-counter');
    const iterIndicator = document.getElementById('iter-indicator');
    const formulaDisplay = document.getElementById('formula-display');
    const modelTag = document.getElementById('model-tag');
    const mouseCoordsEl = document.getElementById('mouse-coords');
    const resetBtn = document.getElementById('btn-reset-studio');
    const modeButtons = document.querySelectorAll('.mode-btn');

    let width = 0, height = 0;
    let dt = speedInput ? parseFloat(speedInput.value) : 0.010;
    let maxTrail = trailInput ? parseInt(trailInput.value, 10) : 800;
    let currentMode = 'lorenz';
    let iterations = 0;

    let rotX = 0.4, rotY = 0.8;
    let isDragging = false;
    let lastX = 0, lastY = 0;

    function resize() {
        const parent = canvas.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        width = canvas.width = rect.width || 600;
        height = canvas.height = rect.height || 500;
    }
    resize();
    window.addEventListener('resize', resize);

    if (canvas.parentElement) {
        canvas.parentElement.addEventListener('mousedown', (e) => {
            isDragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
        });

        window.addEventListener('mouseup', () => isDragging = false);

        canvas.parentElement.addEventListener('mousemove', (e) => {
            if (isDragging) {
                const dx = e.clientX - lastX;
                const dy = e.clientY - lastY;
                rotY += dx * 0.006;
                rotX += dy * 0.006;
                lastX = e.clientX;
                lastY = e.clientY;
            }
            if (mouseCoordsEl) {
                mouseCoordsEl.textContent = isDragging ? 'ROTATING PHASE SPACE' : 'DRAG TO ROTATE 3D';
            }
        });
    }

    if (speedInput) {
        speedInput.addEventListener('input', (e) => {
            dt = parseFloat(e.target.value);
            if (valSpeed) valSpeed.textContent = dt.toFixed(3);
        });
    }

    if (trailInput) {
        trailInput.addEventListener('input', (e) => {
            maxTrail = parseInt(e.target.value, 10);
            if (valTrail) valTrail.textContent = maxTrail;
        });
    }

    const modeFormulas = {
        lorenz: `dx/dt = σ(y - x)<br>dy/dt = x(ρ - z) - y<br>dz/dt = xy - βz`,
        clifford: `x_{n+1} = sin(a y_n) + c cos(a x_n)<br>y_{n+1} = sin(b x_n) + d cos(b y_n)<br>(a=-1.4, b=1.6, c=1.0, d=0.7)`,
        thomas: `dx/dt = sin(y) - b x<br>dy/dt = sin(z) - b y<br>dz/dt = sin(x) - b z<br>(b = 0.20815)`
    };

    const modeTitles = {
        lorenz: '+ LORENZ STRANGE ATTRACTOR (3D PHASE SPACE)',
        clifford: '+ CLIFFORD MAP ATTRACTOR (DISCRETE CHAOS)',
        thomas: '+ THOMAS CYCLIC ATTRACTOR (3D CHAOTIC FLOW)'
    };

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.getAttribute('data-mode') || 'lorenz';
            if (formulaDisplay) formulaDisplay.innerHTML = modeFormulas[currentMode] || '';
            if (modelTag) modelTag.textContent = modeTitles[currentMode] || '';
            resetState();
        });
    });

    // Model States
    let state = { x: 0.1, y: 0.0, z: 0.0 };
    let points = [];

    function resetState() {
        iterations = 0;
        points = [];
        if (currentMode === 'lorenz') {
            state = { x: 0.1, y: 0.0, z: 0.0 };
        } else if (currentMode === 'clifford') {
            state = { x: 0.1, y: 0.1, z: 0 };
        } else if (currentMode === 'thomas') {
            state = { x: 1.1, y: 0.0, z: 0.0 };
        }
    }
    resetState();

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            // Add random perturbation to initial state
            state.x += (Math.random() - 0.5) * 0.5;
            state.y += (Math.random() - 0.5) * 0.5;
            state.z += (Math.random() - 0.5) * 0.5;
            points = [];
            iterations = 0;
        });
    }

    // FPS Loop
    let lastTime = performance.now();
    let frameCount = 0;

    function render(currentTime) {
        frameCount++;
        if (currentTime - lastTime >= 1000) {
            if (fpsCounter) fpsCounter.textContent = frameCount;
            frameCount = 0;
            lastTime = currentTime;
        }

        if (width === 0 || height === 0) {
            requestAnimationFrame(render);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        const theme = document.documentElement.getAttribute('data-theme');
        const primaryColor = theme === 'dark' ? '#d4a373' : '#b85c37';

        // Step Mathematics
        const stepsPerFrame = currentMode === 'clifford' ? 12 : 4;

        for (let s = 0; s < stepsPerFrame; s++) {
            iterations++;

            if (currentMode === 'lorenz') {
                const sigma = 10, rho = 28, beta = 8 / 3;
                const dx = sigma * (state.y - state.x) * dt;
                const dy = (state.x * (rho - state.z) - state.y) * dt;
                const dz = (state.x * state.y - beta * state.z) * dt;
                state.x += dx;
                state.y += dy;
                state.z += dz;
                points.push({ x: state.x, y: state.y, z: state.z });
            } else if (currentMode === 'clifford') {
                const a = -1.4, b = 1.6, c = 1.0, d = 0.7;
                const nx = Math.sin(a * state.y) + c * Math.cos(a * state.x);
                const ny = Math.sin(b * state.x) + d * Math.cos(b * state.y);
                state.x = nx;
                state.y = ny;
                points.push({ x: state.x * 12, y: state.y * 12, z: 0 });
            } else if (currentMode === 'thomas') {
                const b = 0.20815;
                const dx = (Math.sin(state.y) - b * state.x) * dt * 2.5;
                const dy = (Math.sin(state.z) - b * state.y) * dt * 2.5;
                const dz = (Math.sin(state.x) - b * state.z) * dt * 2.5;
                state.x += dx;
                state.y += dy;
                state.z += dz;
                points.push({ x: state.x * 6, y: state.y * 6, z: state.z * 6 });
            }
        }

        while (points.length > maxTrail) {
            points.shift();
        }

        if (iterIndicator) iterIndicator.textContent = iterations.toLocaleString();

        if (!isDragging) {
            rotY += 0.002;
        }

        // Render Geometry Points / Curves
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width, height) / (currentMode === 'lorenz' ? 60 : 35);

        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const pz = currentMode === 'lorenz' ? p.z - 25 : p.z;

            // 3D Projection Matrix
            const rx1 = p.x * cosY + pz * sinY;
            const ry1 = p.y;
            const rz1 = -p.x * sinY + pz * cosY;

            const rx2 = rx1;
            const ry2 = ry1 * cosX - rz1 * sinX;

            const screenX = cx + rx2 * scale;
            const screenY = cy + ry2 * scale;

            if (currentMode === 'clifford') {
                // Clifford density dots
                ctx.fillStyle = primaryColor;
                ctx.globalAlpha = 0.35;
                ctx.fillRect(screenX, screenY, 1.2, 1.2);
            } else {
                if (i === 0) {
                    ctx.moveTo(screenX, screenY);
                } else {
                    ctx.lineTo(screenX, screenY);
                }
            }
        }

        if (currentMode !== 'clifford') {
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = 1.0;
            ctx.globalAlpha = theme === 'dark' ? 0.7 : 0.85;
            ctx.stroke();
        }

        ctx.globalAlpha = 1.0;
        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}
