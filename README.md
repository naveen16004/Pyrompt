# 🔥 Pyrompt

**A bidirectional AI architecture compiler: Diagram ➡️ One-Shot Build Prompt & Project Idea ➡️ Architecture Diagram.**

**Pyrompt** is a full-stack developer tool built with **FastAPI**, **Gemini Vision (`gemini-3.5-flash-lite`)**, **React**, and **TypeScript**. Upload any system architecture diagram to get **one complete, zero-ambiguity Master Prompt** engineered for **any AI coding tool** (Claude Code, Codex, Copilot, Cline, Gemini CLI, etc.)—or describe a project idea to generate a live, exportable **Mermaid.js** system architecture diagram.

---

## ✨ Key Features

- 🖼️ **Diagram → One-Shot Master Prompt** *(Live)*
  Upload (or `Ctrl+V` paste) any architecture image (`.png`, `.jpg`, `.webp`) and get a single, copy-pasteable Markdown prompt with:
  - Anti-lazy directives (no `// TODO`s, no placeholders, no follow-up questions)
  - Exact directory & file tree
  - Component-by-component specs mapped from every box and arrow
  - Complete API contracts, DB schemas, `.env.example`, and run commands
- 📐 **Idea → Architecture Diagram** *(Coming in Days 3–5)*
  Enter a project prompt and generate a clean, interactive **Mermaid.js** architecture diagram you can preview live, copy as code, or export as **SVG / PNG**.
- 🔁 **Closed-Loop Workflow** *(Coming Day 5)*
  Go seamlessly from **Idea → Architecture Diagram → One-Shot Master Prompt** without leaving the app.
- 🤖 **Tool-Agnostic Output**
  Works across any AI coding assistant or agent—not locked to a single vendor.
- 📋 **Fast Developer UX**
  Drag-and-drop / clipboard paste upload, optional tech stack override, one-click **Copy**, and **`.md` download**.

---

## 🛠️ Tech Stack

- **Backend:** Python, FastAPI, Pydantic, `google-genai` (`gemini-3.5-flash-lite`), `python-dotenv`
- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, `lucide-react`
- **Diagram Rendering:** Mermaid.js *(Days 3–4)*

---

## 📁 Project Structure

```text
Pyrompt/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI server & API endpoints
│   │   ├── prompt_engine.py   # Vision-to-Prompt & Idea-to-Diagram engine
│   │   └── schemas.py         # Pydantic request/response models
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Split-screen Pyrompt UI
│   │   └── index.css          # Tailwind v4 styles
│   ├── vite.config.ts
│   └── package.json
├── examples/                  # Sample architecture diagrams & outputs
└── README.md