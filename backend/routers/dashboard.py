import logging
from typing import Optional, Dict
from fastapi import APIRouter
from backend.models.schemas import DashboardStats
from backend.database import db_requests
from backend.pipeline.rules_engine import tracker

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(district: Optional[str] = None):
    """
    Computes dashboard analytics, budget calculations, quota targets,
    and category/source distributions for Vikas Drishti MP Dashboard.
    """
    results = list(db_requests.values())
    if district:
        dist_clean = district.strip().lower()
        results = [r for r in results if r.district.lower() == dist_clean]
        
    total_req = len(results)
    eligible_req = [r for r in results if r.rules_verdict.is_eligible]
    eligible_count = len(eligible_req)
    
    # Calculate average priority score of eligible requests
    if eligible_req:
        avg_score = sum(r.ranking_info.score for r in eligible_req) / len(eligible_req)
    else:
        avg_score = 0.0
        
    # Calculate utilized funds, SC/ST spend from active database (excluding duplicates to avoid double counting)
    funds_utilized = 0.0
    sc_st_spend = 0.0
    
    for r in eligible_req:
        if not r.cluster_info.is_duplicate:
            cost = r.extraction.cost_estimate
            funds_utilized += cost
            if r.extraction.sc_st_focus:
                sc_st_spend += cost
                
    # Target totals: Rs 5 Crore (500 Lakhs) total.
    # SC + ST Quota targets: 15% (75 Lakhs) + 7.5% (37.5 Lakhs) = 22.5% (112.5 Lakhs)
    funds_total = 500.0
    sc_st_target = 112.5
    
    # Distributions
    category_dist: Dict[str, int] = {}
    source_dist: Dict[str, int] = {}
    
    for r in results:
        # Category
        cat = r.extraction.project_category
        category_dist[cat] = category_dist.get(cat, 0) + 1
        
        # Source
        src = r.source_type.value
        source_dist[src] = source_dist.get(src, 0) + 1
        
    return DashboardStats(
        total_requests=total_req,
        eligible_count=eligible_count,
        avg_priority_score=round(avg_score, 2),
        funds_utilized_lakhs=round(funds_utilized, 2),
        funds_total_lakhs=funds_total,
        sc_st_spend_lakhs=round(sc_st_spend, 2),
        sc_st_target_lakhs=sc_st_target,
        category_distribution=category_dist,
        source_distribution=source_dist
    )
