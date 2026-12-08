'use strict';
// ───────── helpers
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const nf = n => Math.round(n).toLocaleString('en-US');
const dk = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const noon = k => new Date(k + 'T12:00');
const addDays = (k, n) => { const d = noon(k); d.setDate(d.getDate() + n); return dk(d); };
const today = () => dk();
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CHECK = '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ───────── data
// strength: [muscle, repLow, repHigh]; cardio: MET
const EX = {
  'Bench Press': ['Chest', 6, 10], 'Incline Dumbbell Press': ['Chest', 8, 12], 'Chest Fly': ['Chest', 10, 15], 'Push-Up': ['Chest', 8, 20, 1],
  'Incline Bench Press': ['Chest', 6, 10], 'Dumbbell Bench Press': ['Chest', 8, 12], 'Machine Chest Press': ['Chest', 8, 12], 'Cable Fly': ['Chest', 10, 15],
  'Arnold Press': ['Shoulders', 8, 12], 'Rear Delt Fly': ['Shoulders', 12, 15], 'Overhead Triceps Extension': ['Triceps', 10, 15],
  'Chin-Up': ['Back', 5, 10], 'Dumbbell Row': ['Back', 8, 12], 'T-Bar Row': ['Back', 6, 10], 'Back Extension': ['Back', 10, 15], 'Preacher Curl': ['Biceps', 10, 15],
  'Front Squat': ['Legs', 5, 8], 'Hack Squat': ['Legs', 8, 12], 'Goblet Squat': ['Legs', 8, 12], 'Good Morning': ['Hamstrings', 8, 12], 'Ab Wheel': ['Core', 8, 15], 'Russian Twist': ['Core', 12, 20],
  // no equipment (4th value = 1): a backpack, a chair and a table are the only props
  'Decline Push-Up': ['Chest', 8, 20, 1], 'Pike Push-Up': ['Shoulders', 6, 15, 1], 'Bottle Lateral Raise': ['Shoulders', 15, 25, 1], 'Diamond Push-Up': ['Triceps', 6, 15, 1], 'Chair Dip': ['Triceps', 8, 20, 1],
  'Backpack Row': ['Back', 10, 20, 1], 'Table Row': ['Back', 6, 15, 1], 'Backpack Curl': ['Biceps', 12, 20, 1],
  'Bulgarian Split Squat': ['Legs', 8, 15, 1], 'Reverse Lunge': ['Legs', 10, 20, 1], 'Bodyweight Squat': ['Quads', 15, 30, 1], 'Single-Leg Romanian Deadlift': ['Hamstrings', 8, 15, 1],
  'Glute Bridge': ['Glutes', 12, 25, 1], 'Single-Leg Calf Raise': ['Calves', 10, 20, 1], 'Hollow Hold': ['Core', 20, 45, 1],
  'Overhead Press': ['Shoulders', 6, 10], 'Lateral Raise': ['Shoulders', 12, 15], 'Face Pull': ['Shoulders', 12, 15],
  'Triceps Pushdown': ['Triceps', 10, 15], 'Skull Crusher': ['Triceps', 8, 12], 'Dip': ['Triceps', 6, 12],
  'Barbell Row': ['Back', 6, 10], 'Lat Pulldown': ['Back', 8, 12], 'Pull-Up': ['Back', 5, 10], 'Seated Cable Row': ['Back', 8, 12], 'Deadlift': ['Back', 3, 6],
  'Biceps Curl': ['Biceps', 10, 15], 'Hammer Curl': ['Biceps', 10, 15],
  'Squat': ['Legs', 5, 8], 'Leg Press': ['Legs', 8, 12], 'Romanian Deadlift': ['Hamstrings', 8, 12], 'Leg Curl': ['Hamstrings', 10, 15],
  'Leg Extension': ['Quads', 10, 15], 'Walking Lunge': ['Legs', 8, 12], 'Hip Thrust': ['Glutes', 8, 12], 'Calf Raise': ['Calves', 10, 15],
  'Plank': ['Core', 30, 60, 1], 'Hanging Leg Raise': ['Core', 8, 15], 'Cable Crunch': ['Core', 10, 15],
};
const CARDIO = { 'Run': 9.8, 'Cycling': 7.5, 'Rowing': 7, 'Incline Walk': 5, 'Stair Climber': 8.8, 'HIIT': 8, 'Swim': 7 };
// Sessions as [exercise, sets]; 3 sets unless stated, 4 on the lead lift.
const T = (...a) => a.map(x => typeof x === 'string' ? [x, 3] : x);
const TPL = {
  'Push': T(['Bench Press', 4], 'Overhead Press', 'Incline Dumbbell Press', 'Lateral Raise', 'Triceps Pushdown'),
  'Pull': T(['Barbell Row', 4], 'Lat Pulldown', 'Seated Cable Row', 'Face Pull', 'Biceps Curl'),
  'Legs': T(['Squat', 4], 'Romanian Deadlift', 'Leg Press', 'Leg Curl', 'Calf Raise'),
  'Upper A': T(['Bench Press', 4], ['Barbell Row', 4], 'Overhead Press', 'Lat Pulldown', 'Triceps Pushdown', 'Biceps Curl'),
  'Lower A': T(['Squat', 4], 'Romanian Deadlift', 'Leg Press', 'Leg Curl', 'Calf Raise', 'Hanging Leg Raise'),
  'Upper B': T(['Incline Dumbbell Press', 4], ['Seated Cable Row', 4], 'Lateral Raise', 'Pull-Up', 'Skull Crusher', 'Hammer Curl'),
  'Lower B': T('Deadlift', 'Leg Press', 'Walking Lunge', 'Leg Extension', 'Leg Curl', 'Calf Raise'),
  'Full Body A': T('Squat', 'Bench Press', 'Barbell Row', 'Lateral Raise', 'Triceps Pushdown'),
  'Full Body B': T('Romanian Deadlift', 'Overhead Press', 'Lat Pulldown', 'Leg Press', 'Biceps Curl'),
  'Full Body C': T('Incline Dumbbell Press', 'Seated Cable Row', 'Leg Curl', 'Leg Extension', 'Face Pull'),
  'Arms & Shoulders': T('Arnold Press', 'Lateral Raise', 'Preacher Curl', 'Overhead Triceps Extension', 'Hammer Curl', 'Rear Delt Fly'),
  'Glutes & Hamstrings': T(['Hip Thrust', 4], 'Romanian Deadlift', 'Walking Lunge', 'Leg Curl', 'Back Extension'),
  'Core': T('Hanging Leg Raise', 'Ab Wheel', 'Cable Crunch', 'Plank'),
  'Cardio': T('Run'),
};
// Holiday mode: each lift is replaced by a no-equipment move for the same muscle, so the week keeps its balance.
const HOME = {
  Chest: ['Push-Up', 'Decline Push-Up'], Shoulders: ['Pike Push-Up', 'Bottle Lateral Raise'], Triceps: ['Diamond Push-Up', 'Chair Dip'], Back: ['Backpack Row', 'Table Row'], Biceps: ['Backpack Curl'],
  Legs: ['Bulgarian Split Squat', 'Reverse Lunge'], Quads: ['Bodyweight Squat'], Hamstrings: ['Single-Leg Romanian Deadlift'], Glutes: ['Glute Bridge'], Calves: ['Single-Leg Calf Raise'], Core: ['Plank', 'Hollow Hold'],
};
function homeOf(list) {
  const used = new Set();
  return list.map(([x, c]) => {
    if (CARDIO[x]) return [x, c];
    const pick = EX[x][3] && !used.has(x) ? x : (HOME[EX[x][0]] || []).find(a => !used.has(a));
    return pick && used.add(pick) && [pick, c];
  }).filter(Boolean);
}
const plan = n => S.holiday ? homeOf(TPL[n] || []) : TPL[n] || [];
// Time per set is the rest it earns plus about 40 s of work. Used to size a session and to trim one that has to be short.
const setSec = x => ((EX[x] || [0, 10])[1] <= 8 ? 150 : 90) + 40;
const estMin = list => Math.round(list.reduce((s, [x, c]) => s + (CARDIO[x] ? 1200 : c * setSec(x)), 0) / 60);
// Short on time: keep the session's order (big lifts come first), cut sets before cutting lifts, drop whatever no longer fits.
function trim(list, min) {
  let left = min * 60; const out = [];
  for (const [x, c] of list) {
    if (CARDIO[x]) continue;
    const k = Math.min(min >= 45 ? c : min >= 30 ? Math.min(c, 3) : 2, Math.floor(left / setSec(x)));
    if (k >= 2) { out.push([x, k]); left -= k * setSec(x); }
  }
  return out;
}
// The split follows from days per week so every muscle is trained at least twice a week,
// which beats once a week at equal volume (Schoenfeld, Ogborn & Krieger 2016).
const ROT = { 3: ['Full Body A', 'Full Body B', 'Full Body C'], 4: ['Upper A', 'Lower A', 'Upper B', 'Lower B'], 5: ['Upper A', 'Lower A', 'Push', 'Pull', 'Legs'], 6: ['Push', 'Pull', 'Legs'] };
const PATTERN = { 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] }; // weekday indexes, 0 = Sunday
const LEVELS = ['Rookie', 'Regular', 'Committed', 'Dedicated', 'Athlete', 'Machine', 'Elite', 'Legend'];
// [name, serving, kcal, protein, carbs, fat] — typical values, estimates
const FOODS = [
  ['Chicken breast, cooked', '100 g', 165, 31, 0, 3.6], ['Salmon', '100 g', 208, 20, 0, 13], ['Lean ground beef', '100 g', 217, 26, 0, 12],
  ['Sirloin steak', '100 g', 200, 29, 0, 9], ['Turkey breast', '100 g', 135, 29, 0, 1.5], ['Tuna, canned', '1 can', 130, 29, 0, 1],
  ['Shrimp', '100 g', 99, 24, 0, 0.3], ['Egg', '1 large', 72, 6.3, 0.4, 4.8], ['Egg whites', '100 g', 52, 11, 0.7, 0.2], ['Tofu, firm', '100 g', 144, 17, 3, 9],
  ['Greek yogurt, nonfat', '170 g', 100, 17, 6, 0.7], ['Cottage cheese', '½ cup', 92, 12, 5, 2.6], ['Whey protein', '1 scoop', 120, 24, 3, 1.5],
  ['Protein bar', '1 bar', 210, 20, 22, 7], ['Milk, 2%', '1 cup', 122, 8, 12, 4.8], ['Chocolate milk', '1 cup', 190, 8, 30, 5], ['Cheddar cheese', '30 g', 120, 7, 0.4, 10],
  ['White rice, cooked', '1 cup', 205, 4.3, 45, 0.4], ['Brown rice, cooked', '1 cup', 216, 5, 45, 1.8], ['Pasta, cooked', '1 cup', 220, 8, 43, 1.3],
  ['Oats, dry', '½ cup', 150, 5, 27, 3], ['Whole wheat bread', '1 slice', 80, 4, 14, 1], ['Bagel', '1', 270, 10, 53, 1.5], ['Flour tortilla', '1', 145, 4, 25, 3.5],
  ['Baked potato', '1 medium', 160, 4.3, 37, 0.2], ['Sweet potato', '1 medium', 112, 2, 26, 0.1], ['Quinoa, cooked', '1 cup', 222, 8, 39, 3.6],
  ['Black beans', '½ cup', 114, 7.6, 20, 0.5], ['Lentils, cooked', '½ cup', 115, 9, 20, 0.4], ['Rice cakes', '2', 70, 1.4, 15, 0.5], ['Cereal with milk', '1 bowl', 220, 7, 40, 4],
  ['Banana', '1 medium', 105, 1.3, 27, 0.4], ['Apple', '1 medium', 95, 0.5, 25, 0.3], ['Berries', '1 cup', 70, 1, 17, 0.5], ['Orange', '1', 62, 1.2, 15, 0.2],
  ['Avocado', '½', 160, 2, 8.5, 14.7], ['Broccoli', '1 cup', 55, 3.7, 11, 0.6], ['Spinach', '2 cups', 14, 1.7, 2.2, 0.2], ['Side salad', '1 bowl', 35, 2, 7, 0.3],
  ['Olive oil', '1 tbsp', 119, 0, 0, 13.5], ['Butter', '1 tbsp', 102, 0.1, 0, 11.5], ['Peanut butter', '1 tbsp', 95, 3.5, 3.5, 8], ['Almonds', '28 g', 164, 6, 6, 14],
  ['Hummus', '2 tbsp', 70, 2, 4, 5], ['Honey', '1 tbsp', 64, 0, 17, 0], ['Granola', '½ cup', 210, 5, 32, 8],
  ['Pizza', '1 slice', 285, 12, 36, 10], ['Burger', '1', 540, 27, 40, 29], ['Fries', 'medium', 365, 4, 48, 17], ['Chicken burrito', '1', 650, 38, 70, 22],
  ['Sushi roll', '8 pieces', 300, 12, 50, 5], ['Chicken sandwich', '1', 440, 28, 40, 18], ['Sports drink', '500 ml', 120, 0, 30, 0],
  ['Orange juice', '1 cup', 112, 1.7, 26, 0.5], ['Latte', '12 oz', 150, 8, 13, 7], ['Beer', '1 can', 150, 1.6, 13, 0], ['Dark chocolate', '30 g', 170, 2, 13, 12], ['Ice cream', '½ cup', 140, 2.5, 17, 7],
];

// ───────── state
const KEY = 'tandem.v1';
function blank() { return { profile: null, since: today(), workouts: [], active: null, food: {}, custom: [], weights: [], sleep: {}, steps: {}, water: {}, photos: [], meals: [], holiday: false, alerts: false, health: false, adapt: 0, adaptAt: null }; }
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY))); } catch { return blank(); } }
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Storage is full or blocked, so changes are not being saved'); } };
const num = v => +String(v ?? '').replace(',', '.'); // keyboards in many regions type a decimal comma

const lb = () => S.profile?.units === 'lb';
const U = () => lb() ? 'lb' : 'kg';
const wOut = kg => +(lb() ? kg * 2.20462 : kg).toFixed(1);
const wIn = v => lb() ? v / 2.20462 : v;
const inc = () => lb() ? 5 / 2.20462 : 2.5;
const bw = () => S.weights.length ? S.weights[S.weights.length - 1].kg : S.profile.kg;
const allFoods = () => S.custom.concat(FOODS);

// ───────── the engine: workout → nutrition
// Net calories of a session. Lifting time is bounded by sets done, so a timer left running (or sets logged in a rush) can't skew it.
function burn(w) {
  const kg = bw(); let cardioMin = 0, cardioK = 0, sets = 0;
  for (const e of w.ex) for (const s of e.sets) if (s.done) {
    if (CARDIO[e.n]) { cardioMin += s.r; cardioK += (CARDIO[e.n] - 1) * kg * s.r / 60; } else sets++;
  }
  const liftMin = clamp(((w.end || Date.now()) - w.start) / 60000 - cardioMin, sets * 1.5, sets * 4);
  // Lifting at 4.5 MET (Compendium of Physical Activities lists 3.5 moderate, 6.0 vigorous), minus the 1 MET you'd burn resting.
  // Deliberately on the low side: these calories are eaten back, and an overestimate would erase a deficit.
  return { kcal: Math.round(cardioK + 3.5 * kg * liftMin / 60), cardioK: Math.round(cardioK), sets, min: Math.round(liftMin + cardioMin) };
}
// Sleep: 7+ hours is the adult recommendation (Watson 2015). Steps: benefits level off around 8,000 a day for most adults (Paluch 2022).
const SLEEP_GOAL = 7, STEP_GOAL = 8000;
// The daily-activity setting already pays for a typical day's walking. Only steps beyond that add calories:
// walking costs roughly 0.4 kcal per kg per 1,000 steps above resting. Capped so one huge day can't swing the target.
const STEP_BASE = { 1.25: 4000, 1.35: 7000, 1.5: 10000 };
const stepK = d => Math.round(clamp(((S.steps[d] || 0) - STEP_BASE[S.profile.act]) * .0004 * bw(), 0, 400) / 10) * 10;
// Water from drinks: EFSA's adequate intake is 2.5 L (men) / 2.0 L (women) of total water a day, about 80% of it from drinks.
// Training adds roughly 0.5 L per hour to cover sweat (ACSM puts typical losses at 0.4 to 0.8 L/h). Stored in ml.
const waterGoal = ws => Math.round(((S.profile.sex === 'm' ? 2000 : 1600) + ws.reduce((s, w) => s + w.min, 0) / 60 * 500) / 50) * 50;
const OZ = 29.5735, vol = ml => lb() ? Math.round(ml / OZ) + ' oz' : nf(ml) + ' ml';
// Under 18s are not put in a deficit.
// On holiday a cut pauses at maintenance: a planned diet break costs little and helps hold on to the loss (Byrne 2018).
const goalOf = () => (S.profile.age < 18 || S.holiday) && S.profile.goal === 'cut' ? 'maintain' : S.profile.goal;
function base() {
  const p = S.profile, kg = bw();
  const bmr = 10 * kg + 6.25 * p.cm - 5 * p.age + (p.sex === 'm' ? 5 : -161); // Mifflin-St Jeor
  const g = goalOf();
  // -18% lands near 0.5% of body weight lost per week, the rate that best protects muscle (Garthe 2011; Helms 2014). +10% is a lean surplus.
  const raw = bmr * p.act * (1 + { cut: -.18, maintain: 0, bulk: .1 }[g]) + S.adapt;
  const kcal = Math.max(p.sex === 'm' ? 1500 : 1200, Math.round(raw / 10) * 10); // never prescribe below a safe floor
  // Protein per kg: gains level off near 1.6 g/kg (Morton 2018); a deficit calls for more to hold on to muscle (Helms 2014).
  // Per-kg targets overshoot at high body fat, so the weight used is capped at BMI 30.
  const ref = Math.min(kg, 30 * (p.cm / 100) ** 2);
  const P = Math.round(ref * { cut: 2.2, maintain: 1.8, bulk: 2 }[g]), F = Math.max(Math.round(kcal * .28 / 9), Math.round(ref * .6)); // fat never under 0.6 g/kg
  return { kcal, p: P, f: F, c: Math.max(0, Math.round((kcal - P * 4 - F * 9) / 4)) };
}
// Calories burned are added back as fuel: mostly carbs, a little fat. Protein does not move with the session, it is set by body weight.
function targets(ws, d) {
  const b = base(), a = { kcal: 0, p: 0, c: 0, f: 0 }, st = d ? stepK(d) : 0;
  for (const w of ws) { const ck = w.cardioK, sk = w.kcal - ck; a.kcal += w.kcal; a.c += (sk * .85 + ck * .9) / 4; a.f += (sk * .15 + ck * .1) / 9; }
  a.kcal += st; a.c += st * .9 / 4; a.f += st * .1 / 9;
  for (const k in a) a[k] = Math.round(a[k]);
  return { kcal: b.kcal + a.kcal, p: b.p + a.p, c: b.c + a.c, f: b.f + a.f, base: b, add: a, steps: st };
}
function day(d) {
  const ws = S.workouts.filter(w => w.date === d), t = targets(ws, d), fs = S.food[d] || [], e = { kcal: 0, p: 0, c: 0, f: 0 }, sleep = S.sleep[d], steps = S.steps[d];
  for (const f of fs) for (const k in e) e[k] += f[k];
  const planned = PATTERN[S.profile.days].includes(noon(d).getDay());
  const off = e.kcal ? Math.abs(e.kcal - t.kcal) / t.kcal : 1, kOk = off <= .1;
  const kS = e.kcal ? 1 - clamp((off - .1) / .25, 0, 1) : 0, pr = Math.min(1, e.p / t.p);
  const w = ws[ws.length - 1]; let refuel = null;
  if (w) {
    // 0.4 g/kg protein per meal maximises the muscle-building response; the useful window after training is hours wide (Aragon & Schoenfeld 2013).
    const p = Math.round(clamp(bw() * .4, 25, 50)), c = Math.round(bw() * (w.cardioK > w.kcal / 2 ? 1.1 : .8)), until = w.end + 108e5;
    const got = fs.filter(f => f.t >= w.end && f.t <= until).reduce((s, f) => s + f.p, 0);
    refuel = { p, c, got, hit: got >= p * .9, until };
  }
  const score = Math.round((ws.length || !planned ? 40 : 0) + kS * 30 + pr * 30);
  let xp = 5 * Math.min(8, fs.length) + (pr >= 1 ? 30 : 0) + (kOk ? 30 : 0) + (refuel?.hit ? 20 : 0) + (S.weights.some(x => x.date === d) ? 10 : 0);
  for (const x of ws) xp += 50 + 2 * x.sets + 25 * x.prs.length;
  const water = S.water[d] || 0, wGoal = waterGoal(ws);
  xp += (sleep >= SLEEP_GOAL ? 15 : 0) + (steps >= STEP_GOAL ? 15 : 0) + (water >= wGoal ? 15 : 0) + (S.photos.some(p => p.date === d) ? 20 : 0);
  return { d, ws, t, e, fs, planned, kOk, pr, refuel, score, xp, sleep, steps, water, wGoal };
}
// Everything gamified is derived from the log, so it can never drift out of sync with it.
function stats() {
  let run = 0, best = 0, perfect = 0, pro = 0, xp = 0; const t = today();
  for (let d = S.since; d <= t; d = addDays(d, 1)) {
    const D = day(d); xp += D.xp;
    if (D.score >= 70) best = Math.max(best, ++run); else if (d !== t) run = 0;
    if (D.score >= 100) perfect++; if (D.pr >= 1) pro++;
  }
  const lvl = Math.floor(Math.sqrt(xp / 150)) + 1, lo = 150 * (lvl - 1) ** 2, hi = 150 * lvl ** 2;
  return { streak: run, best, perfect, pro, xp, lvl, lo, hi, title: LEVELS[Math.min(lvl, LEVELS.length) - 1], nW: S.workouts.length,
    prs: S.workouts.reduce((s, w) => s + w.prs.length, 0), maxVol: Math.max(0, ...S.workouts.map(w => w.vol)) };
}
// [label, have, need]
const miles = s => [
  ['First workout', s.nW, 1], ['25 workouts', s.nW, 25], ['First personal record', s.prs, 1], ['7-day streak', s.best, 7], ['30-day streak', s.best, 30],
  ['Protein target hit on 7 days', s.pro, 7], ['A day at Sync 100', s.perfect, 1], [`${nf(wOut(10000))} ${U()} moved in one session`, wOut(s.maxVol), wOut(10000)],
];
// kg/week from a least-squares line through the last 21 days; null until there is enough signal.
function trendRate(ws, end = today()) {
  const pts = ws.map(w => [(noon(w.date) - noon(end)) / 864e5, w.kg]).filter(p => p[0] >= -21 && p[0] <= 0);
  if (pts.length < 4 || pts[pts.length - 1][0] - pts[0][0] < 7) return null;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0) * 7;
}
// Weekly: compare the real trend with the goal rate and nudge the calorie base (7700 kcal ≈ 1 kg).
function adaptCheck() {
  const r = trendRate(S.weights);
  if (r == null || S.holiday || (S.adaptAt && (noon(today()) - noon(S.adaptAt)) / 864e5 < 7)) return; // travel weight is too noisy to tune from
  const goal = { cut: -.005, maintain: 0, bulk: .0025 }[goalOf()] * bw();
  const d = clamp(Math.round((goal - r) * 110) * 10, -150, 150);
  S.adaptAt = today();
  if (Math.abs(d) < 30) return;
  S.adapt = clamp(S.adapt + d, -500, 500);
  toast(`Calories tuned ${d > 0 ? '+' : ''}${d} kcal to match your real trend`);
}
// Foods that best fill the next meal's share of what's left.
function fits(rem, t) {
  if (rem.kcal < 100) return [];
  const mk = Math.min(rem.kcal, Math.max(250, t.kcal * .3)), mp = Math.max(1, rem.p * mk / rem.kcal);
  return allFoods().map(f => [.5, 1, 1.5, 2].map(s => ({ f, s, cost: Math.abs(mk - s * f[2]) / mk + 2 * Math.max(0, mp - s * f[3]) / mp + 2 * Math.max(0, s * f[5] - Math.max(0, rem.f)) / t.f }))
    .sort((a, b) => a.cost - b.cost)[0]).sort((a, b) => a.cost - b.cost).slice(0, 4);
}
const e1rm = s => s.w * (1 + s.r / 30);
const nextSession = () => { const r = ROT[S.profile.days]; return r[S.workouts.filter(w => r.includes(w.name)).length % r.length]; };
const estBurn = n => { const h = S.workouts.filter(w => w.name === n).slice(-3); return Math.round((h.length ? h.reduce((s, w) => s + w.kcal, 0) / h.length : 3.5 * bw() * 50 / 60) / 10) * 10; };
function lastEx(n) { for (let i = S.workouts.length - 1; i >= 0; i--) { const e = S.workouts[i].ex.find(e => e.n === n); if (e) return e; } }
// Prefill from last time and decide the progression, so nobody has to remember numbers.
// Double progression: add reps until every set tops the range, then add weight and start the range again.
// Bodyweight moves (weight 0) have no load to add, so they just keep adding reps.
function mkEx(n, count = 3) {
  const last = lastEx(n);
  if (CARDIO[n]) return { n, sets: [{ r: last ? last.sets[0].r : 20, done: false }] };
  const [, lo, hi] = EX[n] || ['', 8, 12];
  if (!last) return { n, sets: Array.from({ length: count }, () => ({ w: 0, r: lo, done: false })) };
  const up = last.sets.every(s => s.w > 0 && s.r >= hi);
  // Stalled: the best set has not moved across the last three sessions. Standard practice is to drop about 10% and build back.
  const best = S.workouts.map(w => w.ex.find(e => e.n === n)).filter(Boolean).slice(-3).map(e => Math.max(...e.sets.map(e1rm)));
  const stall = !up && best.length === 3 && best[2] > 0 && best[2] <= best[0] && (Math.max(...best) - Math.min(...best)) / Math.max(...best) < .03;
  const sets = last.sets.map(s => ({ w: stall ? Math.round(s.w * .9 / inc()) * inc() : up ? s.w + inc() : s.w, r: stall ? s.r : up ? lo : s.w ? Math.min(hi, s.r + 1) : s.r + 1, done: false }));
  while (sets.length < count) sets.push({ ...sets[sets.length - 1] }); // the plan asks for more sets than were done last time
  return { n, hint: stall ? 'deload' : up ? 'up' : 'rep', sets };
}

// ───────── motion (springs: interruptible, velocity-aware)
function spring(get, set, to, v, damping, response, done) {
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response; let x = get(), last = performance.now(), id;
  const step = now => {
    const dt = Math.min(.034, (now - last) / 1000) / 4; last = now;
    for (let i = 0; i < 4; i++) { v += (-k * (x - to) - c * v) * dt; x += v * dt; }
    if (Math.abs(x - to) < .5 && Math.abs(v) < 8) { set(to); done?.(); return; }
    set(x); id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => cancelAnimationFrame(id);
}
const project = (v, d = .998) => v / 1000 * d / (1 - d);
const rubber = (over, dim) => over * dim * .55 / (dim + .55 * over);

const SHEETS = [];
function sheet(html, { full = false, onClose } = {}) {
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim"></div><div class="sheet${full ? ' full' : ''}" role="dialog" aria-modal="true"><div class="grab"><i></i></div><div class="sheet-body">${html}</div></div>`;
  document.body.append(wrap);
  const el = wrap.lastChild, scrim = wrap.firstChild, g = el.firstChild;
  let h = el.offsetHeight, y = h, stop, closing = false, sy = null, by, pts;
  const back = SHEETS.length || RM ? null : $('#view'); // the page behind sinks back as the first sheet rises, tied 1:1 to the drag
  const set = v => { y = v; const k = clamp(1 - v / h, 0, 1); el.style.transform = `translateY(${v}px)`; scrim.style.opacity = k; if (back) back.style.transform = `scale(${1 - .04 * k})`; };
  const fin = () => { wrap.remove(); SHEETS.splice(SHEETS.indexOf(api), 1); if (back) back.style.transform = ''; onClose?.(); };
  const go = (to, v = 0, damp = 1) => { stop?.(); if (RM) { set(to); if (to) fin(); return; } stop = spring(() => y, set, to, v, damp, .36, () => to && fin()); };
  const api = { el, body: el.lastChild, close() { if (closing) return; closing = true; h = el.offsetHeight; go(h); } };
  set(h); go(0); scrim.onclick = api.close; SHEETS.push(api);
  // drag: 1:1 from the live position, rubber-band past the top, project the flick to decide
  g.onpointerdown = e => { g.setPointerCapture(e.pointerId); stop?.(); closing = false; h = el.offsetHeight; sy = e.clientY; by = y; pts = [[e.clientY, e.timeStamp]]; };
  g.onpointermove = e => { if (sy == null) return; const v = by + e.clientY - sy; set(v < 0 ? -rubber(-v, h) : v); pts.push([e.clientY, e.timeStamp]); if (pts.length > 5) pts.shift(); };
  g.onpointerup = g.onpointercancel = () => {
    if (sy == null) return; sy = null;
    const a = pts[0], b = pts[pts.length - 1], vel = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) * 1000 : 0;
    if (y + project(vel) > h * .5) { closing = true; go(h, vel); } else go(0, vel, .8);
  };
  return api;
}
const closeAll = () => [...SHEETS].forEach(s => s.close());
let toastT;
function toast(msg, cls = '') {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); t.offsetHeight; }
  t.textContent = msg; t.className = 'toast on ' + cls; clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}
// Small one-shot responses to a tap. All skipped under reduced motion.
const pop = el => RM || el.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.1)', offset: .55 }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
const rise = els => RM || els.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(i, 8) * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
// Reserved for the rare wins: a level-up, or a workout that set a record.
function burst(x = innerWidth / 2, y = innerHeight * .3) {
  if (RM) return;
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('i'), a = Math.random() * 6.283, r = 70 + Math.random() * 110;
    p.className = 'spark'; p.style.cssText = `left:${x}px;top:${y}px;background:${['var(--train)', 'var(--fuel)', 'var(--pro)'][i % 3]}`; document.body.append(p);
    p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r + 60}px)) scale(.3)`, opacity: 0 }], { duration: 750 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
// iOS has no vibration API. Toggling a hidden switch-style checkbox through its label fires the system haptic (Safari 17.4+).
const hap = document.createElement('label'); hap.className = 'vh'; hap.setAttribute('aria-hidden', 'true'); hap.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(hap);
const haptic = () => { navigator.vibrate ? navigator.vibrate(10) : hap.click(); };
function ask(title, msg, label, fn) {
  const s = sheet(`<h2>${esc(title)}</h2><p class="dim">${esc(msg)}</p><div class="btns" style="flex-direction:column"><button class="btn danger" data-act="yes">${esc(label)}</button><button class="btn ghost" data-act="close">Cancel</button></div>`);
  ACT.yes = () => { s.close(); fn(); };
}
// rings and bars animate from their previous value to the new one
const prev = {};
const RC = 2 * Math.PI * 84;
function setP(el, p) {
  p = clamp(p, 0, 1);
  if (el.tagName === 'circle') { el.style.strokeDasharray = p * el.dataset.len + ' ' + RC; el.style.opacity = p ? 1 : 0; } else el.style.width = p * 100 + '%';
}
function animate() {
  const els = document.querySelectorAll('[data-p]');
  els.forEach(el => setP(el, prev[el.dataset.id] ?? 0));
  document.body.offsetHeight;
  els.forEach(el => setP(el, prev[el.dataset.id] = +el.dataset.p));
  // numbers roll from their last value to the new one
  document.querySelectorAll('[data-roll]').forEach(el => {
    const to = +el.dataset.roll, from = prevN[el.dataset.id], t0 = performance.now(); prevN[el.dataset.id] = to;
    if (from == null || Math.round(from) === Math.round(to) || RM) return;
    const f = now => { if (!el.isConnected) return; const k = Math.min(1, (now - t0) / 550); el.textContent = nf(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
    el.textContent = nf(from); requestAnimationFrame(f);
  });
}
const prevN = {};
// the tab bar's highlight slides to the chosen tab on a spring, so a second tap mid-flight just retargets it
let pillX = null, pillStop;
function movePill() {
  const t = $('#tabs [aria-current]'), p = $('#tabs .pill'); if (!t || !t.offsetWidth) { pillX = null; return; }
  const set = x => { pillX = x; p.style.transform = `translateX(${x}px)`; };
  p.style.width = t.offsetWidth + 'px'; pillStop?.();
  if (pillX == null || RM) set(t.offsetLeft); else pillStop = spring(() => pillX, set, t.offsetLeft, 0, 1, .3);
}

// ───────── views
// one ring, split by how much each part counts toward the score: train 40, calories 30, protein 30
const arc = (id, p, from, share, col) => { const len = RC * share - 28, at = `cx="100" cy="100" r="84" stroke="${col}" stroke-dashoffset="${-(RC * from + 14)}"`; return `<circle ${at} opacity=".2" stroke-dasharray="${len} ${RC}"/><circle class="arc" ${at} data-len="${len}" data-id="${id}" data-p="${p}"/>`; };
const meter = (id, label, got, goal, col) => `<div><label>${label}</label><div class="bar"><i data-id="${id}" data-p="${goal ? got / goal : 0}" style="background:${col}"></i></div><b class="num"><span data-roll="${Math.max(0, goal - got)}" data-id="${id}n">${nf(Math.max(0, goal - got))}</span><small> g left</small></b></div>`;
const macros = (D, id) => `<div class="macros">${meter(id + 'p', 'Protein', D.e.p, D.t.p, 'var(--pro)')}${meter(id + 'c', 'Carbs', D.e.c, D.t.c, 'var(--dim)')}${meter(id + 'f', 'Fat', D.e.f, D.t.f, 'var(--dim)')}</div>`;
const left = D => { const l = D.t.kcal - D.e.kcal; return `<p><b class="num big" data-roll="${Math.abs(l)}" data-id="kl">${nf(Math.abs(l))}</b> <span class="dim">kcal ${l < 0 ? 'over' : 'left'}</span></p>`; };
function why(D) {
  const earned = [];
  if (D.ws.length) earned.push(`${nf(D.t.add.kcal - D.t.steps)} from ${esc(D.ws.map(w => w.name).join(' + '))}`);
  if (D.t.steps) earned.push(`${D.t.steps} from extra steps`);
  if (earned.length) return `Base ${nf(D.t.base.kcal)} <b>+ ${earned.join(' + ')}</b>`;
  if (D.planned) return `Base ${nf(D.t.base.kcal)} · finish ${esc(nextSession())} to unlock about <b>+${estBurn(nextSession())} kcal</b>`;
  return `Rest day · ${nf(D.t.base.kcal)} kcal set for recovery`;
}
const activeProg = () => { const s = S.active.ex.flatMap(e => e.sets); return s.length ? s.filter(x => x.done).length / s.length : 0; };
const doneLine = w => `${w.min} min · ${w.vol ? nf(wOut(w.vol)) + ' ' + U() + ' · ' : ''}${nf(w.kcal)} kcal`;

function trainCard(D) {
  const n = nextSession();
  if (S.active) return `<div class="card"><p class="eyebrow" style="color:var(--train)">In progress</p><h2>${esc(S.active.name)}</h2><p class="dim small">${Math.round(activeProg() * 100)}% of sets done</p><div class="btns"><button class="btn" data-act="resume">Resume workout</button></div></div>`;
  if (D.ws.length) { const w = D.ws[D.ws.length - 1]; return `<div class="card"><p class="eyebrow" style="color:var(--train)">Done today</p><h2>${esc(w.name)}</h2><p class="dim small">${doneLine(w)}${w.prs.length ? ` · ${w.prs.length} PR${w.prs.length > 1 ? 's' : ''}` : ''}</p></div>`; }
  if (!D.planned) return `<div class="card"><p class="eyebrow">Nothing planned</p><h2>Rest day</h2><p class="dim small" style="margin-top:4px">Hit your calories and protein and the streak holds. Next session: ${esc(n)}.</p><div class="btns"><button class="btn ghost" data-act="start" data-n="${esc(n)}">Train anyway</button></div></div>`;
  return `<div class="card"><p class="eyebrow">Today's session${S.holiday ? ' · holiday, no equipment' : ''} · about ${estMin(plan(n))} min</p><h2>${esc(n)}</h2><p class="dim small" style="margin-top:4px">${plan(n).map(e => e[0]).join(' · ')}</p><div class="btns" style="flex-direction:column"><button class="btn" data-act="start" data-n="${esc(n)}">Start ${esc(n)}</button><button class="btn ghost" style="min-height:46px;font-size:.9375rem" data-act="short" data-n="${esc(n)}">Short on time? Trim it</button></div></div>`;
}
// A quest finished since the last render gets its tick drawn in, and a toast wherever you are in the app.
let seen = null, mute = false;
const quests = D => questList(D).map(([t, ok, xp]) => `<div class="quest${ok ? ' done' : ''}${ok && seen?.d === D.d && !seen.q.includes(t) ? ' fresh' : ''}"><span class="dot">${ok ? CHECK : ''}</span><p>${esc(t)}</p><span class="xp">+${xp} XP</span></div>`).join('');
function celebrate() {
  const D = day(today()), st = stats(), q = questList(D), done = q.filter(x => x[1]).map(x => x[0]);
  if (seen && seen.d === D.d && !mute) {
    const fresh = q.filter(x => x[1] && !seen.q.includes(x[0]));
    if (st.lvl > seen.lvl) { toast(`Level ${st.lvl} · ${st.title}`, 'xp'); burst(); haptic(); }
    else if (fresh.length) { toast(`${fresh[0][0]} · +${fresh.reduce((s, x) => s + x[2], 0)} XP`, 'xp'); haptic(); }
  }
  seen = { d: D.d, q: done, lvl: st.lvl };
}
function questList(D) {
  const q = [];
  if (D.planned || D.ws.length) q.push([`Finish ${D.ws[0]?.name || nextSession()}`, D.ws.length > 0, 50]);
  else q.push(['Weigh in', S.weights.some(w => w.date === D.d), 10]);
  q.push([`Hit ${D.t.p} g protein`, D.pr >= 1, 30], ['Land within 10% of your calories', D.kOk, 30]);
  if (D.refuel) q.push([`Eat ${D.refuel.p} g protein within 3 h of training`, D.refuel.hit, 20]);
  q.push([`Sleep ${SLEEP_GOAL}+ hours`, D.sleep >= SLEEP_GOAL, 15], [`Walk ${nf(STEP_GOAL)} steps`, D.steps >= STEP_GOAL, 15], [`Drink ${vol(D.wGoal)} of water`, D.water >= D.wGoal, 15]);
  return q;
}
const VIEWS = {
  today() {
    const D = day(today()), st = stats(), w = D.ws[D.ws.length - 1];
    const tp = D.ws.length ? 1 : S.active ? activeProg() : D.planned ? 0 : 1;
    const tl = w ? `${w.name} done` : S.active ? 'In progress' : D.planned ? `${nextSession()} today` : 'Rest day';
    const rf = D.refuel && !D.refuel.hit && Date.now() < D.refuel.until ? D.refuel : null, mins = rf && Math.ceil((rf.until - Date.now()) / 6e4);
    return `<header class="top"><div><p class="eyebrow">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p><h1>Today</h1></div>
      <button class="icon-btn" data-act="settings" aria-label="Settings"><svg class="i" viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/></svg></button></header>
    <div class="card hero"><div class="rings"><svg viewBox="0 0 200 200" aria-hidden="true">${arc('rt', tp, 0, .4, 'var(--train)')}${arc('rk', D.e.kcal / D.t.kcal, .4, .3, 'var(--fuel)')}${arc('rp', D.pr, .7, .3, 'var(--pro)')}</svg>
      <div class="mid"><b class="num" data-roll="${D.score}" data-id="sc">${D.score}</b><span>Sync</span></div></div>
      <div class="legend"><div><i style="background:var(--train)"></i><b>Train</b><span>${esc(tl)}</span></div><div><i style="background:var(--fuel)"></i><b>Calories</b><span>${nf(D.e.kcal)} / ${nf(D.t.kcal)}</span></div><div><i style="background:var(--pro)"></i><b>Protein</b><span>${nf(D.e.p)} / ${D.t.p} g</span></div></div></div>
    <div class="chips"><button class="chip" data-act="tab" data-t="progress"><b class="num">${st.streak}</b><span>day streak</span></button>
      <button class="chip" data-act="tab" data-t="progress" style="flex:1.6"><b class="num">Lv ${st.lvl} <span style="font-size:.8125rem">${st.title}</span></b><div class="bar"><i data-id="xp" data-p="${(st.xp - st.lo) / (st.hi - st.lo)}"></i></div></button></div>
    <div class="chips"><button class="chip" data-act="log-sleep"><b class="num">${D.sleep != null ? D.sleep + ' h' : 'Log'}</b><span>${D.sleep < 6 ? 'short night' : 'sleep last night'}</span><div class="bar"><i data-id="sl" data-p="${(D.sleep || 0) / SLEEP_GOAL}" style="background:var(--dim)"></i></div></button>
      <button class="chip" data-act="log-steps"><b class="num">${D.steps != null ? nf(D.steps) : 'Log'}</b><span>steps today</span><div class="bar"><i data-id="sp" data-p="${(D.steps || 0) / STEP_GOAL}" style="background:var(--dim)"></i></div></button></div>
    <div class="card water"><div><p class="eyebrow">Water</p><p><b class="num"><span data-roll="${lb() ? D.water / OZ : D.water}" data-id="wn">${nf(lb() ? D.water / OZ : D.water)}</span> ${lb() ? 'oz' : 'ml'}</b> <span class="dim small">of ${vol(D.wGoal)}${D.ws.length ? ', raised for training' : ''}</span></p></div>
      <div class="wbtns">${(lb() ? [-8, 8, 16] : [-250, 250, 500]).map(a => `<button data-act="water" data-ml="${lb() ? a * OZ : a}" aria-label="${a < 0 ? 'Remove' : 'Add'} ${Math.abs(a)} ${lb() ? 'ounces' : 'millilitres'}">${a < 0 ? '−' : '+' + a}</button>`).join('')}</div>
      <div class="bar"><i data-id="wa" data-p="${D.water / D.wGoal}" style="background:var(--dim)"></i></div></div>
    ${rf ? `<div class="card refuel"><p class="eyebrow">Post-workout meal · ${mins >= 60 ? Math.floor(mins / 60) + ' h ' : ''}${mins % 60} min left</p><h3 style="margin-top:6px">${rf.p} g protein + ${rf.c} g carbs</h3><p class="dim small">0.4 g of protein per kg of body weight. ${nf(rf.got)} g in so far. Your total for the day matters more than the exact minute.</p><div class="btns"><button class="btn sm" style="background:var(--fuel)" data-act="log-food">Log refuel meal</button></div></div>` : ''}
    ${trainCard(D)}
    <div class="card" data-act="tab" data-t="fuel"><p class="eyebrow">Fuel</p>${left(D)}<p class="why">${why(D)}</p>${macros(D, 't')}</div>
    <p class="eyebrow sect">Today's quests</p><div class="card">${quests(D)}</div>`;
  },
  train() {
    const D = day(today()), n = nextSession();
    return `<header class="top"><div><p class="eyebrow">${S.workouts.length} session${S.workouts.length === 1 ? '' : 's'} logged</p><h1>Train</h1></div></header>
    ${trainCard(D)}
    <div class="list"><button class="row" data-act="holiday" role="switch" aria-checked="${!!S.holiday}"><div><b>Holiday mode</b><span style="white-space:normal">No equipment needed. Sessions switch to bodyweight versions of your plan${S.profile.goal === 'cut' ? ' and calories hold at maintenance' : ''}.</span></div><i class="sw${S.holiday ? ' on' : ''}"></i></button></div>
    <p class="eyebrow sect">Start something else</p><div class="list">${Object.keys(TPL).filter(k => k !== n || S.active || D.ws.length).map(k => `<button class="row" data-act="start" data-n="${esc(k)}"><div><b>${esc(k)}</b><span>${plan(k).slice(0, 3).map(e => e[0]).join(', ')}${plan(k).length > 3 ? '…' : ''}</span></div><em class="dim">›</em></button>`).join('')}
      <button class="row" data-act="start" data-n="Workout"><div><b>Empty workout</b><span>Build it as you go</span></div><em class="dim">›</em></button></div>`;
  },
  fuel() {
    const d = today(), D = day(d), rem = { kcal: D.t.kcal - D.e.kcal, p: D.t.p - D.e.p, f: D.t.f - D.e.f }, fit = fits(rem, D.t), y = S.food[addDays(d, -1)];
    return `<header class="top"><div><p class="eyebrow">Target ${nf(D.t.kcal)} kcal</p><h1>Fuel</h1></div></header>
    <div class="card">${left(D)}<p class="why">${why(D)}</p><div class="bar" style="margin-bottom:18px"><i data-id="fk" data-p="${D.e.kcal / D.t.kcal}" style="background:var(--fuel)"></i></div>${macros(D, 'f')}</div>
    <button class="btn" data-act="log-food">+ Log food</button>
    ${fit.length ? `<p class="eyebrow sect">Best fits for what's left</p><div class="fits">${fit.map(x => `<button class="fit" data-act="food" data-n="${esc(x.f[0])}" data-s="${x.s}"><b>${esc(x.f[0])}</b><span>${x.s} × ${esc(x.f[1])}</span><br><span><b class="num" style="display:inline;color:var(--tx)">${nf(x.s * x.f[2])}</b> kcal · ${nf(x.s * x.f[3])} g protein</span></button>`).join('')}</div>` : ''}
    <div class="sect" style="display:flex;justify-content:space-between;align-items:center"><p class="eyebrow">Eaten today</p>${D.fs.length > 1 ? `<button class="link" data-act="meal-save">Save as a meal</button>` : ''}</div>
    ${D.fs.length ? `<div class="list">${D.fs.map((f, i) => `<button class="row" data-act="rm-food" data-i="${i}"><div><b>${esc(f.n)}</b><span>${f.s} × ${esc(f.sv)} · P ${nf(f.p)} · C ${nf(f.c)} · F ${nf(f.f)}</span></div><em>${nf(f.kcal)}</em></button>`).join('')}</div>`
      : `<div class="card empty">Nothing logged yet.${y?.length ? `<div class="btns"><button class="btn ghost" data-act="repeat">Repeat yesterday (${y.length} items)</button></div>` : ''}</div>`}`;
  },
  progress() {
    const st = stats(), t = today(), r = trendRate(S.weights), ws = S.weights.slice(-30), best = {};
    for (const w of S.workouts) for (const e of w.ex) if (!CARDIO[e.n]) for (const s of e.sets) if (s.w && (!best[e.n] || e1rm(s) > e1rm(best[e.n]))) best[e.n] = s;
    const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
    const avg = o => { const v = days.map(d => o[d]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b) / v.length : null; }; // logged days only
    const wk = days.map(day), fed = wk.filter(D => D.e.kcal > 0), mb = measured(), vol7 = {};
    // hard sets per muscle over the last 7 days, counted by each lift's main muscle
    for (const w of S.workouts) if (w.date > addDays(t, -7)) for (const e of w.ex) if (!CARDIO[e.n]) { const m = (EX[e.n] || ['Other'])[0]; vol7[m] = (vol7[m] || 0) + e.sets.length; }
    let spark = '';
    if (ws.length > 1) { const lo = Math.min(...ws.map(w => w.kg)), hi = Math.max(...ws.map(w => w.kg)), sp = hi - lo || 1;
      spark = `<svg class="spark" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="var(--pro)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${ws.map((w, i) => `${(i / (ws.length - 1) * 300).toFixed(1)},${(62 - (w.kg - lo) / sp * 54).toFixed(1)}`).join(' ')}"/></svg>`; }
    return `<header class="top"><div><p class="eyebrow">${nf(st.xp)} XP total</p><h1>Progress</h1></div></header>
    <div class="card"><p class="eyebrow">Level ${st.lvl}</p><h2>${st.title}</h2><div class="bar" style="margin:14px 0 8px"><i data-id="xp2" data-p="${(st.xp - st.lo) / (st.hi - st.lo)}"></i></div><p class="dim small">${nf(st.hi - st.xp)} XP to level ${st.lvl + 1}</p></div>
    <div class="chips"><div class="chip"><b class="num">${st.streak}</b><span>day streak</span></div><div class="chip"><b class="num">${st.best}</b><span>best streak</span></div><div class="chip"><b class="num">${st.nW}</b><span>workouts</span></div></div>
    <div class="chips"><div class="chip"><b class="num">${avg(S.sleep) == null ? '—' : avg(S.sleep).toFixed(1) + ' h'}</b><span>avg sleep · 7 days</span></div><div class="chip"><b class="num">${avg(S.steps) == null ? '—' : nf(avg(S.steps))}</b><span>avg steps · 7 days</span></div><div class="chip"><b class="num">${avg(S.water) == null ? '—' : vol(avg(S.water))}</b><span>avg water · 7 days</span></div></div>
    <div class="chips"><div class="chip"><b class="num">${fed.length ? nf(fed.reduce((s, D) => s + D.e.kcal, 0) / fed.length) : '—'}</b><span>avg kcal · target ${nf(wk.reduce((s, D) => s + D.t.kcal, 0) / 7)}</span></div><div class="chip"><b class="num">${wk.filter(D => D.pr >= 1).length} / 7</b><span>protein days</span></div><div class="chip"><b class="num">${wk.filter(D => D.ws.length).length} / ${wk.filter(D => D.planned).length}</b><span>sessions this week</span></div></div>
    <div class="card"><p class="eyebrow" style="margin-bottom:14px">Sync score · last 7 days</p><div class="week">${days.map(d => { const sc = d < S.since ? 0 : day(d).score; return `<div class="${sc >= 70 ? 'ok' : ''}${d === t ? ' now' : ''}"><i style="height:${sc}%"></i><span>${'SMTWTFS'[noon(d).getDay()]}</span></div>`; }).join('')}</div><p class="dim small" style="margin-top:12px">70+ keeps your streak alive.</p></div>
    ${Object.keys(vol7).length ? `<div class="card"><p class="eyebrow" style="margin-bottom:12px">Sets per muscle · last 7 days</p>${Object.entries(vol7).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="volr"><span>${esc(m)}</span><div class="bar"><i data-id="v${esc(m)}" data-p="${n / 20}"${n >= 10 ? '' : ' style="background:var(--dim)"'}></i></div><b class="num">${n}</b></div>`).join('')}<p class="dim small" style="margin-top:12px">The line marks 10. Around 10 to 20 hard sets a week per muscle is where most growth happens; bars turn green once a muscle gets there.</p></div>` : ''}
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><div><p class="eyebrow">Body weight</p><p><b class="num" style="font-size:1.75rem">${wOut(bw())}</b> <span class="dim">${U()}</span></p></div><button class="btn sm ghost" data-act="weigh">Log weight</button></div>${spark}
      <p class="dim small" style="margin-top:10px">${r == null ? 'Weigh in 4+ times across a week and Tandem starts tuning your calories to how your body actually responds.' : `Trend ${r > 0 ? '+' : ''}${wOut(r).toFixed(1)} ${U()}/week.${S.adapt ? ` Calorie base tuned ${S.adapt > 0 ? '+' : ''}${S.adapt} kcal to match.` : ' Your base is on target.'}`}${mb ? ` Measured burn: about ${nf(mb.kcal)} kcal a day, from ${mb.n} days of logging and how your weight moved.` : ''}</p></div>
    <p class="eyebrow sect">Progress photos</p><div class="card">${S.photos.length ? `<div class="phg">${S.photos.slice().reverse().map(p => `<button data-act="photo" data-id="${p.id}" aria-label="Photo, ${dlabel(p)}"><img data-ph="${p.id}" alt=""><span>${noon(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></button>`).join('')}</div>` : `<p class="dim small">One photo a week in the same light and pose shows changes the scale misses.</p>`}
      <div class="btns"><label class="btn${S.photos.length ? ' ghost' : ''}">Add photo<input class="vh" type="file" id="ph" accept="image/*"></label>${S.photos.length > 1 ? `<button class="btn" data-act="cmp" data-a="${S.photos[0].id}" data-b="${S.photos[S.photos.length - 1].id}">Compare</button>` : ''}</div>
      <p class="dim small" style="margin-top:12px">Photos stay on this phone. They are never uploaded and are not part of Export.</p></div>
    <p class="eyebrow sect">Milestones</p><div class="card">${miles(st).map(([n, have, need]) => `<div class="quest ms${have >= need ? ' done' : ''}"><span class="dot">${have >= need ? CHECK : ''}</span><p>${n}</p><span class="xp">${nf(Math.min(have, need))} / ${nf(need)}</span></div>`).join('')}</div>
    ${Object.keys(best).length ? `<p class="eyebrow sect">Personal bests</p><div class="list">${Object.entries(best).map(([n, s]) => `<div class="row"><div><b>${esc(n)}</b><span>est. 1RM ${wOut(e1rm(s))} ${U()}</span></div><em>${wOut(s.w)} × ${s.r}</em></div>`).join('')}</div>` : ''}
    <p class="eyebrow sect">History</p>${S.workouts.length ? `<div class="list">${S.workouts.slice(-10).reverse().map(w => `<div class="row"><div><b>${esc(w.name)}${w.home ? ' · at home' : ''}</b><span>${noon(w.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${doneLine(w)}${w.prs.length ? ' · PR' : ''}</span></div></div>`).join('')}</div>` : `<div class="card empty">Your first workout will show up here.</div>`}`;
  },
};
let tab = 'today';
function render() {
  const v = $('#view'), tabs = $('#tabs');
  tabs.hidden = !S.profile;
  if (!S.profile) { v.innerHTML = `<div class="brand"><h1>Tandem</h1><p>Your training sets your calorie and macro targets. A few details and today's plan is ready.</p></div>${profileForm()}`; return; }
  v.innerHTML = VIEWS[tab]();
  tabs.querySelectorAll('.tab').forEach(b => b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  animate(); movePill(); celebrate(); hydrate();
}

// ───────── profile
const seg = (name, opts, val) => `<div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${String(v) === String(val) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
function profileForm() {
  const p = S.profile || { units: 'kg', sex: 'm', goal: 'cut', act: 1.35, days: 4 }, cm = p.cm || '', inch = cm ? Math.round(cm / 2.54) : '';
  return `<form id="pf">
    <div class="field"><p>Units</p>${seg('units', [['kg', 'Metric'], ['lb', 'Imperial']], p.units)}</div>
    <div class="field"><p>Sex (used for the metabolism estimate)</p>${seg('sex', [['m', 'Male'], ['f', 'Female']], p.sex)}</div>
    <div class="two"><div class="field"><label for="age">Age</label><input class="inp" id="age" name="age" inputmode="numeric" value="${p.age || ''}" placeholder="28"></div>
      <div class="field"><label for="w">Weight <span class="metric">(kg)</span><span class="imperial">(lb)</span></label><input class="inp" id="w" name="w" inputmode="decimal" value="${S.profile ? wOut(bw()) : ''}" placeholder="—"></div></div>
    <div class="field metric"><label for="cm">Height (cm)</label><input class="inp" id="cm" name="cm" inputmode="decimal" value="${cm && Math.round(cm)}" placeholder="178"></div>
    <div class="field imperial"><p>Height</p><div class="two"><input class="inp" name="ft" inputmode="numeric" aria-label="Feet" value="${inch && Math.floor(inch / 12)}" placeholder="ft"><input class="inp" name="inch" inputmode="numeric" aria-label="Inches" value="${inch && inch % 12}" placeholder="in"></div></div>
    <div class="field"><p>Goal</p>${seg('goal', [['cut', 'Lose fat'], ['maintain', 'Maintain'], ['bulk', 'Build muscle']], p.goal)}</div>
    <div class="field"><p>Your day outside the gym</p>${seg('act', [[1.25, 'Mostly sitting'], [1.35, 'On my feet'], [1.5, 'Physical job']], p.act)}</div>
    <div class="field"><p>Training days per week</p>${seg('days', [[3, '3'], [4, '4'], [5, '5'], [6, '6']], p.days)}
      <p class="small" style="margin:8px 0 0;font-weight:400">Your split is picked from this so every muscle is trained at least twice a week: full body at 3, upper/lower at 4, push/pull/legs from 5.</p></div>
    <div class="btns"><button type="button" class="btn" data-act="save-profile">${S.profile ? 'Save' : 'Build my plan'}</button></div>
    <p class="dim small" style="margin-top:14px;text-align:center">Targets are estimates, not medical advice.</p></form>`;
}

// Every rule the app applies, in plain words, with where it comes from. Keep in step with base(), burn(), targets() and ROT.
const SCIENCE = `<details class="sci"><summary>How your numbers are set</summary>
  <p><b>Calories.</b> Resting metabolism from the Mifflin-St Jeor equation, scaled by your day outside the gym. To lose fat that is cut by 18%, about 0.5% of body weight a week, the pace that best protects muscle. To build it is raised 10%. <i>Mifflin 1990; Garthe 2011; Helms 2014</i></p>
  <p><b>Self-correction.</b> Formulas are only a starting guess. After 4 weigh-ins across a week, your real trend moves the base by up to 150 kcal a week until your weight changes at the planned rate.</p>
  <p><b>Protein.</b> 2.2 g per kg when losing fat, 1.8 maintaining, 2.0 building. Muscle gain levels off near 1.6 g/kg; a deficit needs more. <i>Morton 2018; Helms 2014</i></p>
  <p><b>Fat and carbs.</b> Fat is 28% of calories and never under 0.6 g per kg. Carbs take the rest, so they rise on training days.</p>
  <p><b>Training calories.</b> Energy costs from the Compendium of Physical Activities, minus what you would burn resting, kept conservative and added back as carbs and a little fat. <i>Ainsworth 2011</i></p>
  <p><b>Programme.</b> Every muscle at least twice a week, sets ended 1–2 reps short of failure, 2.5 minutes rest on heavy compound lifts. <i>Schoenfeld 2016, 2017</i></p>
  <p><b>Progression.</b> Add a rep each session until every set reaches the top of the range, then add weight and start the range again.</p>
  <p><b>Weekly volume.</b> Progress counts hard sets per muscle against the 10-plus a week linked to more growth. <i>Schoenfeld 2017</i></p>
  <p><b>Measured burn.</b> Once a week of food logs and weigh-ins exists, your real daily burn is worked out from what you ate and how your weight moved, the same idea MacroFactor uses. It is shown for reference; targets still follow the weekly tuning.</p>
  <p><b>Stalls.</b> If your best set on a lift has not moved in three sessions, the weight drops 10% so you can build back past it. This is standard coaching practice more than a tested result.</p>
  <p><b>Short on time.</b> A trimmed session keeps the first, biggest lifts and cuts sets before it cuts lifts.</p>
  <p><b>Holiday mode.</b> Each lift is swapped for a no-equipment move for the same muscle, taken close to failure at higher reps, which builds muscle about as well as heavy loads. A fat-loss phase pauses at maintenance calories, and the weekly calorie tuning waits until you are back. <i>Schoenfeld 2017; Byrne 2018</i></p>
  <p><b>Post-workout meal.</b> 0.4 g of protein per kg within about 3 hours. Daily total matters more than timing. <i>Aragon &amp; Schoenfeld 2013</i></p>
  <p><b>Sleep.</b> Goal of 7 hours or more. In a calorie deficit, short sleep shifts weight loss away from fat and toward muscle. <i>Watson 2015; Nedeltcheva 2010</i></p>
  <p><b>Steps.</b> Goal of 8,000 a day, about where the health benefit levels off for most adults. Your daily-activity setting already covers a normal day; steps beyond it add about 0.4 kcal per kg per 1,000 steps, up to 400 kcal. <i>Paluch 2022</i></p>
  <p><b>Water.</b> 2.0 L a day from drinks for men and 1.6 L for women, plus 0.5 L per hour trained. Thirst is a sound guide for most people; treat this as a floor, not a rule. <i>EFSA 2010; ACSM 2007</i></p>
  <p>These are population estimates, not medical advice.</p></details>`;

// ───────── progress photos. The pixels live in IndexedDB on this phone; S.photos keeps only the date and weight.
const idb = (mode, fn) => new Promise((ok, no) => {
  const o = indexedDB.open('tandem', 1); o.onupgradeneeded = () => o.result.createObjectStore('photos'); o.onerror = () => no(o.error);
  o.onsuccess = () => { const tx = o.result.transaction('photos', mode), r = fn(tx.objectStore('photos')); tx.oncomplete = () => { o.result.close(); ok(r.result); }; tx.onerror = () => no(tx.error); };
});
const PURL = {}, dlabel = p => `${noon(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${wOut(p.kg)} ${U()}`;
const photoURL = async id => PURL[id] ||= URL.createObjectURL(await idb('readonly', s => s.get(id)));
function hydrate() { document.querySelectorAll('img[data-ph]:not([src])').forEach(async i => { try { i.src = await photoURL(+i.dataset.ph); } catch { i.alt = 'Photo unavailable'; } }); }
async function addPhoto(file) { // shrunk to 1400 px on the long side: sharp on a phone, about 200 KB each
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = bmp.width * k; c.height = bmp.height * k; c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)), id = Date.now();
    await idb('readwrite', s => s.put(blob, id)); S.photos.push({ id, date: today(), kg: bw() }); save();
    navigator.storage?.persist?.(); toast('Photo saved'); render();
  } catch { toast('That photo could not be saved'); }
}
// Calorie burn measured the way MacroFactor does it: what you ate, minus what your weight trend says you stored or lost.
// Only days logged to at least 60% of target count, so half-logged days don't drag the figure down.
function measured() {
  const r = trendRate(S.weights), t = today(), ks = []; if (r == null) return null;
  for (let i = 1; i <= 14; i++) { const D = day(addDays(t, -i)); if (D.e.kcal >= .6 * D.t.kcal) ks.push(D.e.kcal); }
  return ks.length < 7 ? null : { kcal: Math.round((ks.reduce((a, b) => a + b) / ks.length - r * 1100) / 10) * 10, n: ks.length };
}

// ───────── workout logger
let WS = null, tick, restEnd = 0, restTotal = 1, rung = true, AC, wake;
const awake = () => navigator.wakeLock?.request('screen').then(l => wake = l).catch(() => { }); // keep the screen on mid-workout (HTTPS only)
function beep() { // rest is over; only audible with the app open and the ringer on
  try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = 880; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .5); } catch { }
}
// Rest alerts. iOS gives a web app no way to schedule a notification, and it freezes the page once the screen locks.
// A page that is playing audio is kept running, so with alerts on each rest plays a track of silence that ends in a chime.
// That keeps the timer alive in the background, makes the chime audible on the lock screen, and lets the notification fire.
let alarm, armed = false;
function restTrack(sec) { // WAV, 8 kHz 8-bit mono: silence, then two falling-volume notes
  const sr = 8000, n = Math.round(sec * sr), ch = sr * .8, b = new Uint8Array(44 + n + ch), v = new DataView(b.buffer), str = (o, s) => [...s].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  str(0, 'RIFF'); v.setUint32(4, 36 + n + ch, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n + ch, true);
  b.fill(128, 44, 44 + n);
  for (let i = 0; i < ch; i++) { const half = ch / 2, j = i % half; b[44 + n + i] = 128 + 110 * Math.sin(6.2832 * (i < half ? 880 : 1175) * j / sr) * Math.exp(-3 * j / half); }
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function arm(ms) {
  armed = false; if (!S.alerts || ms <= 0) return;
  // "ambient" lets the chime mix with music from other apps instead of pausing it (Safari 16.4+); localStorage.as overrides for testing
  try { if (navigator.audioSession) navigator.audioSession.type = localStorage.as || 'ambient'; } catch { }
  alarm ||= new Audio(); if (alarm.src) URL.revokeObjectURL(alarm.src);
  alarm.src = restTrack(ms / 1000); alarm.play().then(() => armed = true).catch(() => armed = false);
}
const disarm = () => { armed = false; alarm?.pause(); };
function notify() { // only when the app is not in front; in front, the pill and chime already say it
  if (!S.alerts || !document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return;
  const next = S.active?.ex.find(e => e.sets.some(s => !s.done));
  navigator.serviceWorker?.getRegistration().then(r => r?.showNotification('Rest over', { body: next ? `Next: ${next.n}, set ${next.sets.findIndex(s => !s.done) + 1}` : 'That was the last set.', tag: 'rest' })).catch(() => { });
}
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function openWorkout() {
  if (WS) return;
  WS = sheet('', { full: true, onClose() { WS = null; clearInterval(tick); wake?.release(); render(); } });
  awake();
  WS.el.insertAdjacentHTML('beforeend', `<div class="rest" id="rest" hidden><i id="rest-p"></i><b class="num" id="rest-t"></b><button data-act="rest-add">+30 s</button><button data-act="rest-skip">Skip</button></div>`);
  drawWorkout(); tick = setInterval(tickFn, 500);
}
function tickFn() {
  const a = S.active, t = $('#wk-time'), r = $('#rest'); if (!a || !t) return;
  t.textContent = mmss((Date.now() - a.start) / 1000);
  const left = (restEnd - Date.now()) / 1000;
  if (left <= 0 && !rung) { rung = true; armed || beep(); haptic(); notify(); }
  if (left >= -3 && r.hidden) { r.hidden = false; RM || r.animate([{ opacity: 0, transform: 'translate(-50%,24px) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.15)' }); }
  else if (left < -3) r.hidden = true;
  $('#rest-p').style.width = clamp(left * 1000 / restTotal, 0, 1) * 100 + '%'; // the pill drains as the rest runs down
  $('#rest-t').textContent = left > 0 ? 'Rest ' + mmss(left + 1) : 'Go';
}
function drawWorkout() {
  const a = S.active;
  WS.body.innerHTML = `<div class="wk-head"><div><p class="num" id="wk-time">0:00</p><h2>${esc(a.name)}</h2></div><button class="btn sm" data-act="finish">Finish</button></div>
  <p class="dim small" style="margin:-6px 0 14px">End each set with 1–2 good reps left. Stopping much earlier makes the set count for less.${S.sleep[today()] < 6 ? ' You slept under 6 hours, so matching last session is a good result today.' : ''}</p>
  <button class="row alert" data-act="alerts" role="switch" aria-checked="${!!S.alerts}"><div><b>Rest alerts</b><span style="white-space:normal">A chime and a notification when rest ends, even with the screen locked.</span></div><i class="sw${S.alerts ? ' on' : ''}"></i></button>
  ${a.ex.map((e, i) => {
    const c = CARDIO[e.n], m = EX[e.n] || ['Custom', 8, 12];
    return `<div class="card ex${e.sets.every(s => s.done) ? ' all' : ''}"><div class="ex-head"><div><h3>${esc(e.n)}</h3><p class="dim small">${c ? 'Cardio' : `${m[0]} · ${m[1]}–${m[2]} ${e.n === 'Plank' ? 'sec' : 'reps'}`}</p></div><div class="exb"><button class="x" data-act="swap" data-e="${i}" aria-label="Swap ${esc(e.n)} for another exercise">⇄</button><button class="x" data-act="rm-ex" data-e="${i}" aria-label="Remove ${esc(e.n)}">×</button></div></div>
    ${c ? '' : `<p class="hint">${e.hint === 'deload' ? `↓ Three sessions without progress. Weight is down 10% to rebuild from.` : e.hint === 'up' ? `↑ You topped out every set last time. Weight is up ${wOut(inc())} ${U()}.` : e.hint === 'rep' ? (e.sets[0].w ? '→ Same weight as last time. Beat it by one rep.' : '→ One more rep than last time.') : m[3] ? `Leave the weight at 0 for bodyweight, or enter what is in your backpack. Aim for ${m[1]}–${m[2]}.` : `First time: pick a weight you can move for ${m[1]}–${m[2]}.`}</p>`}
    <div class="set head${c ? ' c' : ''}"><span>Set</span>${c ? '<span>Minutes</span>' : `<span>${U()}</span><span>Reps</span>`}<span></span></div>
    ${e.sets.map((s, j) => `<div class="set${c ? ' c' : ''}${s.done ? ' done' : ''}"><span>${j + 1}</span>${c ? '' : `<input type="number" inputmode="decimal" aria-label="Weight" placeholder="0" value="${s.w ? wOut(s.w) : ''}" data-e="${i}" data-s="${j}" data-k="w">`}<input type="number" inputmode="numeric" aria-label="${c ? 'Minutes' : 'Reps'}" placeholder="0" value="${s.r || ''}" data-e="${i}" data-s="${j}" data-k="r"><button class="check" data-act="check" data-e="${i}" data-s="${j}" aria-label="Complete set ${j + 1}" aria-pressed="${s.done}">${CHECK}</button></div>`).join('')}
    <div class="mini"><button data-act="add-set" data-e="${i}">+ Set</button>${e.sets.length > 1 ? `<button data-act="rm-set" data-e="${i}">− Set</button>` : ''}</div></div>`;
  }).join('')}
  <button class="btn ghost" data-act="add-ex">+ Add exercise</button>
  <button class="btn danger" style="margin-top:10px;margin-bottom:70px" data-act="discard">Discard workout</button>`;
  tickFn();
}
function finish() {
  const a = S.active, d = today(); a.end = Date.now();
  const b = burn(a), before = targets(S.workouts.filter(w => w.date === d), d);
  const ex = a.ex.map(e => ({ n: e.n, sets: e.sets.filter(s => s.done).map(s => ({ w: s.w || 0, r: s.r })) })).filter(e => e.sets.length);
  S.active = null; restEnd = 0; disarm();
  if (!ex.length) { save(); WS.close(); return toast('Nothing logged, workout discarded'); }
  const prs = ex.filter(e => { if (CARDIO[e.n]) return false; const old = Math.max(0, ...S.workouts.flatMap(w => w.ex.filter(x => x.n === e.n).flatMap(x => x.sets.map(e1rm)))); return old > 0 && Math.max(...e.sets.map(e1rm)) > old; }).map(e => e.n);
  const w = { home: !!a.home, id: a.id, name: a.name, date: d, start: a.start, end: a.end, ex, ...b, prs, vol: Math.round(ex.reduce((s, e) => s + (CARDIO[e.n] ? 0 : e.sets.reduce((q, x) => q + x.w * x.r, 0)), 0)) };
  const lv0 = stats().lvl; mute = true; // the summary is the celebration; hold the quest toast until it closes
  S.workouts.push(w); save(); WS.close();
  const t = targets(S.workouts.filter(x => x.date === d), d), D = day(d), xp = 50 + 2 * w.sets + 25 * prs.length, lv = stats(), up = lv.lvl > lv0;
  const sm = sheet(`<p class="eyebrow" style="color:var(--train)">+${xp} XP${up ? ` · Level ${lv.lvl}, ${lv.title}` : ''}</p><h2>${esc(w.name)} complete</h2>
    <div class="stats"><div><b class="num">${w.min}</b><span>minutes</span></div><div><b class="num">${w.vol ? nf(wOut(w.vol)) : w.sets || '—'}</b><span>${w.vol ? U() + ' moved' : 'sets'}</span></div><div><b class="num">${nf(w.kcal)}</b><span>kcal burned</span></div></div>
    ${prs.length ? `<div class="card" style="background:var(--raise)"><p class="eyebrow">New personal record${prs.length > 1 ? 's' : ''}</p><p style="margin-top:4px;font-weight:600">${prs.map(esc).join(', ')}</p></div>` : ''}
    <div class="adapted"><p class="eyebrow">Today's targets went up</p><b class="num">+${nf(t.kcal - before.kcal)} kcal</b><p class="small">+${t.c - before.c} g carbs · +${t.f - before.f} g fat · protein stays at ${t.p} g</p>
      <p class="dim small" style="margin-top:8px">Today's target is now ${nf(t.kcal)} kcal. Next meal within 3 hours: ${D.refuel.p} g protein and ${D.refuel.c} g carbs.</p></div>
    <div class="btns"><button class="btn ghost" data-act="close">Done</button><button class="btn" data-act="log-food">Log a meal</button></div>`, { onClose() { mute = false; } });
  rise([...sm.body.children]); haptic();
  if (up || prs.length) setTimeout(burst, 350);
}

// ───────── food
let FD = null;
function openFood() {
  sheet(`<h2>Log food</h2><div class="search"><input class="inp" id="fq" type="search" placeholder="Search foods" autocomplete="off">
    <label class="scan" aria-label="Scan a barcode"><svg class="i" viewBox="0 0 24 24"><path d="M4 6v12M7.5 6v12M11 6v12M13.5 6v12M17 6v12M20 6v12"/></svg><input class="vh" type="file" id="scan" accept="image/*" capture="environment"></label></div>
    <div id="flist"></div><div id="fonline"></div>`, { full: true });
  drawFoods('');
}
const foodRow = (f, ref) => `<button class="row" data-act="food" ${ref}><div><b>${esc(f[0])}</b><span>${esc(f[1])} · P ${nf(f[3])} · C ${nf(f[4])} · F ${nf(f[5])}</span></div><em>${nf(f[2])}</em></button>`;
// Packaged foods come from Open Food Facts (free, no key). Only the search text or barcode is sent.
const OFF = 'https://world.openfoodfacts.org', OFF_F = 'fields=code,product_name,brands,nutriments,serving_size,serving_quantity';
function offFood(p) { // product → [name, serving, kcal, protein, carbs, fat]; null without usable nutrition
  const n = p.nutriments || {}, k = +n['energy-kcal_100g'], name = (p.product_name || '').trim();
  let brand = String([].concat(p.brands || '')[0]).split(',')[0].replace(/^\w\w:/, '').trim(); // search returns an array, sometimes of lowercase tags
  if (!/[A-Z]/.test(brand)) brand = brand.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  if (!name || !(k > 0)) return null;
  const q = +p.serving_quantity > 0 ? +p.serving_quantity : 0, m = (q || 100) / 100, r = x => Math.round((+n[x] || 0) * m * 10) / 10;
  return [brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand + ' ' + name : name, q ? p.serving_size || q + ' g' : '100 g', Math.round(k * m), r('proteins_100g'), r('carbohydrates_100g'), r('fat_100g')];
}
let ONLINE = [], offT, offSeq = 0;
function searchOnline(q) {
  clearTimeout(offT); const id = ++offSeq, box = $('#fonline'); q = q.trim();
  if (q.length < 3) { box.innerHTML = ''; return; }
  box.innerHTML = `<p class="empty">Searching packaged foods…</p>`;
  offT = setTimeout(async () => {
    let html;
    try {
      const d = await (await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=40&${OFF_F}`)).json();
      if (id !== offSeq) return;
      const seen = new Set(); // the database lists the same product many times over
      ONLINE = d.hits.map(offFood).filter(f => f && !seen.has(f[0] + f[2]) && seen.add(f[0] + f[2]));
      html = ONLINE.length ? `<p class="eyebrow sect">Packaged foods · Open Food Facts</p><div class="list">${ONLINE.map((f, i) => foodRow(f, `data-o="${i}"`)).join('')}</div>` : `<p class="empty">No packaged foods match “${esc(q)}”.</p>`;
    } catch { html = `<p class="empty">Couldn't reach the food database. Foods above still work offline.</p>`; }
    if (id === offSeq && $('#fonline')) $('#fonline').innerHTML = html;
  }, 600);
}
const loadZX = () => window.ZXing ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/zxing.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
async function readBarcode(src) { // src: anything drawImage accepts; throws when no barcode is found
  await loadZX();
  const Z = ZXing, k = Math.min(1, 1600 / Math.max(src.width, src.height)), c = document.createElement('canvas');
  c.width = src.width * k; c.height = src.height * k; c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]], [Z.DecodeHintType.TRY_HARDER, true]]);
  return new Z.MultiFormatReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))), hints).getText();
}
async function scan(file) {
  toast('Reading barcode…'); let code;
  try { code = await readBarcode(await createImageBitmap(file)); } catch { return toast('No barcode found. Fill the frame with it and try again.'); }
  try {
    const d = await (await fetch(`${OFF}/api/v2/product/${code}.json?${OFF_F}`)).json(), f = d.status === 1 && offFood(d.product);
    f ? showFood(f, 1) : toast(`${code} has no nutrition data. Use Quick add.`);
  } catch { toast("Couldn't reach the food database"); }
}
function showFood(f, s) {
  FD = { f, s };
  sheet(`<h2>${esc(f[0])}</h2><p class="dim">Servings of ${esc(f[1])}</p><div class="stepper"><button data-act="srv" data-d="-0.5" aria-label="Less">−</button><output class="num" id="fd-s"></output><button data-act="srv" data-d="0.5" aria-label="More">+</button></div><div class="stats" id="fd-m"></div><div class="btns"><button class="btn" data-act="food-add">Add to today</button></div>`);
  drawFD();
}
function drawFoods(q) {
  q = q.trim().toLowerCase(); const all = allFoods();
  const row = f => foodRow(f, `data-n="${esc(f[0])}"`);
  const rec = q ? [] : [...new Set(Object.keys(S.food).sort().slice(-14).reverse().flatMap(d => S.food[d].map(f => f.n).reverse()))].map(n => all.find(f => f[0] === n)).filter(Boolean).slice(0, 5);
  const list = all.filter(f => f[0].toLowerCase().includes(q));
  const meals = q ? '' : S.meals.map((m, i) => `<div class="row"><button class="grow" data-act="meal-log" data-i="${i}"><b>${esc(m.n)}</b><span>${m.items.length} items · ${nf(m.items.reduce((s, f) => s + f.kcal, 0))} kcal · P ${nf(m.items.reduce((s, f) => s + f.p, 0))}</span></button><button class="x" style="margin:0" data-act="meal-rm" data-i="${i}" aria-label="Delete the meal ${esc(m.n)}">×</button></div>`).join('');
  $('#flist').innerHTML = (meals ? `<p class="eyebrow sect">Your meals</p><div class="list">${meals}</div>` : '') + (rec.length ?`<p class="eyebrow sect">Recent</p><div class="list">${rec.map(row).join('')}</div>` : '')
    + `<p class="eyebrow sect">${q ? 'Results' : 'All foods'}</p><div class="list"><button class="row" data-act="quick"><div><b>Quick add${q ? ` “${esc(q)}”` : ''}</b><span>Enter calories and macros yourself</span></div><em class="dim">+</em></button>${list.map(row).join('')}</div>`;
}
function logFood(f, s) {
  if (!allFoods().some(x => x[0] === f[0])) { S.custom.unshift(f); S.custom.length = Math.min(S.custom.length, 300); } // scanned and custom foods stay available offline
  (S.food[today()] ||= []).push({ n: f[0], sv: f[1], s, kcal: f[2] * s, p: f[3] * s, c: f[4] * s, f: f[5] * s, t: Date.now() });
  save(); closeAll(); tab = 'fuel'; toast(`${f[0]} logged`); render(); // render last: a quest this food completes takes over the toast
}
const drawFD = () => { const { f, s } = FD; $('#fd-s').textContent = s; $('#fd-m').innerHTML = `<div><b class="num">${nf(f[2] * s)}</b><span>kcal</span></div><div><b class="num" style="color:var(--pro)">${nf(f[3] * s)}</b><span>protein</span></div><div><b class="num">${nf(f[4] * s)} / ${nf(f[5] * s)}</b><span>carbs / fat</span></div>`; };

// ───────── actions
const ACT = {
  tab(el) { tab = el.dataset.t; render(); $('#view').scrollTop = 0; rise([...$('#view').children]); pop($(`#tabs [data-t="${tab}"] svg`)); },
  close() { SHEETS[SHEETS.length - 1]?.close(); },
  settings() { sheet(`<h2>Your plan</h2>${profileForm()}${SCIENCE}${HK ? `<p class="eyebrow sect">Apple Health</p><button class="btn ghost" data-act="health">${S.health ? 'Sync now' : 'Connect Apple Health'}</button><p class="dim small" style="margin-top:8px">Steps, sleep and weigh-ins are read from Health. Weigh-ins you log here are saved to it. Nothing leaves your phone.</p>` : ''}<p class="eyebrow sect">Backup</p><div class="btns" style="margin-top:0"><button class="btn ghost" data-act="export">Export data</button><label class="btn ghost">Restore<input class="vh" type="file" id="imp" accept=".json,application/json"></label></div><button class="btn danger" style="margin-top:10px" data-act="reset">Erase everything</button>`, { full: true }); },
  'save-profile'(el) {
    const f = Object.fromEntries(new FormData(el.form)), imp = f.units === 'lb', age = num(f.age);
    const cm = imp ? (num(f.ft) * 12 + num(f.inch)) * 2.54 : num(f.cm), kg = imp ? num(f.w) / 2.20462 : num(f.w);
    if (!(age >= 13 && age <= 95)) return toast('Enter your age');
    if (!(kg >= 30 && kg <= 300)) return toast('Check your weight');
    if (!(cm >= 120 && cm <= 230)) return toast('Check your height');
    const first = !S.profile;
    S.profile = { units: f.units, sex: f.sex, age, cm, kg, goal: f.goal, act: +f.act, days: +f.days };
    if (first) S.since = today();
    logWeight(kg); closeAll(); render(); $('#view').scrollTop = 0;
    toast(goalOf() !== f.goal ? 'Under 18: calories are set to maintenance, not a deficit' : first ? `Plan built: ${nf(base().kcal)} kcal base` : 'Plan updated');
  },
  health() { healthSync(true); },
  export() { // share sheet where the phone offers it (HTTPS), plain download otherwise
    const file = new File([JSON.stringify(S)], `tandem-${today()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => { });
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  },
  reset() { ask('Erase everything?', 'Your profile, workouts and food log are deleted from this phone. This cannot be undone.', 'Erase', () => { S = blank(); save(); indexedDB.deleteDatabase('tandem'); closeAll(); tab = 'today'; render(); }); },
  // Saved meals: pick foods from today's log once, then log them all again in one tap.
  'meal-save'() {
    const fs = S.food[today()] || [], now = Date.now();
    sheet(`<h2>Save as a meal</h2><form><div class="field"><label for="mn">Name</label><input class="inp" id="mn" name="n" placeholder="Usual breakfast" autocomplete="off"></div>
      <div class="list" style="margin-top:14px">${fs.map((f, i) => `<label class="row"><input type="checkbox" name="i" value="${i}"${now - f.t < 54e5 ? ' checked' : ''}><div><b>${esc(f.n)}</b><span>${f.s} × ${esc(f.sv)} · ${nf(f.kcal)} kcal</span></div></label>`).join('')}</div>
      <div class="btns"><button type="button" class="btn" data-act="meal-keep">Save meal</button></div></form>`, { full: true });
  },
  'meal-keep'(el) {
    const fd = new FormData(el.form), n = fd.get('n').trim(), fs = S.food[today()] || [], items = fd.getAll('i').map(i => { const { t, ...f } = fs[i]; return f; });
    if (!n) return toast('Give the meal a name'); if (!items.length) return toast('Tick at least one food');
    S.meals = S.meals.filter(m => m.n !== n); S.meals.unshift({ n, items }); save(); closeAll(); toast(`${n} saved. Find it under Log food.`);
  },
  'meal-log'(el) { const m = S.meals[el.dataset.i], t = Date.now(); (S.food[today()] ||= []).push(...m.items.map((f, i) => ({ ...f, t: t + i }))); save(); closeAll(); tab = 'fuel'; toast(`${m.n} logged`); render(); },
  'meal-rm'(el) { const m = S.meals[el.dataset.i]; ask(`Delete ${m.n}?`, 'The saved meal is removed. Anything already logged stays.', 'Delete', () => { S.meals = S.meals.filter(x => x !== m); save(); drawFoods($('#fq')?.value || ''); }); },
  photo(el) {
    const p = S.photos.find(x => x.id === +el.dataset.id), first = S.photos[0];
    sheet(`<div class="cmp"><img data-ph="${p.id}" alt="Progress photo, ${dlabel(p)}"></div><p class="eyebrow" style="margin-top:12px">${dlabel(p)}</p>
      <div class="btns">${first !== p ? `<button class="btn" data-act="cmp" data-a="${first.id}" data-b="${p.id}">Compare with first</button>` : ''}<button class="btn danger" data-act="photo-rm" data-id="${p.id}">Delete</button></div>`, { full: true });
    hydrate();
  },
  cmp(el) {
    const a = S.photos.find(x => x.id === +el.dataset.a), b = S.photos.find(x => x.id === +el.dataset.b); closeAll();
    const s = sheet(`<h2>Then and now</h2><div class="cmp" id="cmp" style="margin-top:10px"><img data-ph="${b.id}" alt="${dlabel(b)}"><div class="cmp-a"><img data-ph="${a.id}" alt="${dlabel(a)}"></div><i class="cmp-h"></i><span class="cmp-l">${dlabel(a)}</span><span class="cmp-r">${dlabel(b)}</span></div>
      <p class="dim small" style="margin-top:10px">Drag across the photo. ${a.kg !== b.kg ? `${wOut(Math.abs(b.kg - a.kg))} ${U()} ${b.kg < a.kg ? 'down' : 'up'} between them.` : ''}</p>`, { full: true });
    hydrate();
    // the divider tracks the finger 1:1 from wherever it lands
    const box = $('#cmp', s.el), set = x => { const r = box.getBoundingClientRect(); box.style.setProperty('--x', clamp((x - r.left) / r.width, 0, 1) * 100 + '%'); };
    box.onpointerdown = e => { box.setPointerCapture(e.pointerId); set(e.clientX); }; box.onpointermove = e => e.buttons && set(e.clientX);
  },
  'photo-rm'(el) {
    const id = +el.dataset.id;
    ask('Delete this photo?', 'It is removed from this phone and cannot be recovered.', 'Delete', async () => { await idb('readwrite', s => s.delete(id)).catch(() => { }); S.photos = S.photos.filter(p => p.id !== id); save(); closeAll(); render(); });
  },
  weigh() { sheet(`<h2>Log weight</h2><p class="dim">Same time each day gives the cleanest trend.</p><div class="field"><input class="inp" id="wv" inputmode="decimal" aria-label="Weight in ${U()}" value="${wOut(bw())}"></div><div class="btns"><button class="btn" data-act="weigh-save">Save</button></div>`); },
  water(el) { haptic(); const d = today(); S.water[d] = clamp(Math.round((S.water[d] || 0) + +el.dataset.ml), 0, 10000); save(); render(); },
  'log-sleep'() { sheet(`<h2>Sleep last night</h2><p class="dim">Hours asleep. ${SLEEP_GOAL} or more protects muscle and keeps hunger in check, most of all when losing fat.</p><div class="field"><input class="inp" id="lv" inputmode="decimal" aria-label="Hours slept" value="${S.sleep[today()] ?? ''}" placeholder="7.5"></div><div class="btns"><button class="btn" data-act="log-save" data-k="sleep">Save</button></div>`); },
  'log-steps'() { sheet(`<h2>Steps today</h2><p class="dim">Copy the count from the Health or Fitness app. Steps beyond your usual day raise today's calories.</p><div class="field"><input class="inp" id="lv" inputmode="numeric" aria-label="Steps today" value="${S.steps[today()] ?? ''}" placeholder="${STEP_GOAL}"></div><div class="btns"><button class="btn" data-act="log-save" data-k="steps">Save</button></div>`); },
  'log-save'(el) {
    const k = el.dataset.k, raw = $('#lv').value.replace(/[\s,](?=\d{3}\b)/g, ''), v = num(raw); // "8,432" is a thousands comma, not a decimal
    if (!raw.trim() || !(v >= 0 && v <= (k === 'sleep' ? 16 : 100000))) return toast(k === 'sleep' ? 'Enter hours, like 7.5' : 'Enter a step count');
    S[k][today()] = k === 'sleep' ? Math.round(v * 4) / 4 : Math.round(v); save(); closeAll(); render();
  },
  'weigh-save'() { const kg = wIn(num($('#wv').value)); if (!(kg >= 30 && kg <= 300)) return toast('Check your weight'); logWeight(kg); closeAll(); render(); },
  start(el) {
    if (S.active && S.active.name !== el.dataset.n) toast(`Finish or discard ${S.active.name} first`);
    if (!S.active) {
      const n = el.dataset.n, min = +el.dataset.min || 0, list = min ? trim(plan(n), min) : plan(n);
      // a short session also caps sets carried over from last time, or it would not be short
      S.active = { id: Date.now(), name: n, start: Date.now(), home: S.holiday, ex: list.map(([x, c]) => { const e = mkEx(x, c); if (min) e.sets.length = Math.min(e.sets.length, c); return e; }) }; save(); closeAll();
    }
    openWorkout();
  },
  resume: openWorkout,
  check(el) {
    const e = S.active.ex[el.dataset.e], s = e.sets[el.dataset.s];
    if (!s.done && !s.r) return toast(CARDIO[e.n] ? 'Add minutes first' : 'Add reps first');
    // Heavy compound lifts (ranges starting at 8 reps or fewer) get 2.5 min: longer rests beat short ones for size and strength (Schoenfeld 2016).
    s.done = !s.done; restEnd = s.done && !CARDIO[e.n] ? Date.now() + ((EX[e.n] || [0, 10])[1] <= 8 ? 15e4 : 9e4) : 0; rung = !restEnd; restTotal = restEnd - Date.now(); restEnd ? arm(restTotal) : disarm();
    try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } // unlocked by this tap so the rest-end sound can play
    save();
    // update the row in place instead of redrawing the sheet, so the tick can animate and nothing jumps
    const row = el.closest('.set'); row.classList.toggle('done', s.done); el.setAttribute('aria-pressed', s.done); el.classList.toggle('now', s.done);
    row.closest('.ex').classList.toggle('all', e.sets.every(x => x.done));
    if (s.done) { pop(el); haptic(); }
    tickFn();
  },
  'add-set'(el) { const s = S.active.ex[el.dataset.e].sets; s.push({ ...s[s.length - 1], done: false }); save(); drawWorkout(); },
  'rm-set'(el) { S.active.ex[el.dataset.e].sets.pop(); save(); drawWorkout(); },
  'rm-ex'(el) { S.active.ex.splice(el.dataset.e, 1); save(); drawWorkout(); },
  'rest-add'() { restEnd = Math.max(restEnd, Date.now()) + 3e4; restTotal = restEnd - Date.now(); rung = false; arm(restTotal); tickFn(); },
  'rest-skip'() { restEnd = 0; rung = true; disarm(); tickFn(); },
  holiday() { S.holiday = !S.holiday; save(); haptic(); render(); toast(S.holiday ? 'Holiday mode on. Sessions are now no-equipment.' : 'Holiday mode off. Back to your normal plan.'); },
  short(el) {
    const n = el.dataset.n;
    sheet(`<h2>Short on time</h2><p class="dim">The big lifts stay. Sets are cut first, then the smaller lifts.</p><div class="list" style="margin-top:12px">${[20, 30, 45].map(m => { const t = trim(plan(n), m); return t.length ? `<button class="row" data-act="start" data-n="${esc(n)}" data-min="${m}"><div><b>${m} minutes</b><span style="white-space:normal">${t.map(([x, c]) => `${esc(x)} × ${c}`).join(' · ')}</span></div><em class="dim">›</em></button>` : ''; }).join('')}</div>`);
  },
  swap(el) {
    const i = +el.dataset.e, cur = S.active.ex[i].n, taken = S.active.ex.map(e => e.n);
    const alts = (CARDIO[cur] ? Object.keys(CARDIO) : Object.keys(EX).filter(k => EX[k][0] === (EX[cur] || [])[0] && (!S.active.home || EX[k][3]))).filter(k => !taken.includes(k));
    sheet(`<h2>Swap ${esc(cur)}</h2><p class="dim">${CARDIO[cur] ? 'Other cardio.' : `Other ways to train ${esc((EX[cur] || ['this'])[0].toLowerCase())}.`} Your history for each lift is kept.</p><div class="list" style="margin-top:12px">${alts.map(k => `<button class="row" data-act="swap-pick" data-e="${i}" data-n="${esc(k)}"><div><b>${esc(k)}</b><span>${lastEx(k) ? 'Done before' : 'New for you'}</span></div><em class="dim">›</em></button>`).join('') || '<p class="empty">Nothing else for this muscle. Use Add exercise to type your own.</p>'}</div>`);
  },
  'swap-pick'(el) { const i = +el.dataset.e; S.active.ex[i] = mkEx(el.dataset.n, S.active.ex[i].sets.length); save(); ACT.close(); drawWorkout(); },
  async alerts() {
    S.alerts = !S.alerts; save();
    if (S.alerts && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission().catch(() => { });
    drawWorkout(); toast(S.alerts ? 'Rest alerts on' : 'Rest alerts off');
  },
  'add-ex'() { sheet(`<h2>Add exercise</h2><input class="inp" id="xq" type="search" placeholder="Search, or type a new one" autocomplete="off" style="margin-top:8px"><div id="xlist" class="list" style="margin-top:12px"></div>`, { full: true }); drawEx(''); },
  'pick-ex'(el) { S.active.ex.push(mkEx(el.dataset.n)); save(); ACT.close(); drawWorkout(); },
  finish,
  discard() { ask('Discard this workout?', 'Nothing from this session will be saved.', 'Discard', () => { S.active = null; restEnd = 0; disarm(); save(); WS?.close(); }); },
  'log-food'() { closeAll(); tab = 'fuel'; render(); openFood(); },
  food(el) { const f = el.dataset.o ? ONLINE[el.dataset.o] : allFoods().find(f => f[0] === el.dataset.n); if (f) showFood(f, +el.dataset.s || 1); },
  srv(el) { FD.s = clamp(FD.s + +el.dataset.d, .5, 20); drawFD(); pop($('#fd-s')); },
  'food-add'() { logFood(FD.f, FD.s); },
  quick() {
    sheet(`<h2>Quick add</h2><form><div class="field"><label for="qn">Name</label><input class="inp" id="qn" name="n" value="${esc($('#fq')?.value.trim() || '')}" placeholder="Chicken curry"></div>
      <div class="two"><div class="field"><label for="qk">Calories</label><input class="inp" id="qk" name="k" inputmode="numeric" placeholder="from macros"></div><div class="field"><label for="qp">Protein (g)</label><input class="inp" id="qp" name="p" inputmode="decimal" placeholder="0"></div>
      <div class="field"><label for="qc">Carbs (g)</label><input class="inp" id="qc" name="c" inputmode="decimal" placeholder="0"></div><div class="field"><label for="qf">Fat (g)</label><input class="inp" id="qf" name="f" inputmode="decimal" placeholder="0"></div></div>
      <div class="btns"><button type="button" class="btn" data-act="quick-add">Add to today</button></div></form>`);
  },
  'quick-add'(el) {
    const f = Object.fromEntries(new FormData(el.form)), p = num(f.p) || 0, c = num(f.c) || 0, fat = num(f.f) || 0, k = num(f.k) || Math.round(4 * p + 4 * c + 9 * fat), n = f.n.trim();
    if (!n) return toast('Give it a name'); if (!(k > 0 && k < 6000)) return toast('Add calories or macros');
    const food = [n, '1 serving', k, p, c, fat];
    S.custom = S.custom.filter(x => x[0] !== n); logFood(food, 1);
  },
  'rm-food'(el) { const fs = S.food[today()], f = fs[el.dataset.i]; ask(`Remove ${f.n}?`, `${nf(f.kcal)} kcal comes off today's log.`, 'Remove', () => { fs.splice(fs.indexOf(f), 1); save(); render(); }); },
  repeat() { const t = Date.now(); S.food[today()] = S.food[addDays(today(), -1)].map((f, i) => ({ ...f, t: t + i })); save(); render(); toast('Yesterday repeated'); },
};
function logWeight(kg) {
  const d = today(), i = S.weights.findIndex(w => w.date === d);
  i < 0 ? S.weights.push({ date: d, kg }) : S.weights[i].kg = kg;
  if (S.profile) S.profile.kg = kg; adaptCheck(); save();
  if (S.health) HK?.('saveSample', { dataType: 'weight', value: kg }).catch(() => { });
}
function drawEx(q) {
  q = q.trim(); const names = [...Object.keys(EX), ...Object.keys(CARDIO)].filter(n => n.toLowerCase().includes(q.toLowerCase()));
  $('#xlist').innerHTML = names.map(n => `<button class="row" data-act="pick-ex" data-n="${n}"><div><b>${n}</b><span>${CARDIO[n] ? 'Cardio' : EX[n][0]}</span></div><em class="dim">+</em></button>`).join('')
    + (q && !names.some(n => n.toLowerCase() === q.toLowerCase()) ? `<button class="row" data-act="pick-ex" data-n="${esc(q)}"><div><b>Add “${esc(q)}”</b><span>Custom exercise</span></div><em class="dim">+</em></button>` : '');
}

// ───────── events
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) ACT[el.dataset.act]?.(el, e); });
document.addEventListener('submit', e => e.preventDefault());
document.addEventListener('touchstart', () => { }, { passive: true }); // makes :active fire on touch-down in iOS Safari
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'fq') { drawFoods(t.value); searchOnline(t.value); }
  else if (t.id === 'xq') drawEx(t.value);
  else if (t.dataset.k && S.active) { const v = Math.max(0, +t.value || 0); S.active.ex[t.dataset.e].sets[t.dataset.s][t.dataset.k] = t.dataset.k === 'w' ? wIn(v) : v; save(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'units') { // keep typed values meaningful when the unit flips
    const f = t.form, toLb = t.value === 'lb';
    const w = num(f.w.value), cm = num(f.cm.value), ft = num(f.ft.value);
    if (w) f.w.value = +(toLb ? w * 2.20462 : w / 2.20462).toFixed(1);
    if (toLb && cm) { const i = Math.round(cm / 2.54); f.ft.value = Math.floor(i / 12); f.inch.value = i % 12; }
    if (!toLb && ft) f.cm.value = Math.round((ft * 12 + (num(f.inch.value) || 0)) * 2.54);
  } else if (t.id === 'scan' && t.files[0]) { scan(t.files[0]); t.value = ''; }
  else if (t.id === 'ph' && t.files[0]) { addPhoto(t.files[0]); t.value = ''; }
  else if (t.id === 'imp' && t.files[0]) t.files[0].text().then(async x => {
    const d = JSON.parse(x); if (!d.profile || !Array.isArray(d.workouts)) throw 0;
    const have = await idb('readonly', st => st.getAllKeys()).catch(() => []); // a backup lists photos but cannot carry them
    S = Object.assign(blank(), d); S.photos = S.photos.filter(ph => have.includes(ph.id)); save(); closeAll(); render(); toast('Data restored');
  }).catch(() => toast('That file is not a Tandem backup'));
});
// Coming back to the app: refresh for a new day, but never while a form is on screen (re-rendering would wipe what was typed).
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (WS) awake(); if (S.profile && !SHEETS.length) render(); healthSync(); });
// Nothing here should ever scroll the window itself. iOS pans it to reveal a focused field and can leave it panned, which misaligns taps.
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input')) scrollTo(0, 0); }, 60));

// self-check: open index.html#test and read the console
if (location.hash === '#test') {
  const keep = S, ok = (c, m) => console[c ? 'log' : 'error']((c ? 'PASS ' : 'FAIL ') + m), d = today();
  S = blank(); S.profile = { units: 'kg', sex: 'm', age: 30, cm: 180, kg: 80, goal: 'cut', act: 1.35, days: 4 };
  const b = base(); ok(b.kcal === 1970 && b.p === 176, `cut base 1970 kcal / 176 g protein (got ${b.kcal} / ${b.p})`);
  ok(Math.abs(b.p * 4 + b.c * 4 + b.f * 9 - b.kcal) < 15, 'macros add up to calories');
  const w = { start: 0, end: 36e5, ex: [{ n: 'Squat', sets: Array(15).fill({ w: 100, r: 5, done: true }) }, { n: 'Run', sets: [{ r: 20, done: true }] }] }, k = burn(w);
  ok(k.kcal === 421 && k.min === 60, `60 min lift + run burns 421 kcal (got ${k.kcal}, ${k.min} min)`);
  ok(burn({ ...w, end: 36e6 }).min === 80, 'a timer left running is capped by sets done');
  const t = targets([{ ...k }]); ok(t.kcal === b.kcal + 421 && t.c > b.c + 70 && t.p === b.p, 'workout raises calories and carbs, protein holds');
  S.steps[d] = 12000; ok(targets([], d).kcal === b.kcal + 160, '5,000 steps over a 7,000 baseline add 160 kcal at 80 kg');
  S.steps[d] = 6000; ok(targets([], d).kcal === b.kcal, 'steps under the baseline never cut calories'); S.steps = {};
  const up = TPL['Upper A'], hm = homeOf(up);
  ok(hm.length === up.length && hm.every(([x]) => EX[x][3]) && new Set(hm.map(e => e[0])).size === hm.length, 'holiday version of Upper A keeps every slot, all no-equipment, no repeats');
  ok(hm.every(([x], i) => EX[x][0] === EX[up[i][0]][0]), 'each holiday move trains the same muscle as the lift it replaces');
  ok([20, 30, 45].every(m => { const t = trim(up, m); return t.length && t[0][0] === 'Bench Press' && estMin(t) <= m; }), 'short sessions fit the time and keep the first lift');
  S.holiday = true; ok(base().kcal > b.kcal + 300, 'holiday pauses a cut at maintenance'); S.holiday = false;
  const flat = { ex: [{ n: 'Squat', sets: [{ w: 100, r: 5 }, { w: 100, r: 5 }] }] }; S.workouts = [flat, flat, flat];
  ok(mkEx('Squat', 2).hint === 'deload' && mkEx('Squat', 2).sets[0].w === 90, 'three flat sessions drop the weight 10%');
  S.workouts = [flat, flat, { ex: [{ n: 'Squat', sets: [{ w: 100, r: 6 }, { w: 100, r: 6 }] }] }]; ok(mkEx('Squat', 2).hint === 'rep', 'a session that improved is not a stall'); S.workouts = [];
  { // ate 2,400 a day for 10 days while losing 0.35 kg a week: burn is 2,400 + 0.35 x 1,100 = 2,785
    S.weights = [0, 3, 6, 9].map(i => ({ date: addDays(d, i - 9), kg: 80 - i * .05 })); for (let i = 1; i <= 10; i++) S.food[addDays(d, -i)] = [{ kcal: 2400, p: 180, c: 0, f: 0, t: 0 }];
    const m = measured(); ok(m && m.n === 10 && Math.abs(m.kcal - 2785) <= 10, `measured burn reads 2,785 kcal (got ${m && m.kcal})`); S.weights = []; S.food = {};
  }
  ok(waterGoal([]) === 2000 && waterGoal([{ min: 90 }]) === 2750, 'water goal is 2.0 L, plus 0.75 L for a 90 min session');
  S.profile.kg = 140; ok(base().p === Math.round(30 * 1.8 ** 2 * 2.2), 'protein is capped at BMI 30 body weight'); S.profile.kg = 80;
  S.profile.age = 16; ok(base().kcal > b.kcal + 300, 'under 18 gets maintenance, not a deficit'); S.profile.age = 30;
  for (const d of [3, 4, 5, 6]) { // weekly hard sets per session type must give each major muscle 2+ sessions
    const days = PATTERN[d].length, per = {}; ROT[d].forEach((s, i) => { const hits = Math.ceil((days - i) / ROT[d].length); for (const [x] of TPL[s]) per[EX[x][0]] = (per[EX[x][0]] || 0) + hits; });
    ok(['Chest', 'Back', 'Legs', 'Shoulders'].every(m => per[m] >= 2), `${d} days a week trains chest, back, legs and shoulders at least twice`);
  }
  const bwLast = { n: 'Pull-Up', sets: [{ w: 0, r: 10 }, { w: 0, r: 10 }] }; S.workouts = [{ ex: [bwLast], date: d, prs: [], vol: 0, sets: 2, kcal: 0, cardioK: 0 }];
  ok(mkEx('Pull-Up', 3).sets.map(s => s.r).join() === '11,11,11', 'bodyweight lifts keep adding reps and fill the planned sets'); S.workouts = [];
  const ws = [0, 3, 6, 9].map(i => ({ date: addDays(d, i - 9), kg: 80 - i * .05 }));
  ok(Math.abs(trendRate(ws) + .35) < .01, 'trend reads -0.35 kg/week'); ok(trendRate(ws.slice(2)) === null, 'trend waits for enough data');
  S.weights = ws; adaptCheck(); ok(S.adapt === -50, `slow cut trims the base by 50 kcal (got ${S.adapt})`);
  ok(fits({ kcal: 500, p: 60, f: 10 }, t)[0].f[3] > 20, 'best fit for a protein gap is protein-dense');
  { // two sources overlap by an hour: 23:00-03:00 and 02:00-07:00 is 8 h, the time in bed is ignored
    const t = h => new Date(2026, 0, 5, h).toISOString(), z = sleepByDay([{ sleepState: 'deep', startDate: t(-1), endDate: t(3) }, { sleepState: 'asleep', startDate: t(2), endDate: t(7) }, { sleepState: 'inBed', startDate: t(-2), endDate: t(8) }]);
    ok(z['2026-01-05'] === 8 && Object.keys(z).length === 1, `overlapping sleep sources count once (got ${JSON.stringify(z)})`);
  }
  S = keep;
}
// Apple Health, in the native iPhone build only (a web page has no access to it).
const HK = window.Capacitor?.isNativePlatform?.() ? (m, o = {}) => Capacitor.nativePromise('Health', m, o) : null;
// Sleep samples to hours per day, keyed by the day you woke up. Watch and phone can both record a night, so overlaps count once.
function sleepByDay(samples) {
  const out = {}; let end = 0;
  samples.filter(s => ['asleep', 'rem', 'deep', 'light'].includes(s.sleepState)).map(s => [+new Date(s.startDate), +new Date(s.endDate)]).sort((a, b) => a[0] - b[0]).forEach(([a, b]) => {
    a = Math.max(a, end); if (b <= a) return; end = b;
    const k = dk(new Date(b + 6 * 36e5)); out[k] = (out[k] || 0) + (b - a) / 36e5; // sleep ending after 6 pm belongs to the next day
  });
  for (const k in out) out[k] = Math.min(16, Math.round(out[k] * 4) / 4);
  return out;
}
async function healthSync(ask) {
  if (!HK || !(S.health || ask)) return;
  try {
    if (ask) { await HK('requestAuthorization', { read: ['steps', 'sleep', 'weight'], write: ['weight'] }); S.health = true; }
    const endDate = new Date().toISOString(), from = n => new Date(addDays(today(), -n) + 'T00:00').toISOString();
    for (const b of (await HK('queryAggregated', { dataType: 'steps', startDate: from(6), endDate, bucket: 'day', aggregation: 'sum' })).samples)
      if (b.value > 0) S.steps[dk(new Date((+new Date(b.startDate) + +new Date(b.endDate)) / 2))] = Math.round(b.value);
    Object.assign(S.sleep, sleepByDay((await HK('readSamples', { dataType: 'sleep', startDate: from(6), endDate, limit: 2000 })).samples));
    let added = 0;
    for (const w of (await HK('readSamples', { dataType: 'weight', startDate: from(30), endDate, limit: 200 })).samples) {
      const date = dk(new Date(w.startDate));
      if (w.value > 20 && !S.weights.some(x => x.date === date)) added = S.weights.push({ date, kg: Math.round(w.value * 10) / 10 });
    }
    if (added) { S.weights.sort((a, b) => a.date < b.date ? -1 : 1); if (S.profile) S.profile.kg = S.weights.at(-1).kg; adaptCheck(); }
    save(); if (ask) { closeAll(); toast('Apple Health connected'); } if (S.profile && !SHEETS.length) render();
  } catch (e) { if (ask) toast('Apple Health did not connect'); console.warn('health', e); }
}
healthSync();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // An installed web app has no reload button, so load a new release as soon as it's safe: at once if nothing is being typed,
  // otherwise when the app is next put away. Fires only when sw.js changes, so bump its cache name with every release.
  const had = !!navigator.serviceWorker.controller; let pending = false;
  const swap = () => { if (!SHEETS.length && !document.activeElement?.matches('input')) location.reload(); else pending = true; };
  navigator.serviceWorker.addEventListener('controllerchange', () => had && swap());
  document.addEventListener('visibilitychange', () => pending && document.hidden && location.reload());
  // An app resumed from the background never navigates, so ask for a new release each time it comes to the front.
  navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => document.hidden || r.update().catch(() => { })));
}
render(); rise([...$('#view').children]);
