import os
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

# Read API configuration
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


def generate_ai_response(prompt: str):

    if not API_KEY:
        raise ValueError("Gemini API key is not configured.")

    try:
        client = genai.Client(api_key=API_KEY)

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        if not response.text:
            raise ValueError("The AI model returned an empty response.")

        return response.text

    except Exception as error:
        print("Gemini API Error:", str(error))
        raise