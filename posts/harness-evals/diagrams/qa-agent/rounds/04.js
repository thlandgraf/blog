// Builder and tester are different agents.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, 'Builder and tester are different agents', 'the QA agent gets a fresh context and the project\'s standards, not the builder\'s conclusions');
  const [l, r] = K.cols(K.inset(head.rest, u(20), u(14)), 2, u(180));
  const zl = K.zone(l.x, l.y + u(20), l.w, l.h - u(20), 'context: one work package', { tone: 'muted', dashed: true });
  const zr = K.zone(r.x, r.y + u(20), r.w, r.h - u(20), 'context: fresh + whole project', { tone: 'accent', dashed: true });
  const impl = K.box(K.inset(K.middle(l, u(170)), u(30), 0), { title: 'Implementation agent', sub: 'makes it work', icon: 'hammer', variant: 'outline', align: 'center' });
  const qaBox0 = K.inset(K.middle(r, u(300)), u(30), 0); const qaBox = { ...qaBox0, y: qaBox0.y + u(40) };
  const qa = K.box(qaBox.x, qaBox.y, qaBox.w, u(110), { title: 'QA agent', sub: 'tries to break it', icon: 'shield-check', tone: 'accent', variant: 'solid', hot: true, align: 'side' });
  const parts = [head, zl, zr, impl, qa];
  // standards checklist under QA
  const items = ['SOLID · KISS · DRY', 'DRY across the project', 'coding & doc standards'];
  items.forEach((t, i) => {
    const y = qaBox.y + u(160) + i * u(48);
    parts.push(K.icon(qaBox.x + u(22), y - u(9), 'check', { size: u(26), color: C.good }));
    parts.push(K.text(qaBox.x + u(48), y, t, { size: K.fs.body, color: C.ink }));
  });
  parts.push(K.connect(impl, qa, { from: 'right', to: 'left', label: 'result', shift: [-u(24), 0] }));
  parts.push(K.arrow(qaBox.x - u(10), impl.box.y + impl.box.h / 2 + u(40), impl.box.x + impl.box.w + u(10), impl.box.y + impl.box.h / 2 + u(40), { tone: 'bad', dashed: true }));
  parts.push(K.text((qaBox.x + impl.box.x + impl.box.w) / 2, impl.box.y + impl.box.h / 2 + u(76), 'findings', { anchor: 'middle', size: K.fs.small, color: C.bad }));
  return K.doc(parts);
};
