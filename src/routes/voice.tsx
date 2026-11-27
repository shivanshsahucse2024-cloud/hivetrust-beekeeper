import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw, Send, Sparkles, Volume2, MicOff } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSelector } from "@/components/voice/language-selector";
import { MicButton, type VoiceState } from "@/components/voice/mic-button";
import { createRecognition, speak, speechLang, stopSpeaking, type Recognition } from "@/components/voice/speech";
import { useSettings } from "@/lib/settings";
import { sendVoiceTurn } from "@/services/voice";
import { createInspection } from "@/services/hives";
import { resetMockSession } from "@/mocks/voice";
import type { Language, VoiceTurnResponse } from "@/services/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/voice")({
  validateSearch: (s: Record<string, unknown>): { hive?: number } => {
    const n = Number(s["hive"]);
    return Number.isFinite(n) && n > 0 ? { hive: n } : {};
  },
  head: () => ({
    meta: [
      { title: "Voice Assistant — HiveTrust" },
      { name: "description", content: "Log hive inspections by speaking in Hindi, English or Hinglish." },
      { property: "og:title", content: "Voice Assistant — HiveTrust" },
      { property: "og:description", content: "Log hive inspections by speaking in Hindi, English or Hinglish." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoicePage,
});

interface Message { id: number; role: "user" | "assistant"; text: string; draft?: VoiceTurnResponse["draft"]; saved?: boolean }

const examples: Record<Language, string[]> = {
  hinglish: ["Aaj maine hive number 12 inspect kiya. Honey production kam hai.", "Hive 3 mein queen achhi hai, brood strong hai."],
  hi: ["आज मैंने हाइव नंबर 12 का निरीक्षण किया। शहद उत्पादन कम है।", "हाइव 18 में रानी नहीं दिखी।"],
  en: ["I inspected hive 21 today, 9 frames full of brood.", "Hive 18, queen not sighted, wax moth signs."],
};

const greetings: Record<Language, string> = {
  hinglish: "Namaste! Mic dabaiye aur bataiye aaj kaunse hive mein kya dekha.",
  hi: "नमस्ते! माइक दबाइए और बताइए आज किस हाइव में क्या देखा।",
  en: "Namaste! Tap the mic and tell me what you saw in your hives today.",
};

function VoicePage() {
  const { hive } = Route.useSearch();
  const { settings } = useSettings();
  const [language, setLanguage] = useState<Language>(settings.language);
  const [state, setState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [typed, setTyped] = useState(hive ? `Hive ${hive} ` : "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [supported, setSupported] = useState(true);
  const [sessionId, setSessionId] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const nextId = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  useEffect(() => setLanguage(settings.language), [settings.language]);
  useEffect(() => {
    setSupported(createRecognition() !== null);
    setSessionId(crypto.randomUUID());
    resetMockSession();
    return () => { recRef.current?.abort(); stopSpeaking(); };
  }, []);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, interim]);

  const push = (m: Omit<Message, "id">) => setMessages((prev) => [...prev, { ...m, id: nextId.current++ }]);

  const say = (text: string) => {
    if (!settings.autoSpeak) { setState("idle"); return; }
    setState("speaking");
    speak(text, language, settings.speechRate, () => setState("idle"));
  };

  const submit = async (raw: string) => {
    const text = raw.trim();
    if (!text) { setState("idle"); return; }
    push({ role: "user", text });
    setTyped("");
    setState("processing");
    try {
      const res = await sendVoiceTurn({ text, language, sessionId });
      push({ role: "assistant", text: res.reply, ...(res.draft ? { draft: res.draft } : {}) });
      say(res.reply);
    } catch {
      push({ role: "assistant", text: "Sorry, I couldn't reach the server. Please try again." });
      setState("idle");
    }
  };

  const startListening = () => {
    const rec = createRecognition();
    if (!rec) { setSupported(false); return; }
    stopSpeaking();
    rec.lang = speechLang[language];
    rec.interimResults = true;
    rec.continuous = false;
    finalRef.current = "";
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r) continue;
        if (r.isFinal) finalRef.current += r[0].transcript + " ";
        else live += r[0].transcript;
      }
      setInterim((finalRef.current + live).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed") toast.error("Microphone permission denied. You can type instead.");
      else if (e.error !== "no-speech" && e.error !== "aborted") toast.error("Couldn't hear clearly. Please try again.");
    };
    rec.onend = () => {
      const heard = finalRef.current.trim();
      setInterim("");
      recRef.current = null;
      if (heard) void submit(heard);
      else setState("idle");
    };
    recRef.current = rec;
    setState("listening");
    rec.start();
  };

  const onMic = () => {
    if (state === "listening") recRef.current?.stop();
    else if (state === "speaking") { stopSpeaking(); setState("idle"); }
    else if (state === "idle") startListening();
  };

  const save = useMutation({
    mutationFn: (m: Message) => {
      if (!m.draft || m.saved) throw new Error("No unsaved inspection to confirm.");
      return createInspection({ date: new Date().toISOString().slice(0, 10), hiveId: m.draft.hiveId, observations: m.draft.observations, status: m.draft.status, source: "voice" });
    },
    onSuccess: async (rec, m) => {
      setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, saved: true } : x)));
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["inspections"] }),
        qc.invalidateQueries({ queryKey: ["hives"] }),
        qc.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      resetMockSession();
      const done = language === "en" ? `Saved. Inspection for ${rec.hiveId} is recorded.` : language === "hi" ? `सेव हो गया। ${rec.hiveId} का निरीक्षण दर्ज हो गया।` : `Save ho gaya. ${rec.hiveId} ka inspection record ho gaya.`;
      push({ role: "assistant", text: done });
      toast.success(`Inspection saved for ${rec.hiveId}`);
      say(done);
    },
    onError: () => toast.error("Couldn't save the inspection. Please try again."),
  });

  const retry = (m: Message) => {
    setMessages((prev) => prev.map((x) => { if (x.id !== m.id) return x; const { draft: _omit, ...rest } = x; return rest; }));
    resetMockSession();
    const again = language === "en" ? "No problem, let's start again. Please tell me the hive number and what you saw." : language === "hi" ? "कोई बात नहीं, फिर से शुरू करते हैं। हाइव नंबर और अवलोकन बताइए।" : "Koi baat nahi, phir se shuru karte hain. Hive number aur observation bataiye.";
    push({ role: "assistant", text: again });
    say(again);
  };

  const lastDraftId = [...messages].reverse().find((m) => m.draft && !m.saved)?.id;
  const busy = state === "processing" || save.isPending;

  return (
    <>
      <PageHeader title="Voice Assistant" subtitle="Speak naturally — Hindi, English or Hinglish" />
      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <section className="flex flex-col items-center gap-6 rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <LanguageSelector value={language} onChange={setLanguage} disabled={state !== "idle"} />
          <MicButton state={state} onClick={onMic} disabled={!supported} />
          {!supported && (
            <p className="flex items-center gap-2 rounded-xl bg-honey-soft px-3 py-2 text-center text-xs text-accent-foreground">
              <MicOff className="size-4 shrink-0" /> Voice input isn't supported in this browser. Type below instead (Chrome works best).
            </p>
          )}
          <div className="min-h-20 w-full rounded-2xl border border-dashed bg-background p-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live transcript</p>
            <p className={cn("text-sm", interim ? "text-foreground" : "text-muted-foreground")}>
              {interim || (state === "listening" ? "Boliye, main sun raha hoon…" : "Your words will appear here as you speak.")}
            </p>
          </div>
          <div className="w-full">
            <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-muted-foreground"><Sparkles className="size-3.5" /> Try saying</p>
            <div className="flex flex-col gap-2">
              {examples[language].map((ex) => (
                <button key={ex} type="button" disabled={busy || state !== "idle"} onClick={() => void submit(ex)}
                  className="rounded-xl bg-secondary px-3 py-2 text-left text-sm transition-colors hover:bg-honey-soft disabled:opacity-50">
                  “{ex}”
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-[560px] flex-col rounded-3xl border bg-card shadow-soft">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <h2 className="font-display text-lg font-semibold">Conversation</h2>
            <Button variant="ghost" size="sm" disabled={messages.length === 0 || busy}
              onClick={() => { setMessages([]); resetMockSession(); stopSpeaking(); setState("idle"); }}>
              <RotateCcw className="size-4" /> New conversation
            </Button>
          </div>
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5" style={{ maxHeight: 520 }}>
            <Bubble role="assistant" text={greetings[language]} onReplay={() => speak(greetings[language], language, settings.speechRate)} />
            {messages.map((m) => (
              <div key={m.id}>
                <Bubble role={m.role} text={m.text} onReplay={() => speak(m.text, language, settings.speechRate)} />
                {m.draft && (
                  <div className="ml-11 mt-2 max-w-md rounded-2xl border border-honey/50 bg-honey-soft p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground">Draft inspection · {m.draft.hiveId}</p>
                      <StatusBadge status={m.draft.status} />
                    </div>
                    <p className="mt-2 text-sm">{m.draft.observations}</p>
                    {m.saved ? (
                      <p className="mt-3 flex items-center gap-1 text-sm font-medium text-success"><Check className="size-4" /> Saved to inspection history</p>
                    ) : m.id === lastDraftId ? (
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" disabled={busy} onClick={() => save.mutate(m)}><Check className="size-4" /> Confirm & save</Button>
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => retry(m)}><RotateCcw className="size-4" /> Retry</Button>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-muted-foreground">Updated in a later message</p>
                    )}
                  </div>
                )}
              </div>
            ))}
            {state === "processing" && <p className="ml-11 text-sm text-muted-foreground">Assistant is thinking…</p>}
          </div>
          <form className="flex gap-2 border-t p-4" onSubmit={(e) => { e.preventDefault(); void submit(typed); }}>
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type your message…" aria-label="Message" disabled={busy || state === "listening"} />
            <Button type="submit" disabled={!typed.trim() || busy || state === "listening"}><Send className="size-4" /> Send</Button>
          </form>
        </section>
      </div>
    </>
  );
}

function Bubble({ role, text, onReplay }: { role: "user" | "assistant"; text: string; onReplay: () => void }) {
  const isUser = role === "user";
  return (
    <div className={cn("flex items-end gap-2", isUser && "flex-row-reverse")}>
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold", isUser ? "bg-secondary text-secondary-foreground" : "bg-forest-gradient text-primary-foreground")}>
        {isUser ? "You" : "🐝"}
      </span>
      <div className={cn("group max-w-[80%] rounded-2xl px-4 py-2.5 text-sm", isUser ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-secondary text-secondary-foreground")}>
        <p>{text}</p>
        {!isUser && (
          <button type="button" onClick={onReplay} className="mt-1 inline-flex items-center gap-1 text-xs opacity-70 hover:opacity-100" aria-label="Play reply aloud">
            <Volume2 className="size-3" /> Listen
          </button>
        )}
      </div>
    </div>
  );
}
