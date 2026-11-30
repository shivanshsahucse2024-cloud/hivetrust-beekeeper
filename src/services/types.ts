// Shared DTOs. These mirror the expected FastAPI (Pydantic) response models.
export type HiveStatus = "healthy" | "attention" | "critical" | "inactive";
export type Language = "hi" | "en" | "hinglish";

export interface Hive {
  id: string; // e.g. "H-12"
  number: number;
  name: string;
  location: string;
  status: HiveStatus;
  queenStatus: string;
  frames: number;
  lastInspection: string; // ISO date
  nextInspection: string; // ISO date
  productionKg: number; // season to date
  trend: "up" | "down" | "flat";
}

export interface Inspection {
  id: string;
  date: string;
  hiveId: string;
  observations: string;
  status: HiveStatus;
  source: "voice" | "manual";
}

export interface HoneyBatch {
  id: string;
  harvestDate: string;
  sourceHives: string[];
  floralSource: string;
  weightKg: number;
  moisturePct: number | null; 
  processing: string[];
  status: "processing" | "bottled" | "dispatched";
}

export interface Activity { id: string; time: string; text: string; hiveId: string }
export interface Alert { id: string; hiveId: string; level: "warning" | "critical"; message: string }

export interface DashboardSummary {
  activeHives: number;
  totalInspections: number;
  seasonHoneyKg: number;
  monthlyProduction: { month: string; kg: number }[];
  reminders: { hiveId: string; date: string; task: string }[];
  activities: Activity[];
  alerts: Alert[];
}

export interface VoiceTurnRequest {
  text: string;
  language: Language;
  sessionId: string;
}

export interface VoiceTurnResponse {
  reply: string;
  // When the assistant has prepared a record, the UI asks the user to confirm before saving.
  draft?: { hiveId: string; observations: string; status: HiveStatus };
}
