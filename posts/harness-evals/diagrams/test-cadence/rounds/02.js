// Focused tests during the run, full suite after — a six-hour timeline.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, 'Focused tests during the run, full suite after', 'many small test subsets while the agent works, everything once at the end');
  const area = K.inset(head.rest, u(10), u(10));
  const axisY = area.y + area.h * 0.56;
  const x0 = area.x + u(20), x6 = area.x + area.w * 0.80;
  const parts = [head];
  // axis
  parts.push(K.arrow(x0, axisY, area.x + area.w - u(10), axisY, { tone: 'ink', width: 2 }));
  for (let h = 0; h <= 6; h++) {
    const x = x0 + (x6 - x0) * h / 6;
    parts.push(K.path(`M${x} ${axisY - u(8)} V${axisY + u(8)}`, { stroke: C.ink, width: 2 }));
    parts.push(K.text(x, axisY + u(40), `${h}h`, { anchor: 'middle', size: K.fs.small, color: C.muted }));
  }
  // focused subset runs: small bars of varying height above the axis
  const hs = [34, 52, 28, 44, 60, 30, 48, 38, 56, 26, 42, 50, 32, 46, 36, 54, 30, 44];
  hs.forEach((hh, i) => {
    const x = x0 + u(18) + (x6 - x0 - u(50)) * i / (hs.length - 1);
    parts.push(K.path(`M${x - u(7)} ${axisY - u(hh * 0.6)} h${u(14)} v${u(hh * 0.6)} h-${u(14)} Z`, { fill: C.surface2, stroke: C.line, width: 1.4 }));
  });
  parts.push(K.text((x0 + x6) / 2, axisY - u(56), 'focused subsets, after every step', { anchor: 'middle', size: K.fs.body, color: C.ink }));
  // full suite at 6h
  const fullH = u(105);
  const fx = x6 - u(14);
  parts.push(K.path(`M${fx} ${axisY - fullH} h${u(28)} v${fullH} h-${u(28)} Z`, { fill: C.accent, stroke: C.ink, width: 1.8 }));
  parts.push(K.pill(x6 + u(60), axisY - fullH + u(12), 'full suite', { tone: 'accent', variant: 'solid', size: K.fs.body }));
  // how subsets are selected
  const sel = { x: area.x + u(40), y: axisY + u(52), w: area.w - u(80), h: u(44) };
  const [a, b, c] = K.cols(sel, 3, u(50));
  parts.push(K.text(sel.x, sel.y - u(2), 'selected by', { size: K.fs.small, color: C.muted, italic: true }));
  [[a, 'tags', 'tag'], [b, 'AGENTS.md', 'file-text'], [c, 'nx affected', 'git-branch']].forEach(([r, t, ic]) =>
    parts.push(K.box(r.x, r.y + u(6), r.w, r.h, { title: t, icon: ic, variant: 'outline', tone: 'neutral', align: 'side' })));
  return K.doc(parts);
};
