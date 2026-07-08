import logging
from typing import List, Dict, Any
from backend.models.schemas import RequestInput, PipelineResult, ExtractedInfo, RulesVerdict, SchemeMatch, DemandEvidence, ClusterInfo, RankingInfo
from backend.pipeline.extraction import run_extraction
from backend.pipeline.rules_engine import evaluate_rules, tracker
from backend.pipeline.rag_layer import explain_eligibility_verdict
from backend.pipeline.scheme_matcher import match_schemes
from backend.pipeline.demand_evidence import lookup_demand_evidence
from backend.pipeline.clustering import check_duplicate_and_cluster
from backend.pipeline.ranking import calculate_priority_rank

logger = logging.getLogger(__name__)

def run_pipeline(
    req_id: str, 
    input_data: RequestInput, 
    existing_results: List[Dict[str, Any]]
) -> PipelineResult:
    """
    Runs the entire Vikas Drishti pipeline for a single request.
    Thread-safe and deterministic where appropriate.
    """
    logger.info(f"Running pipeline for request {req_id}...")
    
    # 1. Extraction (LLM-assisted)
    extraction: ExtractedInfo = run_extraction(input_data.description, input_data.raw_input_url)
    
    # Check if this is a trust project based on keywords or if manual input details suggest it
    is_trust = "trust" in input_data.description.lower() or "ngo" in input_data.description.lower() or "society" in input_data.description.lower()
    
    # 2. Rules Evaluation (Deterministic Python)
    rules_verdict: RulesVerdict = evaluate_rules(input_data.description, extraction, is_manual_trust=is_trust)
    
    # 3. RAG Explanation
    # Find failed rule citation if any
    failed_citation = None
    if not rules_verdict.is_eligible:
        for r in rules_verdict.rules_checked:
            if not r.passed:
                failed_citation = r.rule_cited
                break
                
    explanation_sentence, para_id = explain_eligibility_verdict(
        input_data.description, 
        rules_verdict.is_eligible, 
        failed_citation
    )
    
    # We update the rules verdict detailed explanation
    # Let's keep the rules verdict but enrich it or append this to details
    
    # 4. Scheme Overlap Matching (Deterministic Python)
    scheme_matches: List[SchemeMatch] = match_schemes(input_data.description, extraction)
    
    # 5. Demand Evidence Lookup (Deterministic Python)
    demand_evidence: DemandEvidence = lookup_demand_evidence(input_data.district, input_data.location, extraction.project_category)
    
    # 6. Clustering and Deduplication (Embedding/Jaccard similarity)
    cluster_info: ClusterInfo = check_duplicate_and_cluster(req_id, input_data.description, existing_results)
    
    # 7. Ranking (Deterministic weighted priority score)
    ranking_info: RankingInfo = calculate_priority_rank(extraction, rules_verdict, demand_evidence)
    
    # 8. Update global tracker budget details if eligible
    if rules_verdict.is_eligible and not cluster_info.is_duplicate:
        # Determine if it focuses on SC or ST
        is_sc = extraction.sc_st_focus and ("sc" in input_data.description.lower() or "harijan" in input_data.description.lower() or "colony" in input_data.description.lower())
        is_st = extraction.sc_st_focus and ("st" in input_data.description.lower() or "tribal" in input_data.description.lower() or "hamlet" in input_data.description.lower() or "மலை" in input_data.description.lower())
        
        # If sc_st_focus is true but keywords didn't match, classify based on location or default to SC
        if extraction.sc_st_focus and not is_sc and not is_st:
            is_sc = True
            
        tracker.add_project(
            cost=extraction.cost_estimate,
            is_sc=is_sc,
            is_st=is_st,
            is_trust=is_trust
        )
        
    return PipelineResult(
        id=req_id,
        citizen_name=input_data.citizen_name,
        source_type=input_data.source_type,
        location=input_data.location,
        district=input_data.district,
        description=input_data.description,
        date_received=input_data.date_received,
        staff_name=input_data.staff_name,
        raw_input_url=input_data.raw_input_url,
        extraction=extraction,
        rules_verdict=rules_verdict,
        scheme_matches=scheme_matches,
        demand_evidence=demand_evidence,
        cluster_info=cluster_info,
        ranking_info=ranking_info
    )
