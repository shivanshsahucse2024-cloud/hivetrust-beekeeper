import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Mic, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { hivesQuery } from "@/services/hives";
import { USE_MOCK } from "@/services/config";
import type { HiveStatus } from "@/services/types";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hives")({
  head: () => ({
    meta: [
      { title: "My Hives — HiveTrust" },
      { name: "description", content: "All your hives with status, location and production." },
      { property: "og:title", content: "My Hives — HiveTrust" },
      { property: "og:description", content: "All your hives with status, location and production." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(hivesQuery),
  component: () => USE_MOCK ? <ClientOnly><Hives /></ClientOnly> : <Hives />,
});

const filters: (HiveStatus | "all")[] = ["all", "healthy", "attention", "critical", "inactive"];

function Hives() {
  const { data } = useSuspenseQuery(hivesQuery);
  const [filter, setFilter] = useState<HiveStatus | "all">("all");
  const list = filter === "all" ? data : data.filter((h) => h.status === filter);
  return (
    <>
      <PageHeader title="My Hives" subtitle={`${data.length} hives across 4 apiaries`} />
      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn("rounded-full border px-3 py-1 text-sm capitalize transition-colors", filter === f ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}>
            {f === "attention" ? "Needs attention" : f}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((h) => {
          const Trend = h.trend === "up" ? TrendingUp : h.trend === "down" ? TrendingDown : Minus;
          return (
            <article key={h.id} className="flex flex-col rounded-2xl border bg-card p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h.id}</p>
                  <h3 className="truncate font-display text-xl font-semibold">{h.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{h.location}</p>
                </div>
                <StatusBadge status={h.status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-secondary p-3"><dt className="text-xs text-muted-foreground">Last inspection</dt><dd className="font-medium">{formatDate(h.lastInspection)}</dd></div>
                <div className="rounded-xl bg-honey-soft p-3"><dt className="text-xs text-muted-foreground">Production</dt><dd className="flex items-center gap-1 font-medium">{h.productionKg} kg <Trend className="size-3.5" /></dd></div>
                <div className="rounded-xl bg-secondary p-3"><dt className="text-xs text-muted-foreground">Queen</dt><dd className="font-medium">{h.queenStatus}</dd></div>
                <div className="rounded-xl bg-secondary p-3"><dt className="text-xs text-muted-foreground">Frames</dt><dd className="font-medium">{h.frames}</dd></div>
              </dl>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/voice" search={{ hive: h.number }}><Mic className="size-4" /> Inspect by voice</Link>
              </Button>
            </article>
          );
        })}
      </div>
    </>
  );
}
