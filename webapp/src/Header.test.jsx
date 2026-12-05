import {describe, it, expect} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import Header from './components/Header';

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
