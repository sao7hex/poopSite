// ==========================================
// Theme Management (Dark / Light Mode)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // ローカルストレージまたはシステムの好みを参照
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    setTheme(initialTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }
});

// ==========================================
// Counter Demo Implementation
// ==========================================
let count = 0;
const counterValueEl = document.getElementById('counter-value');
const btnIncrement = document.getElementById('btn-increment');
const btnDecrement = document.getElementById('btn-decrement');
const btnReset = document.getElementById('btn-reset');

function updateCounter(newValue) {
    count = newValue;
    counterValueEl.textContent = count;
    
    // アニメーション効果
    counterValueEl.style.transform = 'scale(1.2)';
    setTimeout(() => {
        counterValueEl.style.transform = 'scale(1)';
    }, 150);
}

btnIncrement.addEventListener('click', () => updateCounter(count + 1));
btnDecrement.addEventListener('click', () => updateCounter(count - 1));
btnReset.addEventListener('click', () => updateCounter(0));

// ==========================================
// Random Color Generator Demo
// ==========================================
const btnRandomColor = document.getElementById('btn-random-color');
const colorPreview = document.getElementById('color-preview');
const colorCode = document.getElementById('color-code');

const presetColors = [
    '#6366F1', '#EC4899', '#10B981', '#F59E0B', 
    '#8B5CF6', '#3B82F6', '#06B6D4', '#F43F5E'
];

function generateRandomHex() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

btnRandomColor.addEventListener('click', () => {
    const newColor = generateRandomHex();
    colorPreview.style.backgroundColor = newColor;
    colorCode.textContent = newColor;
    
    colorPreview.style.transform = 'rotate(10deg) scale(1.1)';
    setTimeout(() => {
        colorPreview.style.transform = 'rotate(0deg) scale(1)';
    }, 200);
});
