import os
import json
import logging
from typing import Type, TypeVar, Optional
import httpx
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

T = TypeVar("T", bound=BaseModel)

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "mock").lower()

def clean_json_string(text: str) -> str:
    """Strip markdown code block ticks if LLM returned them."""
    text = text.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()

def call_groq_api(prompt: str, response_schema: Type[T]) -> Optional[str]:
    if not GROQ_API_KEY:
        return None
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    # We request JSON response format
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {
                "role": "system",
                "content": f"You are a precise data extractor. You must output ONLY valid raw JSON matching this JSON schema: {response_schema.model_json_schema()}. Do not include any conversational filler, markdown formatting blocks (except ```json if required, but raw is preferred), or text outside the JSON."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.1,
        "response_format": {"type": "json_object"}
    }
    
    try:
        with httpx.Client(timeout=15.0) as client:
            res = client.post(url, headers=headers, json=payload)
            if res.status_code == 200:
                data = res.json()
                return data["choices"][0]["message"]["content"]
            else:
                logger.error(f"Groq API error: {res.status_code} - {res.text}")
    except Exception as e:
        logger.error(f"Groq API call exception: {e}")
    return None

def call_gemini_api(prompt: str, response_schema: Type[T]) -> Optional[str]:
    if not GEMINI_API_KEY:
        return None
    # Using Gemini API v1beta via direct HTTP is highly reliable
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    headers = {"Content-Type": "application/json"}
    
    payload = {
        "contents": [{
            "parts": [{
                "text": f"{prompt}\n\nRespond with strict JSON matching this schema: {json.dumps(response_schema.model_json_schema())}"
            }]
        }],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1
        }
    }
    
    try:
        with httpx.Client(timeout=15.0) as client:
            res = client.post(url, headers=headers, json=payload)
            if res.status_code == 200:
                data = res.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return text
            else:
                logger.error(f"Gemini API error: {res.status_code} - {res.text}")
    except Exception as e:
        logger.error(f"Gemini API call exception: {e}")
    return None

def local_mock_parser(prompt: str, response_schema: Type[T]) -> T:
    """A fallback rule-based parser when APIs are offline or unconfigured."""
    text = prompt.lower()
    
    # Check if we are doing RAG Explanation or Field Extraction
    # If the schema has summary_en, it's extraction.
    schema_fields = response_schema.model_fields
    
    if "summary_en" in schema_fields:
        # Category deduction
        category = "Other"
        cost = 15.0
        people = 120
        sc_st = False
        
        if any(w in text for w in ["water", "pipe", "borewell", "tank", "தண்ணீர்", "குடிநீர்", "குழாய்"]):
            category = "Water"
            cost = 12.0
            people = 350
        elif any(w in text for w in ["school", "classroom", "lab", "education", "anganwadi", "பள்ளி", "ஆய்வகம்"]):
            category = "Education"
            cost = 25.0
            people = 450
            if "anganwadi" in text:
                cost = 8.0
                people = 50
        elif any(w in text for w in ["road", "street", "culvert", "pave", "tar", "சாலை", "பாதை", "வழியாக"]):
            category = "Roads"
            cost = 45.0
            people = 600
        elif any(w in text for w in ["health", "clinic", "hospital", "phc", "ambulance", "மருத்துவமனை", "சுகாதார"]):
            category = "Health"
            cost = 30.0
            people = 1000
        elif any(w in text for w in ["toilet", "sanitation", "latrine", "sewage", "கழிப்பறை"]):
            category = "Sanitation"
            cost = 10.0
            people = 200
        
        if "sc colony" in text or "harijan" in text or "tribal" in text or "st population" in text or "மலைவாழ்" in text:
            sc_st = True
            
        summary_en = f"Mock extraction of request for {category} facilities at location."
        summary_ta = f"{category} வசதிகள் கோரும் மனுவின் மாதிரி விவரம்."
        summary_hi = f"निर्दिष्ट स्थान पर {category} सुविधाओं के विकास के लिए अनुरोध।"
        
        # Pull details from prompt if possible
        if "temple" in text or "mandapam" in text or "கோவில்" in text:
            category = "Ineligible"
            summary_en = "Request for assembly hall inside private temple premises."
            summary_ta = "தனியார் கோவில் வளாகத்திற்குள் மண்டபம் கட்டக் கோரும் மனு."
            summary_hi = "निजी मंदिर परिसर के भीतर सामुदायिक भवन के निर्माण के लिए अनुरोध।"
            cost = 15.0
            people = 150
            
        if "quarters" in text or "paint" in text or "repair" in text:
            summary_en = "Request for routine administrative building repairs."
            summary_ta = "அலுவலக கட்டிட பராமரிப்பு பணி கோரும் மனு."
            summary_hi = "कार्यालय भवन के सामान्य मरम्मत और रखरखाव कार्य के लिए अनुरोध।"
            cost = 20.0
            people = 30
            
        return response_schema(
            project_category=category,
            cost_estimate=cost,
            people_affected=people,
            sc_st_focus=sc_st,
            summary_en=summary_en,
            summary_ta=summary_ta,
            summary_hi=summary_hi
        )
    else:
        # Schema has rule_explanation or single string field. Let's look at fields
        # If it's a simple explanation string
        first_field_name = list(schema_fields.keys())[0]
        val = "The request meets initial guidelines. The asset appears durable and of public utility."
        if "temple" in text or "mandapam" in text:
            val = "Ineligible: Under MPLADS guidelines, funding cannot be allocated for religious sites or construction on private lands."
        elif "repair" in text or "paint" in text or "maintenance" in text:
            val = "Ineligible: MPLADS funds are restricted to creation of new durable assets. Routine maintenance and repairs are prohibited."
        elif "quarters" in text:
            val = "Ineligible: Construction of staff quarters or residential buildings for officers is explicitly prohibited under rule 4.1."
        
        try:
            return response_schema(**{first_field_name: val})
        except Exception:
            # return a generic dict mapped to schema
            return response_schema.model_validate({first_field_name: val})

def call_llm(prompt: str, response_schema: Type[T]) -> T:
    """
    Core entrypoint for LLM calls.
    Attempts Groq/Gemini, validates against Pydantic, retries once, fallbacks to local_mock_parser.
    """
    for attempt in range(2):
        try:
            response_text = None
            if LLM_PROVIDER == "groq" and GROQ_API_KEY:
                response_text = call_groq_api(prompt, response_schema)
            elif LLM_PROVIDER == "gemini" and GEMINI_API_KEY:
                response_text = call_gemini_api(prompt, response_schema)
            
            if response_text:
                cleaned = clean_json_string(response_text)
                obj = response_schema.model_validate_json(cleaned)
                return obj
            else:
                logger.warning(f"No LLM provider key available or empty response. Provider: {LLM_PROVIDER}")
        except Exception as e:
            logger.error(f"Attempt {attempt+1} failed to call/parse LLM output: {e}")
            if attempt == 0:
                logger.info("Retrying LLM API call...")
                continue
    
    # If all failed, return rule-based fallback
    logger.warning("Using local mock parser for extraction/RAG due to API failures or missing keys.")
    return local_mock_parser(prompt, response_schema)
