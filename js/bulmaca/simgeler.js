const paths = {
    back: 'M27 16H5m10-10L5 16l10 10',
    full: 'M4 12V4h8m8 0h8v8m0 8v8h-8m-8 0H4v-8',
    shrink: 'M12 4v8H4m24 0h-8V4m0 24v-8h8M4 20h8v8',
    sound: 'M4 12h5l8-7v22l-8-7H4zM21 11q5 5 0 10m4-14q8 9 0 18',
    mute: 'M4 12h5l8-7v22l-8-7H4zM21 12l8 8m0-8-8 8',
    check: 'M5 16l7 7L27 8',
    options: 'M4 9h5m7 0h12M4 23h12m7 0h5M16 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M23 23a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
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
    '<path d="' + paths[name] + '" fill="' + (['play','star'].includes(name) ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="2.4"/></svg>';
