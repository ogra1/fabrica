import {describe, it, expect, afterEach} from 'vitest';
import {render, cleanup} from '@testing-library/react';
import {MainTable} from '@canonical/react-components';
import {EllipsisCell} from './components/TableCell';

// jsdom does not implement layout, so scrollWidth/clientWidth are always
// 0 and the component cannot detect clipping on its own. These tests
// verify the wiring (tooltip attribute management) by simulating a
// clipped cell.

afterEach(cleanup);

// jsdom exposes scrollWidth/clientWidth as non-configurable prototype
// getters, so redefine them per test with configurable: true
function setCellSize(cell, scrollWidth, clientWidth) {
    Object.defineProperty(cell, 'scrollWidth',
        {value: scrollWidth, configurable: true});
    Object.defineProperty(cell, 'clientWidth',
        {value: clientWidth, configurable: true});
}

function renderTable(name) {
    const {container} = render(
        <MainTable
            headers={[{content: 'Name'}]}
            rows={[{columns: [{content: <EllipsisCell text={name}>{name}</EllipsisCell> }]}]}
        />
    );
    // the wrapper span and its td both carry the text, so query the span
    // explicitly via its class, scoped to this render
    return container.querySelector('.ellipsis-cell');
}

describe('EllipsisCell', () => {
    it('renders the cell content', () => {
        const span = renderTable('my-repo');
        expect(span).toBeInTheDocument();
        expect(span.textContent).toBe('my-repo');
    });

    it('has no tooltip while the content is not clipped', () => {
        const span = renderTable('my-repo');
        const cell = span.closest('td');
        expect(span.hasAttribute('title')).toBe(false);
        // jsdom has no layout: scrollWidth === clientWidth === 0
        expect(cell.scrollWidth > cell.clientWidth).toBe(false);
    });

    it('sets the full text as tooltip when the cell is clipped', () => {
        const longName = 'a-very-long-repository-name-that-will-be-ellipsized';
        const span = renderTable(longName);
        const cell = span.closest('td');
        // simulate the browser clipping the cell content
        setCellSize(cell, 500, 100);
        // trigger the resize measurement path
        window.dispatchEvent(new Event('resize'));
        expect(span.getAttribute('title')).toBe(longName);
    });

    it('removes the tooltip when the cell is no longer clipped', () => {
        const longName = 'a-very-long-repository-name-that-will-be-ellipsized';
        const span = renderTable(longName);
        const cell = span.closest('td');
        setCellSize(cell, 500, 100);
        window.dispatchEvent(new Event('resize'));
        expect(span.getAttribute('title')).toBe(longName);
        // now the cell fits again
        setCellSize(cell, 100, 500);
        window.dispatchEvent(new Event('resize'));
        expect(span.hasAttribute('title')).toBe(false);
    });
});
