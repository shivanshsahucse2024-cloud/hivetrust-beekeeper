import type { Language } from "@/services/types";
import { cn } from "@/lib/utils";

const options: { value: Language; label: string; native: string }[] = [
  { value: "hi", label: "Hindi", native: "हिंदी" },
  { value: "en", label: "English", native: "English" },
  { value: "hinglish", label: "Hinglish", native: "Hinglish" },
];

export function LanguageSelector({ value, onChange, disabled }: { value: Language; onChange: (l: Language) => void; disabled?: boolean }) {
  return (
    <div role="radiogroup" aria-label="Language" className="inline-flex rounded-full border bg-secondary p-1">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} disabled={disabled} onClick={() => onChange(o.value)}
          className={cn("rounded-full px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50", value === o.value ? "bg-primary text-primary-foreground shadow-sm" : "text-secondary-foreground hover:bg-card")}>
          {o.native}
        </button>
      ))}
    </div>
  );
}
