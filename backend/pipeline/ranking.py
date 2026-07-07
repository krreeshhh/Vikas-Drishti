import math
import logging
from backend.models.schemas import RankingInfo, ExtractedInfo, RulesVerdict, DemandEvidence

logger = logging.getLogger(__name__)

def calculate_priority_rank(
    extraction: ExtractedInfo, 
    rules: RulesVerdict, 
    demand: DemandEvidence
) -> RankingInfo:
    """
    Calculates a transparent priority score (0.0 to 100.0) based on:
    eligibility_factor * (demand_factor * 0.4 + beneficiary_factor * 0.3 + cost_efficiency_factor * 0.3) * 10
    
    All inputs are kept and explained. Pure Python.
    """
    # 1. Eligibility Factor
    eligibility_factor = 1.0 if rules.is_eligible else 0.0
    
    # 2. Demand Factor (1.0 to 10.0)
    # Default is 5.0 (medium demand) when no official dataset matches
    demand_factor = 5.0
    demand_reason = "No direct local dataset match; default medium demand (5.0/10.0) applied."
    
    if demand.available and demand.metric_value is not None:
        val = demand.metric_value
        metric = demand.metric_name.lower()
        
        if "coverage" in metric or "tap" in metric:
            # Water connection: lower coverage = higher demand
            # 100% coverage = 1.0, 0% coverage = 10.0
            demand_factor = max(1.0, min(10.0, (100.0 - val) / 10.0 + 1.0))
            demand_reason = f"Based on low household tap coverage of {val}% (high demand: {demand_factor:.2f}/10.0)."
        elif "distance" in metric:
            # Distance to PHC: further = higher demand
            # Under 2km = 1.0, 15km+ = 10.0
            demand_factor = max(1.0, min(10.0, (val / 1.5) + 1.0))
            demand_reason = f"Based on PHC distance of {val} km (critical health demand: {demand_factor:.2f}/10.0)."
        elif "ratio" in metric or "classroom" in metric:
            # Student-teacher or Student-classroom ratio: higher = higher demand
            # Target is 30. Ratio of 30 = 4.0, ratio of 60 = 10.0
            demand_factor = max(1.0, min(10.0, ((val - 20) / 5.0) + 1.0))
            demand_reason = f"Based on student-to-classroom ratio of {val}:1 (overcrowded classrooms: {demand_factor:.2f}/10.0)."
        elif "gap" in metric:
            # Sanitation gap: higher = higher demand
            demand_factor = max(1.0, min(10.0, (val / 20.0) + 1.0))
            demand_reason = f"Based on public toilet accessibility gap of {val} households/toilet ({demand_factor:.2f}/10.0)."
        elif "unconnected" in metric or "villages" in metric:
            demand_factor = max(1.0, min(10.0, (val * 2.0) + 2.0))
            demand_reason = f"Based on unconnected habitations count of {val} villages ({demand_factor:.2f}/10.0)."
            
    # 3. Beneficiary Factor (1.0 to 10.0)
    # Logarithmic scaling to avoid giant numbers dominating
    people = max(1, extraction.people_affected)
    beneficiary_factor = max(1.0, min(10.0, math.log10(people) * 3.0))
    beneficiary_reason = f"Benefits {people} citizens (scaled factor: {beneficiary_factor:.2f}/10.0)."
    
    # 4. Cost Efficiency Factor (1.0 to 10.0)
    # cost_efficiency = people / cost (beneficiaries per Lakh rupees)
    cost = max(0.1, extraction.cost_estimate)
    efficiency = people / cost
    # Scale efficiency (e.g. 50 beneficiaries/Lakh = 10.0, 1 beneficiary/Lakh = 1.0)
    cost_efficiency_factor = max(1.0, min(10.0, math.log10(efficiency + 1.0) * 4.0))
    cost_reason = f"Cost efficiency is {efficiency:.1f} people/Lakh INR (scaled factor: {cost_efficiency_factor:.2f}/10.0)."
    
    # Weighted Score
    # Weights: Demand (40%), Beneficiaries (30%), Cost Efficiency (30%)
    weighted_sum = (demand_factor * 0.4) + (beneficiary_factor * 0.3) + (cost_efficiency_factor * 0.3)
    final_score = eligibility_factor * weighted_sum * 10.0
    
    formula_explanation = (
        f"Priority Score = Eligibility ({eligibility_factor}) × ["
        f"Demand Factor ({demand_factor:.2f} × 0.4) + "
        f"Beneficiaries Factor ({beneficiary_factor:.2f} × 0.3) + "
        f"Cost Efficiency ({cost_efficiency_factor:.2f} × 0.3)] × 10. "
        f"Details: {demand_reason} {beneficiary_reason} {cost_reason}"
    )
    
    return RankingInfo(
        score=round(final_score, 2),
        eligibility_factor=eligibility_factor,
        demand_factor=round(demand_factor, 2),
        beneficiary_factor=round(beneficiary_factor, 2),
        cost_efficiency_factor=round(cost_efficiency_factor, 2),
        formula_explanation=formula_explanation
    )
