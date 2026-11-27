import { queryOptions } from "@tanstack/react-query";
import { USE_MOCK } from "./config";
import { delay, http } from "./http";
import { mockDb } from "@/mocks/data";
import type { DashboardSummary, Hive, HoneyBatch, Inspection } from "./types";

// GET /api/hives
export async function getHives(): Promise<Hive[]> {
  if (USE_MOCK) {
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
  if (USE_MOCK) {
    await delay(150);
    const { readMockInspections } = await import("@/mocks/inspection-store");
    return readMockInspections();
  }
  return http<Inspection[]>("/api/inspections");
}

// POST /api/inspections
export async function createInspection(input: Omit<Inspection, "id">): Promise<Inspection> {
  if (USE_MOCK) {
    await delay(300);
    const { saveMockInspection } = await import("@/mocks/inspection-store");
    return saveMockInspection(input);
  }
  return http<Inspection>("/api/inspections", { method: "POST", body: JSON.stringify(input) });
}

// GET /api/batches
export async function getBatches(): Promise<HoneyBatch[]> {
  if (USE_MOCK) return delay(150).then(() => [...mockDb.batches]);
  return http<HoneyBatch[]>("/api/batches");
}

// GET /api/dashboard
export async function getDashboard(): Promise<DashboardSummary> {
  if (USE_MOCK) {
    await delay(150);
    const [hives, inspections] = await Promise.all([getHives(), getInspections()]);
    return { ...mockDb.dashboard, activeHives: hives.filter((h) => h.status !== "inactive").length, totalInspections: inspections.length };
  }
  const [summary, inspections] = await Promise.all([http<DashboardSummary>("/api/dashboard"), getInspections()]);
  return { ...summary, totalInspections: inspections.length };
}

export const hivesQuery = queryOptions({ queryKey: ["hives"], queryFn: getHives });
export const inspectionsQuery = queryOptions({ queryKey: ["inspections"], queryFn: getInspections });
export const batchesQuery = queryOptions({ queryKey: ["batches"], queryFn: getBatches });
export const dashboardQuery = queryOptions({ queryKey: ["dashboard"], queryFn: getDashboard });
