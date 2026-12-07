import React, {useEffect, useRef} from 'react';

// Table cell content that exposes its full text via a tooltip when the
// browser ellipsizes it.
//
// Vanilla truncates overflowing td/th content (`overflow: hidden` +
// `text-overflow: ellipsis` on the cell, with `table-layout: fixed`),
// which hides information for long unbreakable strings (repo URLs,
// commit hashes, ...). This wrapper adds a native `title` tooltip, but
// only while the cell content is actually clipped.
//
// The measurement happens on the enclosing td/th (the element that does
// the clipping): an inline wrapper's own scrollWidth/clientWidth are not
// reliable, so we compare the cell's scrollWidth against its clientWidth
// after layout and re-check on resize. Unclipped cells get no tooltip,
// so hovering never shows a redundant popup for fully visible text.
//
// The wrapper is a plain inline span, so the table rendering (ellipsis,
// wrapping, column widths) is untouched. For rich cell content (buttons,
// status icons) leave the cell unwrapped.
export function EllipsisCell({children, text}) {
    const ref = useRef(null);

    // `text` is the full string shown in the tooltip; fall back to the
    // rendered children when not provided.
    const fullText = text !== undefined ? text : children;

    useEffect(() => {
        const el = ref.current;
        if (!el) {
            return;
        }
        const cell = el.closest('td, th');
        if (!cell) {
            return;
        }
        const update = () => {
            const clipped = cell.scrollWidth > cell.clientWidth;
            if (clipped && fullText) {
                el.setAttribute('title', String(fullText));
            } else {
                el.removeAttribute('title');
            }
        };
        update();
        // re-measure when the cell (or the window) is resized; the
        // ResizeObserver is optional (not available in every test
        // environment), the window listener is the fallback there
        let observer = null;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(update);
            observer.observe(cell);
        }
        window.addEventListener('resize', update);
        return () => {
            if (observer) {
                observer.disconnect();
            }
            window.removeEventListener('resize', update);
        };
    }, [fullText]);

    return (
        <span className="ellipsis-cell" ref={ref}>
            {children}
        </span>
    );
}

export default EllipsisCell;
