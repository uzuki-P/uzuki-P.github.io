import { data } from "/home/uzuki_p/projects/_sandbox/tabquest-v2/e2e/support/api"
const MAP: [RegExp, string][] = [
  [/^Kopi NAKAMA BREW - S[ek]+ip$/i, "Kopi Senja"],
  [/^Nakama sekip$/i, "Mie Ayam Pakde"],
  [/^Nakama test$/i, "Sate Padang Ajo"],
  [/^Nakama$/i, "Martabak Bangka"],
  [/^Kopi Petik$/i, "Ayam Penyet Ria"],
]
const fix = (s: string) => { for (const [re, to] of MAP) if (re.test(s)) return to; return s.replace(/Kopi NAKAMA BREW - S[ek]+ip/gi, "Kopi Senja").replace(/Nakama( test| sekip)?/gi, "Martabak Bangka") }
function walk(o: any) { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === "string") o[k] = fix(v); else if (v && typeof v === "object") walk(v) } }
walk(data)
export {}
