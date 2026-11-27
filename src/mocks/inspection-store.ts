// Browser persistence for demo-mode confirmations only; never used by the real API.
import { z } from "zod";
import { mockDb } from "./data";
import type { Inspection } from "@/services/types";

export const INSPECTION_STORAGE_KEY = "hivetrust.confirmed-inspections.v1";

const recordsSchema = z.array(z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hiveId: z.string().min(1),
  observations: z.string(),
  status: z.enum(["healthy", "attention", "critical", "inactive"]),
  source: z.enum(["voice", "manual"]),
}));

function readConfirmed(): Inspection[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(INSPECTION_STORAGE_KEY);
  if (raw === null) return [];
  // Do not silently replace damaged or inaccessible storage with an empty dataset.
  return recordsSchema.parse(JSON.parse(raw));
}

export function readMockInspections(): Inspection[] {
  const unique = new Map<string, Inspection>();
  for (const record of [...mockDb.inspections, ...readConfirmed()]) unique.set(record.id, record);
  return [...unique.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export function saveMockInspection(input: Omit<Inspection, "id">): Inspection {
  if (typeof window === "undefined") throw new Error("Confirm inspections in the browser.");
  const record: Inspection = { ...input, id: `INS-${crypto.randomUUID()}` };
  const confirmed = readConfirmed();
  window.localStorage.setItem(INSPECTION_STORAGE_KEY, JSON.stringify([...confirmed, record]));
  return record;
}