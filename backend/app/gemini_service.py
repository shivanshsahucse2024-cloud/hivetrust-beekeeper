
import os
import time
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=env_path)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY is missing from backend/.env")

client = Groq(api_key=GROQ_API_KEY)

MODEL_NAME = "openai/gpt-oss-120b"


def generate_ai_response(prompt: str) -> str:
    last_error = None

    for attempt in range(3):
        try:
            response = client.chat.completions.create(
                model=MODEL_NAME,
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.3,
                max_completion_tokens=1000
            )

            content = response.choices[0].message.content

            if not content:
                raise RuntimeError("Groq returned an empty response")

            return content

        except Exception as error:
            last_error = error
            error_text = str(error)

            # Retry temporary server or rate-limit errors
            if not any(
                code in error_text
                for code in ("429", "500", "502", "503", "504")
            ):
                raise

            if attempt < 2:
                time.sleep(2 ** attempt)

    raise RuntimeError(
        f"Groq failed after 3 attempts: {last_error}"
    )
