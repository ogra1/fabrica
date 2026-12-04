// Theme (light/dark) management for the app.
//
// Vanilla framework 4 implements theming with the `is-light` / `is-dark`
// class on the root element (colours are CSS variables that flip between
// the two). We persist the user choice in localStorage so it survives
// reloads and navigation; the inline script in index.html applies the saved
// theme before first paint to avoid a flash of the wrong theme.
const STORAGE_KEY = 'fabrica-theme';

function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.documentElement.classList.toggle('is-dark', t === 'dark');
    document.documentElement.classList.toggle('is-light', t === 'light');
}

export function getTheme() {
    return document.documentElement.classList.contains('is-dark') ? 'dark' : 'light';
}

export function setTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    applyTheme(t);
    localStorage.setItem(STORAGE_KEY, t);
}

// Keep multiple open tabs in sync when the theme changes in one of them.
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
        applyTheme(e.newValue);
    }
});
