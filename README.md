# Pyrompt

**One architecture diagram in. One complete, zero-ambiguity Claude build prompt out.**

Pyrompt is a Vision-to-Prompt compiler built with **FastAPI**, **Gemini Vision**, and **React**. Upload any system architecture diagram (Excalidraw, Draw.io, Figma, or whiteboard photo), and Pyrompt generates a single, self-contained Master Prompt engineered so **Claude can build the entire project end-to-end in one shot**—without stopping for clarifying questions or leaving `// TODO` placeholders.

---

## How It Works
1. **Upload** a system architecture image (`.png`, `.jpg`, `.webp`) + optional tech stack hint.
2. **Analyze** every box, arrow, database, API boundary, and data flow via Vision LLM.
3. **Compile** a single copy-pasteable Master Prompt containing:
   - Anti-lazy directives (complete code, no placeholders, no follow-up questions)
   - Exact directory & file tree
   - Component-by-component specs mapped from the diagram
   - Full API contract & DB schema
   - Exact `.env.example`, install, and run commands

---

## Project Structure
```text
Pyrompt/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI server + /generate-prompt endpoint
│   │   ├── prompt_engine.py   # Vision LLM call + system prompt
│   │   └── schemas.py         # Pydantic response models
│   ├── requirements.txt
│   └── .env.example
├── frontend/                  # React + TypeScript + Vite + Tailwind (Coming Day 2)
└── examples/                  # Sample diagrams & generated prompts
