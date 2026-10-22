const { makeEngine } = require('./engine.js');
const M = require('../model6.json');
function play(strategy, seed) {
  const e = makeEngine(M, seed);
  e.startEra(1);
  let guard = 0;
  while (guard++ < 400) {
    let c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') {
      const lab = strategy(c, e);
      const r = e.choose(lab);
      if (r.lostNow) { e.advance(); e.autoFinish(); break; }
      e.advance();
    } else e.advance();
  }
  const en = e.ending();
  return { en, lost: e.st.lost, n: e.st.nDec, hist: e.st.hist, cap: e.st.cap };
}
const rnd = (c, e) => 'abc'[Math.floor(Math.random() * 3)];
const bold = () => 'a', modest = () => 'b';
const typical = () => { const u = Math.random(); return u < .3 ? 'a' : u < .8 ? 'b' : 'c'; };
function expected(c, e) {
  let best = 'b', bd = 9;
  for (const o of c.options) {
    let tot = 0;
    for (const [pr, f] of [[o.p, 1], [(1 - o.p) * .4, .5], [(1 - o.p) * .6, 0]]) {
      let p = pr, ff = f; if (o.lab === 'c') { p = f === 1 ? 1 : 0; }
      if (p <= 0) continue;
      const D = require('./engine.js'); // dummy
    }
  }
  return null;
}
function run(name, strat, n) {
  const cnt = {}, lost = [0]; let decs = 0, hist = 0, inside = 0;
  for (let i = 0; i < n; i++) {
    const r = play(strat, i + 1);
    cnt[r.en.nearest] = (cnt[r.en.nearest] || 0) + 1;
    if (r.lost) lost[0]++;
    decs += r.n; hist += r.hist.length;
    if (r.en.kind === 'clearly') inside++;
  }
  const f = {}; for (const k in cnt) f[k] = Math.round(100 * cnt[k] / n);
  console.log(name.padEnd(8), JSON.stringify(f), 'lost', Math.round(100 * lost[0] / n) + '%', 'clearly', Math.round(100 * inside / n) + '%', 'avg entries', (hist / n).toFixed(1));
}
run('random', rnd, 3000); run('typical', typical, 3000); run('bold', bold, 3000); run('modest', modest, 3000);
const one = play(typical, 7); console.log(one.n, one.hist.length, one.en.nearest, one.en.kind, one.hist.map(h => h.id + h.lab + h.out[0]).join(' '));
