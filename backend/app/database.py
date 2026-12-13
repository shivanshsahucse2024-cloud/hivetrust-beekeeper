
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client, Client


# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=env_path)


# Read Supabase credentials
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")


# Validate required configuration
if not SUPABASE_URL:
    raise RuntimeError("SUPABASE_URL is missing from backend/.env")

if not SUPABASE_SERVICE_KEY:
    raise RuntimeError("SUPABASE_SERVICE_KEY is missing from backend/.env")

if not SUPABASE_ANON_KEY:
    raise RuntimeError("SUPABASE_ANON_KEY is missing from backend/.env")


# Client 1: Backend database operations
# IMPORTANT: This client uses the service-role key and bypasses RLS.
# Every real-user query using this client must enforce ownership.
supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SERVICE_KEY
)


# Client 2: Supabase Auth token verification
# This client uses the publishable/anon key, NOT the service-role key.
supabase_auth: Client = create_client(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
)
