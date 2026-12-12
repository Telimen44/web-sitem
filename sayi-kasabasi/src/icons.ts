const paths: Record<string, string> = {
  play: '<path d="m8 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
  speaker:
    '<path d="M3 9h4l5-4v14l-5-4H3zM16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  full: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  teacher: '<path d="m2 9 10-5 10 5-10 5zM6 12v5c4 3 8 3 12 0v-5m4-3v7"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  check: '<path d="m3 12 6 6L21 6"/>',
  help: '<path d="M8 17c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8zm1 4h6"/>',
  lock: '<rect x="5.5" y="10" width="13" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  duck: '<path d="M3 14c1 5 5 7 11 6 5-1 6-5 5-8 3-1 3-2 3-2l-4-1c0-6-8-6-8-1 0 2 1 3 2 4-2 1-5 2-9-1z"/><path d="M7 16c2 2 5 2 7 0"/><circle cx="15.5" cy="8" r=".65" fill="currentColor"/>',
  pencil: '<path d="m4 16 12-12 4 4L8 20l-5 1zM13 7l4 4M4 16l4 4"/>',
  leaf: '<path d="M4 21c1-6 5-12 13-16M5 16C1 7 10 2 21 3c-1 11-6 17-16 13z"/>',
  water:
    '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z" fill="#84c9d3"/><path d="M9 15c0 2 1 3 3 3"/>',
  undo: '<path d="m8 4-5 5 5 5M4 9h9a7 7 0 0 1 0 14" />',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  home: '<path d="m2 10 10-8 10 8M5 9v12h14V9m-10 12v-8h6v8"/>',
}
export const icon = (name: string) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  (paths[name] ?? "") +
  "</svg>"
