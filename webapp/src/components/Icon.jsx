import React from 'react';

// A Vanilla framework 4 icon. Icons are inline data-URI CSS backgrounds,
// so we just need the right p-icon--<name> class on an <i> element.
export function Icon({name, className}) {
    return <i className={'p-icon--' + name + (className ? ' ' + className : '')} aria-hidden="true" />;
}
