'use client';

import React, { useEffect, useState, use } from 'react';
import Sidebar from '../../../components/Sidebar';
import TopBar from '../../../components/TopBar';
import SourceBadge from '../../../components/SourceBadge';
import EligibilityBadge from '../../../components/EligibilityBadge';
import { useLanguage } from '../../../components/LanguageContext';
import { fetchRequestById, PipelineResult } from '../../../lib/api';
import { 
  ArrowLeft, 
  FileText, 
  ShieldCheck, 
  TrendingUp, 
  BookOpen, 
  Copy, 
  Award, 
  MapPin, 
  Clock, 
  User, 
  AlertCircle 
} from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RequestDetail({ params }: PageProps) {
  const resolvedParams = use(params);
  const reqId = resolvedParams.id;
  const [request, setRequest] = useState<PipelineResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    async function loadRequest() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchRequestById(reqId);
        setRequest(data);
      } catch (err: any) {
        console.error(err);
        setError(`Request ${reqId} could not be retrieved. Ensure backend FastAPI is active.`);
      } finally {
        setLoading(false);
      }
    }
    if (reqId) {
      loadRequest();
    }
  }, [reqId]);

  return (
    <div className="flex bg-background min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar title={`${t('detail.title')}: ${reqId}`} selectedDistrict="Coimbatore" />

        <main className="flex-1 p-6 max-w-5xl w-full mx-auto space-y-6 overflow-y-auto">
          {/* Back button */}
          <div className="select-none">
            <Link 
              href="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-text-primary transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('detail.back')}</span>
            </Link>
          </div>

          {loading ? (
            <div className="bg-card border border-border p-12 rounded-2xl shadow-xs text-center select-none flex flex-col items-center justify-center space-y-4">
              <span className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-xs text-text-secondary">Retrieving compliance and auditing trace records...</p>
            </div>
          ) : error || !request ? (
            <div className="bg-card border border-border p-8 rounded-2xl shadow-xs text-center select-none space-y-4">
              <AlertCircle className="w-8 h-8 text-status-red mx-auto" />
              <p className="text-sm font-semibold text-text-primary">Error Loading Pipeline Record</p>
              <p className="text-xs text-text-secondary">{error || 'Record does not exist in local index.'}</p>
              <Link 
                href="/dashboard"
                className="inline-flex px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition animate-in fade-in"
              >
                Return to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-6 font-sans">
              {/* Row 1: Brief Info Card */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold font-heading text-text-primary">{request.id}</h3>
                      <SourceBadge source={request.source_type} />
                    </div>
                    <p className="text-xs text-text-secondary mt-1">{t('detail.ingested')} {new Date(request.date_received).toLocaleString()}</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <EligibilityBadge isEligible={request.rules_verdict.is_eligible} />
                    <span className="text-sm font-extrabold bg-primary/10 border border-primary/20 text-primary px-3 py-1.5 rounded-xl">
                      Score: {request.ranking_info.score}/100
                    </span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-text-primary">
                  <div className="bg-background border border-border p-3.5 rounded-xl">
                    <span className="text-[10px] text-text-secondary font-semibold uppercase block mb-1">{t('detail.citizen')}</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <User className="w-4 h-4 text-text-secondary" />
                      <span>{request.citizen_name || 'Anonymous Submission'}</span>
                    </div>
                  </div>
                  <div className="bg-background border border-border p-3.5 rounded-xl">
                    <span className="text-[10px] text-text-secondary font-semibold uppercase block mb-1">{t('detail.staff')}</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldCheck className="w-4 h-4 text-text-secondary" />
                      <span>{request.staff_name || 'None (Citizen submission)'}</span>
                    </div>
                  </div>
                  <div className="bg-background border border-border p-3.5 rounded-xl">
                    <span className="text-[10px] text-text-secondary font-semibold uppercase block mb-1">{t('detail.location')}</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <MapPin className="w-4 h-4 text-text-secondary" />
                      <span>{request.location}, {request.district}</span>
                    </div>
                  </div>
                  <div className="bg-background border border-border p-3.5 rounded-xl">
                    <span className="text-[10px] text-text-secondary font-semibold uppercase block mb-1">{t('detail.raw')}</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <Clock className="w-4 h-4 text-text-secondary" />
                      <span className="truncate">{request.raw_input_url ? request.raw_input_url : 'Text representation'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: English / Tamil summaries and descriptions */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Proposed description and translation */}
                <div className="md:col-span-2 bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-2">{t('detail.desc')}</span>
                    <div className="bg-background border border-border p-4 rounded-xl text-xs leading-relaxed text-text-primary whitespace-pre-line select-text font-serif">
                      "{request.description}"
                    </div>
                  </div>
                  
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">English Summary</span>
                      <p className="text-xs font-semibold text-text-primary leading-normal">{request.extraction.summary_en}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">Tamil Summary</span>
                      <p className="text-xs font-semibold text-text-primary font-tamil leading-normal" lang="ta">{request.extraction.summary_ta}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">Hindi Summary</span>
                      <p className="text-xs font-semibold text-text-primary leading-normal">{request.extraction.summary_hi}</p>
                    </div>
                  </div>
                </div>

                {/* Extracted detail variables */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-4">{t('detail.parameters')}</span>
                  <div className="space-y-4 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b border-border">
                      <span className="text-text-secondary font-medium">{t('detail.category')}:</span>
                      <span className="font-bold text-text-primary bg-background border border-border px-2 py-0.5 rounded-sm">
                        {request.extraction.project_category}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-border">
                      <span className="text-text-secondary font-medium">{t('detail.cost')}:</span>
                      <span className="font-bold text-text-primary">₹{request.extraction.cost_estimate} Lakhs</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-border">
                      <span className="text-text-secondary font-medium">{t('detail.beneficiary')}:</span>
                      <span className="font-bold text-text-primary">{request.extraction.people_affected.toLocaleString()} residents</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary font-medium">{t('detail.sc_st')}:</span>
                      <span className={`font-bold uppercase text-[10px] ${request.extraction.sc_st_focus ? 'text-orange-500' : 'text-text-primary'}`}>
                        {request.extraction.sc_st_focus ? 'YES (ST/SC Habitation)' : 'NO'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Audit Rules + RAG Explanation */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Rules Details */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2 select-none">
                      <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
                      <span>{t('detail.rules.title')}</span>
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 select-none">{t('detail.rules.sub')}</p>
                  </div>
                  
                  <div className="space-y-3.5">
                    {request.rules_verdict.rules_checked.map((r, i) => (
                      <div key={i} className="flex gap-2.5 items-start">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs mt-0.5 ${
                          r.passed ? 'bg-status-green/10 text-status-green border border-status-green/20' : 'bg-status-red/10 text-status-red border border-status-red/20'
                        }`}>
                          {r.passed ? '✓' : '✕'}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-text-primary">{r.rule_name}</span>
                            <span className="text-[9px] font-mono text-text-secondary bg-background border border-border px-1 py-0.2 rounded-sm">{r.rule_cited}</span>
                          </div>
                          <span className="text-xs text-text-secondary leading-snug mt-0.5 block">{r.detail}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RAG Explanation */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2 select-none">
                      <FileText className="w-4.5 h-4.5 text-indigo-500" />
                      <span>{t('detail.rag.title')}</span>
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 select-none">{t('detail.rag.sub')}</p>
                  </div>
                  
                  <div className="bg-background border border-border p-4 rounded-xl leading-relaxed text-xs text-text-primary font-medium italic">
                    "Under the guidelines, the project is classified as {request.rules_verdict.is_eligible ? 'eligible' : 'ineligible'} because it {request.rules_verdict.is_eligible ? 'establishes durable public facilities matching development criteria.' : 'violates funding exclusions such as building quarters, private constructions, or routine renovations.'}"
                  </div>

                  <div className="border border-border/80 p-3.5 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center select-none">
                      <span className="text-[10px] font-bold text-text-secondary uppercase">{t('detail.rag.chunk')}</span>
                      <span className="text-[9px] bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded-sm">Paragraph ID: {request.rules_verdict.is_eligible ? 'MPLADS_1.1' : 'MPLADS_4.1'}</span>
                    </div>
                    <p className="text-text-secondary leading-snug text-[10px]">
                      {request.rules_verdict.is_eligible 
                        ? 'MPLADS funds must only be used for the creation of durable assets of public utility. Durable assets include community centers, school buildings, drinking water systems, public toilets, roads, and bridges.' 
                        : 'The following projects are ineligible: construction of office buildings, residential quarters for staff, religious places/temples, memorial structures, land acquisition costs, and projects costing less than Rs. 1 Lakh.'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 4: Schemes + Evidence + Clusters */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Central Program matches */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2 select-none">
                      <BookOpen className="w-4.5 h-4.5 text-blue-500" />
                      <span>{t('detail.scheme.title')}</span>
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 select-none">{t('detail.scheme.sub')}</p>
                  </div>

                  {request.scheme_matches.length === 0 ? (
                    <p className="text-xs text-text-secondary leading-relaxed bg-background p-4 rounded-xl border border-border">
                      No direct program overlap detected. Recommended for standard MPLADS budgeting.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {request.scheme_matches.map((s, idx) => (
                        <div key={idx} className="bg-background border border-border p-3 rounded-xl">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-xs text-text-primary">{s.scheme_name}</span>
                            <span className="text-[10px] font-bold text-primary">{s.scheme_code}</span>
                          </div>
                          <p className="text-[10px] text-text-secondary mt-1.5 leading-snug">{s.match_reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Local Demand Data */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2 select-none">
                      <TrendingUp className="w-4.5 h-4.5 text-orange-500" />
                      <span>{t('detail.demand.title')}</span>
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 select-none">{t('detail.demand.sub')}</p>
                  </div>

                  {request.demand_evidence.available ? (
                    <div className="bg-background border border-border p-4 rounded-xl space-y-2.5 text-xs">
                      <div>
                        <span className="text-[10px] text-text-secondary block font-semibold">Local Metric</span>
                        <span className="font-bold text-text-primary">{request.demand_evidence.metric_name}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-text-secondary block font-semibold">Recorded Value</span>
                        <span className="font-bold text-text-primary">{request.demand_evidence.metric_value} {request.demand_evidence.metric_unit}</span>
                      </div>
                      <p className="text-[10px] text-text-secondary leading-relaxed bg-card p-2 rounded-lg border border-border">
                        {request.demand_evidence.comparative_stat}
                      </p>
                      <span className="text-[9px] text-text-secondary block select-none">Source: {request.demand_evidence.source}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-text-secondary leading-relaxed bg-background p-4 rounded-xl border border-border">
                      No direct local dataset match found for {request.location} in {request.extraction.project_category}.
                    </p>
                  )}
                </div>

                {/* Near-Duplicate Clustering */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-text-primary flex items-center gap-2 select-none">
                      <Copy className="w-4.5 h-4.5 text-purple-500" />
                      <span>{t('detail.cluster.title')}</span>
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 select-none">{t('detail.cluster.sub')}</p>
                  </div>

                  <div className="bg-background border border-border p-4 rounded-xl space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] text-text-secondary block font-semibold select-none">Assigned Cluster ID</span>
                      <span className="font-mono font-bold text-text-primary text-xs">{request.cluster_info.cluster_id || 'CLUST_UNASSIGNED'}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary font-medium select-none">Identified Duplicate?</span>
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[10px] ${
                        request.cluster_info.is_duplicate 
                          ? 'bg-status-red/10 text-status-red border border-status-red/20' 
                          : 'bg-status-green/10 text-status-green border border-status-green/20'
                      }`}>
                        {request.cluster_info.is_duplicate ? 'DUPLICATE' : 'UNIQUE'}
                      </span>
                    </div>

                    {request.cluster_info.is_duplicate && (
                      <div className="p-2 bg-red-50/50 dark:bg-red-950/20 rounded-lg text-[10px] text-status-red animate-in slide-in-from-top-1">
                        Duplicate of original request: <span className="font-bold">{request.cluster_info.duplicate_of_id}</span>. Approved funds will not be double-budgeted.
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-1 border-t border-border">
                      <span className="text-text-secondary font-medium select-none">Similar Grievance Count:</span>
                      <span className="font-bold text-text-primary">{request.cluster_info.similar_requests_count} similar</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 5: Priority score formula breakdown */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-xs space-y-4">
                <div className="flex items-center gap-2 select-none">
                  <Award className="w-5 h-5 text-primary" />
                  <h4 className="font-heading font-bold text-sm text-text-primary">{t('detail.formula.title')}</h4>
                </div>
                
                <p className="text-xs text-text-secondary font-mono leading-relaxed bg-background p-4 rounded-xl border border-border">
                  {request.ranking_info.formula_explanation}
                </p>

                {/* Score variable indicators */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-center select-none pt-2">
                  <div className="bg-background border border-border p-3 rounded-xl">
                    <span className="text-[10px] text-text-secondary uppercase block mb-1">Eligibility Factor</span>
                    <span className="text-base font-bold text-text-primary">{request.ranking_info.eligibility_factor}</span>
                  </div>
                  <div className="bg-background border border-border p-3 rounded-xl">
                    <span className="text-[10px] text-text-secondary uppercase block mb-1">Demand Factor</span>
                    <span className="text-base font-bold text-text-primary">{request.ranking_info.demand_factor} / 10</span>
                  </div>
                  <div className="bg-background border border-border p-3 rounded-xl">
                    <span className="text-[10px] text-text-secondary uppercase block mb-1">Beneficiary Factor</span>
                    <span className="text-base font-bold text-text-primary">{request.ranking_info.beneficiary_factor} / 10</span>
                  </div>
                  <div className="bg-background border border-border p-3 rounded-xl">
                    <span className="text-[10px] text-text-secondary uppercase block mb-1">Cost Efficiency Factor</span>
                    <span className="text-base font-bold text-text-primary">{request.ranking_info.cost_efficiency_factor} / 10</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
