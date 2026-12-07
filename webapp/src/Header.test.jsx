import {describe, it, expect, afterEach} from 'vitest';
import {render, screen, fireEvent, cleanup, act} from '@testing-library/react';
import Header from './components/Header';

afterEach(() => {
    cleanup();
    // reset the theme so tests don't leak state into each other
    document.documentElement.classList.remove('is-dark', 'is-light');
    delete document.documentElement.dataset.theme;
});

describe('Header menu popup', () => {
    it('opens a popup anchored at the menu button and closes on outside click', () => {
        render(<Header environment={{version: '0.2.0', arch: 'amd64'}} />);
        const toggle = screen.getByRole('button', {name: 'Menu'});
        expect(document.querySelector('.nav-menu__items')).toBeNull();
        fireEvent.click(toggle);
        expect(document.querySelector('.nav-menu__items')).not.toBeNull();
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        // settings link + theme toggle inside the popup
        const items = document.querySelectorAll('.nav-menu__items a, .nav-menu__items button');
        expect(items.length).toBe(2);
        // outside click closes
        fireEvent.mouseDown(document.body);
        expect(document.querySelector('.nav-menu__items')).toBeNull();
        // escape closes
        fireEvent.click(toggle);
        fireEvent.keyDown(document, {key: 'Escape'});
        expect(document.querySelector('.nav-menu__items')).toBeNull();
    });
});

describe('Header theme toggle', () => {
    // the header renders the toggle in several places (banner, nav,
    // popup menu), so query by DOM position instead of accessible name
    const barToggle = () => document.querySelector(
        '.p-navigation__banner .theme-toggle, .p-navigation__nav .theme-toggle');
    const menuToggle = () => document.querySelector('.nav-menu__items .theme-toggle');

    // The header bar shows the CURRENT theme's icon (state indicator),
    // the popup menu entry shows the icon of the theme it switches TO,
    // so that icon and its text label agree.
    it('in the dark theme: bar shows a moon, the menu entry a sun labelled "Light"', () => {
        document.documentElement.classList.add('is-dark');
        document.documentElement.dataset.theme = 'dark';
        render(<Header environment={{version: '0.2.0', arch: 'amd64'}} />);
        // bar: current state = dark = moon
        const toggle = barToggle();
        expect(toggle.querySelector('.p-icon--theme-moon')).not.toBeNull();
        expect(toggle.querySelector('.p-icon--theme-sun')).toBeNull();
        // menu: switch target = light = sun, next to the "Light theme" label
        fireEvent.click(screen.getByRole('button', {name: 'Menu'}));
        expect(menuToggle().textContent).toContain('Light theme');
        expect(menuToggle().querySelector('.p-icon--theme-sun')).not.toBeNull();
        expect(menuToggle().querySelector('.p-icon--theme-moon')).toBeNull();
    });

    it('in the light theme: bar shows a sun, the menu entry a moon labelled "Dark"', () => {
        document.documentElement.classList.remove('is-dark');
        document.documentElement.classList.add('is-light');
        document.documentElement.dataset.theme = 'light';
        render(<Header environment={{version: '0.2.0', arch: 'amd64'}} />);
        // bar: current state = light = sun
        const toggle = barToggle();
        expect(toggle.querySelector('.p-icon--theme-sun')).not.toBeNull();
        expect(toggle.querySelector('.p-icon--theme-moon')).toBeNull();
        // menu: switch target = dark = moon, next to the "Dark theme" label
        fireEvent.click(screen.getByRole('button', {name: 'Menu'}));
        expect(menuToggle().textContent).toContain('Dark theme');
        expect(menuToggle().querySelector('.p-icon--theme-moon')).not.toBeNull();
        expect(menuToggle().querySelector('.p-icon--theme-sun')).toBeNull();
    });

    it('the header bar toggle is icon-only (no text label)', () => {
        render(<Header environment={{version: '0.2.0', arch: 'amd64'}} />);
        const toggle = barToggle();
        expect(toggle).not.toBeNull();
        expect(toggle.classList.contains('theme-toggle--icon')).toBe(true);
        expect(toggle.querySelector('.theme-toggle-label')).toBeNull();
        expect(toggle.querySelector('[class*="p-icon--theme-"]')).not.toBeNull();
    });

    it('clicking the toggle switches the theme', async () => {
        document.documentElement.classList.remove('is-dark');
        document.documentElement.classList.add('is-light');
        document.documentElement.dataset.theme = 'light';
        render(<Header environment={{version: '0.2.0', arch: 'amd64'}} />);
        act(() => {
            fireEvent.click(barToggle());
        });
        expect(document.documentElement.classList.contains('is-dark')).toBe(true);
        expect(document.documentElement.dataset.theme).toBe('dark');
        // the icon flipped to the moon (the theme store re-renders via a
        // MutationObserver callback, which lands in a microtask)
        await act(async () => {
            await Promise.resolve();
        });
        expect(barToggle().querySelector('.p-icon--theme-moon')).not.toBeNull();
    });
});
