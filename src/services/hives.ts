import { queryOptions } from "@tanstack/react-query";
import { USE_MOCK } from "./config";
import { delay, http } from "./http";
import { mockDb } from "@/mocks/data";
import type { DashboardSummary, Hive, HoneyBatch, Inspection } from "./types";

// GET /api/hives
export async function getHives(): Promise<Hive[]> {
  if (USE_MOCK) return delay(150).then(() => [...mockDb.hives]);
  return http<Hive[]>("/api/hives");
}

// GET /api/inspections
export async function getInspections(): Promise<Inspection[]> {
  if (USE_MOCK)
    return delay(150).then(() => [...mockDb.inspections].sort((a, b) => b.date.localeCompare(a.date)));
  return http<Inspection[]>("/api/inspections");
}

// POST /api/inspections
export async function createInspection(input: Omit<Inspection, "id">): Promise<Inspection> {
  if (USE_MOCK) {
    await delay(300);
    const rec: Inspection = { ...input, id: `INS-${1000 + mockDb.inspections.length + 1}` };
    mockDb.inspections.unshift(rec);
    const hive = mockDb.hives.find((h) => h.id === input.hiveId);
    if (hive) {
      hive.lastInspection = input.date;
      hive.status = input.status;
    }
    return rec;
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
    return { ...mockDb.dashboard, activeHives: mockDb.hives.filter((h) => h.status !== "inactive").length, totalInspections: mockDb.inspections.length };
  }
  return http<DashboardSummary>("/api/dashboard");
}

export const hivesQuery = queryOptions({ queryKey: ["hives"], queryFn: getHives });
export const inspectionsQuery = queryOptions({ queryKey: ["inspections"], queryFn: getInspections });
export const batchesQuery = queryOptions({ queryKey: ["batches"], queryFn: getBatches });
export const dashboardQuery = queryOptions({ queryKey: ["dashboard"], queryFn: getDashboard });
