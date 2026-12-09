const paths = {
  gift: '<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8M12 9v12m0-12c-7 0-8-4-5-5 2-1 4 2 5 5Zm0 0c7 0 8-4 5-5-2-1-4 2-5 5Z"/>',
  home: '<path d="m2 11 10-8 10 8M5 9v12h14V9M10 21v-6h4v6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6m-6 4h6m-6 4h4"/>',
  parade: '<path d="M4 20V4m1 1h14l-3 5 3 4H5m7-7v5m-2.5-2.5h5"/>',
  guitar: '<path d="m14 11 6-7 2 2-7 6c2 4-1 5-3 5-2 5-6 5-8 2s-1-6 3-7c1-3 3-4 7-1Z"/><circle cx="10" cy="15" r="1.4"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.6 4.6H9.6L8 11l4-3Zm0 0V3m4 8 4-2m-5.6 6.6 3 3M8 11 4 9m5.6 6.6-3 3"/>',
  pencil: '<path d="m3 17 2 4 4-1L21 8l-5-5L3 17Zm10-11 5 5M3 17l6 3m-6 2h13"/>',
  kitchen: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 8h16m-12-2h1m3 0h1m3 0h1m-9 5h8v6H8z"/>',
  bed: '<path d="M3 19V6m18 13v-6a3 3 0 0 0-3-3H9v7m-6-4h6m-6 4h18"/><circle cx="6" cy="10" r="2"/>',
  sofa: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3m-15 0c1-1 3 0 3 1v2h10v-2c0-2 4-2 4 0v5H3v-5l1-1Zm1 6v2m14-2v2"/>',
  garden: '<path d="M12 21v-7m0 1C4 15 3 10 3 7c5 0 8 1 9 6m0 3c8 0 9-5 9-8-5 0-8 1-9 6M8 21h8"/>',
  coat: '<path d="m8 4-5 4 1 7 3-1v6h10v-6l3 1 1-7-5-4-4 4-4-4Zm4 4v12"/>',
  sun: '<path d="M3 20h18M6 17a6 6 0 0 1 12 0m-6-13v5M4 9l2 2m14-2-2 2"/>',
  shower: '<path d="M4 21V7a4 4 0 0 1 8 0m-3 3a3 3 0 0 1 6 0H9Zm1 3v1m4-1v2m4-2v1m-8 3v1m4 0v2m4-3v1"/>',
  plate: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="3"/><path d="M3 5v3m0 2v9m18-14v14"/>',
  bowl: '<path d="M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Zm5-3 1-2m3 2 1-3m3 3 1-2"/>',
  bin: '<path d="M8 6h8m-6-3h4l2 4 5 13H3L8 7l2-4Zm-2 9 8 1m-6 3 4 1"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/>',
};
export function icon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? paths.gift}</svg>`;
}
