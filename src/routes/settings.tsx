
import { createFileRoute, useRouter } from "@tanstack/react-router";
import {
  UserRound,
  Mic,
  Volume2,
  SlidersHorizontal,
  Server,
  ShieldCheck,
  RotateCcw,
  Wifi,
} from "lucide-react";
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
import { useAuth } from "@/lib/auth/AuthProvider";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — HiveTrust" },
      {
        name: "description",
        content: "Language, voice and connection preferences.",
      },
      { property: "og:title", content: "Settings — HiveTrust" },
      {
        property: "og:description",
        content: "Language, voice and connection preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, update } = useSettings();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const resetSettings = () => {
    update({
      name: (user?.user_metadata?.["full_name"] as string | undefined) ?? "",
      language: "hinglish",
      autoSpeak: true,
      speechRate: 1,
    });

    toast.success("Settings reset");
  };

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, voice preferences and connection."
      />

      {/* Hero */}
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-[#244B35] p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-8 size-44 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <SlidersHorizontal className="size-3.5 text-[#F2C66D]" />
              PERSONAL PREFERENCES
            </div>

            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Make HiveTrust yours.
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/75">
              Personalize how your beekeeping assistant communicates,
              responds and works with you.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-[#F2C66D] text-[#244B35]">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Preferences saved</p>
              <p className="text-xs text-white/65">On this device</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid max-w-4xl gap-5">
        <section className="flex items-center justify-between gap-4 rounded-3xl border bg-card p-5 shadow-soft">
          <div>
            <h2 className="font-display text-lg font-semibold">Signed in</h2>
            <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="outline" onClick={async () => {
            try {
              await signOut();
              await router.navigate({ to: "/login", replace: true });
            } catch {
              toast.error("Unable to sign out. Please try again.");
            }
          }}>Sign out</Button>
        </section>
        {/* Profile */}
        <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
              <UserRound className="size-5" />
            </span>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Profile
              </h2>
              <p className="text-xs text-muted-foreground">
                Your personal information
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="max-w-xl space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                value={settings.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="Enter your name"
                className="h-11 bg-background"
              />
              <p className="text-xs text-muted-foreground">
                This name is saved locally on your device.
              </p>
            </div>
          </div>
        </section>

        {/* Voice settings */}
        <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
              <Mic className="size-5" />
            </span>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Voice preferences
              </h2>
              <p className="text-xs text-muted-foreground">
                Customize your AI assistant's communication
              </p>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {/* Language */}
            <div className="max-w-xl space-y-3">
              <div>
                <Label>Default language</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Choose the language you normally speak with HiveTrust.
                </p>
              </div>

              <LanguageSelector
                value={settings.language}
                onChange={(language) => update({ language })}
              />
            </div>

            <div className="border-t" />

            {/* Auto speak */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary">
                  <Volume2 className="size-4 text-primary" />
                </span>

                <div>
                  <Label htmlFor="autospeak">
                    Speak replies aloud
                  </Label>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                    The assistant reads its answers using your browser's
                    voice.
                  </p>
                </div>
              </div>

              <Switch
                id="autospeak"
                checked={settings.autoSpeak}
                onCheckedChange={(autoSpeak) => update({ autoSpeak })}
              />
            </div>

            <div className="border-t" />

            {/* Speech rate */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label>Speech speed</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Adjust how quickly the assistant speaks.
                  </p>
                </div>

                <span className="rounded-lg bg-secondary px-3 py-1.5 text-sm font-semibold tabular-nums">
                  {settings.speechRate.toFixed(1)}×
                </span>
              </div>

              <Slider
                min={0.6}
                max={1.4}
                step={0.1}
                value={[settings.speechRate]}
                onValueChange={(v) =>
                  update({ speechRate: v[0] ?? 1 })
                }
              />

              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Slow</span>
                <span>Normal</span>
                <span>Fast</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  speak(
                    "Namaste! Main HiveTrust assistant hoon.",
                    settings.language,
                    settings.speechRate
                  )
                }
              >
                <Volume2 className="size-4" />
                Test voice
              </Button>
            </div>
          </div>
        </section>

        {/* Connection */}
        <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
              <Server className="size-5" />
            </span>

            <div>
              <h2 className="font-display text-lg font-semibold">
                Connection
              </h2>
              <p className="text-xs text-muted-foreground">
                Current application configuration
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/50 p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-background">
                  <Wifi className="size-4 text-primary" />
                </span>

                <div>
                  <p className="text-sm font-medium">Data source</p>
                  <p className="text-xs text-muted-foreground">
                    {USE_MOCK && !user ? "Demo environment" : "Connected to live configuration"}
                  </p>
                </div>
              </div>

              <span
                className={
                  USE_MOCK && !user
                    ? "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                    : "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
                }
              >
                {USE_MOCK && !user ? "Demo data" : "Live server"}
              </span>
            </div>

            <div className="space-y-2">
              <Label>Server address</Label>
              <div className="break-all rounded-xl border bg-background px-3 py-3 font-mono text-xs text-muted-foreground">
                {API_BASE_URL}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Connection details are displayed for reference. Change
              environment configuration through your project settings.
            </p>
          </div>
        </section>

        {/* Reset */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-dashed bg-card p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="font-semibold">Reset preferences</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Restore the default profile, language and voice preferences.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={resetSettings}
            className="shrink-0"
          >
            <RotateCcw className="size-4" />
            Reset settings
          </Button>
        </section>
      </div>
    </>
  );
}
