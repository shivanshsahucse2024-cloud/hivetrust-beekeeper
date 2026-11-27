import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/page-header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/voice/language-selector";
import { useSettings } from "@/lib/settings";
import { API_BASE_URL, USE_MOCK } from "@/services/config";
import { speak } from "@/components/voice/speech";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — HiveTrust" },
      { name: "description", content: "Language, voice and connection preferences." },
      { property: "og:title", content: "Settings — HiveTrust" },
      { property: "og:description", content: "Language, voice and connection preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, update } = useSettings();
  return (
    <>
      <PageHeader title="Settings" subtitle="Saved on this device" />
      <div className="grid max-w-2xl gap-6">
        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Profile</h2>
          <div className="space-y-2">
            <Label htmlFor="name">Your name</Label>
            <Input id="name" value={settings.name} onChange={(e) => update({ name: e.target.value })} />
          </div>
        </section>
        <section className="space-y-5 rounded-2xl border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Voice</h2>
          <div className="space-y-2">
            <Label>Default language</Label>
            <LanguageSelector value={settings.language} onChange={(language) => update({ language })} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div><Label htmlFor="autospeak">Speak replies aloud</Label><p className="text-xs text-muted-foreground">The assistant reads its answers using your browser's voice.</p></div>
            <Switch id="autospeak" checked={settings.autoSpeak} onCheckedChange={(autoSpeak) => update({ autoSpeak })} />
          </div>
          <div className="space-y-3">
            <Label>Speech speed: {settings.speechRate.toFixed(1)}×</Label>
            <Slider min={0.6} max={1.4} step={0.1} value={[settings.speechRate]} onValueChange={(v) => update({ speechRate: v[0] ?? 1 })} />
            <Button variant="outline" size="sm" onClick={() => speak("Namaste! Main HiveTrust assistant hoon.", settings.language, settings.speechRate)}>Test voice</Button>
          </div>
        </section>
        <section className="space-y-2 rounded-2xl border bg-card p-6 text-sm shadow-soft">
          <h2 className="font-display text-lg font-semibold">Connection</h2>
          <p>Data source: <span className="font-medium">{USE_MOCK ? "Demo data" : "Live server"}</span></p>
          <p className="text-muted-foreground">Server address: {API_BASE_URL}</p>
          <Button variant="ghost" size="sm" className="px-0" onClick={() => { update({ name: "Ramesh Kumar", language: "hinglish", autoSpeak: true, speechRate: 1 }); toast.success("Settings reset"); }}>Reset settings</Button>
        </section>
      </div>
    </>
  );
}
