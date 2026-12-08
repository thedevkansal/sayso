import { readFileSync, writeFileSync } from "node:fs";
const P = JSON.parse(readFileSync("video/edit/pieces.json")), S = JSON.parse(readFileSync("video/edit/segs.json"));
const D = JSON.parse(readFileSync("video/edit/durs.json")); let o = 0; const map = P.map((p, i) => { const sp = (p.e - p.s) / D[i], m = { ...p, o, sp }; o += D[i]; return m; });
const toOut = (t) => { for (const m of map) { if (t < m.s) return m.o; if (t <= m.e) return m.o + (t - m.s) / m.sp; } return o; };
const fmt = (x) => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), mi = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2,"0")}:${String(mi).padStart(2,"0")}:${String(s).padStart(2,"0")},${String(ms % 1000).padStart(3,"0")}`; };
const fix = (s) => s.replace(/Whisper ?Flow/gi, "Wispr Flow").replace(/Whisper/gi, "Wispr").replace(/Say ?so/gi, "Sayso").replace(/No-Hands/gi, "No Hands");
let n = 0, srt = "";
for (const s of S) {
  if (!s.text || s.retake_of_later || (s.start >= 344.7 && s.end <= 354.9)) continue;
  const a = toOut(s.start), b = toOut(s.end); if (b - a < 0.3) continue;
  const w = fix(s.text).split(/\s+/), chunks = [];
  for (let i = 0; i < w.length; i += 8) chunks.push(w.slice(i, i + 8).join(" "));
  const per = (b - a) / chunks.length;
  chunks.forEach((c, i) => { srt += `${++n}\n${fmt(a + i * per)} --> ${fmt(a + (i + 1) * per - 0.05)}\n${c}\n\n`; });
}
writeFileSync("video/edit/subs.srt", srt); console.log("cues", n, "total", o.toFixed(1));
