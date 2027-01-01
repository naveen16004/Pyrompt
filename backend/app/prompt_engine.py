import os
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


def generate_one_shot_prompt(
    image_bytes: bytes,
    mime_type: str,
    stack_hint: str = "",
) -> tuple[str, str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")

    client = genai.Client(api_key=api_key)
    model_name = "gemini-3.5-flash-lite"

    user_instruction = (
        "Generate the complete one-shot build prompt from this architecture diagram "
        "so any AI coding tool can build the entire project end-to-end without human intervention."
    )
    if stack_hint.strip():
        user_instruction += f" Preferred tech stack: {stack_hint.strip()}."

    response = client.models.generate_content(
        model=model_name,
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

    return response.text.strip(), model_name