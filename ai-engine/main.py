from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

from services.llm_service import generate_ai_response, MODEL_NAME

app = FastAPI(
    title="AI Career Copilot Engine",
    description="AI-powered Career Intelligence Backend",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# EXISTING REQUEST MODEL
class AIRequest(BaseModel):
    prompt: str


# CAREER ASSISTANT REQUEST MODEL
class CareerAssistantRequest(BaseModel):
    question: str = Field(..., min_length=1)

    resume_text: Optional[str] = ""
    skills: List[str] = []
    target_role: Optional[str] = ""
    missing_skills: List[str] = []
    job_description: Optional[str] = ""
    learning_progress: Optional[str] = ""


@app.get("/")
def home():
    return {
        "success": True,
        "message": "AI Career Copilot Engine is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Engine",
        "llm_integrated": True,
        "model": MODEL_NAME
    }


# EXISTING AI TEST ENDPOINT
@app.post("/ai/test")
def test_ai(request: AIRequest):

    if not request.prompt.strip():
        raise HTTPException(
            status_code=400,
            detail="Prompt cannot be empty."
        )

    try:
        response = generate_ai_response(request.prompt)

        return {
            "success": True,
            "model": MODEL_NAME,
            "response": response
        }

    except Exception as error:
        print("AI Engine Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="AI response generation failed. Check the AI service logs."
        )


# NEW AI CAREER ASSISTANT ENDPOINT
@app.post("/ai/career-assistant")
def career_assistant(request: CareerAssistantRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    context = f"""
You are the AI Career Assistant inside an application called AI Career Copilot.

Your responsibility is to provide accurate, practical and personalized
career guidance using the user's supplied information.

IMPORTANT RULES:
1. Use the supplied context when answering.
2. Never invent skills, projects, experience or achievements.
3. If information is missing, clearly mention that it is unavailable.
4. Give practical, beginner-friendly explanations.
5. Prioritize skills relevant to the user's target role.
6. Do not claim the user has mastered a skill just because it appears
   in their resume.
7. Be honest about weaknesses and improvement areas.
8. Use clear headings and bullet points when helpful.

USER RESUME:
{request.resume_text or "Resume information not provided."}

DETECTED SKILLS:
{", ".join(request.skills) if request.skills else "Not provided."}

TARGET ROLE:
{request.target_role or "Not specified."}

MISSING SKILLS:
{", ".join(request.missing_skills) if request.missing_skills else "Not provided."}

JOB DESCRIPTION:
{request.job_description or "No job description provided."}

LEARNING PROGRESS:
{request.learning_progress or "Not provided."}

USER QUESTION:
{request.question}

Answer using the available information.
If the context is insufficient, say what additional information is needed.
"""

    try:
        response = generate_ai_response(context)

        return {
            "success": True,
            "feature": "AI Career Assistant",
            "model": MODEL_NAME,
            "answer": response
        }

    except Exception as error:
        print("Career Assistant Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Career Assistant failed to generate a response."
        )