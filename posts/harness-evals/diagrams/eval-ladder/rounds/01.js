// "Done" is a ladder of evals — three rising steps.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, '"Done" is a ladder of evals', 'from cheap & deterministic to expensive & judgment-based');
  const area = K.inset(head.rest, 0, u(10));
  const axisW = u(70);
  const stairs = { x: area.x + axisW, y: area.y, w: area.w - axisW, h: area.h };
  const cols = K.cols(stairs, 3, u(28));
  const stepH = u(150), rise = u(78);
  const rungs = [
    { title: 'Scripted evals', sub: 'tests green · response times', icon: 'terminal-2', who: 'a script decides' },
    { title: 'AI judge', sub: 'acceptance criteria · spec', icon: 'scale', who: 'an LLM decides' },
    { title: 'Browser walk', sub: 'checked against a UX manifesto', icon: 'browser', who: 'an agent as user decides', hot: true },
  ];
  const parts = [head];
  const base = stairs.y + stairs.h - u(40);
  rungs.forEach((r, i) => {
    const c = cols[i];
    const y = base - stepH - i * rise - u(40);
    const b = K.box(c.x, y, c.w, stepH, { title: r.title, sub: r.sub, icon: r.icon, hot: r.hot, tone: r.hot ? 'accent' : 'neutral', variant: r.hot ? 'solid' : 'outline' });
    parts.push(b);
    // step riser (the stair under each box)
    parts.push(K.path(`M${c.x} ${y + stepH} V${base} H${c.x + c.w} V${y + stepH}`, { stroke: C.line, width: 1.6, dashed: true }));
    parts.push(K.badge(c.x + u(4), y - u(4), String(i + 1), { tone: r.hot ? 'accent' : 'ink' }));
    parts.push(K.text(c.x + c.w / 2, base + u(30), r.who, { anchor: 'middle', size: K.fs.small, color: C.muted, italic: true }));
    if (i < 2) parts.push(K.arrow(c.x + c.w - u(6), y - u(18), cols[i + 1].x + u(30), y - rise - u(4), { tone: 'muted' }));
  });
  // vertical axis: cost & judgment
  const ax = area.x + u(20);
  parts.push(K.arrow(ax, base, ax, area.y + u(20), { tone: 'ink', width: 2 }));
  parts.push(K.text(ax - u(10), (base + area.y) / 2, 'cost & judgment', { rotate: -90, anchor: 'middle', size: K.fs.small, color: C.muted }));
  return K.doc(parts);
};
