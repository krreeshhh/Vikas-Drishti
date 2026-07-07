export type SourceType =
  | 'voice'
  | 'text'
  | 'photo'
  | 'sms'
  | 'whatsapp'
  | 'public_meeting'
  | 'letter'
  | 'direct_representation'
  | 'social_media'
  | 'grievance_portal';

export interface RequestInput {
  citizen_name?: string;
  source_type: SourceType;
  location: string;
  district: string;
  description: string;
  date_received?: string;
  staff_name?: string;
  raw_input_url?: string;
}

export interface ExtractedInfo {
  project_category: string;
  cost_estimate: number;
  people_affected: number;
  sc_st_focus: boolean;
  summary_en: string;
  summary_ta: string;
  summary_hi: string;
}

export interface RuleCheckResult {
  rule_name: string;
  passed: boolean;
  rule_cited: string;
  detail: string;
}

export interface RulesVerdict {
  is_eligible: boolean;
  rules_checked: RuleCheckResult[];
}

export interface SchemeMatch {
  scheme_name: string;
  scheme_code: string;
  description: string;
  match_reason: string;
}

export interface DemandEvidence {
  available: boolean;
  metric_name?: string;
  metric_value?: number;
  metric_unit?: string;
  comparative_stat?: string;
  source?: string;
  date?: string;
}

export interface ClusterInfo {
  cluster_id?: string;
  is_duplicate: boolean;
  duplicate_of_id?: string;
  similar_requests_count: number;
}

export interface RankingInfo {
  score: number;
  eligibility_factor: number;
  demand_factor: number;
  beneficiary_factor: number;
  cost_efficiency_factor: number;
  formula_explanation: string;
}

export interface PipelineResult {
  id: string;
  citizen_name?: string;
  source_type: SourceType;
  location: string;
  district: string;
  description: string;
  date_received: string;
  staff_name?: string;
  raw_input_url?: string;
  
  extraction: ExtractedInfo;
  rules_verdict: RulesVerdict;
  scheme_matches: SchemeMatch[];
  demand_evidence: DemandEvidence;
  cluster_info: ClusterInfo;
  ranking_info: RankingInfo;
}

export interface DashboardStats {
  total_requests: number;
  eligible_count: number;
  avg_priority_score: number;
  funds_utilized_lakhs: number;
  funds_total_lakhs: number;
  sc_st_spend_lakhs: number;
  sc_st_target_lakhs: number;
  category_distribution: Record<string, number>;
  source_distribution: Record<string, number>;
}

let baseUrl = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' ? '/api' : 'http://localhost:8000/api');

// Normalize API URL to strip trailing slashes
baseUrl = baseUrl.replace(/\/+$/, '');

// Ensure the URL ends with /api (unless it is already the relative path '/api')
if (!baseUrl.endsWith('/api') && baseUrl !== '/api') {
  baseUrl = `${baseUrl}/api`;
}

const API_BASE = baseUrl;

export async function fetchDashboardStats(district?: string): Promise<DashboardStats> {
  const url = district ? `${API_BASE}/dashboard/stats?district=${encodeURIComponent(district)}` : `${API_BASE}/dashboard/stats`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
}

export async function fetchRequests(district?: string): Promise<PipelineResult[]> {
  const url = district ? `${API_BASE}/requests?district=${encodeURIComponent(district)}` : `${API_BASE}/requests`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch requests');
  return res.json();
}

export async function fetchRequestById(id: string): Promise<PipelineResult> {
  const res = await fetch(`${API_BASE}/requests/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch request ${id}`);
  return res.json();
}

export async function submitCitizenRequest(data: RequestInput): Promise<PipelineResult> {
  const res = await fetch(`${API_BASE}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || 'Failed to submit citizen request');
  }
  return res.json();
}

export async function submitManualRequest(data: RequestInput): Promise<PipelineResult> {
  const res = await fetch(`${API_BASE}/manual-entry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || 'Failed to submit manual request');
  }
  return res.json();
}
