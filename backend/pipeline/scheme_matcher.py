import os
import json
import logging
from typing import List
from backend.models.schemas import SchemeMatch, ExtractedInfo

logger = logging.getLogger(__name__)

_schemes: List[dict] = []

def load_schemes():
    global _schemes
    if not _schemes:
        filepath = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "schemes.json")
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                _schemes = json.load(f)
            logger.info(f"Loaded {len(_schemes)} schemes for matching.")
        except Exception as e:
            logger.error(f"Error loading schemes data: {e}")
            _schemes = []
    return _schemes

def match_schemes(description: str, extraction: ExtractedInfo) -> List[SchemeMatch]:
    """
    Finds national scheme overlaps based on category and description keywords.
    Pure Python, no LLM.
    """
    schemes = load_schemes()
    matches: List[SchemeMatch] = []
    desc_lower = description.lower()
    
    for s in schemes:
        category_match = extraction.project_category.lower() in [cat.lower() for cat in s["categories"]]
        
        # Check keywords
        keyword_matched = []
        for kw in s["keywords"]:
            if kw.lower() in desc_lower:
                keyword_matched.append(kw)
                
        if category_match or keyword_matched:
            reason = ""
            if category_match and keyword_matched:
                reason = f"Project matches category '{extraction.project_category}' and mentions keywords: {', '.join(keyword_matched[:3])}."
            elif category_match:
                reason = f"Project matches category '{extraction.project_category}' associated with this scheme."
            else:
                reason = f"Project description mentions matching keywords: {', '.join(keyword_matched[:3])}."
                
            matches.append(SchemeMatch(
                scheme_name=s["scheme_name"],
                scheme_code=s["scheme_code"],
                description=s["description"],
                match_reason=reason
            ))
            
    return matches
