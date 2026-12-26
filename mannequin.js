// Dessine un mannequin à partir de vraies mensurations, à l'échelle.
const N = (x) => Math.round(x * 10) / 10;

/** Courbe douce passant par tous les points. */
function smooth(pts, close) {
  let d = `M${N(pts[0][0])} ${N(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    d += `C${N(b[0] + (c[0] - a[0]) / 6)} ${N(b[1] + (c[1] - a[1]) / 6)} ${N(c[0] - (e[0] - b[0]) / 6)} ${N(c[1] - (e[1] - b[1]) / 6)} ${N(c[0])} ${N(c[1])}`;
  }
  return d + (close ? 'Z' : '');
}

/** Un tour en cm devient une largeur vue de face. Le buste est ovale, les membres sont ronds. */
const half = (c) => (c * 0.36) / 2, limb = (c) => c / (2 * Math.PI);

export function shape(v, cm) {
  const k = 400 / cm, y = (f) => 46 + f * 400, X = (x) => 150 + x * k;
  const ch = half(v.poitrine), wa = half(v.taille), hi = half(v.hanches), fe = half(v.fesses), th = limb(v.cuisse), ca = limb(v.mollet), ar = limb(v.bras);
  const sh = Math.max(cm * 0.105, ch + 0.8), neck = cm * 0.027, knee = cm * 0.034, ank = cm * 0.022;
  const out = fe * 0.98, inn = Math.max(0.5, out - 2 * th), mid = Math.max((out + inn) / 2 - 1, ca + 1);
  const right = [[neck, .14], [neck, .165], [sh * .72, .185], [sh, .215], [ch + .6, .26], [ch, .285], [(ch + wa) / 2 - .3, .335], [wa, .385], [(wa + hi) / 2 + .4, .425], [hi, .465], [fe, .525], [out, .575],
    [mid + knee + 1, .67], [mid + knee, .72], [mid + ca, .79], [mid + ank + .5, .9], [mid + ank, .955], [mid + ank + 2.5, .985], [mid + ank + 1, 1],
    [mid - ank, 1], [mid - ank, .955], [mid - ca * .9, .79], [mid - knee, .72], [inn + .4, .6], [0.3, .535]];
  const r = right.map(([x, f]) => [X(x), y(f)]), l = right.map(([x, f]) => [X(-x), y(f)]).reverse();
  const wx = Math.max(sh + 5, Math.max(hi, fe) + 7), ex = (sh + wx) / 2 + 1.5, sx = sh - ar * .75, fo = ar * .72;
  const arm = (s) => smooth([[sx - ar * .5, .19], [sx + ar, .205], [(sx + ex) / 2 + ar, .285], [ex + fo, .37], [wx + 2.4, .475], [wx + 3, .51], [wx + 1, .54], [wx - 1.8, .515], [wx - 2, .475], [ex - fo, .375], [(sx + ex) / 2 - ar, .285], [sx - ar, .235]].map(([x, f]) => [X(s * x), y(f)]), true);
  const tape = (x1, x2, f) => ({ x1: X(x1), x2: X(x2), y: y(f) });
  return {
    body: [smooth([...r, ...l], true), arm(1), arm(-1)],
    tapes: {
      bras: tape((sx + ex) / 2 - ar, (sx + ex) / 2 + ar, .285), poitrine: tape(-ch, ch, .285), taille: tape(-wa, wa, .385),
      hanches: tape(-hi, hi, .463), fesses: tape(-fe, fe, .515), cuisse: tape(inn + .2, out - .3, .6),
    },
    head: { x: 150, y: y(.075), rx: cm * .051 * k, ry: cm * .069 * k },
  };
}

const plume = (x, y, a, l, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C-9 ${-l * .35} -9 ${-l * .8} 0 ${-l}C9 ${-l * .8} 9 ${-l * .35} 0 0Z" fill="${c}" stroke="#1B1038" stroke-width="2.5"/>`;

export function mannequin(now, start, cm, colors) {
  const a = shape(now, cm), b = start && shape(start, cm), h = a.head;
  const paths = (s) => s.body.map((d) => `<path d="${d}"/>`).join('');
  return `<svg class="manne" viewBox="0 0 300 462" role="img" aria-label="Mannequin dessiné avec tes mensurations. Les chiffres sont dans la liste en dessous.">
  <ellipse cx="150" cy="448" rx="88" ry="11" fill="#E8D9A8"/>
  ${[[-62, '#9B5CFF'], [62, '#FF8A1F'], [-34, '#FF4FA3'], [34, '#2FD07F'], [0, '#FF4F5E']].map(([r, c]) => plume(h.x, h.y - h.ry * .55, r, 44, c)).join('')}
  <ellipse cx="${h.x}" cy="${h.y}" rx="${N(h.rx)}" ry="${N(h.ry)}" fill="#FF9CC8" stroke="#1B1038" stroke-width="3"/>
  <g fill="#FF9CC8" stroke="#1B1038" stroke-width="6" stroke-linejoin="round">${paths(a)}</g><g fill="#FF9CC8">${paths(a)}</g>
  <path d="M${N(h.x - h.rx)} ${N(h.y - h.ry * .35)}Q${h.x} ${N(h.y - h.ry * .95)} ${N(h.x + h.rx)} ${N(h.y - h.ry * .35)}" fill="none" stroke="#1B1038" stroke-width="9" stroke-linecap="round"/><path d="M${N(h.x - h.rx)} ${N(h.y - h.ry * .35)}Q${h.x} ${N(h.y - h.ry * .95)} ${N(h.x + h.rx)} ${N(h.y - h.ry * .35)}" fill="none" stroke="#FFC61A" stroke-width="5" stroke-linecap="round"/>
  ${Object.entries(a.tapes).map(([id, t]) => { const d = `M${N(t.x1)} ${N(t.y)}Q${N((t.x1 + t.x2) / 2)} ${N(t.y + (t.x2 - t.x1) * .12)} ${N(t.x2)} ${N(t.y)}`; return `<path d="${d}" fill="none" stroke="#1B1038" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${colors[id]}" stroke-width="4.5" stroke-linecap="round"/>`; }).join('')}
  ${b ? `<defs><mask id="sans-bras"><rect width="300" height="462" fill="#fff"/><path d="${b.body[1]}"/><path d="${b.body[2]}"/></mask><mask id="sans-corps"><rect width="300" height="462" fill="#fff"/><path d="${b.body[0]}"/></mask></defs>
  <g fill="none" stroke="#5B1FA8" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"><g mask="url(#sans-bras)"><path d="${b.body[0]}"/></g><g mask="url(#sans-corps)"><path d="${b.body[1]}"/><path d="${b.body[2]}"/></g></g>` : ''}
  </svg>`;
}
