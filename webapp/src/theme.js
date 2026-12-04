// Theme (light/dark) management for the app.
// Vanilla framework 4 implements theming with the `is-light` / `is-dark`
// class on the root element. We persist the user choice in localStorage so
// it survives reloads; the inline script in index.html applies the saved
// theme before first paint to avoid a flash of the wrong theme.
const STORAGE_KEY = 'fabrica-theme';

export function getTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.documentElement.classList.toggle('is-dark', t === 'dark');
    document.documentElement.classList.toggle('is-light', t === 'light');
    localStorage.setItem(STORAGE_KEY, t);
}

export function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}
