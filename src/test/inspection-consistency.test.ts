import { beforeEach, describe, expect, it } from "vitest";
import { createInspection, getDashboard, getHives, getInspections } from "@/services/hives";
import { INSPECTION_STORAGE_KEY } from "@/mocks/inspection-store";

beforeEach(() => window.localStorage.clear());

describe("inspection consistency in demo mode", () => {
  it("counts the same actual records in dashboard and history", async () => {
    const records = await getInspections();
    expect(records).toHaveLength(8);
    expect((await getDashboard()).totalInspections).toBe(records.length);
  });

  it("adds exactly one confirmed record with unchanged fields and updates hive status", async () => {
    const before = (await getDashboard()).totalInspections;
    const input = { date: "2026-11-27", hiveId: "H-12", observations: "Checked brood and queen", status: "healthy" as const, source: "voice" as const };
    const saved = await createInspection(input);
    const records = await getInspections();
    expect(records.find((record) => record.id === saved.id)).toEqual({ ...input, id: saved.id });
    expect(records).toHaveLength(before + 1);
    expect((await getDashboard()).totalInspections).toBe(before + 1);
    expect((await getHives()).find((hive) => hive.id === "H-12")?.lastInspection).toBe("2026-11-27");
  });

  it("reads persisted confirmations repeatedly without duplicating or reseeding records", async () => {
    const saved = await createInspection({ date: "2026-11-27", hiveId: "H-03", observations: "Refresh persistence check", status: "healthy", source: "manual" });
    const persisted = window.localStorage.getItem(INSPECTION_STORAGE_KEY);
    expect(persisted).not.toBeNull();
    // Storage, not a mutated module variable, is the source after a refresh.
    window.localStorage.clear();
    expect(await getInspections()).toHaveLength(8);
    if (persisted === null) throw new Error("Confirmation was not persisted");
    window.localStorage.setItem(INSPECTION_STORAGE_KEY, persisted);
    for (let i = 0; i < 3; i++) {
      const records = await getInspections();
      expect(records).toHaveLength(9);
      expect(records.filter((record) => record.id === saved.id)).toHaveLength(1);
      expect((await getDashboard()).totalInspections).toBe(9);
    }
    expect(window.localStorage.getItem(INSPECTION_STORAGE_KEY)).toBe(persisted);
  });

  it("filtering observations does not change the total", async () => {
    const records = await getInspections();
    expect(records.filter((record) => record.observations.includes("Spotty brood"))).toHaveLength(1);
    expect((await getDashboard()).totalInspections).toBe(8);
    expect(await getInspections()).toHaveLength(8);
  });

  it("does not report a save when persistence fails", async () => {
    window.localStorage.setItem(INSPECTION_STORAGE_KEY, "invalid json");
    await expect(createInspection({ date: "2026-11-27", hiveId: "H-03", observations: "Must not disappear", status: "healthy", source: "voice" })).rejects.toThrow();
    expect(window.localStorage.getItem(INSPECTION_STORAGE_KEY)).toBe("invalid json");
  });
});