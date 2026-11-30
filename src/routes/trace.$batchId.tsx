
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  QrCode,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { http } from "@/services/http";
import type { HoneyBatch } from "@/services/types";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/trace/$batchId")({
  component: PublicBatchVerification,
});

function PublicBatchVerification() {
  const { batchId } = Route.useParams();

  const {
    data: batch,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ["public-batch", batchId],
    queryFn: () =>
      http<HoneyBatch>(
        `/api/batches/${encodeURIComponent(batchId)}`
      ),
    retry: false,
  });

  const isNotFound =
    error instanceof Error &&
    /404|not found/i.test(error.message);

  if (isPending) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6">
        <div className="text-center">
          <Loader2 className="mx-auto size-10 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading honey batch information...
          </p>
        </div>
      </main>
    );
  }

  if (error || !batch) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6">
        <div className="max-w-md text-center">
          <Package className="mx-auto size-12 text-muted-foreground" />

          <h1 className="mt-4 font-display text-2xl font-semibold">
            {isNotFound ? "Batch not found" : "Unable to load batch"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {isNotFound
              ? "This batch ID does not exist in the HiveTrust records. Please check the QR code or batch ID."
              : "We couldn't retrieve the batch information. Please check your connection and try again."}
          </p>

          {!isNotFound && (
            <button
              onClick={() => void refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          )}

          <div>
            <Link
              to="/traceability"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary"
            >
              <ArrowLeft className="size-4" />
              Back to HiveTrust
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <QrCode className="size-7" />
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold">
            HiveTrust
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Honey Batch Verification
          </p>
        </header>

        <section className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="size-5" />
            <span className="text-sm font-semibold">
              Batch record found
            </span>
          </div>

          <h2 className="mt-4 font-display text-2xl font-bold">
            {batch.id}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Recorded honey batch information
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <Info
              label="Harvest date"
              value={formatDate(batch.harvestDate)}
            />

            <Info
              label="Net weight"
              value={`${batch.weightKg} kg`}
            />

            <Info
              label="Floral source"
              value={batch.floralSource}
            />

            <Info
              label="Source hives"
              value={batch.sourceHives.join(", ") || "Not recorded"}
            />

            <Info
              label="Moisture"
              value={
                batch.moisturePct !== null
                  ? `${batch.moisturePct}%`
                  : "Not recorded"
              }
            />

            <Info
              label="Batch status"
              value={batch.status}
            />
          </div>

          <div className="mt-7 border-t pt-5">
            <h3 className="font-semibold">
              Processing details
            </h3>

            {batch.processing.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {batch.processing.map((step, index) => (
                  <li
                    key={`${step}-${index}`}
                    className="flex items-center gap-2 text-sm"
                  >
                    <CheckCircle2 className="size-4 text-success" />
                    {step}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Processing details have not been recorded.
              </p>
            )}
          </div>

          <p className="mt-7 rounded-xl bg-secondary p-3 text-xs leading-relaxed text-muted-foreground">
            This page displays information recorded in HiveTrust.
            It does not independently certify honey quality,
            purity or authenticity.
          </p>
        </section>

        <footer className="mt-6 text-center text-xs text-muted-foreground">
          Powered by HiveTrust · Honey traceability
        </footer>
      </div>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-secondary/60 p-3">
      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold capitalize">
        {value}
      </p>
    </div>
  );
}
