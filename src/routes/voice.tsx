
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  MicOff,
  Activity,
  Headphones,
  Leaf,
  ShieldCheck,
  Mic,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSelector } from "@/components/voice/language-selector";
import type { VoiceState } from "@/components/voice/mic-button";
import {
  createRecognition,
  speak,
  speechLang,
  stopSpeaking,
  type Recognition,
} from "@/components/voice/speech";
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
      {
        name: "description",
        content:
          "Log hive inspections by speaking in Hindi, English or Hinglish.",
      },
      { property: "og:title", content: "Voice Assistant — HiveTrust" },
      {
        property: "og:description",
        content:
          "Log hive inspections by speaking in Hindi, English or Hinglish.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoicePage,
});

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  draft?: VoiceTurnResponse["draft"];
  saved?: boolean;
}

const examples: Record<Language, string[]> = {
  hinglish: [
    "Aaj maine hive number 12 inspect kiya. Honey production kam hai.",
    "Hive 3 mein queen achhi hai, brood strong hai.",
  ],
  hi: [
    "आज मैंने हाइव नंबर 12 का निरीक्षण किया। शहद उत्पादन कम है।",
    "हाइव 18 में रानी नहीं दिखी।",
  ],
  en: [
    "I inspected hive 21 today, 9 frames full of brood.",
    "Hive 18, queen not sighted, wax moth signs.",
  ],
};

const greetings: Record<Language, string> = {
  hinglish:
    "Namaste! Mic dabaiye aur bataiye aaj kaunse hive mein kya dekha.",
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

    return () => {
      recRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, interim]);

  const push = (m: Omit<Message, "id">) =>
    setMessages((prev) => [...prev, { ...m, id: nextId.current++ }]);

  const say = (text: string) => {
    if (!settings.autoSpeak) {
      setState("idle");
      return;
    }

    setState("speaking");
    speak(text, language, settings.speechRate, () => setState("idle"));
  };

  const submit = async (raw: string) => {
    const text = raw.trim();

    if (!text) {
      setState("idle");
      return;
    }

    push({ role: "user", text });
    setTyped("");
    setState("processing");

    try {
      const res = await sendVoiceTurn({ text, language, sessionId });

      push({
        role: "assistant",
        text: res.reply,
        ...(res.draft ? { draft: res.draft } : {}),
      });

      say(res.reply);
    } catch {
      push({
        role: "assistant",
        text: "Sorry, I couldn't reach the server. Please try again.",
      });
      setState("idle");
    }
  };

  const startListening = () => {
    const rec = createRecognition();

    if (!rec) {
      setSupported(false);
      return;
    }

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

        if (r.isFinal) {
          finalRef.current += r[0].transcript + " ";
        } else {
          live += r[0].transcript;
        }
      }

      setInterim((finalRef.current + live).trim());
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed") {
        toast.error(
          "Microphone permission denied. You can type instead.",
        );
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        toast.error("Couldn't hear clearly. Please try again.");
      }
    };

    rec.onend = () => {
      const heard = finalRef.current.trim();
      setInterim("");
      recRef.current = null;

      if (heard) {
        void submit(heard);
      } else {
        setState("idle");
      }
    };

    recRef.current = rec;
    setState("listening");
    rec.start();
  };

  const onMic = () => {
    if (state === "listening") {
      recRef.current?.stop();
    } else if (state === "speaking") {
      stopSpeaking();
      setState("idle");
    } else if (state === "idle") {
      startListening();
    }
  };

  const save = useMutation({
    mutationFn: (m: Message) => {
      if (!m.draft || m.saved) {
        throw new Error("No unsaved inspection to confirm.");
      }

      return createInspection({
        date: new Date().toISOString().slice(0, 10),
        hiveId: m.draft.hiveId,
        observations: m.draft.observations,
        status: m.draft.status,
        source: "voice",
      });
    },

    onSuccess: async (rec, m) => {
      setMessages((prev) =>
        prev.map((x) =>
          x.id === m.id ? { ...x, saved: true } : x,
        ),
      );

      await Promise.all([
        qc.invalidateQueries({ queryKey: ["inspections"] }),
        qc.invalidateQueries({ queryKey: ["hives"] }),
        qc.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);

      resetMockSession();

      const done =
        language === "en"
          ? `Saved. Inspection for ${rec.hiveId} is recorded.`
          : language === "hi"
            ? `सेव हो गया। ${rec.hiveId} का निरीक्षण दर्ज हो गया।`
            : `Save ho gaya. ${rec.hiveId} ka inspection record ho gaya.`;

      push({ role: "assistant", text: done });
      toast.success(`Inspection saved for ${rec.hiveId}`);
      say(done);
    },

    onError: () =>
      toast.error("Couldn't save the inspection. Please try again."),
  });

  const retry = (m: Message) => {
    setMessages((prev) =>
      prev.map((x) => {
        if (x.id !== m.id) return x;
        const { draft: _omit, ...rest } = x;
        return rest;
      }),
    );

    resetMockSession();

    const again =
      language === "en"
        ? "No problem, let's start again. Please tell me the hive number and what you saw."
        : language === "hi"
          ? "कोई बात नहीं, फिर से शुरू करते हैं। हाइव नंबर और अवलोकन बताइए।"
          : "Koi baat nahi, phir se shuru karte hain. Hive number aur observation bataiye.";

    push({ role: "assistant", text: again });
    say(again);
  };

  const lastDraftId = [...messages]
    .reverse()
    .find((m) => m.draft && !m.saved)?.id;

  const busy = state === "processing" || save.isPending;

  const stateLabel =
    state === "listening"
      ? "Listening"
      : state === "processing"
        ? "Processing"
        : state === "speaking"
          ? "Speaking"
          : "Ready";

  return (
    <>
      <PageHeader
        title="Voice Assistant"
        subtitle="Your intelligent companion for healthier, more productive hives."
      />

      {/* Hero banner */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-[#244B35] p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-8 size-44 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <Sparkles className="size-3.5 text-[#F2C66D]" />
              AI-POWERED BEEKEEPING ASSISTANT
            </div>

            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Your apiary. Your voice. Smarter decisions.
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/75">
              Record hive observations naturally, understand colony
              conditions and turn conversations into inspection records.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-[#F2C66D] text-[#244B35]">
              <Headphones className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Voice enabled</p>
              <p className="text-xs text-white/65">
                Hindi · English · Hinglish
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main workspace */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.5fr)]">
        {/* Voice studio */}
        <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Voice studio
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Speak naturally to get started
              </p>
            </div>

            <span className="flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
              <span
                className={cn(
                  "size-2 rounded-full",
                  state === "listening"
                    ? "animate-pulse bg-red-500"
                    : state === "processing"
                      ? "bg-amber-500"
                      : "bg-green-600",
                )}
              />
              {stateLabel}
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <div className="rounded-2xl bg-secondary/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">
                  CONVERSATION LANGUAGE
                </p>
                <span className="text-xs text-muted-foreground">
                  Select language
                </span>
              </div>

              <LanguageSelector
                value={language}
                onChange={setLanguage}
                disabled={state !== "idle"}
              />
            </div>

            {/* Microphone */}
            <div className="my-7 flex flex-col items-center text-center">
              <div
                className={cn(
                  "relative grid size-44 place-items-center rounded-full bg-[#DCE9D9]/60",
                  state === "listening" && "ring-4 ring-green-600/15",
                )}
              >
                {state === "listening" && (
                  <>
                    <div className="absolute inset-0 animate-ping rounded-full border border-green-600/30" />
                    <div className="absolute inset-3 rounded-full border border-green-600/20" />
                  </>
                )}

                <button
                  type="button"
                  onClick={onMic}
                  disabled={!supported || busy}
                  aria-label={
                    state === "listening"
                      ? "Stop listening"
                      : state === "speaking"
                        ? "Stop assistant speech"
                        : "Start voice input"
                  }
                  className={cn(
                    "relative grid size-20 place-items-center rounded-full bg-[#244B35] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#244B35]/25 disabled:cursor-not-allowed disabled:opacity-50",
                    state === "listening" && "animate-pulse",
                  )}
                >
                  {state === "speaking" ? (
                    <Headphones className="size-8" />
                  ) : state === "listening" ? (
                    <MicOff className="size-8" />
                  ) : (
                    <Mic className="size-8" />
                  )}
                </button>
              </div>

              <h3 className="mt-4 font-display text-lg font-semibold leading-tight">
                {state === "listening"
                  ? "I'm listening..."
                  : state === "processing"
                    ? "Analysing your observation..."
                    : state === "speaking"
                      ? "HiveTrust is speaking"
                      : "Talk to your apiary"}
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {state === "listening"
                  ? "Speak clearly. Your words will appear below."
                  : state === "processing"
                    ? "Understanding your message and preparing a response."
                    : state === "speaking"
                      ? "Listen to the assistant's response."
                      : "Tap the microphone and describe what you observe in your hives."}
              </p>

              {!supported && (
                <p className="mt-3 flex items-center gap-2 rounded-xl bg-honey-soft px-3 py-2 text-xs text-accent-foreground">
                  <MicOff className="size-4 shrink-0" />
                  Voice input isn't supported here. You can type instead.
                </p>
              )}
            </div>

            {/* Live transcript */}
            <div className="rounded-2xl border border-dashed bg-background p-4">
              <div className="mb-2 flex items-center gap-2">
                <Activity className="size-4 text-primary" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Live transcript
                </p>
              </div>

              <p
                className={cn(
                  "min-h-10 text-sm leading-relaxed",
                  interim ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {interim ||
                  (state === "listening"
                    ? "Listening for your observation..."
                    : "Your spoken words will appear here.")}
              </p>
            </div>

            {/* Quick examples */}
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  Try these commands
                </h3>
                <Sparkles className="size-4 text-amber-500" />
              </div>

              <div className="space-y-2">
                {examples[language].map((ex, index) => (
                  <button
                    key={ex}
                    type="button"
                    disabled={busy || state !== "idle"}
                    onClick={() => void submit(ex)}
                    className="flex w-full items-start gap-3 rounded-xl border bg-background p-3 text-left text-sm transition-all hover:border-primary/40 hover:bg-secondary disabled:opacity-50"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-honey-soft text-xs font-semibold text-accent-foreground">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{ex}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Conversation */}
        <section className="flex min-h-[650px] flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-2xl bg-[#DCE9D9] text-[#244B35]">
                <Leaf className="size-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold">
                  AI conversation
                </h2>
                <p className="text-xs text-muted-foreground">
                  Your beekeeping assistant
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={messages.length === 0 || busy}
              onClick={() => {
                setMessages([]);
                resetMockSession();
                stopSpeaking();
                setState("idle");
              }}
            >
              <RotateCcw className="size-3.5" />
              New conversation
            </Button>
          </div>

          {/* Conversation messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-5 overflow-y-auto bg-secondary/15 p-5 sm:p-6"
            style={{ maxHeight: 620, minHeight: 420 }}
          >
            {messages.length === 0 && (
              <div className="flex min-h-[330px] flex-col items-center justify-center px-4 text-center">
                <div className="grid size-20 place-items-center rounded-3xl bg-[#DCE9D9] text-[#244B35]">
                  <Sparkles className="size-9" />
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold">
                  How can I help your hives today?
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Tell me about honey production, queen health, brood
                  patterns or any unusual activity in your colonies.
                </p>

                <div className="mt-6 grid w-full max-w-md gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border bg-card p-3 text-left">
                    <Mic className="mb-2 size-4 text-primary" />
                    <p className="text-sm font-semibold">
                      Log observations
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Record what you see in a hive.
                    </p>
                  </div>

                  <div className="rounded-xl border bg-card p-3 text-left">
                    <ShieldCheck className="mb-2 size-4 text-primary" />
                    <p className="text-sm font-semibold">Get guidance</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Discuss colony health concerns.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <Bubble
              role="assistant"
              text={greetings[language]}
              onReplay={() =>
                speak(greetings[language], language, settings.speechRate)
              }
            />

            {messages.map((m) => (
              <div key={m.id}>
                <Bubble
                  role={m.role}
                  text={m.text}
                  onReplay={() =>
                    speak(m.text, language, settings.speechRate)
                  }
                />

                {m.draft && (
                  <div className="ml-11 mt-3 max-w-lg overflow-hidden rounded-2xl border border-[#E5C77D] bg-card shadow-soft">
                    <div className="flex items-center justify-between gap-2 bg-honey-soft px-4 py-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                          Inspection draft
                        </p>
                        <p className="mt-1 font-display text-lg font-bold">
                          {m.draft.hiveId}
                        </p>
                      </div>
                      <StatusBadge status={m.draft.status} />
                    </div>

                    <div className="p-4">
                      <p className="text-xs font-semibold text-muted-foreground">
                        OBSERVATIONS
                      </p>
                      <p className="mt-2 text-sm leading-relaxed">
                        {m.draft.observations}
                      </p>

                      {m.saved ? (
                        <p className="mt-4 flex items-center gap-2 rounded-xl bg-secondary p-3 text-sm font-medium text-primary">
                          <Check className="size-4" />
                          Saved to inspection history
                        </p>
                      ) : m.id === lastDraftId ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => save.mutate(m)}
                          >
                            <Check className="size-4" />
                            Confirm & save
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => retry(m)}
                          >
                            <RotateCcw className="size-4" />
                            Retry
                          </Button>
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-muted-foreground">
                          Updated in a later message
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {state === "processing" && (
              <div className="ml-11 flex items-center gap-3 rounded-xl border bg-card p-3 text-sm text-muted-foreground">
                <span className="size-2 animate-pulse rounded-full bg-primary" />
                HiveTrust is analysing your message...
              </div>
            )}
          </div>

          {/* Message input */}
          <form
            className="border-t bg-card p-4 sm:p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(typed);
            }}
          >
            <div className="flex gap-2">
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Ask about a hive or describe an observation..."
                aria-label="Message"
                disabled={busy || state === "listening"}
                className="h-11 bg-background"
              />

              <Button
                type="submit"
                disabled={!typed.trim() || busy || state === "listening"}
                className="h-11 px-4"
              >
                <Send className="size-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>

            <p className="mt-2 text-center text-xs text-muted-foreground">
              HiveTrust can help organize observations and suggest checks.
              Always verify important colony health decisions.
            </p>
          </form>
        </section>
      </div>
    </>
  );
}

function Bubble({
  role,
  text,
  onReplay,
}: {
  role: "user" | "assistant";
  text: string;
  onReplay: () => void;
}) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex items-end gap-2",
        isUser && "flex-row-reverse",
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
          isUser
            ? "bg-secondary text-secondary-foreground"
            : "bg-forest-gradient text-primary-foreground",
        )}
      >
        {isUser ? "You" : "🐝"}
      </span>

      <div
        className={cn(
          "group max-w-[85%] rounded-2xl px-4 py-3 text-sm",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm border bg-card text-secondary-foreground shadow-sm",
        )}
      >
        <p className="leading-relaxed">{text}</p>

        {!isUser && (
          <button
            type="button"
            onClick={onReplay}
            className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Play reply aloud"
          >
            <Volume2 className="size-3" />
            Listen
          </button>
        )}
      </div>
    </div>
  );
}
