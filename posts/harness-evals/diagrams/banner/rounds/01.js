// Banner: "Six Hours Unsupervised" — dark poster, neon accent, six-hour dial made of test ticks.
export default (K) => {
  const { u, C } = K;
  const W = 1600, H = 840;
  const LIME = C.accent, RED = C.accent2, INK = C.ink, MUTED = C.muted;
  const HEAD = 'Impact, DIN Condensed, sans-serif';
  const HAND = 'Marker Felt, Noteworthy, Chalkboard SE, sans-serif';
  const MONO = K.fonts.mono;
  const parts = [];

  // ---- ground: subtle radial glow behind the dial + faint grid
  const glow = K.gradient([[0, '#D7F23C', 0.16], [0.55, '#D7F23C', 0.04], [1, '#0B0D0A', 0]], { radial: true });
  parts.push(K.path(`M0 0H${W}V${H}H0Z`, { fill: '#0B0D0A' }));
  parts.push(K.raw(`<circle cx="1205" cy="420" r="420" fill="${glow}"/>`, 0));
  let grid = '';
  for (let x = 40; x < W; x += 40) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>`;
  for (let y = 40; y < H; y += 40) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>`;
  parts.push(K.raw(grid, 0));

  // ---- left: headline block
  const L = 96;
  parts.push(K.pill(L + 190, 118, '● NO HUMAN IN THE LOOP', { tone: 'accent', variant: 'outline', size: u(13), anchor: 'middle' }));
  parts.push(K.text(L, 290, 'SIX HOURS', { font: HEAD, size: 158, color: INK, spacing: 1 }));
  parts.push(K.text(L, 445, 'UNSUPERVISED', { font: HEAD, size: 158, color: LIME, spacing: 1 }));

  // neon band with subline (slightly rotated, brush-like)
  const bandY = 482, bandH = 74, bandW = 780;
  parts.push(K.raw(`<g transform="rotate(-1.2 ${L + bandW / 2} ${bandY + bandH / 2})">
    <path d="M${L - 14} ${bandY + 6} L${L + bandW + 10} ${bandY} L${L + bandW + 18} ${bandY + bandH - 4} L${L - 6} ${bandY + bandH + 4} Z" fill="${LIME}"/>
  </g>`, 0));
  parts.push(K.text(L + 10, bandY + 52, 'EVAL LOOPS FOR LONG-RUNNING CODING AGENTS', { font: HEAD, size: 40, color: '#0B0D0A', spacing: 1 }));

  // handwritten question
  parts.push(K.text(L + 4, 640, 'Who checks the work', { font: HAND, size: 46, color: INK }));
  parts.push(K.text(L + 4, 700, "when you don't?", { font: HAND, size: 46, color: INK }));
  parts.push(K.raw(`<path d="M${L + 2} 718 C ${L + 120} 728, ${L + 260} 712, ${L + 360} 722" fill="none" stroke="${LIME}" stroke-width="5" stroke-linecap="round"/>`, 1));

  // ---- right: the six-hour dial
  const cx = 1205, cy = 420, R = 250;
  let ticks = '';
  const N = 72, redAt = 41;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
    const major = i % 12 === 0;
    const r1 = R - (major ? 46 : 30), r2 = R;
    const col = i === redAt ? RED : LIME;
    const op = i === redAt ? 1 : (major ? 1 : 0.75);
    ticks += `<line x1="${(cx + r1 * Math.cos(a)).toFixed(1)}" y1="${(cy + r1 * Math.sin(a)).toFixed(1)}" x2="${(cx + r2 * Math.cos(a)).toFixed(1)}" y2="${(cy + r2 * Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-opacity="${op}" stroke-width="${major ? 9 : (i === redAt ? 9 : 5)}" stroke-linecap="round"/>`;
  }
  parts.push(K.raw(`<circle cx="${cx}" cy="${cy}" r="${R - 70}" fill="#11150F" stroke="#2A3124" stroke-width="2"/>`, 0));
  parts.push(K.raw(ticks, 1));

  // loop arrow around the dial (open circle with arrowhead)
  const RA = R + 44;
  const a0 = -Math.PI / 2 + 0.12, a1 = -Math.PI / 2 + Math.PI * 2 - 0.30;
  const p = (a, r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  parts.push(K.raw(`<path d="M ${p(a0, RA)} A ${RA} ${RA} 0 1 1 ${p(a1, RA)}" fill="none" stroke="${INK}" stroke-opacity="0.55" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>`, 1));
  const ah = a1 + 0.0;
  const tip = [cx + RA * Math.cos(ah + 0.09), cy + RA * Math.sin(ah + 0.09)];
  const tx = -Math.sin(ah), ty = Math.cos(ah); // tangent (clockwise)
  const nx = Math.cos(ah), ny = Math.sin(ah);
  const b1 = [tip[0] - tx * 26 + nx * 14, tip[1] - ty * 26 + ny * 14], b2 = [tip[0] - tx * 26 - nx * 14, tip[1] - ty * 26 - ny * 14];
  parts.push(K.raw(`<path d="M${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${b1[0].toFixed(1)} ${b1[1].toFixed(1)} L${b2[0].toFixed(1)} ${b2[1].toFixed(1)} Z" fill="${INK}" fill-opacity="0.8"/>`, 1));

  // centre of the dial
  parts.push(K.text(cx, cy + 40, '6h', { font: HEAD, size: 150, color: INK, anchor: 'middle' }));
  parts.push(K.text(cx, cy + 96, 'AGENT RUN', { size: 26, color: MUTED, anchor: 'middle', spacing: 6, bold: true }));

  // red regression callout
  const ra = -Math.PI / 2 + (redAt / N) * Math.PI * 2;
  const rx = cx + (R + 6) * Math.cos(ra), ry = cy + (R + 6) * Math.sin(ra);
  parts.push(K.raw(`<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="22" fill="none" stroke="${RED}" stroke-width="4"/>`, 1));
  parts.push(K.raw(`<path d="M${(rx - 26).toFixed(1)} ${(ry + 18).toFixed(1)} C ${rx - 80} ${ry + 60}, ${rx - 120} ${ry + 70}, ${rx - 160} ${ry + 72}" fill="none" stroke="${RED}" stroke-width="3.5" stroke-linecap="round"/>`, 1));
  parts.push(K.text(rx - 170, ry + 84, 'regression caught', { font: HAND, size: 34, color: RED, anchor: 'end' }));

  // three status chips under the dial
  const chips = [['✓ tests green', 'accent'], ['✓ QA agent', 'accent'], ['✓ browser walk', 'accent']];
  const chipY = 770, chipX = [1020, 1205, 1390];
  chips.forEach(([t], i) => parts.push(K.pill(chipX[i], chipY, t, { tone: 'accent', variant: 'outline', size: u(13), anchor: 'middle' })));

  return K.doc(parts);
};
