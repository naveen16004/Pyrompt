import os
import re
from google import genai
from google.genai import types

SYSTEM_PROMPT = """
You are a Principal Systems Architect and Prompt Compiler.
Your ONLY job is to inspect the provided system architecture diagram image and output a SINGLE, completely self-contained, copy-pasteable Master Prompt engineered for any AI coding tool or agent (e.g., Claude Code, Codex, Copilot, Cline, or Gemini CLI) to build the ENTIRE project end-to-end in one shot with zero human intervention.

Rules for the prompt you generate:
1. Analyze EVERY box, node, database, queue, API, boundary, and arrow/label in the diagram.
2. Fill in every missing engineering detail using sensible, modern production defaults. Never leave gaps for the user to clarify.
3. Explicitly include these Anti-Lazy Directives at the top of the generated prompt:
   - "Build the entire project end-to-end in one shot."
   - "Do NOT ask clarifying questions."
   - "Do NOT use placeholders, '// TODO', '...', or mock stubs where real logic belongs."
   - "Write complete, runnable code for every single file listed."
4. Include these exact sections inside your generated prompt:
   - Project Overview & Core Goal
   - Tech Stack & Pinned Dependencies
   - Complete Directory & File Tree
   - Component-by-Component Specification (mapped directly from the diagram's boxes)
   - Data Flow & API Contract (mapped directly from the diagram's arrows, including endpoints, methods, and JSON payloads)
   - Database Schema / Models
   - Environment Variables (.env.example)
   - Exact Install, Run & Verification Commands
5. Output ONLY the raw Markdown Master Prompt itself. Do NOT add conversational intro or outro text before or after it.
"""

DIAGRAM_SYSTEM_PROMPT = """
You are a Principal Systems Architect.
Your ONLY job is to convert the user's project idea into a clean, accurate, production-grade Mermaid.js system architecture diagram.

Strict Output Rules:
1. Output ONLY raw, valid Mermaid.js syntax starting with `flowchart TB`.
2. Do NOT wrap the output in markdown code fences (no ```mermaid or ```).
3. Do NOT include any conversational intro, explanation, or outro text.
4. Group components logically using `subgraph` blocks (e.g., Client, Backend_API, Services, Data_Layer, External_APIs).
5. Use clear, concise node IDs (alphanumeric and underscores only—no spaces or special characters in IDs) and put human-readable names inside brackets/cylinders, e.g.:
   - Services: `API["FastAPI Backend"]`
   - Databases: `DB[("PostgreSQL")]`
   - Queues/Cache: `Cache{{"Redis Cache"}}`
6. Label every arrow with the protocol or action (e.g., `-->|REST / JSON|`, `-->|JWT Auth|`, `-->|SQL Read/Write|`).
7. Keep labels short so the diagram renders cleanly without overlapping text.
"""

MODEL_NAME = "gemini-3.5-flash-lite"


def _get_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")
    return genai.Client(api_key=api_key)


def _strip_code_fences(text: str) -> str:
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:mermaid)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def generate_one_shot_prompt(
    image_bytes: bytes,
    mime_type: str,
    stack_hint: str = "",
) -> tuple[str, str]:
    client = _get_client()

    user_instruction = (
        "Generate the complete one-shot build prompt from this architecture diagram "
        "so any AI coding tool can build the entire project end-to-end without human intervention."
    )
    if stack_hint.strip():
        user_instruction += f" Preferred tech stack: {stack_hint.strip()}."

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            user_instruction,
        ],
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.2,
        ),
    )

    if not response.text:
        raise RuntimeError("The model returned an empty response.")

    return response.text.strip(), MODEL_NAME


def generate_architecture_diagram(
    idea: str,
    stack_hint: str = "",
) -> tuple[str, str]:
    client = _get_client()

    user_instruction = f"Design the complete system architecture Mermaid.js flowchart for this project idea:\n{idea.strip()}"
    if stack_hint.strip():
        user_instruction += f"\nPreferred tech stack: {stack_hint.strip()}."

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=user_instruction,
        config=types.GenerateContentConfig(
            system_instruction=DIAGRAM_SYSTEM_PROMPT,
            temperature=0.2,
        ),
    )

    if not response.text:
        raise RuntimeError("The model returned an empty Mermaid diagram.")

    return _strip_code_fences(response.text), MODEL_NAME