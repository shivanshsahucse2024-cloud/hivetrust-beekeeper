import { USE_MOCK } from "./config";
import { delay, http } from "./http";
import { mockVoiceReply } from "@/mocks/voice";
import type { VoiceTurnRequest, VoiceTurnResponse } from "./types";

// POST /api/voice/turn — FastAPI calls Gemini server-side with its own key.
export async function sendVoiceTurn(req: VoiceTurnRequest): Promise<VoiceTurnResponse> {
  if (USE_MOCK) {
    await delay(700);
    return mockVoiceReply(req);
  }
  return http<VoiceTurnResponse>("/api/voice/turn", { method: "POST", body: JSON.stringify(req) });
}
