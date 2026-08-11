from abc import ABC, abstractmethod
from typing import Any, Type, TypeVar
from pydantic import BaseModel
import os
import json
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

T = TypeVar('T', bound=BaseModel)

class AIProvider(ABC):
    @abstractmethod
    def generate_structured_response(self, prompt: str, schema: Type[T]) -> T:
        """Generates a structured response conforming to the given Pydantic schema."""
        pass

class GeminiProvider(AIProvider):
    def __init__(self):
        try:
            from google import genai
            
            api_key = settings.AI_API_KEY
            if not api_key or api_key == "your_gemini_api_key_here":
                 api_key = os.environ.get("GEMINI_API_KEY", "")
                 
            if not api_key:
                logger.warning("Gemini API key is missing. AI operations will fail.")
                 
            self.client = genai.Client(api_key=api_key)
            self.model = settings.AI_MODEL
        except ImportError:
            raise RuntimeError("google-genai is not installed.")
            
    def generate_structured_response(self, prompt: str, schema: Type[T]) -> T:
        from google.genai import types
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=schema,
                    temperature=0.2, # Keep low for factual analysis
                ),
            )
            data = json.loads(response.text)
            return schema(**data)
        except Exception as e:
            logger.error(f"Error generating structured response from Gemini: {e}")
            raise

def get_ai_provider() -> AIProvider:
    provider_name = settings.AI_PROVIDER.lower()
    if provider_name == "gemini":
        return GeminiProvider()
    
    # Future providers (openai, anthropic) can be added here
    raise ValueError(f"Unsupported AI_PROVIDER: {provider_name}")
