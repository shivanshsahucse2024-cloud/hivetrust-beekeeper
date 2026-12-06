
import { createFileRoute } from "@tanstack/react-router";
import {
  useSuspenseQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Download,
  Plus,
  X,
  Package,
  ShieldCheck,
  Sprout,
  CalendarDays,
  Droplets,
  ArrowUpRight,
  QrCode,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";

import {
  batchesQuery,
  createHoneyBatch,
} from "@/services/hives";
import type { CreateHoneyBatchInput } from "@/services/hives";
import { http } from "@/services/http";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/traceability")({
  head: () => ({
    meta: [
      { title: "Honey Traceability — HiveTrust" },
      {
        name: "description",
        content: "Trace every honey batch from hive to bottle with a QR code.",
      },
      { property: "og:title", content: "Honey Traceability — HiveTrust" },
      {
        property: "og:description",
        content: "Trace every honey batch from hive to bottle with a QR code.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(batchesQuery),
  component: Traceability,
});

interface Apiary {
  id: string;
  name: string;
}

interface ApiaryResponse {
  apiaries: Apiary[];
}

interface ApiaryHive {
  id: string;
  hive_code: string;
  status: string;
}

const statusStyle: Record<string, string> = {
  processing: "bg-amber-100 text-amber-800",
  bottled: "bg-emerald-100 text-emerald-800",
  dispatched: "bg-sky-100 text-sky-800",
};

function Traceability() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(batchesQuery);

  const [selectedId, setSelectedId] = useState(data[0]?.id ?? "");
  const [showForm, setShowForm] = useState(false);

  const [apiaryId, setApiaryId] = useState("");
  const [hiveId, setHiveId] = useState("");
  const [harvestDate, setHarvestDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [quantityKg, setQuantityKg] = useState("");
  const [floralSource, setFloralSource] = useState("");
  const [moisturePct, setMoisturePct] = useState("");

  const b = data.find((x) => x.id === selectedId) ?? data[0];

  const totalKg = data.reduce(
    (sum, batch) => sum + Number(batch.weightKg || 0),
    0
  );
  const processingCount = data.filter(
    (batch) => batch.status === "processing"
  ).length;
  const bottledCount = data.filter(
    (batch) => batch.status === "bottled"
  ).length;

  const { data: apiaries, isPending: apiariesLoading } = useQuery({
    queryKey: ["apiaries"],
    queryFn: async () => {
      const response = await http<ApiaryResponse>("/api/apiaries");
      return response.apiaries;
    },
    enabled: showForm,
  });

  const { data: apiaryHives, isPending: hivesLoading } = useQuery({
    queryKey: ["apiary-hives", apiaryId],
    queryFn: () =>
      http<ApiaryHive[]>(
        `/api/apiaries/${encodeURIComponent(apiaryId)}/hives`
      ),
    enabled: showForm && Boolean(apiaryId),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateHoneyBatchInput) =>
      createHoneyBatch(input),

    onSuccess: async (newBatch) => {
      await queryClient.invalidateQueries({
        queryKey: ["batches"],
      });

      setSelectedId(newBatch.id);
      setShowForm(false);
      resetForm();

      toast.success(`Batch ${newBatch.id} created successfully`);
    },

    onError: (error: Error) => {
      toast.error(error.message || "Could not create honey batch");
    },
  });

  function resetForm() {
    setApiaryId("");
    setHiveId("");
    setHarvestDate(new Date().toISOString().slice(0, 10));
    setQuantityKg("");
    setFloralSource("");
    setMoisturePct("");
  }

  function handleCreateBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiaryId) {
      toast.error("Please select an apiary");
      return;
    }

    if (!quantityKg || Number(quantityKg) <= 0) {
      toast.error("Enter a valid honey quantity");
      return;
    }

    if (
      moisturePct.trim() !== "" &&
      (Number(moisturePct) < 0 || Number(moisturePct) > 100)
    ) {
      toast.error("Moisture percentage must be between 0 and 100");
      return;
    }

    createMutation.mutate({
      apiaryId,
      hiveId,
      harvestDate,
      quantityKg: Number(quantityKg),
      floralSource: floralSource.trim(),
      moisturePct:
        moisturePct.trim() === "" ? null : Number(moisturePct),
      status: "processing",
    });
  }

  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const traceUrl =
    b && origin
      ? `${origin}/trace/${encodeURIComponent(b.id)}`
      : "";

  const download = () => {
    const svg = document.getElementById("batch-qr");

    if (!svg || !b) return;

    const blob = new Blob(
      [new XMLSerializer().serializeToString(svg)],
      { type: "image/svg+xml" }
    );

    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);

    a.href = url;
    a.download = `${b.id}-qr.svg`;
    a.click();

    URL.revokeObjectURL(url);
  };

  const copyTraceLink = async () => {
    if (!traceUrl) return;

    try {
      await navigator.clipboard.writeText(traceUrl);
      toast.success("Trace link copied");
    } catch {
      toast.error("Could not copy the trace link");
    }
  };

  return (
    <>
      <PageHeader
        title="Honey Traceability"
        subtitle="From hive to jar — every batch, verifiable by QR"
        actions={
          <Button
            onClick={() => setShowForm((current) => !current)}
            className="bg-honey-gradient text-accent-foreground"
          >
            {showForm ? (
              <>
                <X className="size-4" />
                Close
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Create Batch
              </>
            )}
          </Button>
        }
      />

      {/* Intro banner */}
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-[#244B35] p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-8 size-44 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <ShieldCheck className="size-3.5 text-[#F2C66D]" />
              TRANSPARENT HONEY JOURNEY
            </div>

            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Every batch has a story.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              Follow honey from its source apiary through processing, with a
              unique QR code that makes batch information easy to verify.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-[#F2C66D] text-[#244B35]">
              <QrCode className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">QR-ready batches</p>
              <p className="text-xs text-white/65">
                Traceable batch records
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Summary metrics */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={<Package className="size-5" />}
          label="Total batches"
          value={String(data.length)}
        />
        <Metric
          icon={<Droplets className="size-5" />}
          label="Honey registered"
          value={`${totalKg.toLocaleString(undefined, {
            maximumFractionDigits: 2,
          })} kg`}
        />
        <Metric
          icon={<Sprout className="size-5" />}
          label="Processing"
          value={String(processingCount)}
        />
        <Metric
          icon={<Check className="size-5" />}
          label="Bottled"
          value={String(bottledCount)}
        />
      </div>

      {/* Create batch form */}
      {showForm && (
        <section className="mb-6 overflow-hidden rounded-3xl border bg-card shadow-soft">
          <div className="flex items-start gap-3 border-b bg-secondary/35 px-5 py-4 sm:px-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
              <Plus className="size-5" />
            </span>

            <div>
              <h2 className="font-display text-xl font-semibold">
                Create new honey batch
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add harvest details to register a traceable batch.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCreateBatch}
            className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
          >
            <Field label="Apiary *">
              <select
                required
                value={apiaryId}
                onChange={(event) => {
                  setApiaryId(event.target.value);
                  setHiveId("");
                }}
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              >
                <option value="">
                  {apiariesLoading ? "Loading apiaries..." : "Select apiary"}
                </option>

                {apiaries?.map((apiary) => (
                  <option key={apiary.id} value={apiary.id}>
                    {apiary.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Source hive">
              <select
                value={hiveId}
                onChange={(event) => setHiveId(event.target.value)}
                disabled={!apiaryId || hivesLoading}
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
              >
                <option value="">
                  {!apiaryId
                    ? "Select an apiary first"
                    : hivesLoading
                      ? "Loading hives..."
                      : "Select source hive (optional)"}
                </option>

                {apiaryHives?.map((hive) => (
                  <option key={hive.id} value={hive.id}>
                    {hive.hive_code}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Harvest date *">
              <input
                type="date"
                required
                value={harvestDate}
                onChange={(event) => setHarvestDate(event.target.value)}
                max={new Date().toISOString().slice(0, 10)}
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </Field>

            <Field label="Honey quantity (kg) *">
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={quantityKg}
                onChange={(event) => setQuantityKg(event.target.value)}
                placeholder="e.g. 25"
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </Field>

            <Field label="Floral source">
              <input
                type="text"
                value={floralSource}
                onChange={(event) => setFloralSource(event.target.value)}
                placeholder="e.g. Mustard, Eucalyptus"
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </Field>

            <Field label="Moisture percentage">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={moisturePct}
                onChange={(event) => setMoisturePct(event.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </Field>

            <div className="flex flex-wrap gap-2 border-t pt-4 sm:col-span-2">
              <Button
                type="submit"
                disabled={createMutation.isPending || apiariesLoading}
              >
                {createMutation.isPending ? (
                  "Creating batch..."
                ) : (
                  <>
                    <Check className="size-4" />
                    Save honey batch
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Batch list and selected batch */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="min-w-0">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Honey batches
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a batch to view its traceability record.
              </p>
            </div>

            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {data.length} {data.length === 1 ? "batch" : "batches"}
            </span>
          </div>

          {data.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed bg-card px-6 py-10 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-[#DCE9D9] text-[#244B35]">
                <Package className="size-7" />
              </span>

              <h3 className="mt-4 font-display text-lg font-semibold">
                No honey batches yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Create your first honey batch to start tracking its origin and
                generating QR-based traceability records.
              </p>

              <Button className="mt-5" onClick={() => setShowForm(true)}>
                <Plus className="size-4" />
                Create first batch
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {data.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setSelectedId(x.id)}
                  aria-pressed={x.id === b?.id}
                  className={cn(
                    "w-full rounded-2xl border bg-card p-4 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-5",
                    x.id === b?.id
                      ? "border-primary/50 ring-2 ring-primary/15"
                      : "border-border",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
                        <Package className="size-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="break-all font-display text-base font-semibold sm:text-lg">
                          {x.id}
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                          {x.floralSource || "Floral source not recorded"} ·{" "}
                          {x.weightKg} kg
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                        statusStyle[x.status] ??
                          "bg-secondary text-secondary-foreground",
                      )}
                    >
                      {x.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" />
                      Harvested {formatDate(x.harvestDate)}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {x.sourceHives.length
                        ? `Hives ${x.sourceHives.join(", ")}`
                        : "Source hive not recorded"}
                    </span>

                    <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary">
                      View record <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {b && (
          <aside className="overflow-hidden rounded-3xl border bg-card shadow-soft xl:sticky xl:top-5">
            <div className="bg-[#244B35] p-5 text-white sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
                    Selected batch
                  </p>

                  <h2 className="mt-1 break-all font-display text-xl font-bold">
                    {b.id}
                  </h2>
                </div>

                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#F2C66D]">
                  <QrCode className="size-5" />
                </span>
              </div>

              <p className="mt-2 text-sm text-white/70">
                Scan the QR code to view this batch record.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-col items-center rounded-2xl border bg-[#FFFDF7] p-4">
                <QRCodeSVG
                  id="batch-qr"
                  value={traceUrl}
                  size={168}
                  fgColor="#24442F"
                  bgColor="#FFFDF7"
                  level="H"
                  includeMargin
                />

                <p className="mt-2 text-xs font-medium text-[#24442F]">
                  HiveTrust verified batch record
                </p>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <Row k="Batch ID" v={b.id} />
                <Row k="Harvest date" v={formatDate(b.harvestDate)} />
                <Row
                  k="Source hives"
                  v={b.sourceHives.join(", ") || "Not recorded"}
                />
                <Row
                  k="Floral source"
                  v={b.floralSource || "Not recorded"}
                />
                <Row k="Net weight" v={`${b.weightKg} kg`} />
                <Row
                  k="Moisture"
                  v={
                    b.moisturePct !== null
                      ? `${b.moisturePct}%`
                      : "Not recorded"
                  }
                />
              </dl>

              <div className="mt-5 rounded-2xl bg-secondary/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">
                    Processing journey
                  </h3>

                  <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium capitalize">
                    {b.status}
                  </span>
                </div>

                {b.processing.length > 0 ? (
                  <ol className="mt-3 space-y-3">
                    {b.processing.map((p) => (
                      <li
                        key={p}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="size-3.5" />
                        </span>

                        <span className="leading-relaxed">{p}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Processing details have not been recorded.
                  </p>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={copyTraceLink}>
                  <Copy className="size-4" />
                  Copy link
                </Button>

                <Button onClick={download}>
                  <Download className="size-4" />
                  Download QR
                </Button>
              </div>

              <p className="mt-3 break-all text-center text-[11px] leading-relaxed text-muted-foreground">
                {traceUrl}
              </p>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#DCE9D9] text-[#244B35]">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xl font-bold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2 last:border-0 last:pb-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="max-w-[60%] break-words text-right font-medium">{v}</dd>
    </div>
  );
}
