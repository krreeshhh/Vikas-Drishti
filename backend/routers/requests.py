import uuid
import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks
from backend.models.schemas import PipelineResult, RequestInput, SourceType
from backend.database import db_requests
from backend.pipeline.runner import run_pipeline

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/requests", tags=["Requests"])

@router.get("", response_model=List[PipelineResult])
def list_requests(district: Optional[str] = None):
    """
    Returns all processed requests.
    Optionally filters by district (e.g. Coimbatore).
    Sorted by ranking score descending (highest priority first).
    """
    results = list(db_requests.values())
    if district:
        dist_clean = district.strip().lower()
        results = [r for r in results if r.district.lower() == dist_clean]
        
    # Sort: Eligible first, then by priority score descending, then by date descending
    # Ineligible projects will have score 0, placing them at the bottom.
    results.sort(key=lambda r: (r.rules_verdict.is_eligible, r.ranking_info.score, r.date_received), reverse=True)
    return results

@router.get("/{req_id}", response_model=PipelineResult)
def get_request(req_id: str):
    """
    Returns full pipeline tracing for a single request.
    """
    if req_id not in db_requests:
        raise HTTPException(status_code=404, detail="Request not found")
    return db_requests[req_id]

@router.post("", response_model=PipelineResult)
def submit_citizen_request(payload: RequestInput):
    """
    Ingests a new citizen-submitted request (voice, text, photo, sms, whatsapp).
    Runs it through the complete extraction -> rules -> scheme -> demand -> clustering -> ranking pipeline.
    """
    new_id = f"REQ_{uuid.uuid4().hex[:6].upper()}"
    logger.info(f"Received new citizen request. Generating ID: {new_id}")
    
    # Get existing requests as dictionary list for duplicate checking
    existing = [r.model_dump() for r in db_requests.values()]
    
    try:
        result = run_pipeline(new_id, payload, existing)
        # Store in db
        db_requests[new_id] = result
        return result
    except Exception as e:
        logger.error(f"Error executing pipeline for request {new_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Pipeline processing failed: {str(e)}")
