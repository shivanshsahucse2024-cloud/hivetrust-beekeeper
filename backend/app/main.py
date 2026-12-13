
import json
import re
from datetime import datetime, timezone
from typing import Optional

from datetime import date, datetime, timezone
from uuid import uuid4
from pydantic import BaseModel, Field

from pydantic import BaseModel
from fastapi import FastAPI, HTTPException, Depends
from app.auth import get_current_user
from fastapi.middleware.cors import CORSMiddleware

from app.database import supabase
from app.gemini_service import generate_ai_response


app = FastAPI(
    title="HiveTrust API",
    description="Voice-first Beekeeping Management Platform",
    version="1.0.0"
)


# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "https://hivetrust-beekeeper.vercel.app",
    "https://hivetrust-beekeeper-9zdygffv8-shiva-6f9e.vercel.app",
    "https://hivetrust.site",
    "https://www.hivetrust.site"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# BASIC API ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to HiveTrust API",
        "status": "Running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "HiveTrust Backend"
    }

@app.get("/api/auth-test")
def auth_test(current_user=Depends(get_current_user)):
    return {
        "status": "authenticated",
        "message": "Supabase authentication successful",
        "user_id": str(current_user.id)
    }

@app.get("/api/db-test")
def database_test():
    result = (
        supabase.table("apiaries")
        .select("*")
        .limit(5)
        .execute()
    )

    return {
        "status": "connected",
        "records_found": len(result.data),
        "apiaries": result.data
    }


# --------------------------------------------------
# APIARY ROUTES
# --------------------------------------------------

@app.get("/api/apiaries")
def get_apiaries():
    result = supabase.table("apiaries").select("*").execute()

    return {
        "status": "success",
        "count": len(result.data),
        "apiaries": result.data
    }

#GET APIARIES HIVE

@app.get("/api/apiaries/{apiary_id}/hives")
def get_apiary_hives(apiary_id: str):
    apiary_result = (
        supabase.table("apiaries")
        .select("id")
        .eq("id", apiary_id)
        .limit(1)
        .execute()
    )

    if not apiary_result.data:
        raise HTTPException(
            status_code=404,
            detail="Apiary not found"
        )

    result = (
        supabase.table("hives")
        .select("id, hive_code, status")
        .eq("apiary_id", apiary_id)
        .order("hive_code")
        .execute()
    )

    return result.data

# --------------------------------------------------
# HIVE ROUTES
# --------------------------------------------------

@app.get("/api/hives")
def get_hives():
    result = (
        supabase.table("hives")
        .select(
            "*, "
            "apiaries(name, location), "
            "inspections(inspected_at, status), "
            "honey_batches(quantity_kg, harvest_date)"
        )
        .execute()
    )

    hives = []

    for hive in result.data:
        inspections = hive.get("inspections") or []
        batches = hive.get("honey_batches") or []
        apiary = hive.get("apiaries") or {}

        latest_inspection = max(
            inspections,
            key=lambda item: item.get("inspected_at") or "",
            default=None
        )

        status = (
            "inactive"
            if hive.get("status") == "inactive"
            else "healthy"
        )

        if status != "inactive" and latest_inspection:
            inspection_status = latest_inspection.get("status")

            status = {
                "needs_attention": "attention",
                "healthy": "healthy",
                "critical": "critical"
            }.get(inspection_status, "healthy")

        hive_code = hive.get("hive_code", "")

        try:
            number = int(hive_code.split("-")[-1])
        except (ValueError, IndexError):
            number = 0

        production = sum(
            float(batch.get("quantity_kg") or 0)
            for batch in batches
        )

        hives.append({
            "id": hive_code,
            "number": number,
            "name": hive_code,
            "location": apiary.get("location", "Unknown"),
            "status": status,
            "queenStatus": hive.get("queen_status") or "Unknown",
            "frames": hive.get("frames_count") or 0,
            "lastInspection": (
                latest_inspection.get("inspected_at", "")
                if latest_inspection else ""
            ),
            "nextInspection": "",
            "productionKg": round(production, 2),
            "trend": "flat"
        })

    return hives


# --------------------------------------------------
# INSPECTION ROUTES
# --------------------------------------------------

@app.get("/api/inspections")
def get_inspections():
    result = (
        supabase.table("inspections")
        .select("*, hives(hive_code)")
        .order("inspected_at", desc=True)
        .execute()
    )

    inspections = []

    for record in result.data:
        hive = record.get("hives") or {}

        inspections.append({
            "id": record.get("id"),
            "date": record.get("inspected_at"),
            "hiveId": hive.get("hive_code", ""),
            "observations": record.get("observations", ""),
            "status": {
                "needs_attention": "attention",
                "healthy": "healthy",
                "critical": "critical"
            }.get(record.get("status"), "healthy"),
            "source": record.get("logged_via", "manual")
        })

    return inspections


class InspectionCreate(BaseModel):
    hive_id: str
    observations: str
    status: str = "healthy"
    logged_via: str = "manual"
    transcript: Optional[str] = None


@app.post("/api/inspections")
def create_inspection(inspection: InspectionCreate):

    # Find the database UUID using the hive code
    hive_result = (
        supabase.table("hives")
        .select("id")
        .eq("hive_code", inspection.hive_id)
        .single()
        .execute()
    )

    if not hive_result.data:
        raise HTTPException(
            status_code=404,
            detail="Hive not found"
        )

    # Save inspection using the database UUID
    result = supabase.table("inspections").insert({
        "hive_id": hive_result.data["id"],
        "observations": inspection.observations,
        "status": {
            "attention": "needs_attention",
            "healthy": "healthy",
            "critical": "critical"
        }.get(inspection.status, "healthy"),
        "logged_via": inspection.logged_via,
        "transcript": inspection.transcript
    }).execute()

    if not result.data:
        raise HTTPException(
            status_code=500,
            detail="Inspection could not be saved"
        )

    record = result.data[0]

    return {
        "id": record["id"],
        "date": record["inspected_at"],
        "hiveId": inspection.hive_id,
        "observations": record["observations"],
        "status": inspection.status,
        "source": record["logged_via"]
    }



class HoneyBatchCreate(BaseModel):
    apiary_id: str
    hive_id: Optional[str] = None
    harvest_date: date
    quantity_kg: float = Field(gt=0)
    floral_source: Optional[str] = None
    moisture_pct: Optional[float] = Field(default=None, ge=0, le=100)
    processing: list[str] = Field(default_factory=list)
    status: str = "processing"

# --------------------------------------------------
# HONEY BATCH ROUTES
# --------------------------------------------------

@app.get("/api/batches")
@app.get("/api/honey-batches")
def get_honey_batches():
    result = (
        supabase.table("honey_batches")
        .select("*, hives(hive_code)")
        .order("harvest_date", desc=True)
        .execute()
    )

    batches = []

    for record in result.data:
        hive = record.get("hives") or {}
        hive_code = hive.get("hive_code")

        batches.append({
            "id": record.get("batch_code"),
            "harvestDate": record.get("harvest_date"),
            "sourceHives": [hive_code] if hive_code else [],
            "floralSource": record.get("floral_source") or "Unknown",
            "weightKg": float(record.get("quantity_kg") or 0),
            "moisturePct": (
                float(record["moisture_pct"])
                if record.get("moisture_pct") is not None
                else None
            ),
            "processing": record.get("processing") or [],
            "status": record.get("status") or "processing"
        })

    return batches


# GET /api/batches/{batch_code}
@app.get("/api/batches/{batch_code}")
def get_honey_batch_by_id(batch_code: str):
    result = (
        supabase.table("honey_batches")
        .select("*, hives(hive_code)")
        .eq("batch_code", batch_code)
        .limit(1)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Honey batch not found"
        )

    record = result.data[0]
    hive = record.get("hives") or {}
    hive_code = hive.get("hive_code")

    return {
        "id": record.get("batch_code"),
        "harvestDate": record.get("harvest_date"),
        "sourceHives": [hive_code] if hive_code else [],
        "floralSource": record.get("floral_source") or "Unknown",
        "weightKg": float(record.get("quantity_kg") or 0),
        "moisturePct": (
            float(record["moisture_pct"])
            if record.get("moisture_pct") is not None
            else None
        ),
        "processing": record.get("processing") or [],
        "status": record.get("status") or "processing"
    }

# --------------------------------------------------
# CREATE HONEY BATCHES
# --------------------------------------------------
@app.post("/api/batches")
def create_honey_batch(batch: HoneyBatchCreate):

    if batch.status not in ("processing", "bottled", "dispatched"):
        raise HTTPException(
            status_code=400,
            detail="Invalid batch status"
        )

    # Verify that the apiary exists.
    apiary_result = (
        supabase.table("apiaries")
        .select("id")
        .eq("id", batch.apiary_id)
        .limit(1)
        .execute()
    )

    if not apiary_result.data:
        raise HTTPException(
            status_code=404,
            detail="Apiary not found"
        )

    # If a hive is selected, verify that it belongs to this apiary.
    if batch.hive_id:
        hive_result = (
            supabase.table("hives")
            .select("id")
            .eq("id", batch.hive_id)
            .eq("apiary_id", batch.apiary_id)
            .limit(1)
            .execute()
        )

        if not hive_result.data:
            raise HTTPException(
                status_code=400,
                detail="Selected hive does not belong to this apiary"
            )

    # Generate a unique batch code.
    batch_code = (
        f"HT-{datetime.now(timezone.utc).year}-"
        f"{uuid4().hex[:6].upper()}"
    )

    # Insert the new batch into Supabase.
    result = (
        supabase.table("honey_batches")
        .insert({
            "batch_code": batch_code,
            "apiary_id": batch.apiary_id,
            "hive_id": batch.hive_id,
            "harvest_date": batch.harvest_date.isoformat(),
            "quantity_kg": batch.quantity_kg,
            "floral_source": batch.floral_source,
            "moisture_pct": batch.moisture_pct,
            "processing": batch.processing,
            "status": batch.status
        })
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=500, 
            detail="Honey batch could not be created"
        )

    record = result.data[0]

    hive_code = None

    if record.get("hive_id"):
        hive_record = (
            supabase.table("hives")
            .select("hive_code")
            .eq("id", record["hive_id"])
            .limit(1)
            .execute()
        )

        if hive_record.data:
            hive_code = hive_record.data[0].get("hive_code")

    return {
        "id": record["batch_code"],
        "harvestDate": record["harvest_date"],
        "sourceHives": [hive_code] if hive_code else [],
        "floralSource": record.get("floral_source") or "Unknown",
        "weightKg": float(record["quantity_kg"]),
        "moisturePct": (
            float(record["moisture_pct"])
            if record.get("moisture_pct") is not None
            else None
        ),
        "processing": record.get("processing") or [],
        "status": record.get("status") or "processing"
    }


# --------------------------------------------------
# DASHBOARD ROUTE
# --------------------------------------------------

@app.get("/api/dashboard")
def get_dashboard():
    hives_result = (
        supabase.table("hives")
        .select("id, hive_code, status")
        .execute()
    )

    inspections_result = (
        supabase.table("inspections")
        .select("*, hives(hive_code)")
        .order("inspected_at", desc=True)
        .execute()
    )

    batches_result = (
        supabase.table("honey_batches")
        .select("quantity_kg, harvest_date")
        .execute()
    )

    hives = hives_result.data
    inspections = inspections_result.data
    batches = batches_result.data

    active_hives = sum(
        1 for hive in hives
        if hive.get("status") == "active"
    )

    current_year = datetime.now(timezone.utc).year

    season_honey = sum(
        float(batch.get("quantity_kg") or 0)
        for batch in batches
        if batch.get("harvest_date")
        and batch["harvest_date"][:4] == str(current_year)
    )

    monthly_totals = {}

    for batch in batches:
        date = batch.get("harvest_date")

        if not date:
            continue

        month = date[:7]

        monthly_totals[month] = (
            monthly_totals.get(month, 0)
            + float(batch.get("quantity_kg") or 0)
        )

    monthly_production = [
        {"month": month, "kg": round(kg, 2)}
        for month, kg in sorted(monthly_totals.items())
    ]

    latest_by_hive = {}

    for record in inspections:
        hive = record.get("hives") or {}
        hive_code = hive.get("hive_code")

        if hive_code and hive_code not in latest_by_hive:
            latest_by_hive[hive_code] = record

    alerts = []

    for hive_code, record in latest_by_hive.items():
        status = record.get("status")

        if status in ("critical", "needs_attention"):
            alerts.append({
                "id": record.get("id"),
                "hiveId": hive_code,
                "level": (
                    "critical"
                    if status == "critical"
                    else "warning"
                ),
                "message": record.get("observations", "")
            })

    activities = []

    for record in inspections[:10]:
        hive = record.get("hives") or {}

        activities.append({
            "id": record.get("id"),
            "time": record.get("inspected_at", ""),
            "text": record.get("observations", ""),
            "hiveId": hive.get("hive_code", "")
        })

    return {
        "activeHives": active_hives,
        "totalInspections": len(inspections),
        "seasonHoneyKg": round(season_honey, 2),
        "monthlyProduction": monthly_production,
        "reminders": [],
        "activities": activities,
        "alerts": alerts
    }


# --------------------------------------------------
# GEMINI VOICE ASSISTANT
# --------------------------------------------------


# --------------------------------------------------
# HIVE TRUST VOICE ASSISTANT
# --------------------------------------------------

class VoiceTurnRequest(BaseModel):
    text: str
    language: str
    sessionId: str


# Temporary conversation memory for the prototype.
# Each session stores recent user and assistant messages.
VOICE_SESSIONS: dict[str, list[dict[str, str]]] = {}


def extract_json(text: str) -> dict:
    """Extract a JSON object from the AI response."""

    cleaned = text.strip()

    cleaned = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        cleaned,
        flags=re.IGNORECASE
    )

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        raise ValueError("AI returned invalid JSON")


@app.post("/api/voice/turn")
def voice_turn(request: VoiceTurnRequest):

    user_text = request.text.strip()
    session_id = request.sessionId.strip()

    if not user_text:
        raise HTTPException(
            status_code=400,
            detail="Voice message cannot be empty"
        )

    if len(user_text) > 2000:
        raise HTTPException(
            status_code=400,
            detail="Voice message is too long"
        )

    if not session_id or len(session_id) > 100:
        raise HTTPException(
            status_code=400,
            detail="Invalid session ID"
        )

    supported_languages = ["hi", "en", "hinglish"]

    if request.language not in supported_languages:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language"
        )

    try:
        # Fetch actual hive codes from Supabase.
        hive_result = (
            supabase.table("hives")
            .select("hive_code")
            .execute()
        )

        valid_hive_codes = [
            hive["hive_code"]
            for hive in hive_result.data
            if hive.get("hive_code")
        ]

        # Retrieve previous conversation messages.
        history = VOICE_SESSIONS.get(session_id, [])

        conversation_history = json.dumps(
            history,
            ensure_ascii=False
        )

        prompt = f"""
You are HiveTrust, an intelligent beekeeping assistant.

Your job is to understand beekeepers, answer questions,
and help them create accurate hive inspection records.

SUPPORTED LANGUAGES:
- hi: Hindi
- en: English
- hinglish: Hindi mixed with English

Always respond in the user's language.

VALID HIVE CODES:
{json.dumps(valid_hive_codes)}

USER LANGUAGE:
{request.language}

PREVIOUS CONVERSATION:
{conversation_history}

LATEST USER MESSAGE:
{user_text}

IMPORTANT CONVERSATION RULES:

1. Remember and use the previous conversation.
2. Never ask the user to repeat information already provided.
3. Combine relevant observations from previous messages
   with the latest message.
4. If the user provides an observation and then confirms
   a suggested inspection status, use both messages.
5. If the user reports a problem but has not confirmed
   an inspection status, ask an appropriate follow-up.
6. If the user confirms a status and enough information
   exists, generate the inspection draft.
7. Never invent hive codes, observations or measurements.
8. Only use hive codes from the VALID HIVE CODES list.
9. General questions must receive conversational answers
   and must not create inspection drafts.
10. Do not automatically diagnose diseases.
11. Never save an inspection yourself.
12. The beekeeper must confirm the draft separately.

INSPECTION STATUS:
- healthy
- attention
- critical

Use attention when the beekeeper explicitly reports
a concern or confirms that the hive needs attention.

Use critical only when the beekeeper explicitly reports
a critical condition.

Use healthy only when the beekeeper provides sufficient
information supporting a healthy inspection.

RETURN ONLY VALID JSON.

When more information is required:

{{
    "reply": "Your follow-up question",
    "draft": null
}}

When enough inspection information is available:

{{
    "reply": "A short confirmation message",
    "draft": {{
        "hiveId": "A valid hive code",
        "observations": "Combined inspection observations",
        "status": "attention"
    }}
}}
"""

        ai_text = generate_ai_response(prompt)
        result = extract_json(ai_text)

        reply = result.get("reply")

        if not isinstance(reply, str) or not reply.strip():
            raise ValueError("AI response is missing a reply")

        draft = result.get("draft")

        if draft is not None:
            if not isinstance(draft, dict):
                draft = None
            else:
                hive_id = draft.get("hiveId")
                observations = draft.get("observations")
                status = draft.get("status")

                if (
                    hive_id not in valid_hive_codes
                    or not isinstance(observations, str)
                    or not observations.strip()
                    or status not in (
                        "healthy",
                        "attention",
                        "critical"
                    )
                ):
                    draft = None

        # Save this conversation turn in temporary memory.
        VOICE_SESSIONS.setdefault(session_id, []).extend([
            {
                "role": "user",
                "content": user_text
            },
            {
                "role": "assistant",
                "content": json.dumps({
                    "reply": reply,
                    "draft": draft
                }, ensure_ascii=False)
            }
        ])

        # Keep only the most recent 12 messages.
        VOICE_SESSIONS[session_id] = (
            VOICE_SESSIONS[session_id][-12:]
        )

        return {
            "reply": reply,
            "draft": draft
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Voice assistant error: {error}")

        raise HTTPException(
            status_code=502,
            detail="The AI assistant could not process your message. Please try again."
        )
