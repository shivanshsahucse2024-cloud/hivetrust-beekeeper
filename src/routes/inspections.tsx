import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Mic, PenLine, Search } from "lucide-react";
import { inspectionsQuery } from "@/services/hives";
import { USE_MOCK } from "@/services/config";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/inspections")({
  head: () => ({
    meta: [
      { title: "Inspection History — HiveTrust" },
      { name: "description", content: "Every hive inspection, logged by voice or by hand." },
      { property: "og:title", content: "Inspection History — HiveTrust" },
      { property: "og:description", content: "Every hive inspection, logged by voice or by hand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(inspectionsQuery),
  component: () => USE_MOCK ? <ClientOnly><Inspections /></ClientOnly> : <Inspections />,
});

function Inspections() {
  const { data } = useSuspenseQuery(inspectionsQuery);
  const [q, setQ] = useState("");
  const rows = data.filter((r) => `${r.hiveId} ${r.observations}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Inspection History" subtitle={`${data.length} records${USE_MOCK ? " · Includes existing demo records" : ""}`} />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hive or observation" className="bg-card pl-9" aria-label="Search inspections" />
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead><TableHead>Hive</TableHead><TableHead>Observations</TableHead><TableHead>Status</TableHead><TableHead>Logged via</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap">{formatDate(r.date)}</TableCell>
                <TableCell className="font-semibold">{r.hiveId}</TableCell>
                <TableCell className="min-w-64 text-muted-foreground">{r.observations}</TableCell>
                <TableCell><StatusBadge status={r.status} /></TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">{r.source === "voice" ? <Mic className="size-3" /> : <PenLine className="size-3" />}{r.source}</span>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No inspections match "{q}".</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
