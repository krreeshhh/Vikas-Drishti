import logging
from typing import List, Tuple, Dict
from backend.models.schemas import RuleCheckResult, RulesVerdict, ExtractedInfo

logger = logging.getLogger(__name__)

# State tracker for cumulative constituency expenditures (in Lakhs)
# Reset or initialize dynamically based on current constituency requests
class ConstituencyTracker:
    def __init__(self, yearly_budget_lakhs: float = 500.0):
        self.yearly_budget_lakhs = yearly_budget_lakhs
        self.spent_lakhs = 0.0
        self.sc_spent_lakhs = 0.0
        self.st_spent_lakhs = 0.0
        self.trust_spent_lakhs = 0.0
        self.trust_ids_funded: List[str] = []

    def reset(self):
        self.spent_lakhs = 0.0
        self.sc_spent_lakhs = 0.0
        self.st_spent_lakhs = 0.0
        self.trust_spent_lakhs = 0.0
        self.trust_ids_funded = []

    def add_project(self, cost: float, is_sc: bool, is_st: bool, is_trust: bool):
        self.spent_lakhs += cost
        if is_sc:
            self.sc_spent_lakhs += cost
        if is_st:
            self.st_spent_lakhs += cost
        if is_trust:
            self.trust_spent_lakhs += cost

# Global tracker for Coimbatore/TN constituency demo
tracker = ConstituencyTracker()

def evaluate_rules(description: str, extraction: ExtractedInfo, is_manual_trust: bool = False) -> RulesVerdict:
    """
    Evaluates MPLADS rules deterministically in pure Python.
    No LLM calls.
    """
    desc_lower = description.lower()
    rules_checked: List[RuleCheckResult] = []
    is_eligible = True
    
    # 1. Durable Public Asset Check
    durable_passed = True
    durable_detail = "Project creates a durable asset of public utility (water system, school wing, road, PHC)."
    durable_citation = "MPLADS Guideline 1.1 - Durable Assets"
    
    ineligible_keywords = ["temple", "church", "mosque", "shrine", "கோவில்", "கோயில்", "மண்டபம்", "assembly hall"]
    maintenance_keywords = ["repair", "maintenance", "paint", "painting", "renovation", "பராமரிப்பு", "வண்ணம்"]
    quarters_keywords = ["quarters", "residential", "residence", "தங்குமிடம்"]
    
    if any(kw in desc_lower for kw in ineligible_keywords) and "government school" not in desc_lower:
        durable_passed = False
        durable_detail = "Ineligible: Religious structures or community halls inside private/religious properties are prohibited."
        durable_citation = "MPLADS Guideline 4.1 - Ineligible Works (Religious sites)"
    elif any(kw in desc_lower for kw in quarters_keywords):
        durable_passed = False
        durable_detail = "Ineligible: Construction of residential quarters or staff housings for employees is prohibited."
        durable_citation = "MPLADS Guideline 4.1 - Ineligible Works (Staff Quarters)"
    elif any(kw in desc_lower for kw in maintenance_keywords) and "dam" not in desc_lower and "road" not in desc_lower:
        durable_passed = False
        durable_detail = "Ineligible: Routine repairs, painting, and maintenance works are not permitted; funds must create new durable assets."
        durable_citation = "MPLADS Guideline 1.1 - Durable Assets Requirement"
        
    rules_checked.append(RuleCheckResult(
        rule_name="Durable Asset",
        passed=durable_passed,
        rule_cited=durable_citation,
        detail=durable_detail
    ))
    
    # 2. Public Land Ownership Check
    land_passed = True
    land_detail = "Project is on public municipal, panchayat, or government institutional land."
    land_citation = "MPLADS Guideline 1.2 - Land Ownership"
    
    if "private land" in desc_lower or "patta land" in desc_lower or "temple land" in desc_lower:
        land_passed = False
        land_detail = "Ineligible: MPLADS works cannot be executed on private or commercial lands."
        land_citation = "MPLADS Guideline 1.2 - Public Ownership Requirement"
        
    rules_checked.append(RuleCheckResult(
        rule_name="Public Land",
        passed=land_passed,
        rule_cited=land_citation,
        detail=land_detail
    ))
    
    # 3. Cost Threshold Check (Minimum Rs 1 Lakh)
    cost_passed = True
    cost_detail = f"Project estimated cost is Rs. {extraction.cost_estimate:.2f} Lakhs, which is above the Rs. 1.0 Lakh minimum threshold."
    cost_citation = "MPLADS Guideline 4.1 - Minimum Cost"
    
    if extraction.cost_estimate < 1.0:
        cost_passed = False
        cost_detail = f"Ineligible: Project cost (Rs. {extraction.cost_estimate:.2f} Lakhs) is below the minimum required limit of Rs. 1.0 Lakh."
        cost_citation = "MPLADS Guideline 4.1 - Cost Limits"
        
    rules_checked.append(RuleCheckResult(
        rule_name="Cost Threshold",
        passed=cost_passed,
        rule_cited=cost_citation,
        detail=cost_detail
    ))
    
    # 4. Trust/Society Allocation Limit Check (Max 50 Lakhs per project / 1 Crore cumulative)
    trust_passed = True
    trust_detail = "Not a Trust/Society project, or project is within the Rs. 50 Lakhs Trust limit."
    trust_citation = "MPLADS Guideline 2.1 - Trust Allocation"
    
    is_trust = is_manual_trust or "trust" in desc_lower or "ngo" in desc_lower or "society" in desc_lower
    if is_trust:
        if extraction.cost_estimate > 50.0:
            trust_passed = False
            trust_detail = f"Ineligible: Trust/Society project cost (Rs. {extraction.cost_estimate:.2f} Lakhs) exceeds the maximum limit of Rs. 50 Lakhs per trust."
            trust_citation = "MPLADS Guideline 2.1 - Trust Cost Cap"
        elif tracker.trust_spent_lakhs + extraction.cost_estimate > 100.0:
            trust_passed = False
            trust_detail = f"Ineligible: Cumulative trust allocations (current: Rs. {tracker.trust_spent_lakhs:.2f} Lakhs + requested: Rs. {extraction.cost_estimate:.2f} Lakhs) would exceed the yearly ceiling of Rs. 1.0 Crore."
            trust_citation = "MPLADS Guideline 2.1 - Cumulative Trust Ceiling"
        else:
            trust_detail = f"Eligible Trust Project: Project cost (Rs. {extraction.cost_estimate:.2f} Lakhs) fits within cumulative limit of Rs. 1.0 Crore."
            
    rules_checked.append(RuleCheckResult(
        rule_name="Trust Limits",
        passed=trust_passed,
        rule_cited=trust_citation,
        detail=trust_detail
    ))
    
    # 5. Yearly Constituency Budget Cap Check (5 Crores / 500 Lakhs)
    budget_passed = True
    budget_detail = f"Constituency spent: Rs. {tracker.spent_lakhs:.2f} Lakhs. Remaining budget: Rs. {tracker.yearly_budget_lakhs - tracker.spent_lakhs:.2f} Lakhs."
    budget_citation = "MPLADS Guideline - Annual Allocation"
    
    if tracker.spent_lakhs + extraction.cost_estimate > tracker.yearly_budget_lakhs:
        budget_passed = False
        budget_detail = f"Ineligible: Project cost (Rs. {extraction.cost_estimate:.2f} Lakhs) exceeds the remaining constituency annual budget (Rs. {tracker.yearly_budget_lakhs - tracker.spent_lakhs:.2f} Lakhs)."
        budget_citation = "MPLADS Guideline - 5 Crore Cap"
        
    rules_checked.append(RuleCheckResult(
        rule_name="Budget Capacity",
        passed=budget_passed,
        rule_cited=budget_citation,
        detail=budget_detail
    ))
    
    # Final Verdict: must pass ALL checks
    for rule in rules_checked:
        if not rule.passed:
            is_eligible = False
            break
            
    return RulesVerdict(is_eligible=is_eligible, rules_checked=rules_checked)
