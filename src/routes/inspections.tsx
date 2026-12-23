
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Activity,
  ClipboardList,
  Mic,
  PenLine,
  Search,
  X,
} from "lucide-react";

import { inspectionsQuery } from "@/services/hives";
import { USE_MOCK } from "@/services/config";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth/AuthProvider";

export const Route = createFileRoute("/inspections")({
  head: () => ({
    meta: [
      { title: "Inspection History — HiveTrust" },
      {
        name: "description",
        content: "Every hive inspection, logged by voice or by hand.",
      },
      { property: "og:title", content: "Inspection History — HiveTrust" },
      {
        property: "og:description",
        content: "Every hive inspection, logged by voice or by hand.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () =>
    USE_MOCK ? (
      <ClientOnly>
        <Inspections />
      </ClientOnly>
    ) : (
      <Inspections />
    ),
});

type SourceFilter = "all" | "voice" | "manual";

function Inspections() {
  const { user } = useAuth();
  const { data } = useSuspenseQuery(inspectionsQuery);
  const [q, setQ] = useState("");
  const [source, setSource] = useState<SourceFilter>("all");

  const voiceCount = data.filter((r) => r.source === "voice").length;
  const manualCount = data.filter((r) => r.source === "manual").length;

  const rows = data.filter((r) => {
    const matchesSearch = `${r.hiveId} ${r.observations}`
      .toLowerCase()
      .includes(q.toLowerCase());

    const matchesSource = source === "all" || r.source === source;

    return matchesSearch && matchesSource;
  });

  const filters: { label: string; value: SourceFilter; count: number }[] = [
    { label: "All records", value: "all", count: data.length },
    { label: "Voice logged", value: "voice", count: voiceCount },
    { label: "Manual", value: "manual", count: manualCount },
  ];

  return (
    <>
      <PageHeader
        title="Inspection History"
        subtitle="A complete record of your apiary's health and activity."
      />

      {/* Summary cards */}
      <div className="mb-7 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Total inspections
            </p>
            <span className="grid size-10 place-items-center rounded-xl bg-secondary text-foreground">
              <ClipboardList className="size-5" />
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">
            {data.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Recorded inspection entries
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Voice recorded
            </p>
            <span className="grid size-10 place-items-center rounded-xl bg-honey-soft text-accent-foreground">
              <Mic className="size-5" />
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">
            {voiceCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Logged using Voice Assistant
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Manual records
            </p>
            <span className="grid size-10 place-items-center rounded-xl bg-secondary text-foreground">
              <PenLine className="size-5" />
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">
            {manualCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Manually entered inspections
          </p>
        </div>
      </div>

      {/* History section */}
      <section className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="border-b p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Inspection records
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search and review your hive inspection history.
              </p>
            </div>

            <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
              <Activity className="size-3.5" />
              {rows.length} {rows.length === 1 ? "record" : "records"} shown
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by hive ID or observation..."
                className="h-11 bg-background pl-9 pr-9"
                aria-label="Search inspections"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setSource(filter.value)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                  source === filter.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {filter.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                    source === filter.value
                      ? "bg-white/20 text-white"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Records table */}
        {rows.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/40 hover:bg-secondary/40">
                  <TableHead className="whitespace-nowrap pl-6">
                    Date
                  </TableHead>
                  <TableHead>Hive</TableHead>
                  <TableHead className="min-w-[280px]">
                    Observations
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6">Source</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} className="group">
                    <TableCell className="whitespace-nowrap pl-6 text-sm text-muted-foreground">
                      {formatDate(r.date)}
                    </TableCell>

                    <TableCell>
                      <span className="inline-flex items-center rounded-lg bg-secondary px-2.5 py-1.5 text-sm font-semibold text-foreground">
                        {r.hiveId}
                      </span>
                    </TableCell>

                    <TableCell className="max-w-[440px] py-4">
                      <p className="whitespace-normal text-sm leading-relaxed text-foreground">
                        {r.observations}
                      </p>
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>

                    <TableCell className="pr-6">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                          r.source === "voice"
                            ? "bg-honey-soft text-accent-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {r.source === "voice" ? (
                          <Mic className="size-3.5" />
                        ) : (
                          <PenLine className="size-3.5" />
                        )}
                        {r.source}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-muted-foreground">
              <Search className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold">
              No matching inspections
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {q
                ? `No records match "${q}". Try another hive ID or observation.`
                : "There are no inspection records for this filter yet."}
            </p>
            {(q || source !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setSource("all");
                }}
                className="mt-4 text-sm font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        <div className="border-t bg-secondary/20 px-5 py-3">
          <p className="text-xs text-muted-foreground">
            {USE_MOCK && !user
              ? "Demo data may include sample inspection records."
              : "Inspection records are retrieved from your apiary database."}
          </p>
        </div>
      </section>
    </>
  );
}
