import { Loader2, Mic, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";

const labels: Record<VoiceState, string> = {
  idle: "Tap to speak",
  listening: "Listening… tap to stop",
  processing: "Processing…",
  speaking: "Speaking… tap to stop",
};

export function MicButton({ state, onClick, disabled }: { state: VoiceState; onClick: () => void; disabled?: boolean }) {
  const Icon = state === "listening" ? Square : state === "processing" ? Loader2 : state === "speaking" ? Volume2 : Mic;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative grid size-44 place-items-center">
        {(state === "listening" || state === "speaking") && (
          <>
            <span className="absolute inset-6 rounded-full bg-honey animate-pulse-ring" />
            <span className="absolute inset-6 rounded-full bg-honey animate-pulse-ring [animation-delay:0.8s]" />
          </>
        )}
        <button type="button" onClick={onClick} disabled={disabled || state === "processing"} aria-label={labels[state]}
          className={cn(
            "relative grid size-32 place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60",
            state === "idle" ? "bg-forest-gradient text-primary-foreground shadow-soft" : "bg-honey-gradient text-accent-foreground shadow-honey",
          )}>
          <Icon className={cn("size-12", state === "processing" && "animate-spin")} />
        </button>
      </div>
      <div className="flex h-6 items-center gap-1" aria-hidden>
        {state === "listening" || state === "speaking"
          ? Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="h-6 w-1 rounded-full bg-honey animate-wave" style={{ animationDelay: `${i * 0.12}s` }} />
            ))
          : null}
      </div>
      <p className="text-sm font-medium text-muted-foreground" aria-live="polite">{labels[state]}</p>
    </div>
  );
}
