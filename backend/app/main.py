from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from app.schemas import PromptResponse
from app.prompt_engine import generate_one_shot_prompt

load_dotenv()

app = FastAPI(title="Pyrompt API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/generate-prompt", response_model=PromptResponse)
async def generate_prompt(
    file: UploadFile = File(...),
    stack_hint: str = Form(default="")
):
    if file.content_type not in {"image/png", "image/jpeg", "image/webp"}:
        raise HTTPException(status_code=400, detail="Only PNG, JPEG, or WebP images are supported.")

    image_bytes = await file.read()
    try:
        prompt_text, model_used = generate_one_shot_prompt(
            image_bytes=image_bytes,
            mime_type=file.content_type,
            stack_hint=stack_hint,
        )
        return PromptResponse(prompt=prompt_text, model_used=model_used)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))