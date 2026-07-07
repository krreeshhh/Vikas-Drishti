import uuid
import logging
from fastapi import APIRouter, HTTPException
from backend.models.schemas import PipelineResult, RequestInput, SourceType
from backend.database import db_requests
from backend.pipeline.runner import run_pipeline

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/manual-entry", tags=["Staff Manual Entry"])

@router.post("", response_model=PipelineResult)
def log_staff_request(payload: RequestInput):
    """
    NEW - MP Office Manual Entry endpoint.
    Accepts requests filed by staff (Meetings, Letters, Direct Representations, etc.).
    Runs the exact same pipeline and records staff credentials.
    """
    # Enforce manual source type tags
    allowed_sources = [
        SourceType.PUBLIC_MEETING, 
        SourceType.LETTER, 
        SourceType.DIRECT_REPRESENTATION, 
        SourceType.SOCIAL_MEDIA, 
        SourceType.GRIEVANCE_PORTAL
    ]
    if payload.source_type not in allowed_sources:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid source type for staff manual log. Must be one of: {', '.join([s.value for s in allowed_sources])}"
        )
        
    if not payload.staff_name:
        raise HTTPException(
            status_code=400,
            detail="Staff Name is required to log internal representations."
        )

    new_id = f"REQ_{uuid.uuid4().hex[:6].upper()}"
    logger.info(f"Received manual staff request by {payload.staff_name}. Generating ID: {new_id}")
    
    # Get existing requests
    existing = [r.model_dump() for r in db_requests.values()]
    
    try:
        result = run_pipeline(new_id, payload, existing)
        db_requests[new_id] = result
        return result
    except Exception as e:
        logger.error(f"Error processing manual entry for {new_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Pipeline processing failed: {str(e)}")
