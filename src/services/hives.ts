
import { queryOptions } from "@tanstack/react-query";
import { USE_MOCK } from "./config";
import { delay, http } from "./http";
import { mockDb } from "@/mocks/data";
import { supabase } from "@/lib/supabase";
import type {
  DashboardSummary,
  Hive,
  HoneyBatch,
  Inspection,
} from "./types";

async function canUseMockData() {
  if (!USE_MOCK) return false;
  const { data: { session } } = await supabase.auth.getSession();
  return !session?.user;
}

export interface CreateHoneyBatchInput {
  apiaryId: string;
  hiveId?: string;
  harvestDate: string;
  quantityKg: number;
  floralSource?: string;
  moisturePct?: number | null;
  processing?: string[];
  status?: HoneyBatch["status"];
}

// GET /api/hives
export async function getHives(): Promise<Hive[]> {
  if (await canUseMockData()) {
    await delay(150);
    const { readMockInspections } = await import("@/mocks/inspection-store");
    const records = readMockInspections();

    return mockDb.hives.map((hive) => {
      const latest = records.find((record) => record.hiveId === hive.id);

      return latest && latest.date >= hive.lastInspection
        ? { ...hive, lastInspection: latest.date, status: latest.status }
        : { ...hive };
    });
  }

  return http<Hive[]>("/api/hives");
}

// GET /api/inspections
export async function getInspections(): Promise<Inspection[]> {
  if (await canUseMockData()) {
    await delay(150);
    const { readMockInspections } = await import("@/mocks/inspection-store");
    return readMockInspections();
  }

  return http<Inspection[]>("/api/inspections");
}

// POST /api/inspections
export async function createInspection(
  input: Omit<Inspection, "id">
): Promise<Inspection> {
  if (await canUseMockData()) {
    await delay(300);
    const { saveMockInspection } = await import("@/mocks/inspection-store");
    return saveMockInspection(input);
  }

  return http<Inspection>("/api/inspections", {
    method: "POST",
    body: JSON.stringify({
      hive_id: input.hiveId,
      observations: input.observations,
      status: input.status,
      logged_via: input.source,
    }),
  });
}

// GET /api/batches
export async function getBatches(): Promise<HoneyBatch[]> {
  if (await canUseMockData()) {
    await delay(150);
    return [...mockDb.batches];
  }

  return http<HoneyBatch[]>("/api/batches");
}

// POST /api/batches
export async function createHoneyBatch(
  input: CreateHoneyBatchInput
): Promise<HoneyBatch> {
  if (await canUseMockData()) {
    throw new Error(
      "Honey batch creation requires the real backend. Disable mock mode."
    );
  }

  return http<HoneyBatch>("/api/batches", {
    method: "POST",
    body: JSON.stringify({
      apiary_id: input.apiaryId,
      hive_id: input.hiveId || null,
      harvest_date: input.harvestDate,
      quantity_kg: input.quantityKg,
      floral_source: input.floralSource || null,
      moisture_pct: input.moisturePct ?? null,
      processing: input.processing ?? [],
      status: input.status ?? "processing",
    }),
  });
}

// GET /api/dashboard
export async function getDashboard(): Promise<DashboardSummary> {
  if (await canUseMockData()) {
    await delay(150);

    const [hives, inspections] = await Promise.all([
      getHives(),
      getInspections(),
    ]);

    return {
      ...mockDb.dashboard,
      activeHives: hives.filter((h) => h.status !== "inactive").length,
      totalInspections: inspections.length,
    };
  }

  const [summary, inspections] = await Promise.all([
    http<DashboardSummary>("/api/dashboard"),
    getInspections(),
  ]);

  return { ...summary, totalInspections: inspections.length };
}

export const hivesQuery = queryOptions({
  queryKey: ["hives"],
  queryFn: getHives,
});

export const inspectionsQuery = queryOptions({
  queryKey: ["inspections"],
  queryFn: getInspections,
});

export const batchesQuery = queryOptions({
  queryKey: ["batches"],
  queryFn: getBatches,
});

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: getDashboard,
});
