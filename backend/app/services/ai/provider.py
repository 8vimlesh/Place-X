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

class GroqProvider(AIProvider):
    def __init__(self):
        try:
            from groq import Groq
            api_key = settings.AI_API_KEY
            if not api_key or api_key == "your_gemini_api_key_here":
                api_key = os.environ.get("GROQ_API_KEY", "")
            if not api_key:
                logger.warning("Groq API key is missing. AI operations will fail.")
            
            self.client = Groq(api_key=api_key)
            # Default to a model good at JSON if not specified
            self.model = settings.AI_MODEL if settings.AI_MODEL != "gemini-2.5-flash" else "llama-3.3-70b-versatile"
        except ImportError:
            raise RuntimeError("groq is not installed.")

    def generate_structured_response(self, prompt: str, schema: Type[T]) -> T:
        try:
            # We append the schema instruction to the prompt for Groq
            schema_json = schema.model_json_schema()
            enhanced_prompt = f"{prompt}\n\nYou must output a valid JSON object matching this schema:\n{json.dumps(schema_json)}"
            
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that strictly outputs JSON."},
                    {"role": "user", "content": enhanced_prompt}
                ],
                model=self.model,
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            data = json.loads(content)
            return schema(**data)
        except Exception as e:
            logger.error(f"Error generating structured response from Groq: {e}")
            raise

def get_ai_provider() -> AIProvider:
    provider_name = settings.AI_PROVIDER.lower()
    if provider_name == "gemini":
        return GeminiProvider()
    elif provider_name == "groq":
        return GroqProvider()
    
    # Future providers (openai, anthropic) can be added here
    raise ValueError(f"Unsupported AI_PROVIDER: {provider_name}")
