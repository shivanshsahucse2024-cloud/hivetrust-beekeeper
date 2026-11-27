// MOCK assistant logic. The real FastAPI + Gemini backend replaces this via services/voice.ts.
import type { HiveStatus, Language, VoiceTurnRequest, VoiceTurnResponse } from "@/services/types";

const hindiDigits: Record<string, string> = { "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9" };

export function extractHiveNumber(text: string): number | null {
  const norm = text.replace(/[०-९]/g, (d) => hindiDigits[d] ?? d);
  const m = norm.match(/(?:hive|हाइव|छत्ता|chhatta|box)\s*(?:number|no\.?|नंबर|#)?\s*(\d{1,3})/i) ?? norm.match(/(\d{1,3})/);
  return m?.[1] ? Number(m[1]) : null;
}

export function detectStatus(text: string): HiveStatus {
  const t = text.toLowerCase();
  if (/(queen nahi|no queen|queenless|रानी नहीं|moth|disease|bimari|बीमार|mar gay)/.test(t)) return "critical";
  if (/(kam|कम|low|less|weak|kamzor|कमजोर|mites|aggressive|gussa)/.test(t)) return "attention";
  return "healthy";
}

const replies: Record<Language, { draft: (h: number) => string; ask: string; thanks: string; greet: string }> = {
  hinglish: {
    draft: (h) => `Hive ${h} ka inspection record update karne ke liye taiyar hai. Kya aap koi aur observation add karna chahenge?`,
    ask: "Kaunse hive ki baat kar rahe hain? Hive number bataiye.",
    thanks: "Theek hai, note kar liya. Confirm dabaiye to save ho jayega.",
    greet: "Namaste! Aap hive inspection ke baare mein bata sakte hain, jaise 'Hive 12 inspect kiya'.",
  },
  hi: {
    draft: (h) => `हाइव ${h} का निरीक्षण रिकॉर्ड अपडेट करने के लिए तैयार है। क्या आप कोई और अवलोकन जोड़ना चाहेंगे?`,
    ask: "किस हाइव की बात कर रहे हैं? कृपया हाइव नंबर बताइए।",
    thanks: "ठीक है, नोट कर लिया। सेव करने के लिए पुष्टि करें दबाइए।",
    greet: "नमस्ते! आप हाइव निरीक्षण के बारे में बता सकते हैं, जैसे 'हाइव 12 का निरीक्षण किया'।",
  },
  en: {
    draft: (h) => `The inspection record for Hive ${h} is ready to update. Would you like to add any other observation?`,
    ask: "Which hive are you talking about? Please tell me the hive number.",
    thanks: "Got it, noted. Press Confirm to save the record.",
    greet: "Hello! Tell me about a hive inspection, for example 'I inspected hive 12 today'.",
  },
};

let lastHive: number | null = null;
let notes: string[] = [];

export function resetMockSession() {
  lastHive = null;
  notes = [];
}

export function mockVoiceReply({ text, language }: VoiceTurnRequest): VoiceTurnResponse {
  const r = replies[language];
  const n = extractHiveNumber(text);
  if (/^(hi|hello|namaste|नमस्ते)\b/i.test(text.trim()) && n === null) return { reply: r.greet };
  if (n !== null) {
    lastHive = n;
    notes = [text];
  } else if (lastHive !== null) {
    notes.push(text);
  } else {
    return { reply: r.ask };
  }
  const all = notes.join(" ");
  return {
    reply: n !== null ? r.draft(lastHive) : r.thanks,
    draft: { hiveId: `H-${String(lastHive).padStart(2, "0")}`, observations: notes.join(" · "), status: detectStatus(all) },
  };
}
