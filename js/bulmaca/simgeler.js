const paths = {
    close: 'M9 9l14 14M23 9L9 23',
    play: 'M12 7l14 9-14 9z',
    pause: 'M12 8v16m8-16v16',
    next: 'M5 16h20m-8-8 8 8-8 8',
    undo: 'M10 15h10a6 6 0 0 1 0 12M10 15l6-6m-6 6 6 6',
    reset: 'M24 10a10 10 0 1 0 2 11m-2-11h-7m7 0v7',
    time: 'M16 9v7l4 2M16 28a12 12 0 1 1 0-24 12 12 0 0 1 0 24',
    star: 'M16 3l4 8 9 1-6.5 6.2L24 27l-8-4.3L8 27l1.5-8.8L3 12l9-1z'
};

export const icon = name =>
    '<svg class="icon ' + name + '" aria-hidden="true" viewBox="0 0 32 32">' +
    '<path d="' + paths[name] + '" fill="' + (name === 'star' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="2.4"/></svg>';
