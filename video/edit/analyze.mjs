import { GoogleGenAI } from "@google/genai";
import { writeFileSync } from "node:fs";
process.loadEnvFile(".env.local");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
let f = await ai.files.upload({ file: "video/edit/small.mp4", config: { mimeType: "video/mp4" } });
while (f.state === "PROCESSING") { await new Promise(r => setTimeout(r, 3000)); f = await ai.files.get({ name: f.name }); }
const prompt = `This is a raw screen recording (6:05) of a product demo of "Sayso", a voice-first email app, narrated by the creator. It contains retakes: when a line or section is repeated, the LATER take is the good one.
Return JSON only: {"segments":[{"start":sec,"end":sec,"text":"verbatim speech","screen":"short description of what's on screen","retake_of_later":bool}]}
- One segment per spoken sentence/phrase, timestamps in seconds (decimals) as precise as possible.
- Also include segments with no speech where something important happens on screen (text "" ), e.g. waiting, Google sign-in / Gmail connect flow, loading.
- retake_of_later=true if this content is redone later (so it should be dropped).
- Cover the whole video.`;
for (const model of ["gemini-3.5-flash", "gemini-3.5-flash-lite"]) {
  try {
    const r = await ai.models.generateContent({ model, contents: [{ role: "user", parts: [{ fileData: { fileUri: f.uri, mimeType: "video/mp4" } }, { text: prompt }] }], config: { responseMimeType: "application/json" } });
    writeFileSync("video/edit/analysis.json", r.text); console.log("ok", model); break;
  } catch (e) { console.log(model, String(e).slice(0, 200)); }
}
