import logging
from backend.models.schemas import ExtractedInfo
from backend.llm_client import call_llm

logger = logging.getLogger(__name__)

def simulate_transcription_translation(raw_input_url: str, text_so_far: str) -> str:
    """
    STUB: Simulates Whisper (voice-to-text) and Bhashini (translation/transliteration).
    In a real production environment, this would hit the AI4Bharat Bhashini or OpenAI Whisper endpoint
    to translate regional languages (Tamil) to English text or transcribe audio files.
    """
    # Comment: Real integration would load wave/mp3 from raw_input_url and call:
    # whisper.transcribe(audio_file) -> tamil_text
    # bhashini.translate(tamil_text, src="ta", target="en") -> english_text
    
    if "req002.wav" in raw_input_url:
        return "Valparai hill area village lacks a primary health center. Nearest hospital is 12 km away."
    elif "req010.wav" in raw_input_url:
        return "Respected MP, we request to build a new Science Laboratory for the government high school in Melur Taluk, Madurai."
    elif "req020.wav" in raw_input_url:
        return "We request funds to build a solar fence in Valparai village to protect people from wild animals."
    
    return text_so_far

def run_extraction(description: str, raw_input_url: str = None) -> ExtractedInfo:
    """
    Extracts project category, cost, beneficiaries, SC/ST focus, and summaries from the description.
    Uses LLM with strict schemas.
    """
    text_to_process = description
    if raw_input_url:
        text_to_process = simulate_transcription_translation(raw_input_url, description)
        logger.info(f"Simulated transcription result: {text_to_process}")
        
    prompt = f"""
    You are an expert civic analyst for the Indian government. Analyze this development request:
    "{text_to_process}"
    
    Extract:
    1. Category: Must be exactly one of: "Water", "Education", "Roads", "Health", "Sanitation", or "Other".
    2. Cost Estimate (INR Lakhs): A realistic float (e.g. 15.5). If not mentioned, estimate a standard rate:
       - School classrooms: 8.0 Lakhs per classroom
       - Science lab / gym: 25.0 Lakhs
       - Borewell/Water tank: 10.0 - 15.0 Lakhs
       - Public Toilet: 8.0 - 12.0 Lakhs
       - Roads/Drains: 30.0 - 60.0 Lakhs per km
       - Check dam / Check fence: 30.0 - 50.0 Lakhs
       - Ambulance: 15.0 Lakhs
       - Otherwise, default to 15.0 Lakhs.
    3. People Affected (beneficiaries): Estimate how many people directly benefit.
       - School project: 300-500 students
       - Village water/PHC: 800-2000 residents
       - Public toilet: 150-300 traders/visitors
       - Check dam: 1000+ farmers
       - General street repair: 200-400 residents
    4. SC/ST Focus: Set true ONLY if the text explicitly mentions "SC Colony", "Harijan Colony", "Tribal Hamlet", "ST areas", "மலைவாழ் மக்கள்" (tribal), or benefits marginalized communities.
    5. Summary (English): A concise one-sentence description.
    6. Summary (Tamil): A concise one-sentence translation of the summary in clean Tamil.
    7. Summary (Hindi): A concise one-sentence translation of the summary in clean Hindi.
    """
    
    extracted: ExtractedInfo = call_llm(prompt, ExtractedInfo)
    return extracted
