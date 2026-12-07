import React, {useEffect, useState, useSyncExternalStore} from 'react';
import {T} from "./Utils";
import {Icon} from "./Icon";
import {setTheme} from "../theme";

let links = ['settings'];

// Subscribe to external changes of the theme (the toggle button mutates the
// root element / localStorage), so aria labels stay accurate.
const themeStore = {
    subscribe(callback) {
        const observer = new MutationObserver(callback);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'data-theme'],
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

    // Close the popup menu on outside clicks/taps, on Escape and when the
    // window loses focus.
    useEffect(() => {
        if (!menuOpen) {
            return;
        }
        const onPointerDown = (e) => {
            if (!e.target.closest('.nav-menu')) {
                setMenuOpen(false);
            }
        };
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false);
            }
        };
        const onFocusChange = () => setMenuOpen(false);
        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('touchstart', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        window.addEventListener('blur', onFocusChange);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('touchstart', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('blur', onFocusChange);
        };
    }, [menuOpen]);

    const navLinks = (extraClass) => links.map((l) => {
        const className = 'p-navigation__link' + (extraClass || '');
        return (
            <li key={l} className="p-navigation__item">
                <a href={'/' + l} className={className} onClick={closeMenu}>{T(l)}</a>
            </li>
        );
    });

    // Light/dark toggle, rendered in two places with two different icon
    // conventions:
    //
    //  - the header bar variant is icon-only and shows the icon of the
    //    CURRENT theme (moon while dark, sun while light) as a state
    //    indicator;
    //  - the popup menu entry carries a text label naming the theme you
    //    would switch to, so its icon shows the TARGET theme instead,
    //    keeping icon and label in sync ("Light" -> sun, "Dark" -> moon).
    const themeButton = (label, iconOnly) => {
        const targetIsDark = !isDark;
        // bar reflects the current state, menu reflects the switch target
        const currentIcon = isDark ? 'theme-moon' : 'theme-sun';
        const targetIcon = targetIsDark ? 'theme-moon' : 'theme-sun';
        return (
            <button
                className={'p-navigation__link theme-toggle' + (iconOnly ? ' theme-toggle--icon' : '')}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                title={label}
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
            >
                <Icon name={iconOnly ? currentIcon : targetIcon} />
                {iconOnly ? null : (
                    <span className="theme-toggle-label">
                        {isDark ? 'Light' : 'Dark'} theme
                    </span>
                )}
            </button>
        );
    };

    return (
        <header id="navigation" className={'p-navigation p-navigation--reduced' + (menuOpen ? ' has-menu-open' : '')}>
            <div className="p-navigation__row p-navigation__row--25-75">
                <div className="p-navigation__banner">
                    <div className="p-navigation__logo">
                        <a href="/" className="p-navigation__link" onClick={closeMenu}>
                            <img src="/static/images/fabrica.png" alt="Fabrica" className="p-navigation__image" />
                            <span className="environment" title="Fabrica version / architecture">
                                {environment.version} {environment.arch}
                            </span>
                        </a>
                    </div>
                    <ul className="p-navigation__items">
                        <li className="p-navigation__item">
                            <div className="nav-menu">
                                <button
                                    className="p-navigation__link p-navigation__link--menu-toggle"
                                    aria-label="Menu"
                                    aria-haspopup="menu"
                                    aria-expanded={menuOpen}
                                    onClick={() => setMenuOpen(!menuOpen)}
                                >
                                    Menu
                                </button>
                                {menuOpen ? (
                                    <ul className="nav-menu__items">
                                        {navLinks()}
                                        <li className="p-navigation__item">
                                            {themeButton(isDark ? 'Switch to light theme' : 'Switch to dark theme')}
                                        </li>
                                    </ul>
                                ) : null}
                            </div>
                        </li>
                        <li className="p-navigation__item">
                            {themeButton(isDark ? 'Switch to light theme' : 'Switch to dark theme', true)}
                        </li>
                    </ul>
                </div>
                <nav className="p-navigation__nav" aria-label="Main navigation">
                    <span className="u-off-screen"><a href="#navigation">Jump to site</a></span>
                    <ul className="p-navigation__items">
                        {navLinks()}
                    </ul>
                    <ul className="p-navigation__items is-right-shifted">
                        <li className="p-navigation__item">
                            {themeButton(isDark ? 'Switch to light theme' : 'Switch to dark theme', true)}
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}

export default Header;
