// Generalize the fix, don't memorize the finding.
export default (K) => {
  const { u, frame, C } = K;
  const head = K.header(frame, 'Generalize the fix, don\'t memorize the finding', 'what you feed back into the security agent decides whether it carries over');
  const [c0, c1, c2] = K.cols(K.inset(head.rest, 0, u(10)), 3, u(110), [0.85, 1.1, 1]);
  const [rowA, rowB] = K.rows(K.inset(head.rest, 0, u(30)), 2, u(70));
  const find = K.box(K.middle(c0, u(150)), { title: 'Pentest finding', sub: 'e.g. one endpoint without authz', icon: 'bug', tone: 'bad', variant: 'tint' });
  const bh = u(130);
  const pasteBox = K.box(c1.x, K.middle(rowA, bh).y, c1.w, bh, { title: 'Paste the finding', sub: 'agent fixes this one hole', icon: 'clipboard', variant: 'outline' });
  const genBox = K.box(c1.x, K.middle(rowB, bh).y, c1.w, bh, { title: 'Generalize into a class', sub: 'check every endpoint for authz', icon: 'list-check', tone: 'accent', variant: 'solid', hot: true });
  const nextA = K.box(c2.x, K.middle(rowA, bh).y, c2.w, bh, { title: 'Next project', sub: 'same class of hole, missed', icon: 'x', tone: 'bad', variant: 'outline' });
  const nextB = K.box(c2.x, K.middle(rowB, bh).y, c2.w, bh, { title: 'Next project', sub: 'class covered, caught', icon: 'check', tone: 'good', variant: 'outline' });
  return K.doc([head, find, pasteBox, genBox, nextA, nextB,
    K.connect(find, pasteBox, { from: 'right', to: 'left', dashed: true, tone: 'muted' }),
    K.connect(find, genBox, { from: 'right', to: 'left' }),
    K.connect(pasteBox, nextA, { dashed: true, tone: 'muted', label: 'overfit' }),
    K.connect(genBox, nextB, { label: 'carries over' }),
  ]);
};
