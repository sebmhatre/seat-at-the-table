// The prototype's living world scene (reference/template.html, buildScene and updateScene), ported
// unchanged apart from being scoped to one container. A placeholder: session 3 replaces it.
import { clip } from '../engine/index.ts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (c1: string, c2: string, t: number) => {
  const a = hex(c1), b = hex(c2);
  return '#' + a.map((x, i) => Math.round(lerp(x, b[i], t)).toString(16).padStart(2, '0')).join('');
};
const BLD = [[112, 14, 34], [124, 18, 52], [141, 12, 40], [152, 20, 62], [173, 14, 44], [186, 22, 56], [209, 12, 36], [220, 18, 66], [239, 14, 48], [252, 22, 40], [275, 12, 58], [288, 18, 46], [305, 14, 36], [318, 20, 54], [341, 12, 30]];
const WIN: number[][] = [];
(function () { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; BLD.forEach((b, i) => { for (let y = 0; y < b[2]; y += 8) for (let x = 0; x < b[1]; x += 6) if (rnd() < .75) WIN.push([i, x + 3, y + 5, rnd()]); }); })();
const TOWERS = [[162, 13, 62], [262, 15, 72]];
const TURB = [[28, 139, 30], [60, 132, 36], [92, 138, 28], [372, 136, 32]];

export function sceneSvg(alt: string): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
  let s = `<svg class="scene" viewBox="0 0 400 215" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(alt)}">
<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop id="s0" offset="0"/><stop id="s1" offset=".6"/><stop id="s2" offset="1"/></linearGradient>
<radialGradient id="gSun"><stop offset="0" stop-color="#FFF1BE" stop-opacity=".95"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="215" fill="url(#gSky)"/>
<g id="stars" opacity="0">${[[30, 20], [70, 44], [118, 14], [160, 36], [210, 22], [250, 50], [330, 18], [372, 40], [48, 70], [190, 62], [286, 34], [140, 66]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.1" fill="#fff"/>`).join('')}</g>
<g id="sunG"><circle cx="318" cy="84" r="54" fill="url(#gSun)"/><circle id="sun" cx="318" cy="84" r="15" fill="#FFE29A"/></g>
<g id="clouds">
 <g class="cloud" style="animation-delay:-4s"><g id="c1"><ellipse cx="70" cy="42" rx="34" ry="9"/><ellipse cx="92" cy="36" rx="24" ry="9"/><ellipse cx="52" cy="37" rx="20" ry="8"/></g></g>
 <g class="cloud" style="animation-delay:-11s"><g id="c2"><ellipse cx="228" cy="56" rx="40" ry="10"/><ellipse cx="252" cy="49" rx="26" ry="10"/><ellipse cx="206" cy="50" rx="22" ry="8"/></g></g>
 <g class="cloud" style="animation-delay:-18s"><g id="c3"><ellipse cx="350" cy="30" rx="30" ry="8"/><ellipse cx="368" cy="25" rx="20" ry="8"/></g></g>
</g>
<path id="hillFar" d="M0 140 Q50 112 120 130 T250 124 T400 134 V215 H0Z"/>
<g id="turbines">${TURB.map((t, i) => `<g id="t${i}" opacity="0"><line x1="${t[0]}" y1="${t[1]}" x2="${t[0]}" y2="${t[1] + t[2] * .75}" stroke="#E9EEF3" stroke-width="1.6"/><g class="rotor" style="transform-origin:${t[0]}px ${t[1]}px"><line x1="${t[0]}" y1="${t[1]}" x2="${t[0]}" y2="${t[1] - 13}" stroke="#F4F7FA" stroke-width="1.4"/><line x1="${t[0]}" y1="${t[1]}" x2="${t[0] + 11.3}" y2="${t[1] + 6.5}" stroke="#F4F7FA" stroke-width="1.4"/><line x1="${t[0]}" y1="${t[1]}" x2="${t[0] - 11.3}" y2="${t[1] + 6.5}" stroke="#F4F7FA" stroke-width="1.4"/></g></g>`).join('')}</g>
<path id="hillMid" d="M0 164 Q80 138 170 156 T330 148 T400 156 V215 H0Z"/>
<g id="city">`;
  BLD.forEach((b, i) => { s += `<rect class="bld" data-i="${i}" x="${b[0]}" width="${b[1]}" y="0" height="0"/>`; });
  WIN.forEach((w, i) => { s += `<rect class="win" data-i="${i}" x="${BLD[w[0]][0] + w[1]}" width="2.4" height="3.2" opacity="0"/>`; });
  TOWERS.forEach((t, i) => { s += `<rect class="tow" data-i="${i}" x="${t[0]}" width="${t[1]}" y="0" height="0"/><rect class="cap" data-i="${i}" x="${t[0] - 2}" width="${t[1] + 4}" height="4" y="0" fill="#E6B340"/>`; });
  s += `</g>
<g id="stacks"><rect x="30" y="140" width="9" height="30" fill="#2A3445"/><rect x="46" y="146" width="8" height="24" fill="#2A3445"/>${[0, 1, 2, 3].map((i) => `<g class="smoke" style="animation-delay:${-i * 1.2}s"><circle class="puff" cx="${35 + i * 6}" cy="${132 - i * 6}" r="${5 + i}"/></g>`).join('')}</g>
<path id="hillNear" d="M0 186 Q100 170 200 182 T400 178 V215 H0Z"/>
<rect id="water" x="0" y="0" width="400" height="80"/>
<g id="bridge" stroke-linecap="round"><g id="bl"><rect x="-20" y="190" width="200" height="4" rx="1"/><line x1="0" y1="194" x2="0" y2="215" stroke-width="3"/><line x1="60" y1="194" x2="60" y2="215" stroke-width="3"/><line x1="120" y1="194" x2="120" y2="215" stroke-width="3"/></g><g id="br"><rect x="220" y="190" width="200" height="4" rx="1"/><line x1="280" y1="194" x2="280" y2="215" stroke-width="3"/><line x1="340" y1="194" x2="340" y2="215" stroke-width="3"/><line x1="400" y1="194" x2="400" y2="215" stroke-width="3"/></g></g>
<rect id="haze" width="400" height="215" opacity="0"/>
</svg>`;
  return s;
}

export function updateScene(root: HTMLElement, D: number[]) {
  const q = (id: string) => root.querySelector<SVGElement>('#' + id);
  const setA = (id: string, k: string, v: string | number) => { const e = q(id); if (e) e.setAttribute(k, String(v)); };
  const setS = (sel: string, prop: string, v: string | number) => root.querySelectorAll<SVGElement>(sel).forEach((e) => ((e.style as any)[prop] = v));
  const calm = clip(((D[0] + D[2] + D[11] + D[13]) / 4 - 1) / 4, 0, 1); // 0 gloom .. 1 calm
  const gloom = 1 - calm;
  setA('s0', 'stop-color', mix('#262A40', '#6E9ED6', calm));
  setA('s1', 'stop-color', mix('#5B4A5F', '#F2C6A2', calm));
  setA('s2', 'stop-color', mix('#A86F58', '#FBE4B9', calm));
  setA('stars', 'opacity', clip((gloom - .45) * 2, 0, .9));
  const haze = clip((5 - D[7]) * .09 + (5 - D[6]) * .05, 0, .4);
  setA('haze', 'fill', mix('#B8A48C', '#7B6A62', gloom)); setA('haze', 'opacity', haze);
  setA('sun', 'fill', mix('#E58A55', '#FFE29A', calm)); setA('sunG', 'opacity', clip(.25 + calm * .75 - haze * .6, .15, 1));
  const cc = mix('#3C404F', '#FFFFFF', calm);
  ['c1', 'c2', 'c3'].forEach((id, i) => { setA(id, 'fill', cc); setA(id, 'opacity', clip(.25 + gloom * (.75 + i * .1) - calm * .1, .15, .95)); });
  setA('hillFar', 'fill', mix('#3E3F52', '#9FB5A8', calm)); setA('hillMid', 'fill', mix('#2F3A3F', '#6E9A7C', calm)); setA('hillNear', 'fill', mix('#1E2A2E', '#4F7F63', calm));
  // city
  const base = 164, spread = .4 + .6 * (5 - D[15]) / 4;
  const mean = BLD.reduce((a, b) => a + b[2], 0) / BLD.length;
  const bc = mix('#1C2233', '#38496A', calm);
  root.querySelectorAll<SVGElement>('.bld').forEach((e) => { const b = BLD[+e.dataset.i!]; const h = mean + (b[2] - mean) * spread + 4; e.setAttribute('y', String(base - h)); e.setAttribute('height', String(h + 6)); e.style.fill = bc; e.dataset.h = String(h); });
  const tcol = mix('#0F131F', '#222C44', calm);
  const grow = (5 - D[15]) / 4;
  root.querySelectorAll<SVGElement>('.tow').forEach((e) => { const t = TOWERS[+e.dataset.i!]; const h = t[2] * .55 + t[2] * 1.1 * grow; e.setAttribute('y', String(base - h)); e.setAttribute('height', String(h + 6)); e.style.fill = tcol; e.dataset.h = String(h); });
  root.querySelectorAll<SVGElement>('.cap').forEach((e) => { const t = TOWERS[+e.dataset.i!]; const h = t[2] * .55 + t[2] * 1.1 * grow; e.setAttribute('y', String(base - h - 3)); e.style.opacity = String(clip((grow - .2) * 1.3, 0, 1)); });
  // windows lit by access to energy and daylight
  const lit = clip((D[5] - 1) / 4 * .85 + .1, 0, 1) * (.35 + gloom * .65);
  const wc = mix('#FFD27A', '#FFE9B0', calm);
  root.querySelectorAll<SVGElement>('.win').forEach((e) => { const w = WIN[+e.dataset.i!]; const b = BLD[w[0]]; const bh = +root.querySelector<SVGElement>(`.bld[data-i="${w[0]}"]`)!.dataset.h!; const y = base - bh + 5 + w[2] * (bh / b[2]); e.setAttribute('y', String(y)); e.style.fill = wc; e.style.opacity = (w[3] < lit && w[2] * (bh / b[2]) < bh - 6) ? '.95' : '0'; });
  // turbines and smoke
  [1.8, 2.6, 3.4, 4.2].forEach((th, i) => { const e = q('t' + i); if (e) e.style.opacity = D[6] > th ? '1' : '0'; });
  setS('.puff', 'fill', mix('#6B6663', '#8A8582', calm)); setS('.puff', 'opacity', clip((4.2 - D[6]) / 3 * .85, 0, .85));
  setS('#stacks rect', 'opacity', clip((4.4 - D[6]) / 2, .15, 1));
  // water: floods as climate stability falls
  const L = 14 + (5 - D[7]) / 4 * 36;
  setA('water', 'y', 215 - L); setA('water', 'fill', mix('#1F3447', '#3F7FA6', calm)); setA('water', 'opacity', .92);
  // bridge: trade and calm keep it whole
  const coop = clip(((D[0] + D[1]) / 2 - 1) / 4, 0, 1), gap = (1 - coop) * 64;
  const bcol = mix('#10151F', '#2C364C', calm);
  const bridge = q('bridge')!; bridge.style.stroke = bcol; bridge.style.fill = bcol;
  q('bl')!.style.transform = `translateX(${-gap / 2}px)`; q('br')!.style.transform = `translateX(${gap / 2}px)`;
}
