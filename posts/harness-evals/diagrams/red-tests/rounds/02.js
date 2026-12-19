// Read red tests correctly — where the red test sits decides what it means.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, 'Read red tests correctly', 'where the failing test sits decides what it means');
  const [top, mid, bot] = K.rows(K.inset(head.rest, 0, u(8)), 3, u(46), [0.8, 1.15, 0.55]);
  const red = K.box(K.centre(top, u(300)), { title: 'Red test', icon: 'circle-x', tone: 'bad', variant: 'tint' });
  const [l, r] = K.cols(K.inset(mid, u(40), 0), 2, u(150));
  const touched = K.box(l, { title: 'Test wrong? Outdated? Bug?', sub: 'decide which one, and justify it', icon: 'help-circle', tone: 'neutral', variant: 'outline' });
  const regr = K.box(r, { title: 'Regression', sub: 'new code broke what worked before', icon: 'alert-triangle', tone: 'bad', variant: 'solid', hot: true });
  const parts = [head, red, touched, regr,
    K.connect(red, touched, { from: 'bottom', to: 'top', label: 'in touched code' }),
    K.connect(red, regr, { from: 'bottom', to: 'top', label: 'in untouched code', tone: 'bad' }),
  ];
  // rule under the regression branch
  const rb = K.inset(bot, u(40), 0);
  const [bl, br] = K.cols(rb, 2, u(150));
  parts.push(K.text(bl.x + bl.w / 2, bl.y + u(40), '→ fix the test or the code', { anchor: 'middle', size: K.fs.body, color: C.muted }));
  const hl = K.measure('→ fix the code, never the test', K.fs.body, { bold: true });
  parts.push(K.path(`M${br.x + br.w / 2 - hl / 2 - u(10)} ${br.y + u(14)} h${hl + u(20)} v${u(36)} h-${hl + u(20)} Z`, { fill: C.accent, opacity: 0.9 }));
  parts.push(K.text(br.x + br.w / 2, br.y + u(40), '→ fix the code, never the test', { anchor: 'middle', size: K.fs.body, bold: true, color: C.ink }));
  return K.doc(parts);
};
