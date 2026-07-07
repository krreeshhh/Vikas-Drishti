'use client';

import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import TopBar from '../../components/TopBar';
import SourceBadge from '../../components/SourceBadge';
import EligibilityBadge from '../../components/EligibilityBadge';
import { useLanguage } from '../../components/LanguageContext';
import { 
  submitManualRequest, 
  RequestInput, 
  SourceType, 
  PipelineResult 
} from '../../lib/api';
import { 
  PlusCircle, 
  ShieldAlert, 
  Send, 
  FileText, 
  ShieldCheck, 
  TrendingUp, 
  BookOpen, 
  ArrowRight,
  Loader2 
} from 'lucide-react';
import Link from 'next/link';

export default function LogRequest() {
  const [district, setDistrict] = useState('Coimbatore');
  const [citizenName, setCitizenName] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('public_meeting');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [staffName, setStaffName] = useState('');
  
  // States for submission/verdict
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const { t } = useLanguage();

  const steps = [
    { title: t('log.step1.title') || 'Validating Staff Credentials', desc: t('log.step1.desc') || 'Logging audit data & recording entry logs' },
    { title: t('log.step2.title') || 'Parsing Text Representation', desc: t('log.step2.desc') || 'Running extraction engines to identify category & cost' },
    { title: t('log.step3.title') || 'Auditing Guidelines Compliance', desc: t('log.step3.desc') || 'Checking Durable Asset, Land, and Trust Cost Cap restrictions' },
    { title: t('log.step4.title') || 'Aggregating Census Indicators', desc: t('log.step4.desc') || 'Querying local Tamil Nadu constituency statistics' },
    { title: t('log.step5.title') || 'Calculating priority rank', desc: t('log.step5.desc') || 'Compiling weighted eligibility and need index' }
  ];

  // Helper template simulations
  const handleTemplateSelect = (templateType: 'meeting' | 'letter' | 'rep') => {
    if (templateType === 'meeting') {
      setDescription("Panchayat President requested Rs. 65 Lakhs for construction of community hall in Valparai tribal hamlet (ST population area) on Panchayat land.");
      setSourceType('public_meeting');
      setLocation('Valparai');
      setCitizenName("Dharapuram Panchayat President");
      setStaffName("S. Ramesh (PA)");
    } else if (templateType === 'letter') {
      setDescription("Official petition letter from Ramanathapuram Welfare Trust: Request for allocation of Rs. 40 Lakhs to build a vocational training center for tribal youth on land owned by the Trust.");
      setSourceType('letter');
      setLocation('Valparai');
      setCitizenName("Ramanathapuram Welfare Trust");
      setStaffName("K. Swaminathan (Grievance Officer)");
    } else if (templateType === 'rep') {
      setDescription("Direct representation: Construction of a passenger shelter at the Pollachi bus stand for auto commuters.");
      setSourceType('direct_representation');
      setLocation('Pollachi');
      setCitizenName("Pollachi Auto Drivers Association");
      setStaffName("S. Ramesh (PA)");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location || !staffName) {
      alert("Please fill in staff name, location, and description.");
      return;
    }

    setSubmitting(true);
    setCurrentStep(0);
    setResult(null);

    const payload: RequestInput = {
      citizen_name: citizenName || undefined,
      source_type: sourceType,
      location,
      district,
      description,
      staff_name: staffName
    };

    const runRevealSteps = () => {
      return new Promise<void>((resolve) => {
        let step = 0;
        const interval = setInterval(() => {
          step += 1;
          if (step < steps.length) {
            setCurrentStep(step);
          } else {
            clearInterval(interval);
            resolve();
          }
        }, 1000);
      });
    };

    try {
      const [apiResult] = await Promise.all([
        submitManualRequest(payload),
        runRevealSteps()
      ]);
      setResult(apiResult);
    } catch (err: any) {
      console.error(err);
      alert("Failed to record manual representation: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-background min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar title={t('nav.log')} selectedDistrict={district} />

        <main className="flex-1 p-6 max-w-4xl w-full mx-auto space-y-6 overflow-y-auto">
          {/* Staff Only Banner */}
          <div className="p-4 bg-primary/5 dark:bg-primary-glow border border-primary/20 rounded-2xl flex items-start gap-3 select-none">
            <ShieldAlert className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <span className="text-xs font-bold text-primary block">{t('log.banner.title')}</span>
              <p className="text-[10px] text-text-secondary mt-0.5 leading-normal">
                {t('log.banner.desc')}
              </p>
            </div>
          </div>

          {/* Form Panel */}
          {!submitting && !result && (
            <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none">
              <div className="border-b border-border pb-4 mb-6 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold font-heading text-text-primary">{t('log.form.title')}</h3>
                  <p className="text-xs text-text-secondary">{t('log.form.sub')}</p>
                </div>
                {/* Fast Templates */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-text-secondary uppercase">{t('log.templates')}:</span>
                  <button 
                    type="button"
                    onClick={() => handleTemplateSelect('meeting')}
                    className="px-2.5 py-1 bg-background hover:bg-slate-100 dark:hover:bg-slate-800 border border-border text-[10px] font-bold text-text-primary rounded-lg transition cursor-pointer"
                  >
                    Public Meeting
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleTemplateSelect('letter')}
                    className="px-2.5 py-1 bg-background hover:bg-slate-100 dark:hover:bg-slate-800 border border-border text-[10px] font-bold text-text-primary rounded-lg transition cursor-pointer"
                  >
                    Trust Letter
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 font-sans text-text-primary">
                {/* Staff Logger ID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('log.field.staff')}</label>
                    <input 
                      type="text"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="e.g. S. Ramesh (PA)"
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.channel')} *</label>
                    <select
                      value={sourceType}
                      onChange={(e) => setSourceType(e.target.value as SourceType)}
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                    >
                      <option value="public_meeting">Public Meeting</option>
                      <option value="letter">Official Petition Letter</option>
                      <option value="direct_representation">Direct Office Representation</option>
                      <option value="social_media">Social Media Grievance</option>
                      <option value="grievance_portal">Integrated Grievance Portal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.name')}</label>
                    <input 
                      type="text"
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      placeholder="e.g. Pollachi Residents Association"
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.district')} *</label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-background border border-border px-2 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                      >
                        <option value="Coimbatore">Coimbatore</option>
                        <option value="Salem">Salem</option>
                        <option value="Madurai">Madurai</option>
                        <option value="Tiruchirappalli">Tiruchirappalli</option>
                        <option value="Thanjavur">Thanjavur</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.location')} *</label>
                      <input 
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Valparai"
                        className="w-full bg-background border border-border px-2.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">{t('log.field.desc')}</label>
                  <textarea
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter paraphrased details or transcribed text from the paper representation..."
                    className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary font-sans leading-relaxed"
                    required
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{t('log.btn.submit')}</span>
                </button>
              </form>
            </div>
          )}

          {/* Staged Load Animation */}
          {submitting && (
            <div className="bg-card border border-border p-8 rounded-2xl shadow-xs select-none flex flex-col items-center justify-center space-y-8 min-h-[350px]">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                <h3 className="text-base font-bold text-text-primary font-heading">Executing Pipeline Compliance Verifications</h3>
                <p className="text-xs text-text-secondary mt-1">Audit log initialized. Validating rules, duplication, and priority indexes...</p>
              </div>

              <div className="w-full max-w-md space-y-4">
                {steps.map((s, index) => {
                  const isActive = currentStep === index;
                  const isCompleted = currentStep > index;
                  return (
                    <div key={index} className="flex gap-3 items-start">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 border ${
                        isCompleted 
                          ? 'bg-status-green/10 border-status-green text-status-green' 
                          : isActive 
                            ? 'bg-primary/10 border-primary text-primary animate-pulse' 
                            : 'bg-background border-border text-text-secondary'
                      }`}>
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <div>
                        <h4 className={`text-xs font-bold ${isActive ? 'text-primary' : isCompleted ? 'text-text-primary' : 'text-text-secondary'}`}>
                          {s.title}
                        </h4>
                        <p className="text-[10px] text-text-secondary">{s.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Result Verdict Reveal */}
          {!submitting && result && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-text-primary">Manual Entry Audited: {result.id}</span>
                      <SourceBadge source={result.source_type} />
                    </div>
                    <p className="text-[10px] text-text-secondary mt-1">
                      Logged by Staff Member: <span className="font-bold text-text-primary">{result.staff_name}</span>
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <EligibilityBadge isEligible={result.rules_verdict.is_eligible} />
                    <span className="text-xs font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 px-3 py-1 rounded-full border border-slate-300">
                      Score: {result.ranking_info.score}/100
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 font-sans">
                  {/* Left Column: Extraction & Rules */}
                  <div className="space-y-4">
                    {/* Extractions */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{t('detail.parameters')}</span>
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between"><span className="text-text-secondary">{t('detail.category')}:</span><span className="font-bold text-text-primary">{result.extraction.project_category}</span></div>
                        <div className="flex justify-between"><span className="text-text-secondary">Estimated Cost:</span><span className="font-bold text-text-primary">₹{result.extraction.cost_estimate} Lakhs</span></div>
                        <div className="flex justify-between"><span className="text-text-secondary">Beneficiary Capacity:</span><span className="font-bold text-text-primary">{result.extraction.people_affected} residents</span></div>
                        <div className="flex justify-between"><span className="text-text-secondary">{t('detail.sc_st')}:</span><span className="font-bold text-text-primary">{result.extraction.sc_st_focus ? 'YES' : 'NO'}</span></div>
                      </div>
                    </div>

                    {/* Rules check */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                        <span>MPLADS Rules Check Verdicts</span>
                      </h4>
                      <div className="space-y-2 text-[11px]">
                        {result.rules_verdict.rules_checked.map((r, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold text-[9px] mt-0.5 ${
                              r.passed ? 'bg-status-green/10 text-status-green' : 'bg-status-red/10 text-status-red'
                            }`}>
                              {r.passed ? '✓' : '✕'}
                            </span>
                            <div>
                              <span className="font-semibold text-text-primary block">{r.rule_name} ({r.rule_cited})</span>
                              <span className="text-text-secondary text-[10px] leading-tight block">{r.detail}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Schemes & Evidence */}
                  <div className="space-y-4">
                    {/* Schemes */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                        <span>{t('detail.scheme.title')}</span>
                      </h4>
                      {result.scheme_matches.length === 0 ? (
                        <p className="text-[11px] text-text-secondary">No central scheme overlap. Fits standard MPLADS capital allocation.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {result.scheme_matches.map((s, idx) => (
                            <div key={idx} className="border-l-2 border-primary pl-2.5">
                              <span className="font-bold text-xs text-text-primary">{s.scheme_name} ({s.scheme_code})</span>
                              <p className="text-[10px] text-text-secondary mt-0.5 leading-snug">{s.match_reason}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Evidence */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                        <span>{t('detail.demand.title')}</span>
                      </h4>
                      {result.demand_evidence.available ? (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between"><span className="text-text-secondary">Metric:</span><span className="font-bold text-text-primary">{result.demand_evidence.metric_name}</span></div>
                          <div className="flex justify-between"><span className="text-text-secondary">Value:</span><span className="font-bold text-text-primary">{result.demand_evidence.metric_value} {result.demand_evidence.metric_unit}</span></div>
                          <p className="text-[10px] text-text-secondary mt-1 bg-card border border-border p-2 rounded-lg leading-relaxed">
                            {result.demand_evidence.comparative_stat}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          No direct regional dataset matches. Fits baseline local community necessity criteria.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Return controls */}
                <div className="mt-6 flex justify-end gap-3 select-none">
                  <button
                    onClick={() => setResult(null)}
                    className="px-4 py-2 border border-border bg-background hover:bg-slate-100 dark:hover:bg-slate-800 text-text-primary rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    {t('log.btn.another')}
                  </button>
                  <Link
                    href={`/request/${result.id}`}
                    className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                  >
                    <span>{t('log.btn.trace')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
