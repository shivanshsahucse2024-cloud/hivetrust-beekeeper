
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  MapPin,
  Mic,
  TrendingDown,
  TrendingUp,
  Minus,
  Hexagon,
  Activity,
  ArrowUpRight,
  ShieldAlert,
  ShieldCheck,
  CircleAlert,
} from "lucide-react";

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
      {
        name: "description",
        content: "Manage your colonies, health and honey production.",
      },
      { property: "og:title", content: "My Hives — HiveTrust" },
      {
        property: "og:description",
        content: "Manage your colonies, health and honey production.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  loader: ({ context }) =>
    context.queryClient.ensureQueryData(hivesQuery),

  component: () =>
    USE_MOCK ? (
      <ClientOnly>
        <Hives />
      </ClientOnly>
    ) : (
      <Hives />
    ),
});

const filters: (HiveStatus | "all")[] = [
  "all",
  "healthy",
  "attention",
  "critical",
  "inactive",
];

const filterLabels: Record<string, string> = {
  all: "All colonies",
  healthy: "Healthy",
  attention: "Needs attention",
  critical: "Critical",
  inactive: "Inactive",
};

function Hives() {
  const { data } = useSuspenseQuery(hivesQuery);

  const [filter, setFilter] = useState<HiveStatus | "all">("all");

  const counts = {
    all: data.length,
    healthy: data.filter((h) => h.status === "healthy").length,
    attention: data.filter((h) => h.status === "attention").length,
    critical: data.filter((h) => h.status === "critical").length,
    inactive: data.filter((h) => h.status === "inactive").length,
  };

  const list =
    filter === "all"
      ? data
      : data.filter((h) => h.status === filter);

  const criticalCount = counts.critical;
  const attentionCount = counts.attention;

  return (
    <>
      <PageHeader
        title="My colonies"
        subtitle="Understand your hive health and stay close to every colony."
      />

      {/* Colony overview */}
      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <OverviewCard
          label="Healthy colonies"
          value={counts.healthy}
          icon={ShieldCheck}
          theme="green"
        />

        <OverviewCard
          label="Need attention"
          value={attentionCount}
          icon={CircleAlert}
          theme="gold"
        />

        <OverviewCard
          label="Critical colonies"
          value={criticalCount}
          icon={ShieldAlert}
          theme="red"
        />
      </section>

      {/* Priority notice */}
      {(criticalCount > 0 || attentionCount > 0) && (
        <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#E9DFC7] bg-[#FBF5E8] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F2E4C5] text-[#92702D]">
              <Activity className="size-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#4B412D]">
                Your colonies need attention
              </p>
              <p className="mt-1 text-xs leading-5 text-[#796D55]">
                {criticalCount > 0 &&
                  `${criticalCount} critical ${
                    criticalCount === 1 ? "colony" : "colonies"
                  }`}
                {criticalCount > 0 && attentionCount > 0 && " · "}
                {attentionCount > 0 &&
                  `${attentionCount} ${
                    attentionCount === 1 ? "colony needs" : "colonies need"
                  } attention`}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilter("critical")}
            className="border-[#D9C69C] bg-white/70 text-[#66512B] hover:bg-white"
          >
            Review critical
            <ArrowUpRight className="ml-2 size-3.5" />
          </Button>
        </section>
      )}

      {/* Filters */}
      <section className="mb-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#244B35]">
            Your colonies
          </h2>
          <span className="text-xs text-muted-foreground">
            {list.length} shown
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = filter === f;
            const count = counts[f];

            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all",
                  active
                    ? "border-[#244B35] bg-[#244B35] text-white shadow-sm"
                    : "border-[#E7E0D1] bg-[#FFFEFA] text-[#58675A] hover:border-[#A7BCA3] hover:bg-[#F1F5ED]"
                )}
              >
                {filterLabels[f]}

                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    active
                      ? "bg-white/15 text-white"
                      : "bg-[#F0EEE5] text-[#68766A]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hive cards */}
      {list.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((h) => {
            const Trend =
              h.trend === "up"
                ? TrendingUp
                : h.trend === "down"
                  ? TrendingDown
                  : Minus;

            const isCritical = h.status === "critical";
            const needsAttention = h.status === "attention";
            const isInactive = h.status === "inactive";

            const queenStatus =
              !h.queenStatus ||
              h.queenStatus.toLowerCase() === "unknown"
                ? "Not recorded"
                : h.queenStatus;

            const frameCount =
              h.frames > 0 ? String(h.frames) : "Not recorded";

            return (
              <article
                key={h.id}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-2xl border bg-[#FFFEFA] shadow-[0_4px_16px_rgba(54,65,43,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(54,65,43,0.09)]",
                  isCritical
                    ? "border-[#EBCAC2]"
                    : needsAttention
                      ? "border-[#E8D8B4]"
                      : "border-[#E8E1D2]"
                )}
              >
                {/* Status accent */}
                <div
                  className={cn(
                    "h-1 w-full",
                    isCritical
                      ? "bg-[#C75B4C]"
                      : needsAttention
                        ? "bg-[#D5A94F]"
                        : isInactive
                          ? "bg-[#A4AAA0]"
                          : "bg-[#6E9870]"
                  )}
                />

                <div className="flex flex-1 flex-col p-5">
                  {/* Hive identity */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "grid size-11 shrink-0 place-items-center rounded-xl",
                          isCritical
                            ? "bg-[#F9E6E1] text-[#B54B3E]"
                            : needsAttention
                              ? "bg-[#F8EED9] text-[#99742E]"
                              : "bg-[#E8F0E5] text-[#315D3C]"
                        )}
                      >
                        <Hexagon className="size-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#899287]">
                          Colony ID
                        </p>
                        <h3 className="truncate font-display text-xl font-semibold text-[#244B35]">
                          {h.id}
                        </h3>
                      </div>
                    </div>

                    <StatusBadge status={h.status} />
                  </div>

                  {/* Location */}
                  <p className="mt-4 flex items-center gap-1.5 text-sm text-[#69776B]">
                    <MapPin className="size-3.5 shrink-0 text-[#82927E]" />
                    <span className="truncate">{h.location}</span>
                  </p>

                  {/* Critical warning */}
                  {isCritical && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#FFF0EC] px-3 py-2 text-xs font-medium text-[#A34338]">
                      <ShieldAlert className="size-4 shrink-0" />
                      Requires immediate review
                    </div>
                  )}

                  {needsAttention && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#FBF3E2] px-3 py-2 text-xs font-medium text-[#886526]">
                      <CircleAlert className="size-4 shrink-0" />
                      Follow-up recommended
                    </div>
                  )}

                  {/* Hive information */}
                  <dl className="mt-4 grid grid-cols-2 gap-2.5">
                    <InfoCell
                      label="Last inspection"
                      value={formatDate(h.lastInspection)}
                      theme="sage"
                    />

                    <InfoCell
                      label="Honey production"
                      value={`${h.productionKg} kg`}
                      theme="gold"
                      trailing={
                        <Trend
                          className={cn(
                            "size-3.5",
                            h.trend === "up"
                              ? "text-[#477C4F]"
                              : h.trend === "down"
                                ? "text-[#B65B4D]"
                                : "text-[#899287]"
                          )}
                        />
                      }
                    />

                    <InfoCell
                      label="Queen status"
                      value={queenStatus}
                      theme="neutral"
                    />

                    <InfoCell
                      label="Frames recorded"
                      value={frameCount}
                      theme="neutral"
                    />
                  </dl>

                  {/* Actions */}
                  <div className="mt-auto grid grid-cols-1 gap-2 pt-5">
                    <Button
                      asChild
                      className="w-full bg-[#244B35] text-white hover:bg-[#193C2A]"
                    >
                      <Link to="/voice" search={{ hive: h.number }}>
                        <Mic className="mr-2 size-4" />
                        Inspect this colony
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#DCDACB] bg-[#FFFEFA] px-5 py-14 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#EAF0E5] text-[#477451]">
            <Hexagon className="size-7" />
          </div>

          <h3 className="mt-4 font-display text-lg font-semibold text-[#244B35]">
            No colonies in this category
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            There are no hives matching this filter. Try another category
            to see your colonies.
          </p>

          <Button
            variant="outline"
            className="mt-5 border-[#DDE5D9] text-[#315A3A]"
            onClick={() => setFilter("all")}
          >
            View all colonies
          </Button>
        </div>
      )}

      {/* Footer note */}
      <div className="mt-6 flex items-center gap-2 rounded-2xl bg-[#F0F3EA] p-4 text-xs text-[#627263]">
        <ShieldCheck className="size-4 shrink-0 text-[#477451]" />
        Colony information reflects your recorded hive and inspection data.
      </div>
    </>
  );
}

function OverviewCard({
  label,
  value,
  icon: Icon,
  theme,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  theme: "green" | "gold" | "red";
}) {
  const styles = {
    green: {
      card: "border-[#E1E9DC] bg-[#F5F8F1]",
      icon: "bg-[#E0EBDD] text-[#477451]",
      value: "text-[#315A3A]",
    },
    gold: {
      card: "border-[#EEE4CD] bg-[#FCF8EE]",
      icon: "bg-[#F5EACD] text-[#98712D]",
      value: "text-[#846326]",
    },
    red: {
      card: "border-[#F0DAD4] bg-[#FFF7F4]",
      icon: "bg-[#F8E2DC] text-[#B34D40]",
      value: "text-[#A34237]",
    },
  };

  const style = styles[theme];

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border p-4",
        style.card
      )}
    >
      <div>
        <p className="text-xs font-medium text-[#68766A]">{label}</p>
        <p className={cn("mt-1 font-display text-2xl font-semibold", style.value)}>
          {value}
        </p>
      </div>

      <div className={cn("grid size-10 place-items-center rounded-xl", style.icon)}>
        <Icon className="size-5" />
      </div>
    </div>
  );
}

function InfoCell({
  label,
  value,
  theme,
  trailing,
}: {
  label: string;
  value: string;
  theme: "sage" | "gold" | "neutral";
  trailing?: React.ReactNode;
}) {
  const styles = {
    sage: "bg-[#EEF3EA]",
    gold: "bg-[#FBF2DF]",
    neutral: "bg-[#F5F3EC]",
  };

  return (
    <div className={cn("min-w-0 rounded-xl p-3", styles[theme])}>
      <dt className="text-[11px] font-medium text-[#778276]">{label}</dt>
      <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#34483A]">
        <span className="truncate">{value}</span>
        {trailing}
      </dd>
    </div>
  );
}
