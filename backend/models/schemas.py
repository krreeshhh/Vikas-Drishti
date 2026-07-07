from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class SourceType(str, Enum):
    VOICE = "voice"
    TEXT = "text"
    PHOTO = "photo"
    SMS = "sms"
    WHATSAPP = "whatsapp"
    PUBLIC_MEETING = "public_meeting"
    LETTER = "letter"
    DIRECT_REPRESENTATION = "direct_representation"
    SOCIAL_MEDIA = "social_media"
    GRIEVANCE_PORTAL = "grievance_portal"

class RequestInput(BaseModel):
    citizen_name: Optional[str] = None
    source_type: SourceType
    location: str = Field(..., description="Village, Ward, or Street name")
    district: str = Field(..., description="District in Tamil Nadu (e.g. Coimbatore, Salem)")
    description: str = Field(..., description="Raw text of the request or staff paraphrasing")
    date_received: str = Field(default_factory=lambda: datetime.now().isoformat())
    staff_name: Optional[str] = None
    raw_input_url: Optional[str] = None

class ExtractedInfo(BaseModel):
    project_category: str = Field(..., description="Category like Water, Education, Roads, Health, Sanitation, etc.")
    cost_estimate: float = Field(..., description="Estimated cost in INR Lakhs")
    people_affected: int = Field(..., description="Number of direct/indirect beneficiaries")
    sc_st_focus: bool = Field(..., description="True if project is in SC/ST habitation or directly benefits SC/ST community")
    summary_en: str = Field(..., description="English translation/paraphrase summary")
    summary_ta: str = Field(..., description="Tamil translation/paraphrase summary")
    summary_hi: str = Field(..., description="Hindi translation/paraphrase summary")

class RuleCheckResult(BaseModel):
    rule_name: str
    passed: bool
    rule_cited: str
    detail: str

class RulesVerdict(BaseModel):
    is_eligible: bool
    rules_checked: List[RuleCheckResult]

class SchemeMatch(BaseModel):
    scheme_name: str
    scheme_code: str
    description: str
    match_reason: str

class DemandEvidence(BaseModel):
    available: bool
    metric_name: Optional[str] = None
    metric_value: Optional[float] = None
    metric_unit: Optional[str] = None
    comparative_stat: Optional[str] = None
    source: Optional[str] = None
    date: Optional[str] = None

class ClusterInfo(BaseModel):
    cluster_id: Optional[str] = None
    is_duplicate: bool = False
    duplicate_of_id: Optional[str] = None
    similar_requests_count: int = 0

class RankingInfo(BaseModel):
    score: float
    eligibility_factor: float
    demand_factor: float
    beneficiary_factor: float
    cost_efficiency_factor: float
    formula_explanation: str

class PipelineResult(BaseModel):
    id: str
    citizen_name: Optional[str] = None
    source_type: SourceType
    location: str
    district: str
    description: str
    date_received: str
    staff_name: Optional[str] = None
    raw_input_url: Optional[str] = None
    
    # Pipeline stages
    extraction: ExtractedInfo
    rules_verdict: RulesVerdict
    scheme_matches: List[SchemeMatch]
    demand_evidence: DemandEvidence
    cluster_info: ClusterInfo
    ranking_info: RankingInfo

class DashboardStats(BaseModel):
    total_requests: int
    eligible_count: int
    avg_priority_score: float
    funds_utilized_lakhs: float
    funds_total_lakhs: float
    sc_st_spend_lakhs: float
    sc_st_target_lakhs: float
    category_distribution: Dict[str, int]
    source_distribution: Dict[str, int]
