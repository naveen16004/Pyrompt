from pydantic import BaseModel, Field


class PromptResponse(BaseModel):
    prompt: str
    model_used: str


class DiagramRequest(BaseModel):
    idea: str = Field(..., min_length=5, description="Project description or feature idea")
    stack_hint: str = Field(default="", description="Optional preferred tech stack")


class DiagramResponse(BaseModel):
    mermaid_code: str
    model_used: str