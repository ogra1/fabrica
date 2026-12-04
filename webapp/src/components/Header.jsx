import React, {useState, useSyncExternalStore} from 'react';
import {T} from "./Utils";
import {Icon} from "./Icon";
import {setTheme} from "../theme";

let links = ['settings'];

// Subscribe to external changes of the theme (the toggle button mutates the
// DOM attribute / localStorage), so the label re-renders when it changes.
const themeStore = {
    subscribe(callback) {
        const observer = new MutationObserver(callback);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'class'],
        });
        return () => observer.disconnect();
    },
    getSnapshot() {
        return document.documentElement.dataset.theme;
    },
};

function Header({environment}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const theme = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot);
    const isDark = theme === 'dark';

    const closeMenu = () => setMenuOpen(false);

    const navLinks = (extraClass) => links.map((l) => {
        const className = 'p-navigation__link' + (extraClass || '');
        return (
            <li key={l} className="p-navigation__item">
                <a href={'/' + l} className={className} onClick={closeMenu}>{T(l)}</a>
            </li>
        );
    });

    const themeButton = (label) => (
        <button
            className="p-navigation__link"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={label}
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
            <Icon name="halfscreen-bar" />
            <span className="theme-toggle-label">{isDark ? 'Light' : 'Dark'}</span>
        </button>
    );

    return (
        <header id="navigation" className={'p-navigation p-navigation--reduced' + (menuOpen ? ' has-menu-open' : '')}>
            <div className="p-navigation__row p-navigation__row--25-75">
                <div className="p-navigation__banner">
                    <div className="p-navigation__logo">
                        <a href="/" className="p-navigation__link" onClick={closeMenu}>
                            <img src="/static/images/fabrica.png" alt="Fabrica" className="p-navigation__image" />
                            <span className="p-navigation__logo-title">Fabrica</span>
                        </a>
                    </div>
                    <ul className="p-navigation__items">
                        <li className="p-navigation__item">
                            <button
                                className="p-navigation__link p-navigation__link--menu-toggle"
                                aria-label="Menu"
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen(!menuOpen)}
                            >
                                Menu
                            </button>
                        </li>
                        <li className="p-navigation__item">
                            {themeButton('Toggle theme')}
                        </li>
                    </ul>
                </div>
                <nav className="p-navigation__nav" aria-label="Main navigation">
                    <span className="u-off-screen"><a href="#navigation">Jump to site</a></span>
                    <ul className="p-navigation__items">
                        {navLinks()}
                    </ul>
                    <ul className="p-navigation__items is-right-shifted">
                        <li className="p-navigation__item desktop-only">
                            {themeButton(isDark ? 'Switch to light theme' : 'Switch to dark theme')}
                        </li>
                        <li className="p-navigation__item">
                            <span className="environment" title="Fabrica version / architecture">
                                {environment.version} {environment.arch}
                            </span>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}

export default Header;
