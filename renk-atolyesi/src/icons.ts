const paths: Record<string, string> = {
  back: '<path d="m12 5-7 7 7 7M5 12h15"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diag: '<path d="M6 18 18 6M7 6h11v11"/>',
  sound:
    '<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l6 6m0-6-6 6"/>',
  full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  sliders:
    '<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  book: '<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zm9 1v14"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  basket: '<path d="M2 10h20l-3 10H5zm4 0 4-7m8 7-4-7m-4 10v4m4-4v4"/>',
  play: '<path d="M7 4.8c0-1 1-1.3 1.8-.8l11 7c.8.5.8 1.5 0 2l-11 7c-.8.5-1.8.2-1.8-.8z" fill="currentColor" stroke="none"/>',
  palette:
    '<path d="M21 12c0 2-1.7 3-3.5 3h-2c-1 0-1.7.8-1.3 1.8.8 2-.2 4.2-2.9 4.2a9 9 0 1 1 9.7-9z"/><path d="M7 10h.1M10 6.8h.1M15 7.5h.1M17 11h.1" stroke-width="2.8"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  flag: '<path d="M5 21V4q4-3 8 0t7 0v10q-4 3-8 0t-7 0"/>',
  replay: '<path d="M4 10a8 8 0 1 1 0 5m0-11v6h6"/>',
  chart: '<path d="M4 20h17M7 16v-4m5 4V6m5 10V9"/>',
  hand: '<path d="M9 13V5a2 2 0 0 1 4 0v6l2-1 5 2v4q0 5-5 5h-3q-2 0-4-2l-4-5q-1-3 2-3z"/>',
};
export const icon = (id: string, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  (paths[id] ?? "") +
  "</svg>";
