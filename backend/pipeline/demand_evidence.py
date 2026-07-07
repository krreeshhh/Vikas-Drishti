import os
import json
import logging
from typing import List
from backend.models.schemas import DemandEvidence, ExtractedInfo

logger = logging.getLogger(__name__)

_datasets: List[dict] = []

def load_demand_datasets():
    global _datasets
    if not _datasets:
        filepath = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "demand_datasets_tn.json")
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                _datasets = json.load(f)
            logger.info(f"Loaded {len(_datasets)} mock demand records for TN.")
        except Exception as e:
            logger.error(f"Error loading demand datasets: {e}")
            _datasets = []
    return _datasets

def lookup_demand_evidence(district: str, location: str, category: str) -> DemandEvidence:
    """
    Looks up mock local statistics for a given district, location, and category.
    Returns available=False if no local dataset match exists.
    """
    datasets = load_demand_datasets()
    dist_clean = district.strip().lower()
    loc_clean = location.strip().lower()
    cat_clean = category.strip().lower()
    
    # Try exact match first (district, location, category)
    for row in datasets:
        if row["district"].lower() == dist_clean and row["location"].lower() == loc_clean and row["category"].lower() == cat_clean:
            return DemandEvidence(
                available=True,
                metric_name=row["metric_name"],
                metric_value=row["metric_value"],
                metric_unit=row["metric_unit"],
                comparative_stat=row["comparative_stat"],
                source=row["source"],
                date=row["date"]
            )
            
    # Try partial match (location + category)
    for row in datasets:
        if row["location"].lower() == loc_clean and row["category"].lower() == cat_clean:
            return DemandEvidence(
                available=True,
                metric_name=row["metric_name"],
                metric_value=row["metric_value"],
                metric_unit=row["metric_unit"],
                comparative_stat=row["comparative_stat"],
                source=row["source"],
                date=row["date"]
            )
            
    # Fallback when no dataset match is available
    return DemandEvidence(
        available=False,
        comparative_stat="No official local dataset match found for this location and category. Needs direct verification by field officers."
    )
