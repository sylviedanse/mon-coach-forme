// Calculs et règles du jeu. Aucun accès à l'écran ici : tout est testable.

export const KCAL_PER_KG = 7700;
export const MAX_LOSS_WEEK = 0.5;
export const MIN_BMI = 18.5;
export const MAX_DEFICIT = (KCAL_PER_KG * MAX_LOSS_WEEK) / 7; // 550 kcal par jour

export const ACTIVITY = {
  assis: { f: 1.2, label: 'Surtout assise', sub: 'bureau, voiture, canapé' },
  debout: { f: 1.35, label: 'Souvent debout', sub: 'je bouge dans la journée' },
  physique: { f: 1.5, label: 'Travail physique', sub: 'je porte, je marche beaucoup' },
};

export const SLOTS = {
  matin: { label: 'Petit-déjeuner', emoji: '🥐' },
  midi: { label: 'Déjeuner', emoji: '🍽️' },
  gouter: { label: 'Collation', emoji: '🍎' },
  soir: { label: 'Dîner', emoji: '🍲' },
};

// MET : combien de fois l'effort dépense plus que le repos.
export const SPORTS = {
  muscu: { label: 'Musculation', emoji: '🏋️‍♀️', met: [3.5, 5, 6] },
  marche: { label: 'Marche', emoji: '🚶‍♀️', met: [2.8, 3.5, 4.5] },
  course: { label: 'Course', emoji: '🏃‍♀️', met: [7, 9, 11] },
  danse: { label: 'Danse brésilienne', emoji: '💃', met: [4.5, 6, 7.5] },
  velo: { label: 'Vélo', emoji: '🚴‍♀️', met: [4, 6.8, 8] },
  vae: { label: 'Vélo électrique', emoji: '⚡', met: [3, 4.5, 6] },
  natation: { label: 'Natation', emoji: '🏊‍♀️', met: [5, 7, 9.5] },
};
export const INTENSITY = [
  { label: 'Douce', sub: 'je peux chanter', emoji: '🌤️' },
  { label: 'Moyenne', sub: 'je peux parler', emoji: '☀️' },
  { label: 'Forte', sub: 'je suis essoufflée', emoji: '🔥' },
];

/* ---------- Dates (toujours en heure locale) ---------- */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const dayNumber = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const isDay = (k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && dayKey(fromKey(k)) === k;

/* ---------- Corps et budget ---------- */
export const parseNum = (v) => {
  const s = String(v ?? '').trim().replace(/\s/g, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
export const minWeight = (cm) => Math.ceil(MIN_BMI * (cm / 100) ** 2 * 10 - 1e-9) / 10;
export const bmr = ({ sex, age, height }, kg) => 10 * kg + 6.25 * height - 5 * age + (sex === 'h' ? 5 : -161);
export const ageOn = (p, today) => {
  let n = Number(today.slice(0, 4)) - Number(p.ageOn.slice(0, 4));
  if (today.slice(5) < p.ageOn.slice(5)) n--;
  return p.age + Math.max(0, n);
};

/** Vérifie le profil. Renvoie { champ: message }, vide si tout va bien. */
export function checkProfile({ age, sex, height, weight, goal }) {
  const e = {};
  if (!(age >= 18 && age <= 100)) e.age = age < 18 ? 'Cette application est réservée aux adultes. Avant 18 ans, parles-en à un médecin.' : 'Indique un âge entre 18 et 100 ans.';
  if (sex !== 'f' && sex !== 'h') e.sex = 'Choisis une réponse : le calcul en a besoin.';
  if (!(height >= 120 && height <= 220)) e.height = 'Indique ta taille en centimètres, par exemple 165.';
  if (!(weight >= 30 && weight <= 300)) e.weight = 'Indique ton poids en kilos, par exemple 72,5.';
  if (!(goal >= 30 && goal <= 300)) e.goal = 'Indique ton objectif en kilos.';
  else if (!e.height && goal < minWeight(height)) e.goal = `Pour ta taille, l'objectif minimum est ${fr(minWeight(height), 1)} kg. En dessous (IMC sous 18,5), ta santé serait en danger.`;
  else if (!e.weight && goal > Math.max(weight, minWeight(height || 120))) e.goal = "L'objectif doit être égal ou inférieur à ton poids actuel.";
  return e;
}

export const sortedWeights = (s) => [...s.weights].sort((a, b) => (a.d < b.d ? -1 : 1));
export const currentWeight = (s) => sortedWeights(s).at(-1)?.kg;

/** Rythme réel en kg perdus par semaine (28 derniers jours), ou null s'il manque du recul. */
export function lossRate(s, today) {
  const pts = sortedWeights(s).filter((w) => w.d <= today && w.d > addDays(today, -28)).map((w) => [dayNumber(w.d), w.kg]);
  if (pts.length < 3 || pts.at(-1)[0] - pts[0][0] < 14) return null;
  const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
  return (-sxy / sxx) * 7;
}

export function plan(s, today) {
  const kg = currentWeight(s);
  const p = { ...s.profile, age: ageOn(s.profile, today) };
  const base = bmr(p, kg);
  const spend = base * ACTIVITY[p.activity].f;
  const losing = !p.noDeficit && p.goal < kg && bmi(kg, p.height) > MIN_BMI;
  let budget = losing ? Math.max(base, spend - MAX_DEFICIT) : spend;
  // Si la balance descend plus vite que 0,5 kg par semaine, on redonne de quoi manger.
  const rate = lossRate(s, today);
  const extra = losing && rate > MAX_LOSS_WEEK ? Math.min(500, Math.ceil(((rate - MAX_LOSS_WEEK) * KCAL_PER_KG) / 7 / 10) * 10) : 0;
  budget = Math.ceil(budget / 10 - 1e-9) * 10 + extra;
  const pace = losing ? Math.min(MAX_LOSS_WEEK, Math.max(0, ((spend - budget) * 7) / KCAL_PER_KG)) : 0;
  return { kg, base: Math.round(base), spend: Math.round(spend), budget, losing, pace, extra, rate, bmi: bmi(kg, p.height) };
}

export const sportKcal = (type, intensity, min, kg) => Math.round((SPORTS[type].met[intensity] * kg * min) / 60);
export const sportBonus = (kcal) => Math.round(kcal / 2);

export function dayTotals(s, d) {
  const meals = s.meals.filter((m) => m.d === d);
  const sports = s.sports.filter((m) => m.d === d);
  return {
    meals, sports,
    eaten: meals.reduce((a, m) => a + m.kcal, 0),
    burned: sports.reduce((a, m) => a + m.kcal, 0),
    bonus: sports.reduce((a, m) => a + sportBonus(m.kcal), 0),
  };
}

/* ---------- Macros : p = protéines, g = glucides, l = lipides, en grammes ---------- */
// part = part de l'énergie du jour ; kcal = énergie d'un gramme.
export const MACROS = {
  p: { label: 'Protéines', help: 'Elles entretiennent les muscles : viande, poisson, œufs, laitages, légumes secs.', part: 0.2517, kcal: 4, c: '#FF7AB6' },
  g: { label: 'Glucides', help: 'Ils donnent de l’énergie : pain, pâtes, riz, fruits, sucre.', part: 0.4026, kcal: 4, c: '#FFC61A' },
  l: { label: 'Lipides', help: 'Ce sont les bonnes et moins bonnes graisses : huiles, noix, avocat, fromage, beurre.', part: 0.3457, kcal: 9, c: '#5CB6FF' },
};
const MK = Object.keys(MACROS);
const r1 = (n) => Math.round(n * 10) / 10;
/** Ne garde que des macros complètes et plausibles, sinon null (= inconnues). */
export const cleanMacros = (m) => (m && MK.every((k) => typeof m[k] === 'number' && m[k] >= 0 && m[k] <= 1000) ? Object.fromEntries(MK.map((k) => [k, r1(m[k])])) : null);
export const scaleMacros = (m, by) => (m ? cleanMacros(Object.fromEntries(MK.map((k) => [k, m[k] * by]))) : null);
export const macroGoals = (kcal) => Object.fromEntries(MK.map((k) => [k, Math.round((kcal * MACROS[k].part) / MACROS[k].kcal)]));
/** Poids écrit dans une portion : « 1 tranche (40 g) » donne { n: 40, unit: 'g' }. null = inconnu. */
export function portionSize(portion) {
  const m = /(\d+(?:[.,]\d+)?) ?(g ou ml|ml|g)(?![a-zà-ÿ])/.exec(String(portion).replace(/[\u00a0\u202f]/g, ''));
  const n = m ? Number(m[1].replace(',', '.')) : 0;
  return n > 0 ? { n, unit: m[2] } : null;
}
// « 1 pomme » est devenu « 1 pomme (environ 150 g) » : les anciens repas portent encore l'ancien texte.
const oldPortion = (p) => p.replace(/ \(environ [^)]*\)$/, '');
/** Total du jour. Les repas notés avant l'arrivée des macros sont retrouvés dans la liste d'aliments. */
export function dayMacros(meals, foods) {
  const out = { p: 0, g: 0, l: 0, unknown: 0 };
  for (const x of meals) {
    let m = x.m;
    if (!m && !x.scan) {
      const f = foods.find((y) => y.name === x.name && [y.portion, oldPortion(y.portion)].some((o) => x.info === o || x.info?.endsWith(` × ${o}`)));
      if (f) m = scaleMacros(f.m, f.kcal ? x.kcal / f.kcal : 1);
    }
    if (m) for (const k of MK) out[k] += m[k]; else if (x.kcal > 0) out.unknown++;
  }
  for (const k of MK) out[k] = Math.round(out[k]);
  return out;
}

/* ---------- Mensurations : une fois par mois ---------- */
export const MEASURES = {
  bras: { label: 'Bras', help: 'Au milieu, entre l’épaule et le coude, bras détendu.', min: 15, max: 80, c: '#FF8A1F' },
  poitrine: { label: 'Poitrine', help: 'À l’endroit le plus large, mètre bien horizontal.', min: 50, max: 200, c: '#FF4FA3' },
  taille: { label: 'Taille', help: 'Au plus creux, un peu au-dessus du nombril, sans rentrer le ventre.', min: 40, max: 200, c: '#FFC61A' },
  hanches: { label: 'Hanches', help: 'Au niveau des os du bassin, au-dessus des fesses, mètre bien horizontal.', min: 50, max: 220, c: '#9B5CFF' },
  fesses: { label: 'Fesses', help: 'À l’endroit le plus large des fesses, pieds joints.', min: 50, max: 220, c: '#FF4F5E' },
  cuisse: { label: 'Cuisse', help: 'En haut, à l’endroit le plus large. Toujours la même jambe.', min: 25, max: 120, c: '#2FD07F' },
};
// Anciennement mesuré : gardé dans les données, plus demandé ni affiché.
const OLD_MEASURES = { mollet: { min: 18, max: 80 } };
export const sortedMeasures = (s) => [...s.measures].sort((a, b) => (a.d < b.d ? -1 : 1));
/** Dernière valeur connue de chaque zone à une date donnée. */
export const measuresAt = (s, d) => Object.assign({}, ...sortedMeasures(s).filter((m) => m.d <= d).map((m) => m.v));
/** Toute première valeur de chaque zone : le point de départ. */
export const startMeasures = (s) => Object.assign({}, ...sortedMeasures(s).reverse().map((m) => m.v));
export function measureStatus(s, today) {
  const last = sortedMeasures(s).at(-1);
  if (!last) return { first: true, due: true, wait: 0 };
  const wait = Math.max(0, 30 - (dayNumber(today) - dayNumber(last.d)));
  return { first: false, due: wait === 0, wait };
}
export function monthlyMeasures(s) {
  let n = 0, last = null;
  for (const m of sortedMeasures(s)) if (last === null || dayNumber(m.d) - last >= 28) { n++; last = dayNumber(m.d); }
  return n;
}
/** Complète les zones non mesurées avec une valeur moyenne, qui ne change jamais ensuite. */
export function fillMeasures(v, cm, startKg) {
  const f = (Math.sqrt(bmi(startKg, cm) / 22) * cm) / 165;
  const out = { bras: 27 * f, poitrine: 88 * f, taille: 72 * f, hanches: 92 * f, fesses: v.hanches ?? 97 * f, cuisse: 55 * f, mollet: 36 * f };
  return { ...out, ...v };
}
/** Loupe : grossit l'écart avec le départ pour qu'il se voie sur le dessin. */
export const magnify = (start, now, by) => Object.fromEntries(Object.keys(now).map((k) => {
  const a = start[k] ?? now[k];
  return [k, Math.max(a * 0.6, Math.min(a * 1.4, a + (now[k] - a) * by))];
}));

/* ---------- Pas ---------- */
export const MAX_STEPS = 100000;
export const stepGoalDays = (s) => Object.values(s.steps).filter((n) => n >= s.stepGoal).length;

/* ---------- Eau : en millilitres ---------- */
export const WATER_GOAL = 1000;
export const GLASS = 250;
export const MAX_WATER = 5000;
export const waterGoalDays = (s) => Object.values(s.water).filter((n) => n >= WATER_GOAL).length;

/* ---------- Rituels à cocher chaque jour ---------- */
export const ROUTINE_EMOJI = ['💊', '🌿', '🧘‍♀️', '⭐'];
export const RITUALS = {
  abdos: { label: 'Routine abdos', emoji: '💪' },
  vacuum: { label: 'Stomach vacuum', emoji: '🌬️' },
};
// Lignes ajoutées par l'utilisatrice : leur nom reste sur son téléphone.
export const MAX_MINE = 10;
const isMine = (k) => /^r-[a-z0-9]{1,10}$/.test(k);
/** 4 lignes au plus rapportent des points chaque jour. */
const ritualCount = (s) => Object.values(s.rituals).reduce((a, r) => a + Math.min(4, Object.keys(r).length), 0);

/* ---------- Jeu : seules les actions comptent, jamais les calories ni les kilos ---------- */
export function activeDays(s) {
  return [...new Set([...s.meals, ...s.sports, ...s.weights, ...s.measures].map((x) => x.d).concat(Object.keys(s.challenges), Object.keys(s.steps), Object.keys(s.water), Object.keys(s.rituals)))].sort();
}
export function streak(s, today) {
  const set = new Set(activeDays(s));
  let d = set.has(today) ? today : addDays(today, -1), n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(s) {
  let best = 0, run = 0, prev = null;
  for (const d of activeDays(s)) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return best;
}
/** Une pesée compte au plus une fois par semaine : inutile de se peser tous les jours. */
export function weeklyWeighIns(s) {
  let n = 0, last = null;
  for (const w of sortedWeights(s)) if (last === null || dayNumber(w.d) - last >= 7) { n++; last = dayNumber(w.d); }
  return n;
}
export function xp(s) {
  const count = {};
  for (const m of s.meals) count[m.d] = (count[m.d] || 0) + 1;
  const meals = Object.values(count).reduce((a, n) => a + Math.min(3, n) * 10, 0);
  return meals + new Set(s.sports.map((x) => x.d)).size * 20 + Object.keys(s.challenges).length * 15 + weeklyWeighIns(s) * 10 + monthlyMeasures(s) * 30 + (Object.keys(s.steps).length + stepGoalDays(s) + waterGoalDays(s) + ritualCount(s)) * 10;
}
export const LEVELS = ['Œuf curieux', 'Oisillon', 'Petite plume', 'Apprentie voltigeuse', 'Ara des plages', 'Reine de la samba', 'Aventurière', 'Exploratrice', 'Grande voyageuse', 'Légende du carnaval'];
const need = (l) => 30 * (l - 1) * l;
export function level(points) {
  let l = 1;
  while (points >= need(l + 1)) l++;
  return { l, name: LEVELS[Math.min(l, LEVELS.length) - 1], from: need(l), to: need(l + 1), pct: (points - need(l)) / (need(l + 1) - need(l)) };
}

export const BADGES = [
  { id: 'repas1', e: '🍽️', t: 'Première bouchée', d: 'Noter un repas', v: (s) => [s.meals.length, 1] },
  { id: 'scan1', e: '📷', t: 'Œil de lynx', d: 'Scanner un produit', v: (s) => [s.meals.filter((m) => m.scan).length, 1] },
  { id: 'sport1', e: '👟', t: 'En piste', d: 'Noter une activité', v: (s) => [s.sports.length, 1] },
  { id: 'defi1', e: '🎯', t: 'Défi relevé', d: 'Réussir un défi', v: (s) => [Object.keys(s.challenges).length, 1] },
  { id: 'suite3', e: '🔥', t: 'Bien lancée', d: '3 jours de suite', v: (s) => [bestStreak(s), 3] },
  { id: 'suite7', e: '🌈', t: 'Semaine arc-en-ciel', d: '7 jours de suite', v: (s) => [bestStreak(s), 7] },
  { id: 'suite30', e: '🌋', t: 'Volcan', d: '30 jours de suite', v: (s) => [bestStreak(s), 30] },
  { id: 'jours14', e: '🌴', t: 'Habituée', d: '14 jours joués', v: (s) => [activeDays(s).length, 14] },
  { id: 'jours50', e: '🏝️', t: 'Île conquise', d: '50 jours joués', v: (s) => [activeDays(s).length, 50] },
  { id: 'jours100', e: '👑', t: 'Centenaire', d: '100 jours joués', v: (s) => [activeDays(s).length, 100] },
  { id: 'danse5', e: '💃', t: 'Étoile de Rio', d: '5 séances de danse', v: (s) => [s.sports.filter((x) => x.type === 'danse').length, 5] },
  { id: 'varie3', e: '🎪', t: 'Touche-à-tout', d: '3 sports différents', v: (s) => [new Set(s.sports.map((x) => x.type)).size, 3] },
  { id: 'sport20', e: '🏆', t: 'Moteur allumé', d: '20 activités', v: (s) => [s.sports.length, 20] },
  { id: 'defi10', e: '🎁', t: 'Chasseuse de défis', d: '10 défis réussis', v: (s) => [Object.keys(s.challenges).length, 10] },
  { id: 'pesee4', e: '📈', t: 'Bonne étoile', d: '4 pesées hebdo', v: (s) => [weeklyWeighIns(s), 4] },
  { id: 'pas1', e: '👣', t: 'Sambadrome', d: 'Atteindre son objectif de pas', v: (s) => [stepGoalDays(s), 1] },
  { id: 'pas10', e: '🥁', t: 'Grand défilé', d: '10 objectifs de pas', v: (s) => [stepGoalDays(s), 10] },
  { id: 'eau1', e: '💧', t: 'Source fraîche', d: '1 litre d’eau en un jour', v: (s) => [waterGoalDays(s), 1] },
  { id: 'eau10', e: '🌊', t: 'Copacabana', d: '10 jours à 1 litre', v: (s) => [waterGoalDays(s), 10] },
  { id: 'abdos10', e: '💪', t: 'Force tranquille', d: '10 routines abdos', v: (s) => [Object.values(s.rituals).filter((r) => r.abdos).length, 10] },
  { id: 'mesure1', e: '📏', t: 'Couturière', d: 'Noter ses mensurations', v: (s) => [s.measures.length, 1] },
  { id: 'mesure3', e: '🪡', t: 'Haute couture', d: '3 mois mesurés', v: (s) => [monthlyMeasures(s), 3] },
  { id: 'coffre', e: '🗝️', t: 'Coffre-fort', d: 'Faire une sauvegarde', v: (s) => [s.lastExport ? 1 : 0, 1] },
];
/** Attribue les nouveaux badges (un badge gagné le reste) et les renvoie. */
export function awardBadges(s, today) {
  const won = BADGES.filter((b) => { const [n, g] = b.v(s); return n >= g && !s.badges[b.id]; });
  for (const b of won) s.badges[b.id] = today;
  return won;
}

/* ---------- Codes-barres ---------- */
export function validBarcode(code) {
  if (!/^(\d{8}|\d{12,13})$/.test(code)) return false;
  const digits = [...code].map(Number), check = digits.pop();
  const sum = digits.reverse().reduce((a, n, i) => a + n * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === check;
}
/** Traduit la réponse d'Open Food Facts. null = produit inconnu ; kcal100 null = calories absentes. */
export function parseProduct(json) {
  const p = json?.product;
  if (!p || json.status === 0) return null;
  const n = p.nutriments || {};
  const ok = (v) => v !== '' && v != null && Number.isFinite(Number(v)) && Number(v) >= 0;
  let k = ok(n['energy-kcal_100g']) ? Number(n['energy-kcal_100g']) : ok(n['energy_100g']) ? Number(n['energy_100g']) / 4.184 : null;
  if (k !== null && k > 910) k = null; // plus que de l'huile pure : donnée fausse
  const mac = [n.proteins_100g, n.carbohydrates_100g, n.fat_100g];
  const macOk = mac.every((v) => ok(v) && Number(v) <= 100) && mac.reduce((a, v) => a + Number(v), 0) <= 105;
  const q = Number(p.serving_quantity);
  const brand = String(p.brands || '').split(',')[0].trim();
  const name = String(p.product_name_fr || p.product_name || '').trim();
  return {
    name: [name || 'Produit sans nom', brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand : ''].filter(Boolean).join(' · ').slice(0, 80),
    kcal100: k === null ? null : Math.round(k),
    m100: macOk ? cleanMacros({ p: Number(mac[0]), g: Number(mac[1]), l: Number(mac[2]) }) : null,
    serving: q > 0 && q <= 1000 ? Math.round(q) : null,
  };
}

/* ---------- Recherche ---------- */
export const norm = (t) => t.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function search(foods, q) {
  const words = norm(q).split(/[^a-z0-9]+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/[sx]$/, '') : w));
  if (!words.length) return foods;
  const score = (f) => {
    const n = norm(f.name);
    if (!words.every((w) => n.includes(w))) return -1;
    return (n.startsWith(words[0]) ? 2 : 0) + (n.split(/[^a-z0-9]+/).some((x) => x.startsWith(words[0])) ? 1 : 0);
  };
  return foods.map((f) => [score(f), f]).filter((x) => x[0] >= 0).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

/* ---------- Données et sauvegarde ---------- */
export const emptyState = () => ({ app: 'mon-coach-forme', v: 1, profile: null, weights: [], measures: [], meals: [], sports: [], challenges: {}, steps: {}, stepGoal: 7000, water: {}, rituals: {}, myRituals: [], foods: [], badges: {}, level: 1, lastExport: null });
export const uid = () => Math.random().toString(36).slice(2, 10);

/** Relit une sauvegarde en ne gardant que ce qui est valide. Lève une erreur claire sinon. */
export function restore(text) {
  let r;
  try { r = JSON.parse(text); } catch { throw new Error("Ce fichier n'est pas une sauvegarde lisible."); }
  if (r?.app !== 'mon-coach-forme') throw new Error('Ce fichier ne vient pas de Mon Coach Forme.');
  if (r.v !== 1) throw new Error("Cette sauvegarde vient d'une version plus récente de l'application.");
  const s = emptyState();
  const list = (x) => (Array.isArray(x) ? x.filter((i) => i && typeof i === 'object') : []);
  const num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
  const str = (x) => String(x ?? '').slice(0, 80);
  const byDay = new Map(list(r.weights).filter((w) => isDay(w.d) && num(w.kg, 30, 300)).map((w) => [w.d, { d: w.d, kg: w.kg }]));
  s.weights = [...byDay.values()];
  const mes = new Map();
  for (const m of list(r.measures)) {
    const v = Object.fromEntries(Object.entries({ ...MEASURES, ...OLD_MEASURES }).filter(([k, x]) => num(m.v?.[k], x.min, x.max)).map(([k]) => [k, m.v[k]]));
    if (isDay(m.d) && Object.keys(v).length) mes.set(m.d, { d: m.d, v });
  }
  s.measures = [...mes.values()];
  const p = r.profile;
  if (p) {
    const kg = currentWeight(s);
    const bad = checkProfile({ ...p, weight: kg });
    // L'objectif peut être au-dessus du poids actuel une fois atteint : seul le minimum compte ici.
    const goalOk = num(p.goal, 30, 300) && p.goal >= minWeight(p.height);
    if (bad.age || bad.sex || bad.height || bad.weight || !goalOk || !ACTIVITY[p.activity] || !isDay(p.ageOn)) throw new Error('Le profil contenu dans cette sauvegarde est abîmé.');
    s.profile = { age: p.age, ageOn: p.ageOn, sex: p.sex, height: p.height, goal: p.goal, activity: p.activity, noDeficit: !!p.noDeficit, name: typeof p.name === 'string' ? p.name.trim().slice(0, 24) : '' };
  }
  s.meals = list(r.meals).filter((m) => isDay(m.d) && SLOTS[m.slot] && num(m.kcal, 0, 5000))
    .map((m) => ({ id: uid(), d: m.d, slot: m.slot, name: str(m.name), info: str(m.info), kcal: Math.round(m.kcal), ...(cleanMacros(m.m) ? { m: cleanMacros(m.m) } : {}), ...(m.scan ? { scan: true } : {}) }));
  s.sports = list(r.sports).filter((m) => isDay(m.d) && Object.hasOwn(SPORTS, m.type) && INTENSITY[m.int] && num(m.min, 1, 600) && num(m.kcal, 0, 20000))
    .map((m) => ({ id: uid(), d: m.d, type: m.type, int: m.int, min: m.min, kcal: Math.round(m.kcal) }));
  s.foods = list(r.foods).filter((f) => f.name && num(f.kcal, 0, 5000))
    .map((f) => ({ name: str(f.name), portion: str(f.portion), kcal: Math.round(f.kcal), ...(cleanMacros(f.m) ? { m: cleanMacros(f.m) } : {}), e: '⭐', mine: true }));
  for (const d of Object.keys(r.challenges || {})) if (isDay(d)) s.challenges[d] = true;
  for (const [d, n] of Object.entries(r.steps || {})) if (isDay(d) && num(n, 1, MAX_STEPS)) s.steps[d] = Math.round(n);
  for (const [d, n] of Object.entries(r.water || {})) if (isDay(d) && num(n, 1, MAX_WATER)) s.water[d] = Math.round(n);
  s.myRituals = list(r.myRituals).filter((x) => isMine(x.id) && x.label).slice(0, MAX_MINE).map((x) => ({ id: x.id, label: String(x.label).slice(0, 40), emoji: ROUTINE_EMOJI.includes(x.emoji) ? x.emoji : ROUTINE_EMOJI[0] }));
  for (const [d, x] of Object.entries(r.rituals || {})) {
    const done = Object.fromEntries(Object.keys(x || {}).filter((k) => x[k] === true && (Object.hasOwn(RITUALS, k) || isMine(k))).map((k) => [k, true]));
    if (isDay(d) && Object.keys(done).length) s.rituals[d] = done;
  }
  if (num(r.stepGoal, 1000, 50000)) s.stepGoal = Math.round(r.stepGoal);
  for (const b of BADGES) if (isDay(r.badges?.[b.id])) s.badges[b.id] = r.badges[b.id];
  s.lastExport = isDay(r.lastExport) ? r.lastExport : null;
  s.level = level(xp(s)).l;
  return s;
}

export const fr = (n, dec = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: dec });
