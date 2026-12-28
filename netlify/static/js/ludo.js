(() => {
const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};
const ORDER = ['red', 'green', 'yellow', 'blue'], NAMES = ['Red', 'Green', 'Yellow', 'Blue'];
const START = {green: 0, yellow: 13, blue: 26, red: 39}, SAFE = new Set([0, 13, 26, 39, 8, 21, 34, 47]);
const HOME = {green: c => [7, 1 + c], yellow: c => [1 + c, 7], blue: c => [7, 13 - c], red: c => [13 - c, 7]};
const QUAD = {green: [0, 0], yellow: [0, 9], blue: [9, 9], red: [9, 0]};
const FACE = ['\u2680', '\u2681', '\u2682', '\u2683', '\u2684', '\u2685'];
const T = [], add = (r, c) => T.push([r, c]);               // the 52-square track, clockwise
for (let c = 1; c <= 5; c++) add(6, c); for (let r = 5; r >= 0; r--) add(r, 6); add(0, 7); add(0, 8);
for (let r = 1; r <= 5; r++) add(r, 8); for (let c = 9; c <= 14; c++) add(6, c); add(7, 14); add(8, 14);
for (let c = 13; c >= 9; c--) add(8, c); for (let r = 9; r <= 14; r++) add(r, 8); add(14, 7); add(14, 6);
for (let r = 13; r >= 9; r--) add(r, 6); for (let c = 5; c >= 0; c--) add(8, c); add(7, 0); add(6, 0);

/* ---- settings + sound ---- */
let sound = store.get('ludo-sound', 'on') === 'on', fast = store.get('ludo-fast', 'off') === 'on', predictOn = store.get('ludo-predict', 'on') === 'on', ac;
const tone = (f, dur = .09, type = 'sine', vol = .06, delay = 0) => { if (!sound) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur); } catch {} };
const sfx = {tick: () => tone(520, .04, 'square', .03), step: () => tone(360, .06, 'triangle'),
  hit: () => { tone(220, .18, 'sawtooth', .07); tone(140, .25, 'sawtooth', .07, .1); },
  home: () => [523, 659, 784].forEach((f, k) => tone(f, .15, 'sine', .06, k * .1)),
  win: () => [523, 659, 784, 1047].forEach((f, k) => tone(f, .25, 'sine', .07, k * .14))};
const STEP = () => fast ? 70 : 150;
const labels = () => { $('#snd').textContent = (sound ? '🔊' : '🔇'); $('#spd').textContent = 'Speed: ' + (fast ? 'Fast' : 'Normal'); $('#prd').textContent = 'Predict: ' + (predictOn ? 'On' : 'Off'); };
$('#snd').onclick = () => { sound = !sound; store.set('ludo-sound', sound ? 'on' : 'off'); labels(); };
$('#spd').onclick = () => { fast = !fast; store.set('ludo-fast', fast ? 'on' : 'off'); labels(); };
$('#prd').onclick = () => { predictOn = !predictOn; store.set('ludo-predict', predictOn ? 'on' : 'off'); labels(); ui(); };
$('#rulesBtn').onclick = () => $('#rules').showModal();
$('#restart').onclick = () => { if (confirm('Restart this game?')) location.reload(); };
labels();

/* ---- players ---- */
const q = new URLSearchParams(location.search);
const players = ORDER.map((c, i) => ({color: c, type: q.get('t' + (i + 1)) || (i ? 'bot' : 'human'),
  name: (q.get('n' + (i + 1)) || NAMES[i]).slice(0, 12), prog: [-1, -1, -1, -1], done: 0})).filter(p => p.type !== 'off');
if (players.length < 2) { location.search = ''; return; }

/* ---- board ---- */
const board = $('#board'), dice = $('#dice'), msg = $('#msg');
const put = (el, x, y) => { el.style.left = x / 15 * 100 + '%'; el.style.top = y / 15 * 100 + '%'; };
const mk = (cls, parent = board) => { const d = document.createElement('div'); d.className = cls; parent.append(d); return d; };
const spots = c => { const [r, k] = QUAD[c]; return [[k + 2, r + 2], [k + 4, r + 2], [k + 2, r + 4], [k + 4, r + 4]]; };
ORDER.forEach(c => { const d = mk('quad ' + c); d.style.left = QUAD[c][1] / 15 * 100 + '%'; d.style.top = QUAD[c][0] / 15 * 100 + '%'; d.innerHTML = '<b></b>';
  spots(c).forEach(([x, y]) => put(mk('spot ' + c), x, y)); });
const cell = (r, c, cls, t = '') => { const d = mk('cell ' + cls); d.style.left = c / 15 * 100 + '%'; d.style.top = r / 15 * 100 + '%'; d.textContent = t; };
T.forEach(([r, c], i) => cell(r, c, ORDER.find(k => START[k] === i) || '', SAFE.has(i) ? '\u2605' : ''));
ORDER.forEach(c => { for (let k = 0; k < 5; k++) cell(...HOME[c](k), c); });
mk('mid');
players.forEach(p => p.el = p.prog.map((_, i) => { const t = mk('token ' + p.color); t.textContent = i + 1; t.setAttribute('role', 'button'); t.tabIndex = -1;
  t.setAttribute('aria-label', `${p.name} token ${i + 1}`); t.onclick = () => pick(p, i);
  t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(p, i); } }; return t; }));
const panel = $('#players');
players.forEach(p => { p.row = mk('pl ' + p.color, panel);
  p.row.innerHTML = `<div class="top"><i class="dot"></i><div><span class="who"></span><small>${p.type === 'bot' ? 'Bot' : 'Player'}</small></div><span class="n"></span></div><div class="bar"><i></i></div><div class="pred"></div>`; p.row.querySelector('.who').textContent = p.name; $('#pb-' + p.color + ' span:last-child').textContent = p.name; });

const trackIdx = (p, g) => (START[p.color] + g) % 52;
const posOf = (p, i) => { const g = p.prog[i];
  if (g < 0) return spots(p.color)[i];
  if (g <= 50) { const [r, c] = T[trackIdx(p, g)]; return [c + .5, r + .5]; }
  if (g <= 55) { const [r, c] = HOME[p.color](g - 51); return [c + .5, r + .5]; }
  const o = {red: [0, .9], green: [-.9, 0], yellow: [0, -.9], blue: [.9, 0]}[p.color]; return [7.5 + o[0] + (i - 1.5) * .25, 7.5 + o[1]]; };
function render() {
  const items = [], groups = {};
  players.forEach(p => p.prog.forEach((g, i) => { const o = {p, i, pos: posOf(p, i)}; items.push(o); if (g >= 0 && g < 56) (groups[o.pos] = groups[o.pos] || []).push(o); }));
  items.forEach(o => { let [x, y] = o.pos, s = 1; const g = groups[o.pos];
    if (g && g.length > 1) { x += (g.indexOf(o) - (g.length - 1) / 2) * .32; s = .78; }
    put(o.p.el[o.i], x, y); o.p.el[o.i].style.setProperty('--s', s); });
}

/* ---- game flow ---- */
let turn = 0, d = 0, state = 'roll', movable = [], moves = 0;
const cur = () => players[turn], say = t => msg.textContent = t;
const log = (color, t) => { const li = document.createElement('li'); li.innerHTML = `<i class="dot ${color}"></i>`; li.append(t); const ul = $('#log'); ul.prepend(li); while (ul.children.length > 30) ul.lastChild.remove(); };
/* ---- move prediction ---- */
const hitAt = (p, idx) => players.some(x => x !== p && x.prog.some(g => g >= 0 && g <= 50 && trackIdx(x, g) === idx));
const scoreMove = (p, i, n) => { const g = p.prog[i], m = g < 0 ? 0 : g + n; let s = m;
  if (m === 56) s += 80; if (g < 0) s += 60; if (m > 50 && m < 56) s += 25;
  if (m <= 50) { const k = trackIdx(p, m); if (!SAFE.has(k) && hitAt(p, k)) s += 100; if (SAFE.has(k)) s += 15; } return s; };
const bestMove = (p, n) => { const o = opts(p, n); return o.length ? o.reduce((a, b) => scoreMove(p, b, n) > scoreMove(p, a, n) ? b : a) : -1; };
const outcome = (p, i, n) => { const g = p.prog[i], m = g < 0 ? 0 : g + n;
  if (m === 56) return 'reach home'; if (g >= 0 && m <= 50 && !SAFE.has(trackIdx(p, m)) && hitAt(p, trackIdx(p, m))) return 'capture';
  if (g < 0) return 'leave base'; if (m > 50) return 'enter home lane'; return 'advance'; };
function risk(p) { const gaps = new Set();           // chance an opponent can land on one of p's tokens next roll
  p.prog.forEach(g => { if (g < 0 || g > 50 || SAFE.has(trackIdx(p, g))) return; const k = trackIdx(p, g);
    players.forEach(x => { if (x !== p) x.prog.forEach(og => { if (og < 0 || og > 50) return; const gap = (k - trackIdx(x, og) + 52) % 52;
      if (gap >= 1 && gap <= 6 && og + gap <= 50) gaps.add(gap); }); }); });
  return Math.round(gaps.size / 6 * 100); }
function describe(p) { const c = {};                 // each dice face has a 1/6 chance
  for (let n = 1; n <= 6; n++) { const i = bestMove(p, n); if (i >= 0) { const o = outcome(p, i, n); c[o] = (c[o] || 0) + 1; } }
  const top = Object.entries(c).filter(([k]) => k !== 'advance').sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => `${k} ${Math.round(v / 6 * 100)}%`);
  const r = risk(p); return 'Next: ' + (top.length ? top.join(', ') : 'steady advance') + (r ? ` | at risk ${r}%` : ''); }
function ui() { players.forEach((p, k) => { p.row.classList.toggle('on', k === turn); $('#pb-' + p.color).classList.toggle('turn', k === turn); p.row.querySelector('.n').textContent = p.done + '/4';
  p.row.querySelector('.bar i').style.width = p.prog.reduce((s, g) => s + Math.max(g, 0), 0) / 224 * 100 + '%';
  p.row.querySelector('.pred').textContent = predictOn ? describe(p) : ''; }); }
const opts = (p, n) => { let base = false; return p.prog.map((g, i) => i).filter(i => { const g = p.prog[i];
  if (g < 0) { if (n !== 6 || base) return false; base = true; return true; } return g + n <= 56; }); };
const mark = o => { movable = o; cur().el.forEach((e, i) => { e.classList.toggle('can', o.includes(i)); e.tabIndex = o.includes(i) ? 0 : -1; if (!o.length) e.classList.remove('best'); }); if (o.length) cur().el[o[0]].focus({preventScroll: true}); };

async function doRoll() {
  state = 'rolling'; dice.classList.add('roll');
  for (let k = 0; k < 8; k++) { dice.textContent = FACE[Math.random() * 6 | 0]; sfx.tick(); await sleep(70); }
  dice.classList.remove('roll'); d = 1 + (Math.random() * 6 | 0); dice.textContent = FACE[d - 1];
  const p = cur(), o = opts(p, d); log(p.color, `${p.name} rolled ${d}`);
  if (!o.length) { say(`${p.name} rolled ${d}. No move.`); await sleep(1000); return next(false); }
  if (p.type === 'bot' || o.length === 1) { say(`${p.name} rolled ${d}`); await sleep(550); return act(p, p.type === 'bot' ? botPick(p, o) : o[0]); }
  state = 'pick'; mark(o); const best = botPick(p, o);
  if (predictOn) p.el[best].classList.add('best');
  say(`${p.name} rolled ${d}. Pick a token.` + (predictOn ? ` Suggested: token ${best + 1}.` : ''));
}
function botPick(p, o) { return o.reduce((a, b) => scoreMove(p, b, d) > scoreMove(p, a, d) ? b : a); }
function pick(p, i) { if (state === 'pick' && p === cur() && movable.includes(i)) act(p, i); }
async function act(p, i) {
  state = 'busy'; mark([]); moves++; let extra = d === 6;
  board.querySelectorAll('.last').forEach(e => e.classList.remove('last')); p.el[i].classList.add('last');
  if (p.prog[i] < 0) { p.prog[i] = 0; sfx.step(); render(); await sleep(250); log(p.color, `${p.name} brought token ${i + 1} out`); }
  else { for (let s = 0; s < d; s++) { p.prog[i]++; sfx.step(); render(); await sleep(STEP()); } log(p.color, `${p.name} moved token ${i + 1} by ${d}`); }
  const g = p.prog[i];
  if (g <= 50 && !SAFE.has(trackIdx(p, g)))
    players.forEach(o => { if (o !== p) o.prog.forEach((og, j) => { if (og >= 0 && og <= 50 && trackIdx(o, og) === trackIdx(p, g)) {
      o.prog[j] = -1; extra = true; sfx.hit(); if (p.color === (q.get('me') || 'red')) $('#stars').textContent = +$('#stars').textContent + 1; say(`${p.name} captured a ${o.name} token!`); log(p.color, `${p.name} captured ${o.name}'s token`); } }); });
  if (g === 56) { p.done++; extra = true; sfx.home(); log(p.color, `${p.name} got a token home`); }
  window.LUDO_HOOKS?.onMove?.({color: p.color, token: i, roll: d, progress: g});   // integration hook (Django / Firebase)
  render(); ui(); await sleep(350);
  if (p.done === (q.get('mode') === 'dash' ? 1 : 4)) return win(p);
  next(extra);
}
function confetti() {
  for (let i = 0; i < 90; i++) { const c = mk('conf', document.body); c.style.left = Math.random() * 100 + 'vw';
    c.style.background = ['#f24e1e', '#0fa958', '#ffc700', '#0d99ff'][i % 4]; c.style.animationDelay = Math.random() + 's'; setTimeout(() => c.remove(), 4000); } }
function win(p) {
  sfx.win(); confetti(); window.LUDO_HOOKS?.onWin?.({winner: p.name, color: p.color, players: players.length, moves}); $('#wt').textContent = p.name + ' wins!'; $('#wsub').textContent = `Finished in ${moves} moves.`; $('#win').classList.add('show');
  const csrf = (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
  fetch('/api/result/', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-CSRFToken': csrf}, credentials: 'same-origin',
    body: JSON.stringify({winner: p.name, you_won: p.color === (q.get('me') || 'red') && p.type === 'human', players: players.length, bots: players.filter(x => x.type === 'bot').length, moves})}).catch(() => {});
}
function next(extra) { if (!extra) turn = (turn + 1) % players.length; state = 'roll'; ui();
  say(cur().type === 'bot' ? `${cur().name} is rolling...` : `${cur().name}, roll the dice.`);
  if (cur().type === 'bot') setTimeout(doRoll, 700); }
const tryRoll = () => { if (state === 'roll' && cur().type === 'human') doRoll(); };
dice.onclick = tryRoll;
addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('button,dialog,.token')) { e.preventDefault(); tryRoll(); } });
render(); ui(); setTimeout(() => next(true), 2200);
})();
