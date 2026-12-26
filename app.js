import * as L from './logic.js';
import { FOODS, PHRASES, DEFIS } from './data.js';
import { SAVOIRS, RUBRIQUES, savoirDuJour } from './savoirs.js';
import { ara } from './ara.js';
import { mannequin } from './mannequin.js';

const KEY = 'mon-coach-forme';
const $ = (q, el = document) => el.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fr = L.fr;
const plural = (n, one, many = one + 's') => `${fr(n)} ${n < 2 ? one : many}`;

/* ================= Données : uniquement sur le téléphone ================= */
let S = L.emptyState();
let loadProblem = false;
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) S = L.restore(raw);
  } catch {
    loadProblem = true;
    try { if (raw) localStorage.setItem(KEY + '-secours', raw); } catch { /* stockage bloqué */ }
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { toast("Ton téléphone n'a pas pu enregistrer. Libère un peu de place, ou quitte la navigation privée."); return false; }
}
/** À appeler après chaque action : enregistre, récompense, réaffiche. */
function commit(message, undo) {
  const before = S.level;
  const won = L.awardBadges(S, today());
  S.level = L.level(L.xp(S)).l;
  const ok = save();
  render();
  if (S.level > before || won.length) party(won, S.level > before);
  else if (ok && message) toast(message, undo);
}

const today = () => L.dayKey();
let corpsDay = null, loupe = true;
let tab = 'accueil', day = today(), shownDay = today();
let installEvent = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const dayLabel = (d) => d === today() ? "Aujourd'hui" : d === L.addDays(today(), -1) ? 'Hier'
  : L.fromKey(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = (d) => L.fromKey(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

/* ================= Écrans ================= */
const TABS = [['accueil', '🏝️', 'Accueil'], ['repas', '🥭', 'Repas'], ['sport', '💃', 'Sport'], ['jeu', '🏆', 'Progrès'], ['profil', '🎒', 'Profil']];

function render() {
  const ready = !!S.profile;
  $('#nav').hidden = !ready;
  document.body.dataset.tab = ready ? tab : 'accueil';
  if (!ready) { $('#app').innerHTML = welcome(); return; }
  $('#nav').innerHTML = TABS.map(([id, e, t]) => `<button data-a="tab" data-v="${id}" ${id === (tab === 'corps' ? 'jeu' : tab) ? 'aria-current="page"' : ''}><span>${e}</span>${t}</button>`).join('');
  $('#app').innerHTML = { accueil: home, repas: meals, sport: sport, jeu: game, corps, profil: profile }[tab]();
}

const rio = `<svg class="rio" viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="soir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B1FA8"/><stop offset=".45" stop-color="#F0388F"/><stop offset=".8" stop-color="#FF9A3D"/></linearGradient></defs>
<rect width="400" height="230" fill="url(#soir)"/><circle class="sun" cx="318" cy="120" r="46" fill="#FFE27A"/>
<path d="M0 172C30 160 44 128 70 126S112 160 150 168L214 172C228 160 236 92 262 90S296 156 312 166C334 150 350 142 366 146S392 164 400 168V230H0Z" fill="#4A1D86"/>
<path d="M0 182H400V230H0Z" fill="#14A5B8"/><path d="M20 192h50M120 198h70M260 191h44M330 200h50" stroke="#FFE27A" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M0 206C80 194 150 210 220 204S340 196 400 204V230H0Z" fill="#FFC61A"/>
<g fill="none" stroke="#FFC61A" stroke-width="2"><path d="M0 14Q100 50 200 16T400 14"/></g>
${Array.from({ length: 13 }, (_, i) => { const x = 14 + i * 31, y = 15 + Math.sin(((x % 200) / 200) * Math.PI) * (x < 200 ? 16 : -1); return `<path d="M${x - 9} ${y}h18l-9 17Z" fill="${['#2FD07F', '#FFC61A', '#1E8BFF', '#FF4F5E'][i % 4]}"/>`; }).join('')}</svg>`;
const scene = (text) => `<div class="scene">${rio}${ara()}<p class="bubble">${text}</p></div>`;

const installCard = () => standalone() ? '' : `<section class="card"><div class="row"><span class="emo">📲</span><h2 class="grow">Mets-moi sur ton écran d'accueil</h2></div>
  <p>${isIOS && S.profile ? "Sur iPhone, l'application installée repart de zéro : fais d'abord une sauvegarde, tu la reprendras ensuite." : isIOS ? "Fais-le <b>avant de commencer</b> : sur iPhone, l'application installée a ses propres données, séparées de Safari." : "Tu l'ouvriras comme une vraie application, même sans internet."}</p>
  <button class="btn go" data-a="install">Montre-moi comment</button></section>`;

function welcome() {
  return `${scene('Salut ! Moi, c’est Coco. On fait équipe ?')}
  <section class="card"><h1>Mon Coach Forme</h1>
    <p>Un petit jeu pour prendre soin de toi. Trois choses à savoir :</p>
    <div class="row"><span class="emo">🔋</span><p class="grow">Les <b>calories</b> mesurent l'énergie des aliments. Je calcule un repère adapté à ton corps.</p></div>
    <div class="row"><span class="emo">🐢</span><p class="grow">On va <b>doucement</b> : 0,5 kg par semaine au maximum, sans jamais t'affamer.</p></div>
    <div class="row"><span class="emo">🔒</span><p class="grow">Tes données restent <b>sur ton téléphone</b>. Personne d'autre ne les voit.</p></div>
  </section>
  ${installCard()}
  <button class="btn go" data-a="onboard">C'est parti !</button>
  <button class="link" data-a="import">J'ai déjà une sauvegarde</button>`;
}

function home() {
  const t = today(), p = L.plan(S, t), T = L.dayTotals(S, t);
  const total = p.budget + T.bonus, left = total - T.eaten;
  const n = L.dayNumber(t), lvl = L.level(L.xp(S)), st = L.streak(S, t);
  const [de, dt] = DEFIS[n % DEFIS.length], done = S.challenges[t];
  const late = new Date().getHours() >= 20 && T.meals.length && T.eaten < p.base * 0.6;
  const stale = L.activeDays(S).length >= 7 && (!S.lastExport || L.dayNumber(t) - L.dayNumber(S.lastExport) >= 30);
  return `<h1>Olá${S.profile.name ? `, ${esc(S.profile.name)}` : ''} !</h1>
  <div class="top">
    <button class="chip" data-a="tab" data-v="jeu"><span class="emo">🔥</span><span><b>${plural(st, 'jour')}</b><small>de suite</small></span></button>
    <button class="chip" data-a="tab" data-v="jeu"><span class="emo">⭐</span><span><b>Niveau ${lvl.l}</b><small>${fr(L.xp(S))} points</small></span></button>
  </div>
  ${scene(PHRASES[n % PHRASES.length])}
  <section class="card tank">
    ${left >= 0 ? `<div><div class="big">${fr(left)}</div><h2>calories restantes</h2></div>`
      : `<div><div class="big">+${fr(-left)}</div><h2>calories au-dessus du repère</h2></div><p>Ça arrive à tout le monde, et une journée ne change rien. On continue tranquillement !</p>`}
    <div class="bar" role="img" aria-label="Énergie disponible : ${fr(Math.max(0, left))} sur ${fr(total)} calories"><i style="width:${Math.max(0, Math.min(100, (left / total) * 100))}%"></i></div>
    <div class="sum"><div><b>${fr(p.budget)}</b><small>mon repère</small></div><div><b>+${fr(T.bonus)}</b><small>grâce au sport</small></div><div><b>−${fr(T.eaten)}</b><small>mangé</small></div></div>
    ${late ? "<p class=\"note\">Il te reste de la marge ce soir : mange à ta faim, ton corps en a besoin.</p>" : ''}
    <button class="link" data-a="explain">Comment c'est calculé ?</button>
  </section>
  ${macrosCard(t)}
  <div class="two"><button class="btn go" data-a="food"><span class="emo">🍽️</span>J'ai mangé</button><button class="btn go" data-a="tab" data-v="sport"><span class="emo">👟</span>J'ai bougé</button></div>
  ${waterCard()}
  ${stepsCard(t)}
  ${ritualsCard()}
  <section class="card defi ${done ? 'done' : ''}"><div class="row"><span class="emo">${de}</span><div class="grow"><small>Petit défi du jour</small><h2>${dt}</h2></div></div>
    ${done ? '<p><b>Réussi, bravo !</b> Un nouveau défi arrive demain.</p>' : '<button class="btn" data-a="defi">C\'est fait ! +15 points</button>'}</section>
  <section class="card"><div class="row"><span class="emo">📚</span><div class="grow"><small>La découverte du jour</small><h2>${esc(savoirDuJour(n).titre)}</h2></div></div><button class="btn" data-a="discovery">Lire</button></section>
  ${S.profile.name ? '' : `<section class="card"><div class="row"><span class="emo">👋</span><h2 class="grow">Comment t'appelles-tu ?</h2></div><button class="btn" data-a="onboard">Ajouter mon prénom</button></section>`}
  ${measureCard()}
  ${stale ? `<section class="card"><div class="row"><span class="emo">🗝️</span><p class="grow">Mets tes progrès à l'abri : une petite sauvegarde et c'est réglé.</p></div><button class="btn" data-a="export">Faire ma sauvegarde</button></section>` : ''}
  ${installCard()}`;
}

function macrosCard(d) {
  const T = L.dayTotals(S, d), m = L.dayMacros(T.meals, FOODS), goal = L.macroGoals(L.plan(S, d).budget + T.bonus);
  return `<section class="card"><h2>Mes macros${d === today() ? ' du jour' : ''}</h2>
    <div class="macros">${Object.entries(L.MACROS).map(([k, x]) => `<div><div class="between"><b>${x.label}</b><span><b>${fr(m[k])} g</b> <small>/ repère ${fr(goal[k])} g</small></span></div><div class="bar thin" role="img" aria-label="${x.label} : ${fr(m[k])} grammes, repère ${fr(goal[k])}"><i style="width:${Math.min(100, (m[k] / goal[k]) * 100)}%;background-color:${x.c}"></i></div></div>`).join('')}</div>
    ${m.unknown ? `<p class="note">${m.unknown === 1 ? 'Un aliment noté n’a pas ses macros : il n’est' : `${m.unknown} aliments notés n’ont pas leurs macros : ils ne sont`} pas compté${m.unknown === 1 ? '' : 's'} ici.</p>` : ''}
    <details><summary>C'est quoi, les macros ?</summary><div class="stack">${Object.values(L.MACROS).map((x) => `<p><b>${x.label}.</b> ${x.help}</p>`).join('')}<p class="note">Tes repères : environ 25 % de ton énergie en protéines, 40 % en glucides, 35 % en lipides. Ils augmentent tout seuls quand tu ajoutes une activité. Pas besoin de tomber juste : un peu plus ou un peu moins, c'est très bien aussi.</p></div></details></section>`;
}

const dayNav = () => `<div class="between"><button class="icon" data-a="day" data-v="-1" aria-label="Jour précédent">◀</button><h2 aria-live="polite">${esc(dayLabel(day))}</h2><button class="icon" data-a="day" data-v="1" aria-label="Jour suivant" ${day >= today() ? 'disabled' : ''}>▶</button></div>`;

function meals() {
  const T = L.dayTotals(S, day);
  return `<h1>Mes repas</h1>${dayNav()}
  <button class="btn" data-a="scan"><span class="emo">📷</span>Scanner un produit</button>
  <div class="two"><button class="btn" data-a="food"><span class="emo">🔍</span>Chercher</button><button class="btn" data-a="manual"><span class="emo">✏️</span>À la main</button></div>
  ${Object.entries(L.SLOTS).map(([id, s]) => {
    const list = T.meals.filter((m) => m.slot === id);
    return `<section class="card"><div class="between"><div class="row"><span class="emo">${s.emoji}</span><h2>${s.label}</h2></div><button class="icon" style="background:var(--mango)" data-a="food" data-v="${id}" aria-label="Ajouter au ${s.label.toLowerCase()}">+</button></div>
    ${list.length ? `<div class="list">${list.map((m) => `<div class="item"><span class="grow">${esc(m.name)}<small>${esc(m.info)}</small></span><span class="k">${fr(m.kcal)}</span><button class="icon plain" data-a="del-meal" data-v="${m.id}" aria-label="Retirer ${esc(m.name)}">✕</button></div>`).join('')}</div>` : ''}</section>`;
  }).join('')}
  <section class="card"><div class="between"><h2>Total</h2><h2>${fr(T.eaten)} calories</h2></div></section>
  ${macrosCard(day)}`;
}

function stepsCard(d) {
  const n = S.steps[d], g = S.stepGoal, ok = n >= g;
  return `<section class="card"><div class="row"><span class="emo">👣</span><div class="grow"><h2>${n ? `${fr(n)} pas` : 'Mes pas'}</h2><small>objectif : ${fr(g)}</small></div>${ok ? '<span class="emo">🎉</span>' : ''}</div>
    <div class="bar xp" role="img" aria-label="${fr(n || 0)} pas sur ${fr(g)}"><i style="width:${Math.min(100, ((n || 0) / g) * 100)}%"></i></div>
    ${n ? `<p>${ok ? '<b>Objectif atteint, bravo !</b>' : `Encore ${fr(g - n)} pour l'objectif. Chaque pas compte déjà !`}</p>` : ''}
    <button class="btn" data-a="steps">${n ? 'Mettre à jour' : 'Noter mes pas'}</button></section>`;
}
function waterCard() {
  const n = S.water[today()] || 0, g = L.WATER_GOAL, ok = n >= g;
  return `<section class="card"><div class="row"><span class="emo">💧</span><div class="grow"><h2>${n ? `${fr(n / 1000, 2)} litre${n >= 2000 ? 's' : ''} d'eau` : 'Mon eau'}</h2><small>objectif : 1 litre, soit 4 verres</small></div>${ok ? '<span class="emo">🎉</span>' : ''}</div>
    <div class="glasses" role="img" aria-label="${plural(Math.floor(n / L.GLASS), 'verre')} sur 4">${[0, 1, 2, 3].map((i) => `<span><i style="height:${Math.max(0, Math.min(1, n / L.GLASS - i)) * 100}%"></i></span>`).join('')}</div>
    ${ok ? "<p><b>Objectif atteint, bravo !</b> Ensuite, bois selon ta soif.</p>" : ''}
    <button class="btn" data-a="water" data-v="1" ${n >= L.MAX_WATER ? 'disabled' : ''}>+ 1 verre (25 cl)</button>
    ${n ? '<button class="link" data-a="water" data-v="-1">Retirer un verre</button>' : ''}</section>`;
}
/** Pas d'exercices du ventre proposés en cas de grossesse ou d'allaitement. */
const routine = () => [...(S.profile.noDeficit ? [] : Object.entries(L.RITUALS).map(([id, r]) => ({ id, ...r }))), ...S.myRituals];
function ritualsCard() {
  const done = S.rituals[today()] || {}, all = routine();
  return `<section class="card"><h2>Ma routine du jour</h2>${all.length ? `<div class="list">${all.map((r) => `<button class="item ritual" data-a="ritual" data-v="${esc(r.id)}" role="checkbox" aria-checked="${!!done[r.id]}"><span class="emo">${r.emoji}</span><span class="grow">${esc(r.label)}<small>${done[r.id] ? 'Fait, bravo !' : 'Touche quand c’est fait'}</small></span><span class="tick">${done[r.id] ? '✓' : ''}</span></button>`).join('')}</div>` : '<p>Ajoute ici ce que tu veux faire chaque jour.</p>'}
    <button class="btn" data-a="routine">+ Ajouter à ma routine</button>
    ${S.profile.noDeficit ? '' : `<details><summary>Comment faire le stomach vacuum ?</summary><ol class="steps"><li>À jeun, debout ou allongée sur le dos, genoux pliés.</li><li>Expire doucement tout ton air.</li><li>Rentre le ventre, comme pour rapprocher le nombril du dos.</li><li>Tiens 5 à 10 secondes, sans forcer, puis respire normalement.</li><li>Recommence 3 à 5 fois.</li></ol>
    <p class="note">Il fait travailler les muscles profonds du ventre, mais ne fait pas fondre le gras à cet endroit. Arrête si tu as mal ou la tête qui tourne. Évite-le si tu es enceinte. Demande d'abord à ton médecin en cas d'accouchement ou d'opération récents, d'hypertension, de problème cardiaque ou de hernie.</p></details>`}</section>`;
}
function routineSheet() {
  open('Ma routine', `<form data-f="routine" novalidate>
    <div class="field"><label for="label">Que veux-tu ajouter ?</label><input type="text" id="label" name="label" maxlength="40" autocomplete="off" placeholder="Mes vitamines"><small>Ce nom reste sur ton téléphone.</small><p class="err" id="label-err" role="alert"></p></div>
    ${radios('emoji', 'Son symbole', L.ROUTINE_EMOJI.map((e) => [e, e]), L.ROUTINE_EMOJI[0])}
    <button class="btn go">Ajouter</button></form>
    ${S.myRituals.length ? `<h3>Mes ajouts</h3><div class="list">${S.myRituals.map((x) => `<div class="item"><span class="emo">${x.emoji}</span><span class="grow">${esc(x.label)}</span><button class="icon plain" data-a="del-routine" data-v="${esc(x.id)}" aria-label="Retirer ${esc(x.label)}">✕</button></div>`).join('')}</div>` : ''}`);
}
function weekSteps() {
  const days = Array.from({ length: 7 }, (_, i) => L.addDays(day, i - 6)), g = S.stepGoal;
  if (!days.some((d) => S.steps[d])) return '';
  const top = Math.max(g, ...days.map((d) => S.steps[d] || 0)) * 1.05;
  return `<section class="card"><h2>Mes pas sur 7 jours</h2><div class="week"><div class="goal" style="bottom:${(g / top) * 120 + 28}px"><span>${fr(g)}</span></div>${days.map((d) => { const n = S.steps[d] || 0; return `<button data-a="go-day" data-v="${d}" aria-label="${esc(dayLabel(d))} : ${n ? `${fr(n)} pas` : 'non noté'}"><i style="height:${(n / top) * 120}px"></i><span>${n >= g ? '⭐' : L.fromKey(d).toLocaleDateString('fr-FR', { weekday: 'narrow' })}</span></button>`; }).join('')}</div><p class="soft">⭐ = objectif atteint. Touche un jour pour le voir.</p></section>`;
}
function stepsSheet() {
  open(`Mes pas : ${esc(dayLabel(day).toLowerCase())}`, `<form data-f="steps" novalidate>
    <p>Ouvre <b>Samsung Health</b>, regarde ton nombre de pas et recopie-le ici. Tu peux le mettre à jour autant de fois que tu veux.</p>
    ${field('steps', 'Mon total de la journée', 'pas', S.steps[day] || '', 'numeric')}
    ${field('goal', 'Mon objectif par jour', 'pas', S.stepGoal, 'numeric')}
    <p class="note">Les pas ne changent pas ton repère de calories : tes gestes du quotidien y sont déjà comptés. Pour une vraie balade, ajoute l'activité <b>Marche</b>.</p>
    <button class="btn go">Enregistrer</button>
    ${S.steps[day] ? '<button type="button" class="link" data-a="del-steps">Retirer les pas de ce jour</button>' : ''}</form>`);
}

function sport() {
  const T = L.dayTotals(S, day);
  return `<h1>Je bouge</h1>${dayNav()}
  <div class="sports">${Object.entries(L.SPORTS).map(([id, s]) => `<button class="btn" data-a="sport" data-v="${id}"><span class="emo">${s.emoji}</span>${s.label}</button>`).join('')}</div>
  ${stepsCard(day)}${weekSteps()}
  <section class="card"><h2>Mes activités</h2>
  ${T.sports.length ? `<div class="list">${T.sports.map((m) => `<div class="item"><span class="emo">${L.SPORTS[m.type].emoji}</span><span class="grow">${L.SPORTS[m.type].label}<small>${fr(m.min)} min, ${L.INTENSITY[m.int].label.toLowerCase()}, environ ${fr(m.kcal)} dépensées</small></span><span class="k">+${fr(L.sportBonus(m.kcal))}</span><button class="icon plain" data-a="del-sport" data-v="${m.id}" aria-label="Retirer ${L.SPORTS[m.type].label}">✕</button></div>`).join('')}</div>` : '<p>Choisis une activité juste au-dessus. Même 5 minutes comptent !</p>'}
  <p class="note"><b>Pourquoi seulement la moitié ?</b> Les calories du sport sont souvent surestimées. J'en ajoute donc la moitié à ton repère du jour, par prudence.</p></section>`;
}

function chart(ws, goal) {
  const W = 340, H = 200, l = 36, r = 14, t = 22, b = 26;
  const xs = ws.map((w) => L.dayNumber(w.d)), ys = ws.map((w) => w.kg);
  let lo = Math.floor(Math.min(...ys, goal) - 1), hi = Math.ceil(Math.max(...ys, goal) + 1);
  const step = [1, 2, 5, 10, 20, 50].find((s) => (hi - lo) / s <= 5) || 100;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const x = (d) => l + ((d - xs[0]) / (xs.at(-1) - xs[0])) * (W - l - r);
  const y = (k) => t + ((hi - k) / (hi - lo)) * (H - t - b);
  const ticks = []; for (let k = lo; k <= hi; k += step) ticks.push(k);
  const pts = ws.map((w, i) => ({ x: x(xs[i]), y: y(w.kg), s: `${shortDate(w.d)} : ${fr(w.kg, 1)} kg` }));
  const last = pts.at(-1);
  return `<div class="chart" data-pts="${esc(JSON.stringify(pts))}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de poids, de ${fr(ys[0], 1)} à ${fr(ys.at(-1), 1)} kg. Le détail est dans la liste.">
  ${ticks.map((k) => `<line x1="${l}" x2="${W - r}" y1="${y(k)}" y2="${y(k)}" stroke="#E8DDC0"/><text x="${l - 8}" y="${y(k) + 4}" text-anchor="end">${k}</text>`).join('')}
  <line x1="${l}" x2="${W - r}" y1="${y(goal)}" y2="${y(goal)}" stroke="#53607F" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${l + 4}" y="${y(goal) - 6}">objectif ${fr(goal, 1)}</text>
  <polyline points="${pts.map((p) => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="#1F8F58" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${last.x}" cy="${last.y}" r="5" fill="#1F8F58" stroke="#FFFDF6" stroke-width="2"/>
  <g class="cross" visibility="hidden"><line y1="${t}" y2="${H - b}" stroke="#1B1038"/><circle r="6" fill="#1F8F58" stroke="#FFFDF6" stroke-width="2"/></g>
  <text x="${l}" y="${H - 6}">${shortDate(ws[0].d)}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${shortDate(ws.at(-1).d)}</text></svg><div class="tip" hidden></div></div>`;
}

function game() {
  const pts = L.xp(S), v = L.level(pts), ws = L.sortedWeights(S), won = Object.keys(S.badges).length;
  return `<h1>Mes progrès</h1>${switcher()}
  <section class="card"><div class="row"><div class="medal">${v.l}</div><div class="grow"><small>Niveau ${v.l}</small><h2>${v.name}</h2></div></div>
    <div class="bar xp" role="img" aria-label="${Math.round(v.pct * 100)} % du niveau"><i style="width:${v.pct * 100}%"></i></div>
    <p>Encore <b>${fr(v.to - pts)} points</b> avant le niveau ${v.l + 1}.</p>
    <details><summary>Comment gagner des points ?</summary><p>Noter un repas : 10 points (jusqu'à 3 par jour). Bouger : 20 par jour. Noter tes pas : 10, et 10 de plus si l'objectif est atteint. Boire 1 litre d'eau : 10. Routine du jour : 10 par ligne cochée, jusqu'à 4. Défi du jour : 15. Se peser : 10, une fois par semaine. Prendre ses mensurations : 30, une fois par mois.<br><br>Ce que tu manges, ton poids et tes centimètres ne changent <b>jamais</b> tes points.</p></details></section>
  <section class="card"><div class="two" style="text-align:center"><div><div class="emo">🔥</div><h2>${plural(L.streak(S, today()), 'jour')}</h2><small>de suite (record : ${fr(L.bestStreak(S))})</small></div><div><div class="emo">🗓️</div><h2>${plural(L.activeDays(S).length, 'jour')}</h2><small>au total, jamais perdus</small></div></div></section>
  <section class="card"><h2>Ma courbe de poids</h2>
    ${ws.length > 1 ? chart(ws, S.profile.goal) : `<p>Ton premier point : <b>${fr(ws[0].kg, 1)} kg</b>. La courbe apparaîtra à ta prochaine pesée.</p>`}
    <p class="soft">Le poids bouge de 1 à 2 kg selon l'eau, le sel ou le cycle. Regarde la tendance, pas le chiffre du jour.</p>
    <button class="btn go" data-a="weigh">Noter mon poids</button>
    <details><summary>Voir toutes mes pesées</summary><div class="list">${ws.map((w) => `<div class="item"><span class="grow">${esc(dayLabel(w.d))}</span><span class="k">${fr(w.kg, 1)} kg</span>${ws.length > 1 ? `<button class="icon plain" data-a="del-weight" data-v="${w.d}" aria-label="Retirer la pesée du ${shortDate(w.d)}">✕</button>` : ''}</div>`).reverse().join('')}</div></details></section>
  <section class="card"><div class="between"><h2>Mes badges</h2><b>${won} sur ${L.BADGES.length}</b></div><div class="badges">${L.BADGES.map((b) => {
    const [n, g] = b.v(S), ok = S.badges[b.id];
    return `<div class="badge ${ok ? 'won' : ''}"><span class="emo">${b.e}</span><b>${b.t}</b><small>${b.d}</small>${ok ? '<small><b>Gagné !</b></small>' : g > 1 ? `<small>${Math.min(n, g)} sur ${g}</small>` : ''}</div>`;
  }).join('')}</div></section>`;
}

const switcher = () => `<div class="switch"><button data-a="tab" data-v="jeu" ${tab === 'jeu' ? 'aria-current="page"' : ''}>🏆 Badges et poids</button><button data-a="tab" data-v="corps" ${tab === 'corps' ? 'aria-current="page"' : ''}>📏 Ma silhouette</button></div>`;

function measureCard() {
  const m = L.measureStatus(S, today());
  if (!m.due) return '';
  return `<section class="card"><div class="row"><span class="emo">📏</span><div class="grow"><h2>${m.first ? 'Mes mensurations de départ' : 'Le rendez-vous du mois'}</h2><p>${m.first ? 'Note-les une fois : ton mannequin montrera ensuite le chemin parcouru.' : 'Quand tu veux, reprends tes mensurations et regarde ton mannequin.'}</p></div></div><button class="btn" data-a="${m.first ? 'measure' : 'tab'}" data-v="corps">C'est parti</button></section>`;
}

const cmDiff = (n) => (Math.abs(n) < 0.05 ? 'pareil' : `${n > 0 ? '+' : '−'}${fr(Math.abs(n), 1)} cm`);
function corps() {
  const all = L.sortedMeasures(S), st = L.measureStatus(S, today());
  const head = `<h1>Ma silhouette</h1>${switcher()}`;
  if (!all.length) return `${head}<section class="card"><div class="row"><span class="emo">📏</span><h2 class="grow">Mon point de départ</h2></div>
    <p>Prends un mètre de couture et note tes tours : bras, poitrine, taille, hanches, fesses et cuisse. Je t'explique où le placer.</p>
    <p>Un mannequin sera dessiné avec tes mesures. Une fois par mois, tu recommences et tu vois l'évolution.</p>
    <p class="note">La balance ne dit pas tout : en perdant du gras et en gagnant du muscle, ton poids peut stagner alors que ta silhouette change.</p>
    <button class="btn go" data-a="measure">Noter mes mensurations</button></section>`;
  if (!all.some((m) => m.d === corpsDay)) corpsDay = all.at(-1).d;
  const i = all.findIndex((m) => m.d === corpsDay), start = L.startMeasures(S), now = L.measuresAt(S, corpsDay);
  const cm = S.profile.height, kg0 = L.sortedWeights(S)[0].kg;
  const seenStart = Object.fromEntries(Object.keys(now).map((k) => [k, start[k]]));
  const full = L.fillMeasures(seenStart, cm, kg0), cur = L.fillMeasures(now, cm, kg0);
  const moved = i > 0, ids = Object.keys(L.MEASURES).filter((k) => now[k]);
  const total = ids.reduce((a, k) => a + now[k] - start[k], 0);
  const colors = Object.fromEntries(Object.entries(L.MEASURES).map(([k, m]) => [k, m.c]));
  return `${head}
  <section class="card"><div class="between"><button class="icon" data-a="corps-day" data-v="${i - 1}" aria-label="Mesure précédente" ${i === 0 ? 'disabled' : ''}>◀</button><div style="text-align:center"><h2>${i === 0 ? 'Départ' : `Mesure ${i + 1}`}</h2><small>${esc(L.fromKey(corpsDay).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }))}</small></div><button class="icon" data-a="corps-day" data-v="${i + 1}" aria-label="Mesure suivante" ${i === all.length - 1 ? 'disabled' : ''}>▶</button></div>
    ${mannequin(moved && loupe ? L.magnify(full, cur, 3) : cur, moved ? full : null, cm, colors)}
    ${moved ? `<p style="text-align:center"><span class="dash"></span> ma silhouette de départ</p>
    <button class="btn" data-a="loupe" aria-pressed="${loupe}">${loupe ? '🔍 Loupe : changements × 3' : '📐 Taille réelle'}</button>
    <p class="soft">${loupe ? 'Les changements sont grossis 3 fois pour bien les voir. Touche le bouton pour la taille réelle.' : 'Le dessin suit tes vraies mesures. Touche le bouton pour grossir les changements.'}</p>` : '<p class="soft" style="text-align:center">À ta prochaine mesure, tu verras les deux silhouettes ensemble.</p>'}
  </section>
  <section class="card"><h2>${moved ? 'Depuis le départ' : 'Mes mesures'}</h2>
    ${moved ? `<div class="result"><b>${cmDiff(total)}</b><br>en additionnant toutes les zones</div>` : ''}
    <div class="list">${ids.map((k) => `<div class="item"><i class="dot" style="background:${colors[k]}"></i><span class="grow">${L.MEASURES[k].label}<small>${moved ? `départ : ${fr(start[k], 1)} cm` : ''}</small></span><span class="k">${fr(now[k], 1)} cm</span>${moved ? `<span class="k diff">${cmDiff(now[k] - start[k])}</span>` : ''}</div>`).join('')}</div>
    ${ids.length < 6 ? '<p class="soft">Les zones non mesurées sont dessinées avec une taille moyenne et ne bougent pas.</p>' : ''}
    <p class="note">Un tour qui baisse vient souvent d'une perte de gras, un tour qui monte parfois du muscle. L'eau et la position du mètre jouent aussi : 1 cm d'écart est normal.</p>
    <p>${st.due ? "C'est le bon moment pour reprendre tes mesures." : `Prochain rendez-vous dans <b>${plural(st.wait, 'jour')}</b>.`}</p>
    <button class="btn go" data-a="measure">${all.at(-1).d === today() ? "Corriger mes mesures d'aujourd'hui" : 'Noter mes nouvelles mesures'}</button>
    <button class="link" data-a="del-measure" data-v="${corpsDay}">Retirer cette mesure</button></section>`;
}

function measureSheet() {
  const at = S.measures.find((m) => m.d === today())?.v || {}, last = L.measuresAt(S, today());
  open(S.measures.length ? 'Mes mesures du mois' : 'Mes mensurations de départ', `<form data-f="measure" novalidate>
    <p class="note">Sur la peau ou un vêtement fin, sans serrer le mètre. Le matin, c'est l'idéal. Laisse vide ce que tu ne veux pas mesurer.</p>
    ${Object.entries(L.MEASURES).map(([k, m]) => field(k, `Tour de ${m.label.toLowerCase()}`, 'cm', fmtIn(at[k]), 'decimal', m.help + (last[k] && !at[k] ? ` La dernière fois : ${fr(last[k], 1)} cm.` : ''))).join('')}
    <p class="err" id="all-err" role="alert"></p><button class="btn go">Enregistrer</button></form>`);
}
function submitMeasure(f) {
  const v = {}, e = {};
  for (const [k, m] of Object.entries(L.MEASURES)) {
    const raw = f.elements[k].value.trim();
    if (!raw) continue;
    const n = num(raw);
    if (n >= m.min && n <= m.max) v[k] = Math.round(n * 10) / 10; else e[k] = `Indique un nombre entre ${m.min} et ${m.max} cm.`;
  }
  if (!Object.keys(e).length && !Object.keys(v).length) e.all = 'Remplis au moins une mesure.';
  if (!showErrors(f, e)) return;
  const old = S.measures.find((m) => m.d === today())?.v.mollet;
  if (old) v.mollet = old;
  S.measures = S.measures.filter((m) => m.d !== today()).concat({ d: today(), v });
  corpsDay = today(); tab = 'corps'; close(); scrollTo(0, 0);
  commit('Mesures enregistrées, bravo !');
}

function planText(p) {
  if (S.profile.noDeficit) return "Ton repère couvre toute ta dépense : ce n'est pas le moment de perdre du poids. Ta sage-femme ou ton médecin pourra te conseiller.";
  if (!p.losing) return 'Ton repère sert maintenant à garder ton poids stable.';
  const kg = p.kg - S.profile.goal;
  return `Rythme prévu : environ <b>${fr(p.pace, 2)} kg par semaine</b>.${p.pace > 0.05 ? ` Pour ${fr(kg, 1)} kg, compte à peu près ${plural(Math.ceil(kg / p.pace / 4.35), 'mois', 'mois')}. C'est lent, et c'est ce qui dure.` : ''}`;
}

function profile() {
  const p = L.plan(S, today()), P = S.profile;
  return `<h1>Mon profil</h1>
  <section class="card" style="text-align:center"><small>Mon repère par jour</small><div class="big">${fr(p.budget)}</div><h2>calories</h2><p>${planText(p)}</p><button class="btn" data-a="explain">Explique-moi le calcul</button></section>
  <section class="card"><h2>Mes infos</h2><div class="list">
    ${[['Prénom', esc(P.name || 'à ajouter')], ['Âge', `${L.ageOn(P, today())} ans`], ['Taille', `${fr(P.height)} cm`], ['Poids actuel', `${fr(p.kg, 1)} kg`], ['Objectif', `${fr(P.goal, 1)} kg`], ['Mes journées', L.ACTIVITY[P.activity].label]].map(([a, b]) => `<div class="item"><span class="grow">${a}</span><span class="k">${b}</span></div>`).join('')}</div>
    <button class="btn go" data-a="onboard">Modifier</button></section>
  <section class="card"><h2>Ma sauvegarde</h2><p>Tes données sont seulement sur ce téléphone. Si tu le perds ou si tu effaces l'application, elles disparaissent. Fais une sauvegarde de temps en temps et garde le fichier dans un endroit privé.</p>
    <p class="soft">${S.lastExport ? `Dernière sauvegarde : ${esc(dayLabel(S.lastExport).toLowerCase())}.` : 'Aucune sauvegarde pour le moment.'}</p>
    <button class="btn green" data-a="export">Sauvegarder mes données</button><button class="btn" data-a="import">Reprendre une sauvegarde</button></section>
  ${installCard()}
  <section class="card"><h2>Bon à savoir</h2><p>Cette application donne des repères, pas des conseils médicaux. Parles-en à ton médecin si tu as une maladie, un traitement, ou si manger te rend anxieuse.</p>
    <p class="soft">Quand tu scannes un produit, seul le numéro du code-barres est envoyé à Open Food Facts, une base de données libre.</p>
    <button class="link" data-a="wipe">Effacer toutes mes données</button></section>`;
}

/* ================= Fenêtres ================= */
const sheet = $('#sheet');
let onClose = null;
function open(title, html, cls = '') {
  if (onClose) { onClose(); onClose = null; }
  $('#sheet-body').className = cls;
  $('#sheet-body').innerHTML = `<div class="head"><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon" data-a="close" aria-label="Fermer">✕</button></div>${html}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  $('#sheet-title').focus({ preventScroll: true });
}
const close = () => { if (sheet.open) sheet.close(); };
// « close » arrive en différé : une autre fenêtre a pu s'ouvrir entre-temps.
sheet.addEventListener('close', () => { if (sheet.open) return; if (onClose) { onClose(); onClose = null; } $('#sheet-body').innerHTML = ''; });
sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });

let toastTimer;
function toast(text, undo, label = 'Annuler') {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(text)}</span>`;
  if (undo) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { el.classList.remove('on'); undo(); }; el.append(b); }
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), label === 'Voir' ? 30000 : undo ? 6000 : 3500);
}

const hideToast = () => $('#toast').classList.remove('on');

function party(won, up) {
  hideToast();
  const v = L.level(L.xp(S)), cols = ['#FFC61A', '#FF4FA3', '#2FD07F', '#1E8BFF', '#FF8A1F'];
  open(up ? `Niveau ${v.l} !` : won.length > 1 ? 'Nouveaux badges !' : 'Nouveau badge !', `
    <div class="confetti">${Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * 0.7}s;--x:${Math.random() * 120 - 60}px"></i>`).join('')}</div>
    <div class="stack party-box">${ara('party')}
    ${up ? `<p>Tu deviens <b>${v.name}</b>. Merci d'être là, jour après jour !</p>` : ''}
    ${won.map((b) => `<div><div class="emo">${b.e}</div><h2>${b.t}</h2><p>${b.d}</p></div>`).join('')}
    <button class="btn go" data-a="close">Super !</button></div>`);
}

const field = (id, label, unit, value, mode = 'decimal', help = '') => `<div class="field"><label for="${id}">${label}</label><div class="unit"><input type="text" id="${id}" name="${id}" inputmode="${mode}" autocomplete="off" value="${esc(value ?? '')}" aria-describedby="${id}-err"><span>${unit}</span></div>${help ? `<small>${help}</small>` : ''}<p class="err" id="${id}-err" role="alert"></p></div>`;
const radios = (name, legend, opts, val, col) => `<fieldset class="field"><legend>${legend}</legend><div class="opts ${col ? 'col' : ''}">${opts.map(([v, t, s]) => `<label class="opt"><input type="radio" name="${name}" value="${v}" ${String(v) === String(val) ? 'checked' : ''}><span>${t}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div><p class="err" id="${name}-err" role="alert"></p></fieldset>`;
function showErrors(form, errors) {
  form.querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
  const keys = Object.keys(errors);
  for (const k of keys) { const e = $(`#${k}-err`, form); if (e) e.textContent = errors[k]; form.elements[k]?.setAttribute?.('aria-invalid', 'true'); }
  if (keys.length) { const f = form.elements[keys[0]]; (f?.focus ? f : f?.[0])?.focus(); }
  return !keys.length;
}
const num = (v) => { const n = L.parseNum(v); return n; };
const fmtIn = (n) => (n == null ? '' : String(n).replace('.', ','));

function onboard() {
  const P = S.profile || {}, kg = L.currentWeight(S);
  open(S.profile ? 'Modifier mon profil' : 'Faisons connaissance', `<form data-f="profile" novalidate>
    <div class="field"><label for="name">Mon prénom</label><input type="text" id="name" name="name" maxlength="24" autocomplete="given-name" value="${esc(P.name)}"><small>Il reste sur ton téléphone.</small></div>
    ${radios('sex', 'Je suis', [['f', 'Une femme'], ['h', 'Un homme']], P.sex)}
    ${field('age', 'Mon âge', 'ans', S.profile ? L.ageOn(P, today()) : '', 'numeric')}
    ${field('height', 'Ma taille', 'cm', fmtIn(P.height), 'numeric', 'En centimètres : 1 m 65 s\'écrit 165.')}
    ${field('weight', 'Mon poids', 'kg', fmtIn(kg))}
    ${field('goal', 'Mon objectif', 'kg', fmtIn(P.goal))}
    ${radios('activity', 'Mes journées, sans compter le sport', Object.entries(L.ACTIVITY).map(([k, a]) => [k, a.label, a.sub]), P.activity || 'assis', true)}
    <label class="check"><input type="checkbox" name="noDeficit" ${P.noDeficit ? 'checked' : ''}><span>Je suis enceinte ou j'allaite</span></label>
    <p class="note">Une maladie, un traitement, ou un rapport difficile à la nourriture ? Parles-en d'abord à ton médecin.</p>
    <button class="btn go">Calculer mon repère</button></form>`);
}
function submitProfile(f) {
  const d = new FormData(f);
  const v = { age: Math.floor(num(d.get('age'))), sex: d.get('sex'), height: num(d.get('height')), weight: num(d.get('weight')), goal: num(d.get('goal')) };
  const e = L.checkProfile(v);
  // Objectif déjà atteint : on peut modifier le reste sans devoir le changer.
  if (S.profile && v.goal === S.profile.goal && v.goal >= L.minWeight(v.height)) delete e.goal;
  if (!showErrors(f, e)) return;
  const first = !S.profile;
  S.profile = { age: v.age, ageOn: today(), sex: v.sex, height: v.height, goal: v.goal, activity: d.get('activity'), noDeficit: d.has('noDeficit'), name: d.get('name').trim() };
  if (v.weight !== L.currentWeight(S)) setWeight(today(), v.weight);
  L.awardBadges(S, today()); S.level = Math.max(1, L.level(L.xp(S)).l);
  save(); render(); scrollTo(0, 0);
  navigator.storage?.persist?.().catch(() => {});
  explain(first);
}
const setWeight = (d, kg) => { S.weights = S.weights.filter((w) => w.d !== d).concat({ d, kg: Math.round(kg * 10) / 10 }); };

function explain(first) {
  const p = L.plan(S, today());
  open(first === true ? 'Ton repère est prêt !' : 'Comment c\'est calculé', `
    <div class="result"><b>${fr(p.budget)}</b><br>calories par jour</div>
    <p>${planText(p)}</p>
    <div class="list">
      <div class="item"><span class="emo">😴</span><span class="grow"><b>Au repos : ${fr(p.base)}</b><small>L'énergie pour respirer, réfléchir, faire battre ton cœur. C'est ton « métabolisme de base ». Je ne descends jamais en dessous.</small></span></div>
      <div class="item"><span class="emo">🏃‍♀️</span><span class="grow"><b>Sur une journée : ${fr(p.spend)}</b><small>Le repos, plus tes gestes de tous les jours, sans le sport.</small></span></div>
      ${p.losing ? `<div class="item"><span class="emo">🐢</span><span class="grow"><b>Un peu moins : ${fr(Math.max(0, p.spend - p.budget))}</b><small>La différence aide à perdre du poids. Elle ne dépasse jamais 550, soit 0,5 kg par semaine.</small></span></div>` : ''}
      ${p.extra ? `<div class="item"><span class="emo">🎁</span><span class="grow"><b>Bonus : +${fr(p.extra)}</b><small>Ton poids descend plus vite que prévu, alors je t'ajoute de quoi manger. C'est compris dans ton repère.</small></span></div>` : ''}
      <div class="item"><span class="emo">👟</span><span class="grow"><b>Avec le sport</b><small>J'ajoute la moitié des calories dépensées, car ces estimations sont souvent trop hautes.</small></span></div>
    </div>
    <p class="note">Ton <b>IMC</b> est de ${fr(p.bmi, 1)}. C'est un simple rapport entre poids et taille. Il ne dit pas tout de ta santé.</p>
    <p class="soft">Formule Mifflin-St Jeor. Tout est approximatif : à 100 calories près, tout va bien.</p>
    <button class="btn go" data-a="close">J'ai compris</button>`);
}

/* ---------- Repas ---------- */
let slot = 'midi';
const slotNow = () => { const h = new Date().getHours(); return h < 11 ? 'matin' : h < 15 ? 'midi' : h < 18 ? 'gouter' : 'soir'; };
const slotPick = () => radios('slot', 'Pour quel moment ?', Object.entries(L.SLOTS).map(([k, s]) => [k, s.emoji, s.label]), slot);

function allFoods() {
  const seen = new Set(S.foods.map((f) => f.name));
  return [...S.foods, ...FOODS.filter((f) => !seen.has(f.name))];
}
function recents(list) {
  const by = new Map(list.map((f) => [f.name, f])), out = new Set();
  for (const m of [...S.meals].reverse()) { if (by.has(m.name)) out.add(by.get(m.name)); if (out.size >= 6) break; }
  return [...out];
}
let shown = [];
function foodResults(q) {
  const all = allFoods(), found = L.search(all, q), rec = q.trim() ? [] : recents(all);
  shown = [...rec, ...found.filter((f) => !rec.includes(f))].slice(0, 60);
  return shown.length ? `<div class="list">${shown.map((f, i) => `<button class="item" data-a="pick" data-v="${i}"><span class="emo">${esc(f.e)}</span><span class="grow">${esc(f.name)}<small>${esc(f.portion)}</small></span><span class="k">${fr(f.kcal)}</span></button>`).join('')}</div>`
    : `<div class="stack"><p>Je n'ai pas trouvé « ${esc(q)} ». Essaie un mot plus simple, ou note-le toi-même.</p><button class="btn go" data-a="manual">Noter à la main</button></div>`;
}
function foodSheet() {
  open('Qu\'as-tu mangé ?', `<label class="field"><span hidden>Chercher un aliment</span><input type="search" id="q" placeholder="Par exemple : pomme" autocomplete="off" autocapitalize="off" aria-label="Chercher un aliment" enterkeyhint="search"></label>
    <div class="two"><button class="btn small" style="width:100%" data-a="scan">📷 Scanner</button><button class="btn small" style="width:100%" data-a="manual">✏️ À la main</button></div>
    <div class="results" id="results">${foodResults('')}</div>`);
}

const macroLine = (m) => (m ? `Protéines ${fr(m.p)} g · Glucides ${fr(m.g)} g · Lipides ${fr(m.l)} g` : 'Macros inconnues pour cet aliment');
const QTY = [[0.5, '½'], [1, '1'], [1.5, '1 ½'], [2, '2'], [3, '3']];
let picked = null;
/** Part de la portion choisie : bouton, ou grammes exacts. NaN si la saisie n'est pas valable. */
function portionRatio(f) {
  if (f.elements.qty.value) return Number(f.elements.qty.value);
  const g = num(f.elements.g?.value ?? '');
  return g > 0 && g <= 3000 ? g / L.portionSize(picked.portion).n : NaN;
}
function portionSheet(f) {
  picked = f;
  const size = L.portionSize(f.portion);
  open(`${esc(f.e)} ${esc(f.name)}`, `<form data-f="portion" novalidate>
    ${radios('qty', `Combien de portions ? <small>1 portion = ${esc(f.portion)}</small>`, QTY, 1)}
    ${size ? field('g', 'Ou le poids exact', size.unit, fmtIn(size.n), 'decimal', size.unit === 'ml' ? '' : 'Pèse seulement ce que tu manges : sans peau, os ni noyau.') : '<p class="note">Je ne connais pas le poids de cette portion. Pour compter en grammes, note cet aliment à nouveau à la main.</p>'}
    <div class="result"><b id="live">${fr(f.kcal)}</b><br>calories environ<small id="live-m">${macroLine(f.m)}</small></div>${slotPick()}
    <button class="btn go">Ajouter</button>
    ${f.mine ? '<button type="button" class="link" data-a="forget">Retirer de mes aliments</button>' : ''}</form>`);
}
function addMeal(m) {
  slot = m.slot;
  const item = { id: L.uid(), d: day, ...m };
  if (!item.m) delete item.m;
  S.meals.push(item);
  close();
  commit(`${m.name} ajouté !`, () => { S.meals = S.meals.filter((x) => x !== item); save(); render(); });
}
function rememberFood(name, portion, kcal, m) {
  S.foods = [{ name, portion, kcal, ...(m ? { m } : {}), e: '⭐', mine: true }, ...S.foods.filter((f) => f.name !== name)].slice(0, 200);
}

function manualSheet({ name = '', note = '', scan = false } = {}) {
  open('Noter à la main', `${note ? `<p class="note">${note}</p>` : ''}<form data-f="manual" data-scan="${scan ? 1 : ''}" novalidate>
    <div class="field"><label for="name">Nom de l'aliment</label><input type="text" id="name" name="name" maxlength="80" autocomplete="off" value="${esc(name)}" placeholder="Tarte de mamie"><p class="err" id="name-err" role="alert"></p></div>
    ${radios('mode', 'Que sais-tu ?', [['total', 'Les calories', 'de ma portion'], ['cent', "L'étiquette", 'pour 100 g']], scan ? 'cent' : 'total')}
    <div data-mode="total" ${scan ? 'hidden' : ''}>${field('kcal', 'Calories de ma portion', 'kcal', '', 'decimal', 'Pas sûre ? Un petit en-cas fait environ 150, un plat complet environ 600.')}${field('w', 'Poids de ma portion (facultatif)', 'g ou ml', '', 'decimal', 'Il te servira à compter au gramme près la prochaine fois.')}</div>
    <div data-mode="cent" class="stack" ${scan ? '' : 'hidden'}>${field('k100', 'Calories pour 100 g ou 100 ml', 'kcal', '', 'decimal', 'Sur l\'emballage, cherche « Énergie » et prends le nombre suivi de <b>kcal</b> (pas kJ).')}${field('grams', 'Ma portion', 'g ou ml', '', 'decimal')}</div>
    <details id="macros"><summary>Ajouter les macros (facultatif)</summary><div class="stack"><p>Recopie les trois nombres, <b data-mode="total" ${scan ? 'hidden' : ''}>pour ma portion</b><b data-mode="cent" ${scan ? '' : 'hidden'}>pour 100 g ou 100 ml</b>.</p>${Object.entries(L.MACROS).map(([k, x]) => field(`m-${k}`, x.label, 'g', '')).join('')}</div></details>
    ${slotPick()}
    <label class="check"><input type="checkbox" name="keep" checked><span>Garder dans mes aliments</span></label>
    <button class="btn go">Ajouter</button></form>`);
}
function submitManual(f) {
  const d = new FormData(f), name = d.get('name').trim(), cent = d.get('mode') === 'cent', e = {};
  if (!name) e.name = "Donne un nom à l'aliment.";
  let kcal, info = 'noté à la main', portion = 'ma portion';
  if (cent) {
    const k = num(d.get('k100')), g = num(d.get('grams'));
    if (!(k >= 0 && k <= 910)) e.k100 = k > 910 ? 'Ce nombre est trop grand : tu as peut-être pris les kJ. Cherche les kcal.' : 'Indique les kcal pour 100 g.';
    if (!(g > 0 && g <= 3000)) e.grams = 'Indique une quantité entre 1 et 3 000.';
    kcal = Math.round((k * g) / 100); info = portion = `${fr(g)} g ou ml`;
  } else {
    kcal = Math.round(num(d.get('kcal')));
    if (!(kcal >= 0 && kcal <= 5000)) e.kcal = 'Indique un nombre entre 0 et 5 000.';
    const w = num(d.get('w'));
    if (d.get('w').trim() && !(w > 0 && w <= 3000)) e.w = 'Indique un poids entre 1 et 3 000, ou laisse vide.';
    else if (w) info = portion = `${fr(w, 1)} g ou ml`;
  }
  const raw = Object.keys(L.MACROS).map((k) => [k, String(d.get(`m-${k}`)).trim()]);
  let m = null;
  if (raw.some(([, v]) => v)) {
    m = Object.fromEntries(raw.map(([k, v]) => [k, num(v)]));
    for (const [k] of raw) if (!(m[k] >= 0 && m[k] <= (cent ? 100 : 500))) e[`m-${k}`] = `Indique un nombre entre 0 et ${cent ? 100 : 500}, ou laisse les trois cases vides.`;
    if (cent && m.p + m.g + m.l > 105) e['m-p'] = 'Le total dépasse 100 g : vérifie ces trois nombres.';
    if (Object.keys(e).some((k) => k.startsWith('m-'))) $('#macros', f).open = true;
    else if (cent) m = L.scaleMacros(m, num(d.get('grams')) / 100);
  }
  if (!showErrors(f, e)) return;
  if (d.has('keep')) rememberFood(name, portion, kcal, m);
  addMeal({ slot: d.get('slot'), name, info, kcal, m, ...(f.dataset.scan ? { scan: true } : {}) });
}

/* ---------- Scan : la même technique sur iPhone et Android ---------- */
let zxing = null;
function loadReader() {
  zxing ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'zxing-reader.js';
    s.onload = () => {
      ZXingWASM.prepareZXingModule({ overrides: { locateFile: (p) => new URL(p, document.baseURI).href } });
      ok(ZXingWASM);
    };
    s.onerror = ko;
    document.head.append(s);
  }).catch((e) => { zxing = null; throw e; });
  return zxing;
}
async function readCode(source) {
  const z = await loadReader();
  const res = await z.readBarcodes(source, { formats: ['EAN13', 'EAN8', 'UPCA'], tryHarder: true, maxNumberOfSymbols: 1 });
  const code = res.find((r) => L.validBarcode(r.text))?.text;
  return code || null;
}

function scanSheet(problem = '') {
  open('Scanner un produit', `
    ${problem ? `<p class="note">${problem}</p>` : `<div class="cam"><video playsinline muted autoplay></video><div class="aim"></div></div><p id="scan-help">Place le code-barres dans le cadre, à 15 ou 20 cm. Si c'est flou, recule un peu.</p>`}
    <button class="btn" id="torch" data-a="torch" hidden>🔦 Allumer la lampe</button>
    <label class="btn" style="position:relative">🖼️ Prendre une photo du code<input type="file" id="photo" accept="image/*" capture="environment" style="position:absolute;inset:0;opacity:0;width:100%;font-size:0"></label>
    <form data-f="code" novalidate><div class="field"><label for="code">Ou recopie les chiffres sous le code</label><div class="row"><input type="text" id="code" name="code" inputmode="numeric" autocomplete="off" placeholder="3017620422003" aria-describedby="code-err"><button class="btn go small">OK</button></div><p class="err" id="code-err" role="alert"></p></div></form>
    <button class="link" data-a="manual">Je préfère noter à la main</button>`);
  if (!problem) startCamera();
}
let track = null;
async function startCamera() {
  let stopped = false, stream = null;
  const video = $('#sheet video');
  const stop = () => { stopped = true; stream?.getTracks().forEach((t) => t.stop()); track = null; };
  onClose = stop;
  const reader = loadReader();
  reader.catch(() => {});
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (stopped) return stop();
    video.srcObject = stream;
    track = stream.getVideoTracks()[0];
    await video.play().catch(() => {});
    if (track.getCapabilities?.().torch) $('#torch').hidden = false;
    await reader;
  } catch (e) {
    if (stopped) return;
    stop(); onClose = null;
    return scanSheet(e?.name === 'NotAllowedError'
      ? `La caméra n'est pas autorisée. ${isIOS ? 'Ouvre Réglages, puis Apps, Safari, Appareil photo et choisis « Autoriser ».' : 'Touche le cadenas ou les réglages du site dans Chrome, puis autorise l\'appareil photo.'} En attendant, utilise une photo ou les chiffres.`
      : "La caméra n'a pas pu démarrer. Utilise une photo ou recopie les chiffres.");
  }
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  let previous = null;
  while (!stopped) {
    if (video.readyState >= 2 && video.videoWidth) {
      const vw = video.videoWidth, vh = video.videoHeight, k = Math.min(1, 1280 / Math.max(vw, vh));
      canvas.width = Math.round(vw * k); canvas.height = Math.round(vh * k);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const code = await readCode(ctx.getImageData(0, 0, canvas.width, canvas.height)).catch(() => null);
      if (stopped) return;
      // Deux lectures identiques de suite, pour éviter les erreurs.
      if (code && code === previous) { navigator.vibrate?.(80); return lookup(code); }
      if (code) previous = code;
    }
    await new Promise((r) => setTimeout(r, 90));
  }
}
async function photoScan(file) {
  if (!file) return;
  if (onClose) { onClose(); onClose = null; }
  let code = null;
  try { code = await readCode(file); } catch { /* photo illisible */ }
  if (!sheet.open) return;
  if (code) lookup(code);
  else scanSheet('Je n\'ai pas vu de code sur cette photo. Réessaie bien en face, avec de la lumière, ou recopie les chiffres.');
}

let lookupId = 0;
async function lookup(code) {
  const id = ++lookupId;
  open('Je cherche…', `<div class="stack party-box">${ara('party')}<p>Code ${esc(code)}</p></div>`);
  onClose = () => { lookupId++; };
  let product, problem = '';
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=code,product_name,product_name_fr,brands,nutriments,serving_quantity`, { signal: ctl.signal });
    if (!res.ok && res.status !== 404) throw new Error(String(res.status));
    product = L.parseProduct(await res.json());
    clearTimeout(timer);
  } catch { problem = navigator.onLine === false ? "Tu n'as pas internet en ce moment." : 'Open Food Facts ne répond pas pour le moment.'; }
  if (id !== lookupId) return;
  onClose = null;
  if (problem) return manualSheet({ scan: true, note: `${problem} Tu peux recopier l'étiquette ici.` });
  if (!product) return manualSheet({ scan: true, note: 'Ce produit n\'est pas encore dans la base. Pas grave : recopie son étiquette et je le garderai pour toi.' });
  if (product.kcal100 === null) return manualSheet({ scan: true, name: product.name, note: 'J\'ai trouvé le produit, mais pas ses calories. Tu les trouveras sur l\'étiquette.' });
  productSheet(product);
}
function productSheet(p) {
  picked = p;
  const opts = [...new Set([p.serving, 30, 50, 100].filter(Boolean))].slice(0, 4), g = opts[0];
  open('Produit trouvé !', `<form data-f="product" novalidate><h2>${esc(p.name)}</h2><p>${fr(p.kcal100)} calories pour 100 g ou 100 ml. Compare avec l'étiquette en cas de doute.</p>
    ${radios('preset', 'Combien en as-tu pris ?', opts.map((o) => [o, `${fr(o)} g`, o === p.serving ? '1 portion' : '']), g)}
    ${field('grams', 'Ou la quantité exacte', 'g ou ml', g)}
    <div class="result"><b id="live">${fr((p.kcal100 * g) / 100)}</b><br>calories environ<small id="live-m">${macroLine(L.scaleMacros(p.m100, g / 100))}</small></div>${slotPick()}<button class="btn go">Ajouter</button></form>`);
}

/* ---------- Sport et poids ---------- */
function sportSheet(type) {
  const s = L.SPORTS[type];
  open(`${s.emoji} ${s.label}`, `<form data-f="sport" data-type="${type}" novalidate>
    ${radios('preset', 'Combien de temps ?', [15, 30, 45, 60].map((m) => [m, m, 'min']), 30)}
    ${field('min', 'Ou la durée exacte', 'min', 30, 'numeric')}
    ${radios('int', 'C\'était comment ?', L.INTENSITY.map((x, i) => [i, `${x.emoji} ${x.label}`, x.sub]), 1, true)}
    <div class="result" id="live"></div><button class="btn go">Ajouter</button></form>`);
  liveSport($('#sheet form'));
}
function sportWeight() { return L.sortedWeights(S).filter((w) => w.d <= day).at(-1)?.kg ?? L.currentWeight(S); }
function liveSport(f) {
  const min = num(f.elements.min.value), k = min >= 1 && min <= 600 ? L.sportKcal(f.dataset.type, Number(f.elements.int.value), min, sportWeight()) : 0;
  $('#live').innerHTML = `<b>+${fr(L.sportBonus(k))}</b><br>calories ajoutées<br><small>la moitié des ${fr(k)} estimées</small>`;
}
function weighSheet() {
  open('Noter mon poids', `<form data-f="weigh" novalidate><p>L'idéal : une fois par semaine, le matin, avant de manger. Et si tu n'en as pas envie, saute une semaine.</p>
    ${field('weight', "Mon poids aujourd'hui", 'kg', '')}<button class="btn go">Enregistrer</button></form>`);
}

/* ---------- Sauvegarde ---------- */
async function exportData() {
  const before = S.lastExport;
  S.lastExport = today();
  const name = `mon-coach-forme-sauvegarde-${today()}.json`, file = new File([JSON.stringify(S, null, 1)], name, { type: 'application/json' });
  try {
    if (isIOS && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
  } catch (e) {
    S.lastExport = before;
    if (e?.name !== 'AbortError') toast('La sauvegarde n\'a pas marché. Réessaie dans un instant.');
    return;
  }
  commit('Sauvegarde créée. Range-la dans un endroit privé.');
}
let incoming = null;
function importData() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none'; i.id = 'import-file';
  document.body.append(i);
  i.onchange = async () => {
    const file = i.files[0]; i.remove();
    if (!file) return;
    try { incoming = L.restore(await file.text()); } catch (e) { return open('Oups', `<p>${esc(e.message)}</p><p>Choisis un fichier dont le nom commence par « mon-coach-forme-sauvegarde ».</p><button class="btn go" data-a="close">D'accord</button>`); }
    const n = L.activeDays(incoming).length;
    open('Reprendre cette sauvegarde ?', `<p>Elle contient <b>${plural(n, 'jour')}</b> et <b>${plural(incoming.meals.length, 'aliment noté', 'aliments notés')}</b>.</p>${S.profile ? '<p class="note">Elle remplacera ce qui est sur ce téléphone en ce moment.</p>' : ''}<button class="btn go" data-a="do-import">Oui, reprendre</button><button class="btn" data-a="close">Annuler</button>`);
  };
  i.click();
}
function installSheet() {
  if (installEvent) { installEvent.prompt(); installEvent.userChoice.finally(() => { installEvent = null; }); return; }
  open('Sur ton écran d\'accueil', isIOS
    ? `<ol class="steps"><li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d'abord <b>•••</b>.</li><li>Fais défiler et choisis <b>Sur l'écran d'accueil</b>.</li><li>Touche <b>Ajouter</b>.</li><li>Ouvre l'application avec sa <b>nouvelle icône</b>, et utilise toujours celle-là.</li></ol>${S.profile ? '<p class="note">Tu as déjà commencé ici ? Fais d\'abord une sauvegarde dans Profil. Tu la reprendras dans l\'application installée.</p>' : ''}<button class="btn go" data-a="close">Compris</button>`
    : `<ol class="steps"><li>Ouvre cette page dans <b>Chrome</b>.</li><li>Touche les <b>trois petits points</b> en haut à droite.</li><li>Choisis <b>Ajouter à l'écran d'accueil</b> ou <b>Installer l'application</b>.</li><li>Confirme, puis ouvre la nouvelle icône.</li></ol><button class="btn go" data-a="close">Compris</button>`);
}

/* ================= Événements ================= */
const removeFrom = (key, id) => {
  const item = S[key].find((x) => x.id === id);
  if (!item) return;
  S[key] = S[key].filter((x) => x !== item);
  commit('Retiré.', () => { S[key].push(item); commit(); });
};
const A = {
  tab: (v) => { hideToast(); tab = v; day = today(); render(); scrollTo(0, 0); },
  day: (v) => { const d = L.addDays(day, Number(v)); if (d <= today()) { day = d; render(); } },
  close, explain: () => explain(), onboard, install: installSheet,
  food: (v) => { slot = v || slotNow(); if (tab === 'accueil') day = today(); foodSheet(); },
  scan: () => { if (!sheet.open) slot = slotNow(); scanSheet(); },
  manual: () => { if (!sheet.open) slot = slotNow(); manualSheet({ name: $('#q')?.value || '' }); },
  pick: (v) => portionSheet(shown[v]),
  forget: () => { S.foods = S.foods.filter((f) => f !== picked); save(); foodSheet(); },
  torch: async (_, b) => { const on = b.dataset.on !== '1'; try { await track?.applyConstraints({ advanced: [{ torch: on }] }); b.dataset.on = on ? '1' : ''; b.textContent = on ? '🔦 Éteindre la lampe' : '🔦 Allumer la lampe'; } catch { b.hidden = true; } },
  'del-meal': (v) => removeFrom('meals', v),
  'del-sport': (v) => removeFrom('sports', v),
  'del-weight': (v) => { const w = S.weights.find((x) => x.d === v); if (S.weights.length < 2 || !w) return; S.weights = S.weights.filter((x) => x !== w); commit('Pesée retirée.', () => { S.weights = S.weights.filter((x) => x.d !== w.d).concat(w); commit(); }); },
  sport: sportSheet, weigh: weighSheet, measure: measureSheet,
  steps: () => { if (tab === 'accueil') day = today(); stepsSheet(); },
  water: (v) => {
    const d = today(), before = S.water[d] || 0, n = Math.max(0, Math.min(L.MAX_WATER, before + Number(v) * L.GLASS));
    if (n) S.water[d] = n; else delete S.water[d];
    commit(v === '-1' ? 'Un verre en moins.' : before < L.WATER_GOAL && n >= L.WATER_GOAL ? '1 litre atteint, bravo ! +10 points' : 'Un verre de plus !');
  },
  ritual: (k) => {
    const d = today(), r = { ...S.rituals[d] };
    if (r[k]) delete r[k]; else r[k] = true;
    if (Object.keys(r).length) S.rituals[d] = r; else delete S.rituals[d];
    commit(r[k] ? `${routine().find((x) => x.id === k)?.label} : fait !` : 'Décoché.');
  },
  routine: routineSheet, discovery: (v) => discovery(Number(v) || 0),
  'del-routine': (v) => { const i = S.myRituals.findIndex((x) => x.id === v), item = S.myRituals[i]; if (!item) return; S.myRituals.splice(i, 1); close(); commit('Retiré de ta routine.', () => { S.myRituals.splice(i, 0, item); commit(); }); },
  'go-day': (v) => { day = v; render(); },
  'del-steps': () => { const d = day, n = S.steps[d]; delete S.steps[d]; close(); commit('Pas retirés.', () => { S.steps[d] = n; commit(); }); },
  'corps-day': (v) => { corpsDay = L.sortedMeasures(S)[v]?.d; render(); },
  loupe: () => { loupe = !loupe; render(); },
  'del-measure': (v) => { const m = S.measures.find((x) => x.d === v); if (!m) return; S.measures = S.measures.filter((x) => x !== m); commit('Mesure retirée.', () => { S.measures = S.measures.filter((x) => x.d !== m.d).concat(m); commit(); }); },
  defi: () => { S.challenges[today()] = true; commit('Défi réussi ! +15 points'); },
  export: exportData, import: importData,
  'do-import': () => { S = incoming; incoming = null; tab = 'accueil'; day = today(); close(); save(); render(); scrollTo(0, 0); toast('Te revoilà ! Tes données sont là.'); },
  wipe: () => open('Tout effacer ?', `<p>Ton profil, tes repas, tes mesures, tes badges : tout sera effacé de ce téléphone. Sans sauvegarde, on ne pourra pas revenir en arrière.</p><button class="btn green" data-a="close">Non, je garde tout</button><button class="btn" data-a="do-wipe">Oui, tout effacer</button>`),
  'do-wipe': () => { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-secours'); localStorage.removeItem(KEY + '-info'); } catch { /* rien */ } S = L.emptyState(); tab = 'accueil'; close(); render(); scrollTo(0, 0); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.v, b); });

const F = {
  profile: submitProfile, manual: submitManual, measure: submitMeasure,
  portion: (f) => { const q = portionRatio(f), p = picked, exact = !f.elements.qty.value; if (!showErrors(f, q > 0 ? {} : { g: 'Indique une quantité entre 1 et 3 000.' })) return; addMeal({ slot: f.elements.slot.value, name: p.name, info: exact ? `${fr(num(f.elements.g.value), 1)} ${L.portionSize(p.portion).unit}` : q === 1 ? p.portion : `${fr(q, 1)} × ${p.portion}`, kcal: Math.round(p.kcal * q), m: L.scaleMacros(p.m, q) }); },
  product: (f) => {
    const g = num(f.elements.grams.value), p = picked;
    if (!showErrors(f, g > 0 && g <= 3000 ? {} : { grams: 'Indique une quantité entre 1 et 3 000.' })) return;
    const kcal = Math.round((p.kcal100 * g) / 100), m = L.scaleMacros(p.m100, g / 100);
    rememberFood(p.name, `${fr(g)} g ou ml`, kcal, m);
    addMeal({ slot: f.elements.slot.value, name: p.name, info: `${fr(g)} g ou ml`, kcal, m, scan: true });
  },
  code: (f) => { const c = f.elements.code.value.replace(/\D/g, ''); if (showErrors(f, L.validBarcode(c) ? {} : { code: 'Vérifie les chiffres : il en faut 8, 12 ou 13, et l\'un d\'eux semble faux.' })) lookup(c); },
  routine: (f) => {
    const label = f.elements.label.value.trim(), e = {};
    if (!label) e.label = 'Écris un nom.';
    else if (S.myRituals.some((x) => L.norm(x.label) === L.norm(label))) e.label = 'Cette ligne est déjà dans ta routine.';
    else if (S.myRituals.length >= L.MAX_MINE) e.label = `Tu as déjà ${L.MAX_MINE} ajouts. Retires-en un d'abord.`;
    if (!showErrors(f, e)) return;
    S.myRituals.push({ id: `r-${L.uid()}`, label, emoji: f.elements.emoji.value }); close();
    commit(`${label} ajouté à ta routine !`);
  },
  steps: (f) => {
    const whole = (x) => num(x.value.replace(/[.,\s]/g, '')), n = whole(f.elements.steps), g = whole(f.elements.goal), e = {};
    if (!(n >= 1 && n <= L.MAX_STEPS)) e.steps = 'Indique ton nombre de pas, par exemple 4 500.';
    if (!(g >= 1000 && g <= 50000)) e.goal = 'Choisis un objectif entre 1 000 et 50 000.';
    if (!showErrors(f, e)) return;
    S.steps[day] = Math.round(n); S.stepGoal = Math.round(g); close();
    commit(n >= g ? 'Objectif de pas atteint, bravo !' : `${fr(n)} pas notés, bravo !`);
  },
  sport: (f) => {
    const min = num(f.elements.min.value), int = Number(f.elements.int.value), type = f.dataset.type;
    if (!showErrors(f, min >= 1 && min <= 600 ? {} : { min: 'Indique une durée entre 1 et 600 minutes.' })) return;
    const item = { id: L.uid(), d: day, type, int, min, kcal: L.sportKcal(type, int, min, sportWeight()) };
    S.sports.push(item); close();
    commit(`Bravo, ${fr(min)} minutes pour toi !`, () => { S.sports = S.sports.filter((x) => x !== item); save(); render(); });
  },
  weigh: (f) => {
    const kg = num(f.elements.weight.value);
    if (!showErrors(f, kg >= 30 && kg <= 300 ? {} : { weight: 'Indique ton poids en kilos, par exemple 72,5.' })) return;
    setWeight(today(), kg); close(); commit('C\'est noté, merci !');
  },
};
document.addEventListener('submit', (e) => { e.preventDefault(); F[e.target.dataset.f]?.(e.target); });

document.addEventListener('input', (e) => {
  const t = e.target, f = t.form;
  if (t.id === 'q') { $('#results').innerHTML = foodResults(t.value); return; }
  if (t.id === 'photo') { photoScan(t.files[0]); return; }
  if (!f) return;
  if (t.name === 'mode') f.querySelectorAll('[data-mode]').forEach((x) => { x.hidden = x.dataset.mode !== t.value; });
  if (t.name === 'preset') (f.elements.grams || f.elements.min).value = t.value;
  if (t.name === 'grams' || t.name === 'min') f.querySelectorAll('[name=preset]').forEach((x) => { x.checked = x.value === t.value; });
  if (t.name === 'qty' && f.elements.g) f.elements.g.value = fmtIn(Math.round(L.portionSize(picked.portion).n * Number(t.value) * 10) / 10);
  if (t.name === 'g') { const r = num(t.value) / L.portionSize(picked.portion).n; f.querySelectorAll('[name=qty]').forEach((x) => { x.checked = Number(x.value) === r; }); }
  if (f.dataset.f === 'portion') { const q = portionRatio(f) || 0; $('#live').textContent = fr(Math.round(picked.kcal * q)); $('#live-m').textContent = macroLine(L.scaleMacros(picked.m, q)); }
  if (f.dataset.f === 'product') { const g = num(f.elements.grams.value); $('#live').textContent = g >= 0 ? fr((picked.kcal100 * g) / 100) : '0'; $('#live-m').textContent = macroLine(L.scaleMacros(picked.m100, g >= 0 ? g / 100 : 0)); }
  if (f.dataset.f === 'sport') liveSport(f);
});

// Courbe : toucher ou survoler pour lire un point.
document.addEventListener('pointermove', readChart);
document.addEventListener('pointerdown', readChart);
function readChart(e) {
  const c = e.target.closest?.('.chart');
  if (!c) { document.querySelectorAll('.tip:not([hidden])').forEach((t) => { t.hidden = true; $('.cross', t.parentNode).setAttribute('visibility', 'hidden'); }); return; }
  const box = c.getBoundingClientRect(), k = box.width / 340, px = (e.clientX - box.left) / k;
  const p = JSON.parse(c.dataset.pts).reduce((a, b) => (Math.abs(b.x - px) < Math.abs(a.x - px) ? b : a));
  const g = $('.cross', c), tip = $('.tip', c);
  g.setAttribute('visibility', 'visible');
  $('line', g).setAttribute('x1', p.x); $('line', g).setAttribute('x2', p.x);
  $('circle', g).setAttribute('cx', p.x); $('circle', g).setAttribute('cy', p.y);
  tip.textContent = p.s; tip.hidden = false;
  const half = tip.offsetWidth / 2;
  tip.style.left = `${Math.max(half, Math.min(box.width - half, p.x * k))}px`;
}

// Nouveau jour, ou retour dans l'application.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if ($('#sheet video')) close(); return; }
  if (shownDay !== today()) { if (day === shownDay) day = today(); shownDay = today(); render(); if (!sheet.open) intro(); }
});
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { load(); render(); } });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });
addEventListener('appinstalled', () => render());

/* ================= Découverte du jour ================= */
function discovery(back = 0) {
  const s = savoirDuJour(L.dayNumber(today()) - back), [e, nom] = RUBRIQUES[s.c];
  open('La découverte du jour', `<div class="stack savoir"><span class="tag">${e} ${nom}</span><h3>${esc(s.titre)}</h3><p>${esc(s.texte)}</p></div>
    <a class="link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Voir la source : ${esc(new URL(s.url).hostname.replace('www.', ''))}</a>
    <button class="btn go" data-a="close">Merci, j'ai appris !</button>
    <button class="link" data-a="discovery" data-v="${back + 1}">${back ? 'Encore une plus ancienne' : "Relire celle d'hier"}</button>`);
}
/* ================= Entrée en scène, à chaque ouverture ================= */
function intro() {
  if ($('#intro')) return;
  const store = (box, k, v) => { try { const old = box().getItem(KEY + k); box().setItem(KEY + k, v); return old; } catch { return v; } };
  const first = !!S.profile && store(() => localStorage, '-info', today()) !== today();
  const reloaded = store(() => sessionStorage, '-intro', '1') === '1';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!first && (reloaded || calm)) return;
  const info = S.profile && savoirDuJour(L.dayNumber(today()));
  const read = !!info; // la découverte reste affichée jusqu'à ce qu'on la touche
  const cols = ['#FF4F5E', '#FF8A1F', '#FFC61A', '#2FD07F', '#1E8BFF', '#9B5CFF', '#FF4FA3'];
  const el = document.createElement('div');
  el.id = 'intro';
  if (read) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'La découverte du jour'); } else el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="stage"><svg class="fan" viewBox="-200 -200 400 220">${Array.from({ length: 13 }, (_, i) => `<g class="ray" style="--a:${(i - 6) * 14}deg;--w:${Math.abs(i - 6) * 0.035}s"><path d="M0 0C-26 -60 -24 -150 0 -188C24 -150 26 -60 0 0Z" fill="${cols[i % 7]}" stroke="#1B1038" stroke-width="4"/><path d="M0 -20V-160" stroke="#1B1038" stroke-width="2.5" opacity=".5"/><circle cy="-158" r="9" fill="#FFC61A" stroke="#1B1038" stroke-width="3"/></g>`).join('')}</svg>${ara('party')}</div>
    <p class="ola">${S.profile?.name ? `Olá, ${esc(S.profile.name)} !` : 'Olá !'}</p>
    ${info ? `<div class="stack savoir"><span class="tag">${RUBRIQUES[info.c].join(' ')}</span><h3>${esc(info.titre)}</h3><p>${esc(info.texte)}</p></div>` : ''}
    ${read ? '<button class="btn go">Commencer ma journée</button>' : ''}
    <div class="confetti">${Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 7]};animation-delay:${Math.random() * 0.8}s;--x:${Math.random() * 120 - 60}px"></i>`).join('')}</div>`;
  document.body.append(el);
  const leave = () => { if (el.classList.contains('bye')) return; el.classList.add('bye'); setTimeout(() => el.remove(), 450); };
  el.addEventListener('click', e => { if (!read || e.target.closest('.savoir, .btn')) leave(); });
  if (read) $('.btn', el).focus({ preventScroll: true }); else setTimeout(leave, 2200);
}

load();
render();
intro();
if (loadProblem) toast('Je n\'ai pas pu relire tes données. Reprends ta dernière sauvegarde si tu en as une.');
if ('serviceWorker' in navigator) {
  // Prévient quand une nouvelle version vient d'arriver.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => toast('Une nouvelle version est prête !', () => location.reload(), 'Voir'), { once: true });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
