// Rule-based extraction. Swap `extractAgreement` for an AI/NLU service later; keep the return shape.
const DEVANAGARI = "०१२३४५६७८९";
const UNITS: Record<string, number> = {
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, che: 6, saat: 7, aath: 8, nau: 9, das: 10,
  bees: 20, tees: 30, chalis: 40, chaalis: 40, pachas: 50, pachaas: 50, saath: 60, sattar: 70, assi: 80, nabbe: 90,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, thirty: 30,
  forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10, बीस: 20, तीस: 30, चालीस: 40, पचास: 50,
};
const MULT: Record<string, number> = { sau: 100, so: 100, hundred: 100, सौ: 100, hazaar: 1000, hazar: 1000, thousand: 1000, हज़ार: 1000, हजार: 1000 };
const CURRENCY = /(₹|rs\.?|rupees?|rupaye|rupaiye|rupay|रुपये|रुपए|रुपया)/i;

export function normalizeDigits(s: string) {
  return s.replace(/[०-९]/g, (d) => String(DEVANAGARI.indexOf(d)));
}

function wordsToNumber(words: string[]): number | null {
  let total = 0, cur = 0, seen = false;
  for (const w of words) {
    const u = UNITS[w];
    const m = MULT[w];
    if (u !== undefined) { cur += u; seen = true; }
    else if (m !== undefined) { cur = (cur || 1) * m; if (m >= 1000) { total += cur; cur = 0; } seen = true; }
    else if (seen) break;
  }
  return seen ? total + cur : null;
}

export function extractAmount(text: string): number | null {
  const t = normalizeDigits(text).toLowerCase().replace(/,(?=\d{3})/g, "");
  const nums = [...t.matchAll(/₹?\s*(\d+(?:\.\d+)?)/g)];
  if (nums.length) {
    const withCur = nums.find((m) => {
      const after = t.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 10);
      return m[0].includes("₹") || CURRENCY.test(after);
    });
    const pick = withCur ?? nums[nums.length - 1];
    return pick ? Math.round(Number(pick[1])) : null;
  }
  const words = t.split(/[^\p{L}]+/u).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const n = wordsToNumber(words.slice(i));
    if (n) return n;
  }
  return null;
}

export function extractDescription(text: string): string {
  let d = normalizeDigits(text).split(/[,।.]|\b(labour|labor|charge|charges|price|kharcha|lagega|lagenge|ka rate)\b/i)[0] ?? text;
  d = d.replace(/₹?\s*\d+.*$/, "")
    .replace(/\b(karna|karni|karne|karwana)\s+(hai|hoga|padega|hain)\b/gi, "")
    .replace(/\b(bhi|aur|also)\s*$/i, "")
    .replace(/(करना|करनी)\s+(है|होगा|पड़ेगा)/g, "")
    .trim()
    .replace(/\s+(ke liye|ke|ka|ki|के लिए|के|का|की)$/i, "")
    .trim();
  if (!d) return text.trim();
  return d.charAt(0).toUpperCase() + d.slice(1);
}

const MATERIAL = "(?:material|materials|samaan|saman|saamaan|सामान|parts)";
const MAT_AFTER = new RegExp(`${MATERIAL}\\s*(?:ka|ke|ki|का|के|की|charge|cost)?\\s*(?:₹|rs\\.?)?\\s*(\\d+)\\s*(?:rupees?|rupaye|rupay|रुपये|रुपए)?`, "i");
const MAT_BEFORE = new RegExp(`(?:₹|rs\\.?)?\\s*(\\d+)\\s*(?:rupees?|rupaye|rupay|रुपये|रुपए)?\\s*(?:ka|ke|ki|का|के|की)?\\s*${MATERIAL}`, "i");

/** Material charge only when the speaker explicitly says material/samaan next to an amount. Never guessed. */
export function extractMaterial(text: string): { amount: number | null; rest: string } {
  const t = normalizeDigits(text).replace(/,(?=\d{3})/g, "");
  const m = t.match(MAT_AFTER) ?? t.match(MAT_BEFORE);
  if (!m || m.index === undefined) return { amount: null, rest: text };
  return { amount: Number(m[1]), rest: (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).trim() };
}

export function extractAgreement(text: string) {
  const mat = extractMaterial(text);
  return { description: extractDescription(mat.rest), amount: extractAmount(mat.rest), material: mat.amount, currency: "INR" as const };
}

export type Decision = "approve" | "reject";
export function parseDecision(text: string): Decision | null {
  const t = text.toLowerCase();
  if (/(nahi|nahin|nai\b|\bno\b|reject|mana|mat karo|नहीं|नही|मना)/.test(t)) return "reject";
  if (/(haan|\bha\b|\bhaa\b|yes|approve|theek|thik|manzoor|\bok\b|okay|karo|हाँ|हां|ठीक|मंज़ूर|मंजूर)/.test(t)) return "approve";
  return null;
}

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
