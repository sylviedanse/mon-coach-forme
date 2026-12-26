import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../logic.js';
import { FOODS } from '../data.js';
import { SAVOIRS, RUBRIQUES, savoirDuJour } from '../savoirs.js';

const T = '2026-06-15';
const mk = (o = {}, kg = 80) => ({ ...L.emptyState(), profile: { age: 40, ageOn: T, sex: 'f', height: 165, goal: 65, activity: 'assis', noDeficit: false, name: 'Léa', ...o }, weights: [{ d: T, kg }] });

test('Mifflin-St Jeor', () => {
  assert.equal(L.bmr({ sex: 'f', age: 40, height: 165 }, 80), 1470.25);
  assert.equal(L.bmr({ sex: 'h', age: 40, height: 165 }, 80), 1636.25);
});
test('jamais sous le métabolisme de base, jamais plus de 0,5 kg par semaine', () => {
  for (const sex of ['f', 'h']) for (const activity of Object.keys(L.ACTIVITY)) for (const age of [18, 45, 90]) for (const height of [140, 165, 200]) for (let kg = 40; kg <= 250; kg += 7) {
    const s = mk({ sex, activity, age, height, goal: L.minWeight(height) }, kg), p = L.plan(s, T);
    assert.ok(p.budget >= p.base, 'métabolisme');
    assert.ok(p.pace <= 0.5, 'rythme');
    if (!p.losing) assert.ok(p.budget >= p.spend);
  }
});
test('objectif refusé sous IMC 18,5', () => {
  const b = { age: 30, sex: 'f', height: 165, weight: 60 };
  assert.equal(L.minWeight(165), 50.4);
  assert.match(L.checkProfile({ ...b, goal: 50.3 }).goal, /50,4/);
  assert.deepEqual(L.checkProfile({ ...b, goal: 50.4 }), {});
  assert.ok(L.checkProfile({ ...b, goal: 61 }).goal);
  assert.ok(L.checkProfile({ ...b, goal: 55, age: 17 }).age);
  for (let h = 120; h <= 220; h++) assert.ok(L.bmi(L.minWeight(h), h) >= 18.5 - 1e-9);
});
test('grossesse et objectif atteint : pas de déficit', () => {
  assert.ok(!L.plan(mk({ noDeficit: true }), T).losing);
  assert.ok(!L.plan(mk({}, 65), T).losing);
});
test('perte trop rapide : le repère remonte', () => {
  const s = mk(); s.weights = [0, 7, 14, 21].map((n) => ({ d: L.addDays(T, n - 21), kg: 83 - n / 7 }));
  const p = L.plan(s, T);
  assert.ok(Math.abs(p.rate - 1) < 1e-9); assert.equal(p.extra, 550 > 500 ? 500 : 550);
  s.weights = [0, 7, 14, 21].map((n) => ({ d: L.addDays(T, n - 21), kg: 81 - (n / 7) * 0.3 }));
  assert.equal(L.plan(s, T).extra, 0);
});
test('sport : seule la moitié compte', () => {
  assert.equal(L.sportKcal('danse', 1, 60, 80), 480);
  const s = mk(); s.sports.push({ d: T, type: 'danse', int: 1, min: 60, kcal: 480 });
  assert.equal(L.dayTotals(s, T).bonus, 240);
});
test('points : ni les calories ni les kilos ne comptent', () => {
  const a = mk(), b = mk({}, 60);
  a.meals.push({ d: T, kcal: 50 }); b.meals.push({ d: T, kcal: 2500 });
  assert.equal(L.xp(a), L.xp(b));
  for (let i = 0; i < 9; i++) a.meals.push({ d: T, kcal: 1 });
  assert.equal(L.xp(a), 40);
  a.weights = Array.from({ length: 14 }, (_, i) => ({ d: L.addDays(T, i), kg: 80 }));
  assert.equal(L.weeklyWeighIns(a), 2);
});
test('jours de suite, changement d\'heure et de mois', () => {
  const s = L.emptyState();
  for (const d of ['2026-03-27', '2026-03-28', '2026-03-29', '2026-03-30', '2026-04-01']) s.challenges[d] = true;
  assert.equal(L.bestStreak(s), 4);
  assert.equal(L.streak(s, '2026-03-31'), 4);
  assert.equal(L.streak(s, '2026-04-01'), 1);
  assert.equal(L.streak(s, '2026-04-03'), 0);
});
test('âge mis à jour avec le temps', () => {
  assert.equal(L.ageOn({ age: 40, ageOn: T }, '2027-06-14'), 40);
  assert.equal(L.ageOn({ age: 40, ageOn: T }, '2027-06-15'), 41);
});
test('codes-barres', () => {
  for (const c of ['3017620422003', '96385074', '036000291452']) assert.ok(L.validBarcode(c), c);
  for (const c of ['3017620422004', '123', 'abc']) assert.ok(!L.validBarcode(c), c);
});
test('Open Food Facts', () => {
  assert.equal(L.parseProduct({ status: 0 }), null);
  assert.deepEqual(L.parseProduct({ status: 1, product: { product_name: 'Pâte', brands: 'Marque,B', nutriments: { 'energy-kcal_100g': 539 }, serving_quantity: '15' } }), { name: 'Pâte · Marque', kcal100: 539, m100: null, serving: 15 });
  const mac = (p, g, l) => L.parseProduct({ product: { nutriments: { 'energy-kcal_100g': 539, proteins_100g: p, carbohydrates_100g: g, fat_100g: l } } }).m100;
  assert.deepEqual(mac(6.3, '57.5', 30.9), { p: 6.3, g: 57.5, l: 30.9 }); assert.equal(mac(6, 57), null); assert.equal(mac(60, 60, 30), null);
  assert.equal(L.parseProduct({ product: { nutriments: { energy_100g: 418.4 } } }).kcal100, 100);
  assert.equal(L.parseProduct({ product: { nutriments: {} } }).kcal100, null);
  assert.equal(L.parseProduct({ product: { nutriments: { 'energy-kcal_100g': 0 } } }).kcal100, 0);
  assert.equal(L.parseProduct({ product: { nutriments: { 'energy-kcal_100g': 2200 } } }).kcal100, null);
});
test('recherche sans accents ni pluriels', () => {
  const f = (q) => L.search(FOODS, q).map((x) => x.name);
  assert.equal(f('pomme')[0], 'Pomme');
  assert.ok(f('oeufs').includes('Œuf dur')); assert.ok(f('pate cuite').includes('Pâtes cuites'));
  assert.ok(f('riz').includes('Riz cuit')); assert.deepEqual(f('zzz'), []);
});
test('aliments bien formés', () => {
  assert.ok(FOODS.length > 150);
  for (const f of FOODS) assert.ok(f.name && f.portion && f.e && f.kcal >= 0 && f.kcal <= 1100, f.name);
  assert.equal(new Set(FOODS.map((f) => f.name)).size, FOODS.length);
});
test('macros : cohérentes avec les calories, total du jour, anciens repas, sauvegarde', () => {
  const alcool = ['Vin', 'Bière', 'Champagne', 'Caïpirinha'];
  for (const f of FOODS) if (!alcool.includes(f.name)) assert.ok(Math.abs(4 * f.m.p + 4 * f.m.g + 9 * f.m.l - f.kcal) <= Math.max(20, f.kcal * 0.15), f.name);
  assert.deepEqual(L.macroGoals(2000), { p: 126, g: 201, l: 77 });
  assert.ok(Math.abs(Object.values(L.MACROS).reduce((a, x) => a + x.part, 0) - 1) < 1e-9);
  const pomme = FOODS.find((f) => f.name === 'Pomme');
  const t = L.dayMacros([
    { name: 'A', info: 'x', kcal: 100, m: { p: 10, g: 5, l: 2 } },
    { name: 'Pomme', info: `2 × ${pomme.portion}`, kcal: 160 }, // noté avant les macros
    { name: 'Mystère', info: 'noté à la main', kcal: 300 }, { name: 'Pomme', info: '100 g ou ml', kcal: 50, scan: true },
  ], FOODS);
  assert.deepEqual(t, { p: 11, g: 41, l: 3, unknown: 2 });
  const s = mk(); s.meals.push({ d: T, slot: 'midi', name: 'a', info: '', kcal: 1, m: { p: 1.25, g: 2, l: 3 } }, { d: T, slot: 'midi', name: 'b', info: '', kcal: 1, m: { p: 'x' } });
  s.foods.push({ name: 'a', portion: 'p', kcal: 1, m: { p: 1, g: 2, l: 3 } });
  const r = L.restore(JSON.stringify(s)); assert.deepEqual(r.meals[0].m, { p: 1.3, g: 2, l: 3 }); assert.ok(!r.meals[1].m); assert.deepEqual(r.foods[0].m, { p: 1, g: 2, l: 3 });
});
test('grammes exacts : chaque aliment a un poids plausible', () => {
  for (const f of FOODS) { const w = L.portionSize(f.portion); assert.ok(w && w.n >= 5 && w.n <= 500, f.name); assert.ok((f.kcal / w.n) * 100 <= 910, f.name); }
  assert.deepEqual(L.portionSize('5 noix (25 g)'), { n: 25, unit: 'g' });
  assert.deepEqual(L.portionSize('1\u202f250 g ou ml'), { n: 1250, unit: 'g ou ml' });
  assert.deepEqual(L.portionSize('12,5 g ou ml'), { n: 12.5, unit: 'g ou ml' });
  assert.equal(L.portionSize('ma portion'), null); assert.equal(L.portionSize('2 gâteaux'), null);
  assert.equal(L.dayMacros([{ name: 'Pomme', info: '2 × 1 pomme', kcal: 160 }], FOODS).unknown, 0);
});
test('sauvegarde aller-retour et fichiers abîmés', () => {
  const s = mk(); s.meals.push({ id: 'a', d: T, slot: 'midi', name: '<b>x', info: 'i', kcal: 100, scan: true }); s.challenges[T] = true;
  s.sports.push({ id: 'b', d: T, type: 'velo', int: 0, min: 20, kcal: 90 }); L.awardBadges(s, T);
  const r = L.restore(JSON.stringify(s));
  assert.deepEqual(r.profile, s.profile); assert.equal(r.meals[0].kcal, 100); assert.equal(L.xp(r), L.xp(s)); assert.deepEqual(r.badges, s.badges);
  for (const bad of ['', '{}', 'null', '[]', '{"app":"mon-coach-forme","v":2}']) assert.throws(() => L.restore(bad));
  const g = structuredClone(s); g.profile.goal = 40; assert.throws(() => L.restore(JSON.stringify(g)));
  const h = structuredClone(s); h.meals.push({ d: 'x', kcal: 'NaN' }, null); h.weights.push({ d: T, kg: -4 }); assert.equal(L.restore(JSON.stringify(h)).meals.length, 1);
  // Objectif dépassé : la sauvegarde reste lisible.
  assert.ok(L.restore(JSON.stringify(mk({ goal: 65 }, 64))).profile);
});

test('mensurations : fesses à la place du mollet, sans perdre les anciennes données', () => {
  assert.deepEqual(Object.keys(L.MEASURES), ['bras', 'poitrine', 'taille', 'hanches', 'fesses', 'cuisse']);
  const s = mk(); s.measures = [{ d: T, v: { hanches: 100, mollet: 37 } }, { d: '2026-05-01', v: { fesses: 105 } }];
  const r = L.restore(JSON.stringify(s)); assert.deepEqual(L.measuresAt(r, T), { fesses: 105, hanches: 100, mollet: 37 });
  assert.equal(L.fillMeasures({ hanches: 100 }, 165, 70).fesses, 100);
});
test('mensurations : départ, mois, points sans rapport avec les centimètres', () => {
  const s = mk(); const x0 = L.xp(s);
  assert.ok(L.measureStatus(s, T).first);
  s.measures = [{ d: '2026-05-01', v: { taille: 90 } }, { d: '2026-04-01', v: { taille: 92, bras: 30 } }, { d: '2026-05-05', v: { cuisse: 60 } }];
  assert.deepEqual(L.startMeasures(s), { taille: 92, bras: 30, cuisse: 60 });
  assert.deepEqual(L.measuresAt(s, '2026-05-02'), { taille: 90, bras: 30 });
  assert.equal(L.monthlyMeasures(s), 2); assert.equal(L.xp(s) - x0, 60);
  assert.equal(L.measureStatus(s, '2026-05-20').wait, 15); assert.ok(L.measureStatus(s, '2026-06-04').due);
  assert.deepEqual(L.magnify({ taille: 92 }, { taille: 90 }, 3), { taille: 86 });
  s.measures.push({ d: T, v: { taille: 900 } }, { d: 'x', v: { taille: 80 } });
  assert.equal(L.restore(JSON.stringify(s)).measures.length, 3);
});
test('une ancienne sauvegarde sans prénom ni mensurations reste lisible', () => {
  const s = mk(); delete s.measures; delete s.profile.name;
  const r = L.restore(JSON.stringify(s)); assert.deepEqual(r.measures, []); assert.equal(r.profile.name, '');
});

test('pas : objectif 7 000, points, relecture', () => {
  const s = mk(), x0 = L.xp(s);
  assert.equal(s.stepGoal, 7000);
  s.steps = { [T]: 6999, '2026-06-14': 7000 };
  assert.equal(L.stepGoalDays(s), 1); assert.equal(L.xp(s) - x0, 30);
  assert.equal(L.plan(s, T).budget, L.plan(mk(), T).budget);
  s.steps['2026-06-13'] = -5; s.steps.x = 10;
  const r = L.restore(JSON.stringify(s)); assert.equal(Object.keys(r.steps).length, 2);
  delete s.steps; delete s.stepGoal; assert.equal(L.restore(JSON.stringify(s)).stepGoal, 7000);
});

test('rituels : points, relecture, valeurs inconnues ignorées', () => {
  const s = mk(), x0 = L.xp(s);
  s.rituals = { [T]: { vacuum: true } };
  assert.equal(L.xp(s) - x0, 10);
  s.rituals['2026-06-14'] = { autre: true }; s.rituals.x = { vacuum: true };
  assert.deepEqual(L.restore(JSON.stringify(s)).rituals, { [T]: { vacuum: true } });
  delete s.rituals; assert.deepEqual(L.restore(JSON.stringify(s)).rituals, {});
});

test('eau : 1 litre par jour, points, relecture', () => {
  const s = mk(), x0 = L.xp(s);
  s.water = { [T]: 750 }; assert.equal(L.xp(s), x0);
  s.water[T] = 1000; assert.equal(L.xp(s) - x0, 10);
  s.water[T] = 5000; assert.equal(L.xp(s) - x0, 10);
  s.water['2026-06-14'] = 99999; s.water.x = 250;
  assert.deepEqual(L.restore(JSON.stringify(s)).water, { [T]: 5000 });
  delete s.water; assert.deepEqual(L.restore(JSON.stringify(s)).water, {});
});

test('routine personnelle : relecture, nettoyage, points plafonnés', () => {
  const s = mk(), x0 = L.xp(s);
  s.myRituals = [{ id: 'r-abc', label: 'Vitamines', emoji: '💊' }, { id: '"><b', label: 'x' }, { id: 'r-d', label: 'y', emoji: '<b>' }];
  s.rituals = { [T]: { abdos: true, vacuum: true, 'r-a': true, 'r-b': true, 'r-c': true, 'r-d': true } };
  assert.equal(L.xp(s) - x0, 40);
  const r = L.restore(JSON.stringify(s));
  assert.deepEqual(r.myRituals, [{ id: 'r-abc', label: 'Vitamines', emoji: '💊' }, { id: 'r-d', label: 'y', emoji: '💊' }]);
  assert.deepEqual(r.rituals, s.rituals);
});

test('découvertes : bien formées, toutes lues avant de recommencer', () => {
  for (const s of SAVOIRS) assert.ok(RUBRIQUES[s.c] && s.titre && s.texte.length < 320 && s.url.startsWith('https://'), s.titre);
  assert.equal(new Set(SAVOIRS.map((_, i) => savoirDuJour(i + 20000))).size, SAVOIRS.length);
});
