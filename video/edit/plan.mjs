import { readFileSync, writeFileSync } from "node:fs";
const T = (v) => (v >= 60 ? Math.floor(v / 100) * 60 + (v - Math.floor(v / 100) * 100) : v);
const segs = JSON.parse(readFileSync("video/edit/analysis.json")).segments.map((s) => ({ ...s, start: T(s.start), end: T(s.end) }));
const sil = readFileSync("video/edit/silence.txt", "utf8").match(/[0-9.]+/g).map(Number);
const silences = []; for (let i = 0; i + 1 < sil.length; i += 2) silences.push([sil[i], sil[i + 1]]);
const DUR = 365.6, MINSIL = Number(process.env.MINSIL || 0.7), PAD = 0.2;
// speed zones [from,to,speed]; drop zones
const SPEED = [[52.6, 59.8, 4], [85.1, 95.5, 4], [232.6, 263.2, 2], [297.7, 303.8, 4]];
const DROP = [[344.7, 354.8]];
const pieces = [];
const push = (s, e, sp) => { if (e - s > 0.15) pieces.push({ s: +s.toFixed(3), e: +e.toFixed(3), sp }); };
let t = 0;
const zones = [...SPEED.map(([a, b, sp]) => ({ a, b, sp })), ...DROP.map(([a, b]) => ({ a, b, sp: 0 }))].sort((x, y) => x.a - y.a);
const normal = (a, b) => { // keep [a,b] minus long silences
  let cur = a;
  for (const [s, e] of silences) {
    if (e - s < MINSIL || e <= a || s >= b) continue;
    const cs = Math.max(s + PAD, a), ce = Math.min(e - PAD, b);
    if (ce > cs) { push(cur, cs, 1); cur = ce; }
  }
  push(cur, b, 1);
};
for (const z of zones) { normal(t, z.a); if (z.sp) push(z.a, z.b, z.sp); t = z.b; }
normal(t, DUR);
const out = pieces.reduce((n, p) => n + (p.e - p.s) / p.sp, 0);
console.log("pieces", pieces.length, "output", out.toFixed(1));
writeFileSync("video/edit/pieces.json", JSON.stringify(pieces));
writeFileSync("video/edit/segs.json", JSON.stringify(segs));
