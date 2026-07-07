import os
import json
import logging
from typing import List, Dict, Any, Tuple
import numpy as np
from pydantic import BaseModel
from backend.llm_client import call_llm

logger = logging.getLogger(__name__)

# Lazy load sentence-transformers to avoid slow startup
_model = None
_guidelines: List[Dict[str, Any]] = []
_embeddings: Any = None

class ExplanationSchema(BaseModel):
    explanation: str

def get_model():
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            logger.info("Loading sentence-transformers (all-MiniLM-L6-v2)...")
            _model = SentenceTransformer("all-MiniLM-L6-v2")
            logger.info("SentenceTransformer model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load sentence-transformers: {e}. Falling back to keyword RAG.")
            _model = "fallback"
    return _model

def load_guidelines():
    global _guidelines, _embeddings
    if not _guidelines:
        filepath = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "mplads_guidelines_chunks.json")
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                _guidelines = json.load(f)
            logger.info(f"Loaded {len(_guidelines)} guideline chunks for RAG.")
            
            # Precompute embeddings if model is available
            model = get_model()
            if model != "fallback":
                texts = [g["text"] for g in _guidelines]
                _embeddings = model.encode(texts, convert_to_numpy=True)
                logger.info("Guideline embeddings precomputed.")
        except Exception as e:
            logger.error(f"Error loading guidelines or computing embeddings: {e}")
            _guidelines = []
    return _guidelines

def compute_cosine_similarity(a, b):
    # a: 1D array (query), b: 2D array (docs)
    dot_product = np.dot(b, a)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b, axis=1)
    return dot_product / (norm_a * norm_b + 1e-8)

def retrieve_top_chunk(query: str) -> Tuple[Dict[str, Any], float]:
    """Retrieves the top guideline chunk matching the query."""
    guidelines = load_guidelines()
    if not guidelines:
        return {"para_id": "UNKNOWN", "rule_name": "General Guidelines", "text": "No guidelines available."}, 0.0
        
    model = get_model()
    if model == "fallback" or _embeddings is None:
        # Fallback to keyword overlap similarity
        logger.info("Using keyword-overlap RAG fallback.")
        query_words = set(query.lower().split())
        best_idx = 0
        best_score = -1.0
        for i, g in enumerate(guidelines):
            doc_words = set(g["text"].lower().split())
            score = len(query_words.intersection(doc_words)) / (len(query_words.union(doc_words)) + 1e-8)
            if score > best_score:
                best_score = score
                best_idx = i
        return guidelines[best_idx], best_score
    else:
        # Use sentence transformer cosine similarity
        query_emb = model.encode(query, convert_to_numpy=True)
        scores = compute_cosine_similarity(query_emb, _embeddings)
        best_idx = int(np.argmax(scores))
        return guidelines[best_idx], float(scores[best_idx])

def explain_eligibility_verdict(query_text: str, is_eligible: bool, failed_rule_citation: str = None) -> Tuple[str, str]:
    """
    RAG-based explanation generator. Retrieves top guideline chunk and generates a 
    one-sentence plain-language explanation of eligibility.
    Returns: (explanation_sentence, paragraph_citation)
    """
    # 1. Retrieve top chunk
    top_chunk, score = retrieve_top_chunk(query_text)
    para_id = top_chunk["para_id"]
    rule_text = top_chunk["text"]
    
    # If the project is ineligible, retrieve based on the failed rule if cited
    if not is_eligible and failed_rule_citation:
        # Try to find a chunk matching the failed rule
        guidelines = load_guidelines()
        for g in guidelines:
            if g["rule_name"].lower() in failed_rule_citation.lower():
                top_chunk = g
                para_id = g["para_id"]
                rule_text = g["text"]
                break
                
    # 2. Use LLM to phrase a clean, single-sentence plain language explanation
    status_str = "meets the requirements of" if is_eligible else "violates or is blocked under"
    
    prompt = f"""
    You are an official spokesperson for the MP's constituency office. Explain why this citizen request is {"ELIGIBLE" if is_eligible else "INELIGIBLE"} for funding.
    
    Citizen Request: "{query_text}"
    MPLADS Guideline Reference ({para_id}): "{rule_text}"
    
    Write a single, polite, formal, plain-language sentence in English explaining the decision.
    - Citing rules but without sounding overly bureaucratic.
    - The sentence must clearly state the reason based on the guideline.
    - Do not exceed 25 words.
    
    Example Eligible: "This water supply project is eligible for MPLADS funding as it establishes a durable public utility for the entire village."
    Example Ineligible: "This assembly hall request cannot be funded because MPLADS guidelines prohibit construction on private temple properties."
    """
    
    res: ExplanationSchema = call_llm(prompt, ExplanationSchema)
    return res.explanation, para_id
