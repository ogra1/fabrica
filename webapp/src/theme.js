// Theme (light/dark) management for the app.
//
// Vanilla framework 4 implements theming with the `is-light` / `is-dark`
// class on the root element (colours are CSS variables that flip between
// the two); some icon patterns additionally key off `body.is-dark`. We
// persist the user choice in localStorage so it survives reloads and
// navigation; the inline script in index.html applies the saved theme
// before first paint to avoid a flash of the wrong theme.
const STORAGE_KEY = 'fabrica-theme';

let bodyReady = false;

function tagBody(dark) {
    if (!document.body) {
        return;
    }
    bodyReady = true;
    document.body.classList.toggle('is-dark', dark);
    document.body.classList.toggle('is-light', !dark);
}

function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    const dark = t === 'dark';
    document.documentElement.dataset.theme = t;
    document.documentElement.classList.toggle('is-dark', dark);
    document.documentElement.classList.toggle('is-light', !dark);
    tagBody(dark);
}

export function getTheme() {
    return document.documentElement.classList.contains('is-dark') ? 'dark' : 'light';
}

export function setTheme(theme) {
    applyTheme(theme === 'dark' ? 'dark' : 'light');
    localStorage.setItem(STORAGE_KEY, theme === 'dark' ? 'dark' : 'light');
}

// Make sure the body gets tagged even if this module only ran before the
// body element existed.
if (document.body) {
    tagBody(getTheme() === 'dark');
} else {
    document.addEventListener('DOMContentLoaded', () => tagBody(getTheme() === 'dark'));
}

// Keep multiple open tabs in sync when the theme changes in one of them.
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
        applyTheme(e.newValue);
    }
});
