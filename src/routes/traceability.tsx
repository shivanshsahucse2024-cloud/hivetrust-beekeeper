import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { batchesQuery } from "@/services/hives";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/traceability")({
  head: () => ({
    meta: [
      { title: "Honey Traceability — HiveTrust" },
      { name: "description", content: "Trace every honey batch from hive to bottle with a QR code." },
      { property: "og:title", content: "Honey Traceability — HiveTrust" },
      { property: "og:description", content: "Trace every honey batch from hive to bottle with a QR code." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(batchesQuery),
  component: Traceability,
});

const statusStyle = { processing: "bg-honey-soft text-accent-foreground", bottled: "bg-success/15 text-success", dispatched: "bg-secondary text-secondary-foreground" };

function Traceability() {
  const { data } = useSuspenseQuery(batchesQuery);
  const [selectedId, setSelectedId] = useState(data[0]?.id ?? "");
  const b = data.find((x) => x.id === selectedId) ?? data[0];
  const traceUrl = b ? `https://hivetrust.in/trace/${b.id}` : "";

  const download = () => {
    const svg = document.getElementById("batch-qr");
    if (!svg || !b) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${b.id}-qr.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHeader title="Honey Traceability" subtitle="From hive to jar — every batch, verifiable by QR" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          {data.map((x) => (
            <button key={x.id} onClick={() => setSelectedId(x.id)}
              className={cn("w-full rounded-2xl border bg-card p-5 text-left shadow-soft transition", x.id === b?.id ? "ring-2 ring-honey" : "hover:border-primary/40")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{x.id}</p>
                  <p className="text-sm text-muted-foreground">{x.floralSource} · {x.weightKg} kg</p>
                </div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyle[x.status])}>{x.status}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Harvested {formatDate(x.harvestDate)} · Hives {x.sourceHives.join(", ")}</p>
            </button>
          ))}
        </div>

        {b && (
          <aside className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className="rounded-2xl bg-forest-gradient p-6 text-center text-primary-foreground">
              <div className="mx-auto w-fit rounded-xl bg-card p-3">
                <QRCodeSVG id="batch-qr" value={traceUrl} size={168} fgColor="#24442F" bgColor="#FFFDF7" />
              </div>
              <p className="mt-3 font-display text-xl font-semibold">{b.id}</p>
              <p className="text-xs opacity-80">Scan to verify origin</p>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <Row k="Harvest date" v={formatDate(b.harvestDate)} />
              <Row k="Source hives" v={b.sourceHives.join(", ")} />
              <Row k="Floral source" v={b.floralSource} />
              <Row k="Net weight" v={`${b.weightKg} kg`} />
              <Row k="Moisture" v={`${b.moisturePct}%`} />
            </dl>
            <h3 className="mt-5 text-sm font-semibold">Processing</h3>
            <ol className="mt-2 space-y-2">
              {b.processing.map((p) => (
                <li key={p} className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" />{p}</li>
              ))}
            </ol>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => { void navigator.clipboard.writeText(traceUrl); toast.success("Trace link copied"); }}><Copy className="size-4" /> Copy link</Button>
              <Button onClick={download}><Download className="size-4" /> QR code</Button>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-3 border-b pb-2"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>;
}
