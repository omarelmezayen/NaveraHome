/* =====================================================================
   NAVERA HOME — ICONOGRAPHY SYSTEM v3.0 · drawn from the official mark
   The mark is a diamond woven from strokes that only run at 0°, 90° and 45°,
   bend softly, and carry round dots. Every icon follows the same three rules:
     1 · 45° geometry — the lens, the head, the eye are the mark's diamond;
         corners are chamfered on the diagonal instead of rounded
     2 · the dot — a solid round dot (the mark's «نقطة») is the signature accent:
         the centre of the lens, the bag, the pin, the tail of every arrow
     3 · one line — 24×24 grid, 1.5px non-scaling stroke, round caps & joins
   Third-party marks (WhatsApp, Instagram, Apple, Google Play…) stay as their
   owners draw them, so they are read at a glance.
   Usage: <svg class="ic ic--md"><use href="#ic-bag"/></svg>
   ===================================================================== */
(function () {
  const D = 'fill="currentColor" stroke="none"';             // the dot
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 1.25}" ${D}/>`;
  const ICONS = {
    /* — Commerce — */
    'search':   '<path d="M10.5 3.6 17.4 10.5 10.5 17.4 3.6 10.5Z"/><path d="m14 14 6.2 6.2"/>' + dot(10.5, 10.5),
    'bag':      '<path d="M4.6 8.8h14.8v8.5l-3.1 3.1H7.7l-3.1-3.1Z"/><path d="M8.6 8.8V7.2L12 3.8l3.4 3.4v1.6"/>' + dot(12, 14.5),
    'heart':    '<path d="M12 19.4 4.4 11.8V8.6L7 6h2.6L12 8.4 14.4 6H17l2.6 2.6v3.2Z"/>',     // two chamfered lobes meeting in a 45° point
    'user':     '<path d="M12 3.4 15.7 7.1 12 10.8 8.3 7.1Z"/><path d="M4.8 20.4v-1.6l3.4-3.4h7.6l3.4 3.4v1.6"/>',
    'plus':     '<path d="M12 5v14M5 12h14"/>',
    'minus':    '<path d="M5 12h14"/>',
    'star':     '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
    'eye':      '<path d="M2.8 12 7.6 7.2h8.8l4.8 4.8-4.8 4.8H7.6Z"/><path d="M12 9.6 14.4 12 12 14.4 9.6 12Z"/>',
    /* — Navigation (RTL: "forward" points left) · arrows end in the mark's dot — */
    'menu':     '<path d="M4 8.4h16M9.4 15.6H20"/>' + dot(5.4, 15.6),
    'close':    '<path d="m6 6 12 12M18 6 6 18"/>',
    'arrow':    '<path d="M17.8 12H4.6M10.4 6.2 4.6 12l5.8 5.8"/>' + dot(20.3, 12, 1.2),
    'arrow-diag':'<path d="M16.2 16.2 7 7M7 15V7h8"/>' + dot(18.1, 18.1, 1.2),
    'chevron':  '<path d="m14.5 6-6 6 6 6"/>',
    'arrow-up': '<path d="M12 17.8V4.6M6.2 10.4 12 4.6l5.8 5.8"/>' + dot(12, 20.3, 1.2),
    /* — AR / 3D: the cube's top face is the mark's diamond — */
    'cube':     '<path d="M12 3.2 19.8 7.6v8.8L12 20.8l-7.8-4.4V7.6z"/><path d="M4.2 7.6 12 12l7.8-4.4M12 12v8.8"/>' + dot(12, 7.6, 1.1),
    'ar':       '<path d="M4 8.6V6.4L6.4 4h2.2M15.4 4h2.2L20 6.4v2.2M20 15.4v2.2L17.6 20h-2.2M8.6 20H6.4L4 17.6v-2.2"/><path d="m12 7.6 4.2 2.4v4.8L12 17.2 7.8 14.8V10z"/><path d="M7.8 10 12 12.4l4.2-2.4M12 12.4v4.8"/>',
    'rotate':   '<ellipse cx="12" cy="12" rx="8.6" ry="3.6"/><path d="M12 3.4v17.2" stroke-dasharray="1.5 2.5"/><path d="m15.2 6.6 2 1.8-2.3 1.4"/>',
    'ruler':    '<path d="M3.8 15.6 15.6 3.8l4.6 4.6L8.4 20.2z"/><path d="m7.4 12 1.6 1.6M10 9.4l1.6 1.6M12.6 6.8l1.6 1.6"/>',
    'palette':  '<path d="M12 3.4 20.6 12 12 20.6 3.4 12Z"/>' + dot(12, 7.6, 1.1) + dot(7.6, 12, 1.1) + dot(16.4, 12, 1.1) + dot(12, 16.4, 1.1),
    /* — Services — */
    'fabric':   '<path d="M5.5 4h9l4 4v12h-13z"/><path d="M14.5 4v4h4"/><path d="m8.4 13.2 1.7-1.7 1.7 1.7 1.7-1.7 1.7 1.7M8.4 16.8l1.7-1.7 1.7 1.7 1.7-1.7 1.7 1.7"/>',
    'truck':    '<path d="M3 6.5h10.6v9.6H3zM13.6 9.6h3.6l3.3 3.3v3.2h-6.9"/><path d="M7 15.8 8.8 17.6 7 19.4 5.2 17.6Z"/><path d="M17 15.8 18.8 17.6 17 19.4 15.2 17.6Z"/>',
    'card':     '<path d="M5.6 5.8h12.8l2.4 2.4v7.6l-2.4 2.4H5.6l-2.4-2.4V8.2Z"/><path d="M3.2 10h17.6M6.8 14.6h2.8"/>' + dot(16.6, 14.6, 1.1),
    'exchange': '<path d="M18 8.2H5.5m0 0 3.2-3.2M5.5 8.2l3.2 3.2M6 15.8h12.5m0 0-3.2-3.2m3.2 3.2-3.2 3.2"/>' + dot(20, 8.2, 1.1) + dot(4, 15.8, 1.1),
    'shield':   '<path d="M12 3.4 19 6v6.2L12 19.2 5 12.2V6Z"/><path d="m9 11.4 2.2 2.2 3.9-3.9"/>',
    'sparkle':  '<path d="M12 3.6 13.8 10.2 20.4 12 13.8 13.8 12 20.4 10.2 13.8 3.6 12 10.2 10.2Z"/>' + dot(18.6, 5.4, 1.2),
    'chat':     '<path d="M6.4 4.4h11.2l2.4 2.4v7.6l-2.4 2.4H10l-4.4 3.6v-3.6l-2.4-2.4V6.8Z"/>' + dot(8.8, 10.6, 1.05) + dot(12, 10.6, 1.05) + dot(15.2, 10.6, 1.05),
    'send':     '<path d="M20.4 3.6 3.6 10.2l6.6 2.8 2.8 6.6Z"/><path d="m10.2 13 4.2-4.2"/>',
    'bookmark': '<path d="M6.4 3.6h11.2v16.8L12 15.6l-5.6 4.8Z"/>',
    'more':     '' + dot(6, 12, 1.4) + dot(12, 12, 1.4) + dot(18, 12, 1.4),    'check':    '<path d="m5 12.6 4.3 4.2L19 7.2"/>',
    'reel':     '<path d="M6.4 3.6h11.2l2.8 2.8v11.2l-2.8 2.8H6.4l-2.8-2.8V6.4Z"/><path d="M3.6 8.6h16.8M9 3.8l2.6 4.8M14.4 3.8 17 8.6"/><path ' + D + ' d="M10.2 11.6v5.2l4.6-2.6z"/>',
    /* — Time of day — */
    'sun':      '<path d="M12 7.6 16.4 12 12 16.4 7.6 12Z"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    'moon':     '<path d="M15.6 4.6H9.4L4.8 9.2v5.6l4.6 4.6h6.2l-3.4-3.4V8Z"/>' + dot(18.4, 8.4, 1.1),       // a chamfered crescent beside the diamond sun
    /* — Contact — */
    'phone':    '<path d="M8.8 2.8h6.4l2.2 2.2v14l-2.2 2.2H8.8L6.6 19V5Z"/>' + dot(12, 18.2, 1.1),
    'mail':     '<path d="M5.6 5.6h12.8l2.2 2.2v8.4l-2.2 2.2H5.6l-2.2-2.2V7.8Z"/><path d="m4.2 7.4 7.8 6 7.8-6"/>',
    'pin':      '<path d="M12 20.2 6.4 14.6V8.4L9 5.8h6l2.6 2.6v6.2Z"/>' + dot(12, 10.6, 1.4),
    /* — Third-party marks, kept as their owners draw them — */
    'whatsapp': '<path d="M4.4 19.6 5.5 16A7.9 7.9 0 1 1 8.3 18.6z"/><path d="M9.2 8.7c.3-.6.6-.6 1-.6l.9 2-.7.9c.6 1.2 1.6 2.1 2.8 2.7l.9-.7 2 .9c0 .5 0 .8-.6 1.1-1.6.8-4.6-.6-6.3-3.3-.6-1-.8-2.1 0-3z"/>',
    'instagram':'<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.1" cy="6.9" r="1" ' + D + '/>',
    'snapchat': '<path d="M12 3.6c2.7 0 4.5 2 4.5 4.5v2.2l1.7-.6c.5 0 .8.6.3.9l-1.9 1c.6 1.9 1.9 3.1 3.5 3.6-.3.8-1.6 1-2.6 1.2-.2.6-.1 1.1-.8 1.1-.8 0-1.5-.4-2.7.2-.9.5-1.5 1.4-2 1.4s-1.1-.9-2-1.4c-1.2-.6-1.9-.2-2.7-.2-.7 0-.6-.5-.8-1.1-1-.2-2.3-.4-2.6-1.2 1.6-.5 2.9-1.7 3.5-3.6l-1.9-1c-.5-.3-.2-.9.3-.9l1.7.6V8.1c0-2.5 1.8-4.5 4.5-4.5Z"/>',
    'tiktok':   '<path d="M14.4 3.6v11.1a3.7 3.7 0 1 1-3.7-3.7M14.4 3.6c.3 2.5 2 4.3 4.6 4.5"/>',
    'x':        '<path d="M4.6 4h4.3l10.5 16h-4.3z"/><path d="M19.1 4l-5.9 6.7M10.8 13.3 4.9 20"/>',
    /* — Brand geometry (the official mark: 45° diamond + round dots) — */
    'diamond':  '<path d="M12 3.2 20.8 12 12 20.8 3.2 12Z"/>' + dot(12, 12, 1.5),
    'mark':     '<path fill="currentColor" stroke="none" fill-rule="evenodd" transform="translate(1.6 1.55) scale(.0536)" d="' + (window.NAVERA_MARK_D || '') + '"/>',
    /* — Store badges (solid glyphs) — */
    'apple':    '<path ' + D + ' d="M16.4 12.6c0-2.4 2-3.5 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-4Zm-2.4-7.1c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4Z"/>',
    'play':     '<path ' + D + ' d="M4.6 2.9c-.2.2-.3.6-.3 1v16.2c0 .4.1.8.3 1l9-9.1-9-9.1Zm10.1 10.2-2.3 2.3-6.9 6.9c.3.1.7 0 1.1-.2l8.1-4.6v-4.4Zm4.4-2.5-2.8-1.6-2.6 2.6 2.6 2.6 2.8-1.6c.8-.5.8-1.5 0-2Zm-4.4-2.5L6.5 3.4c-.4-.2-.8-.3-1.1-.2l9.2 9.2V8.1Z"/>'
  };

  // Attach non-scaling strokes so every size keeps the same hairline weight
  const ns = s => s.replace(/<(path|circle|rect|ellipse|line|polyline)(?![^>]*vector-effect)/g, '<$1 vector-effect="non-scaling-stroke"');
  const symbols = Object.entries(ICONS).map(([id, body]) => `<symbol id="ic-${id}" viewBox="0 0 24 24">${ns(body)}</symbol>`).join('');

  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
  document.body.prepend(holder);
  window.NAVERA_ICONS = Object.keys(ICONS);
  window.NAVERA_ICON_SRC = ICONS;
})();
