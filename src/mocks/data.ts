// MOCK DATA ONLY — used while VITE_USE_MOCK is not "false". Never imported by real backend paths.
import type { DashboardSummary, Hive, HoneyBatch, Inspection } from "@/services/types";

const hives: Hive[] = [
  { id: "H-03", number: 3, name: "Sarson Kinara", location: "Khanna, Punjab", status: "healthy", queenStatus: "Laying well", frames: 9, lastInspection: "2026-11-24", nextInspection: "2026-12-01", productionKg: 18.4, trend: "up" },
  { id: "H-07", number: 7, name: "Neem Grove", location: "Khanna, Punjab", status: "healthy", queenStatus: "Laying well", frames: 8, lastInspection: "2026-11-22", nextInspection: "2026-11-29", productionKg: 15.2, trend: "flat" },
  { id: "H-12", number: 12, name: "Litchi Bagh", location: "Muzaffarpur, Bihar", status: "attention", queenStatus: "Spotty brood", frames: 7, lastInspection: "2026-11-20", nextInspection: "2026-11-28", productionKg: 9.6, trend: "down" },
  { id: "H-15", number: 15, name: "Jamun Patch", location: "Muzaffarpur, Bihar", status: "healthy", queenStatus: "New queen", frames: 8, lastInspection: "2026-11-25", nextInspection: "2026-12-02", productionKg: 12.1, trend: "up" },
  { id: "H-18", number: 18, name: "Tulsi Row", location: "Bharatpur, Rajasthan", status: "critical", queenStatus: "Not sighted", frames: 5, lastInspection: "2026-11-19", nextInspection: "2026-11-27", productionKg: 4.3, trend: "down" },
  { id: "H-21", number: 21, name: "Eucalyptus Line", location: "Bharatpur, Rajasthan", status: "healthy", queenStatus: "Laying well", frames: 10, lastInspection: "2026-11-23", nextInspection: "2026-11-30", productionKg: 21.7, trend: "up" },
  { id: "H-24", number: 24, name: "Ajwain Field", location: "Neemuch, MP", status: "attention", queenStatus: "Laying well", frames: 7, lastInspection: "2026-11-18", nextInspection: "2026-11-28", productionKg: 11.0, trend: "flat" },
  { id: "H-30", number: 30, name: "Old Banyan", location: "Neemuch, MP", status: "inactive", queenStatus: "Colony merged", frames: 0, lastInspection: "2026-10-30", nextInspection: "—", productionKg: 6.2, trend: "flat" },
];

const inspections: Inspection[] = [
  { id: "INS-1012", date: "2026-11-25", hiveId: "H-15", observations: "New queen accepted, eggs visible on 3 frames. Calm colony.", status: "healthy", source: "voice" },
  { id: "INS-1011", date: "2026-11-24", hiveId: "H-03", observations: "Strong nectar flow from mustard. Added one super.", status: "healthy", source: "voice" },
  { id: "INS-1010", date: "2026-11-23", hiveId: "H-21", observations: "9 frames full of brood, honey capped on 2 frames.", status: "healthy", source: "manual" },
  { id: "INS-1009", date: "2026-11-22", hiveId: "H-07", observations: "Normal activity. Light pollen stores.", status: "healthy", source: "voice" },
  { id: "INS-1008", date: "2026-11-20", hiveId: "H-12", observations: "Spotty brood pattern, low honey. Check for mites next visit.", status: "attention", source: "voice" },
  { id: "INS-1007", date: "2026-11-19", hiveId: "H-18", observations: "Queen not sighted, wax moth signs on bottom board.", status: "critical", source: "manual" },
  { id: "INS-1006", date: "2026-11-18", hiveId: "H-24", observations: "Slightly aggressive. Water source dried up nearby.", status: "attention", source: "voice" },
  { id: "INS-1005", date: "2026-11-15", hiveId: "H-03", observations: "Healthy brood, good temperament.", status: "healthy", source: "voice" },
];

const batches: HoneyBatch[] = [
  { id: "HT-2026-041", harvestDate: "2026-11-10", sourceHives: ["H-03", "H-07"], floralSource: "Mustard (Sarson)", weightKg: 32.5, moisturePct: 17.8, processing: ["Cold extracted", "Strained 200 micron", "Settled 72 hrs", "Bottled in glass"], status: "bottled" },
  { id: "HT-2026-040", harvestDate: "2026-10-28", sourceHives: ["H-21"], floralSource: "Eucalyptus", weightKg: 21.0, moisturePct: 18.2, processing: ["Cold extracted", "Strained 200 micron", "Bottled in glass"], status: "dispatched" },
  { id: "HT-2026-042", harvestDate: "2026-11-21", sourceHives: ["H-12", "H-15"], floralSource: "Litchi & Jamun", weightKg: 14.8, moisturePct: 19.1, processing: ["Cold extracted", "Settling"], status: "processing" },
];

const dashboard: Omit<DashboardSummary, "activeHives" | "totalInspections"> = {
  seasonHoneyKg: 98.5,
  monthlyProduction: [
    { month: "Jun", kg: 8 }, { month: "Jul", kg: 6 }, { month: "Aug", kg: 9 },
    { month: "Sep", kg: 14 }, { month: "Oct", kg: 27 }, { month: "Nov", kg: 34.5 },
  ],
  reminders: [
    { hiveId: "H-18", date: "2026-11-27", task: "Re-check queen & treat wax moth" },
    { hiveId: "H-12", date: "2026-11-28", task: "Varroa mite check" },
    { hiveId: "H-24", date: "2026-11-28", task: "Place water tray" },
    { hiveId: "H-07", date: "2026-11-29", task: "Routine inspection" },
  ],
  activities: [
    { id: "a1", time: "2 days ago", hiveId: "H-15", text: "Inspection logged by voice (Hinglish)" },
    { id: "a2", time: "3 days ago", hiveId: "H-03", text: "Super added for mustard flow" },
    { id: "a3", time: "4 days ago", hiveId: "H-21", text: "Inspection logged manually" },
    { id: "a4", time: "6 days ago", hiveId: "H-12", text: "Batch HT-2026-042 harvested" },
  ],
  alerts: [
    { id: "al1", hiveId: "H-18", level: "critical", message: "Queen not sighted for 8 days — possible queenless colony." },
    { id: "al2", hiveId: "H-12", level: "warning", message: "Honey production down 35% vs last month." },
    { id: "al3", hiveId: "H-24", level: "warning", message: "Inspection overdue in 1 day." },
  ],
};

// Existing demo fixtures only; confirmed inspections are stored separately in inspection-store.
export const mockDb = { hives, inspections, batches, dashboard };
