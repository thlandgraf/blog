// Every loop needs a way to end — optimization loop, stop rule, human checkpoint.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, 'Every loop needs a way to end', 'optimization loops saturate, so give them a stop rule and a human checkpoint');
  const [loopR, exitR, humanR] = K.cols(K.inset(head.rest, 0, u(14)), 3, u(60), [1.5, 0.85, 1.05]);
  // loop: three boxes in a triangle
  const bw = u(132), bh = u(48);
  const cx = loopR.x + loopR.w / 2, cy = loopR.y + loopR.h / 2;
  const change = K.box(cx - bw / 2, cy - u(110), bw, bh, { title: 'Change', icon: 'code', variant: 'outline' });
  const measure = K.box(loopR.x + loopR.w - bw, cy + u(50), bw, bh, { title: 'Measure', icon: 'gauge', variant: 'outline' });
  const better = K.box(loopR.x, cy + u(50), bw, bh, { title: 'Improved?', icon: 'trending-up', variant: 'outline' });
  const parts = [head, change, measure, better,
    K.connect(change, measure, { route: 'curved', from: 'right', to: 'top' }),
    K.connect(measure, better, { route: 'curved', from: 'bottom', to: 'bottom' }),
    K.connect(better, change, { route: 'curved', from: 'top', to: 'left', label: 'yes' }),
  ];
  // stop rule
  const stop = K.box(K.middle(exitR, u(150)), { title: 'No meaningful gain', sub: 'in N rounds → stop', icon: 'player-stop', tone: 'warn', variant: 'tint' });
  parts.push(stop, K.connect(measure, stop, { from: 'right', to: 'left', label: 'saturated', dashed: true }));
  // human checkpoint
  const human = K.box(K.middle(humanR, u(210)), { title: 'Human checkpoint', sub: '"Name 5 measures and estimate the effort" → you decide', icon: 'user', tone: 'accent', variant: 'solid', hot: true });
  parts.push(human, K.connect(stop, human));
  // overkill warning
  parts.push(K.text(humanR.x + humanR.w / 2, humanR.y + humanR.h / 2 + u(150), 'beware technology overkill', { anchor: 'middle', size: K.fs.small, italic: true, color: C.bad }));
  return K.doc(parts);
};
