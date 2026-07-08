'use client';

import React, { useState } from 'react';
import CitizenSidebar from '../../components/CitizenSidebar';
import TopBar from '../../components/TopBar';
import SourceBadge from '../../components/SourceBadge';
import EligibilityBadge from '../../components/EligibilityBadge';
import { useLanguage } from '../../components/LanguageContext';
import { 
  submitCitizenRequest, 
  RequestInput, 
  SourceType, 
  PipelineResult 
} from '../../lib/api';
import { 
  Send, 
  Mic, 
  Volume2, 
  Image as ImageIcon, 
  MessageSquare, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  BookOpen 
} from 'lucide-react';
import Link from 'next/link';

export default function Submit() {
  const [district, setDistrict] = useState('Coimbatore');
  const [citizenName, setCitizenName] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('text');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [rawInputUrl, setRawInputUrl] = useState<string | undefined>(undefined);
  
  // Simulation helpers
  const [isRecording, setIsRecording] = useState(false);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [smsSimulated, setSmsSimulated] = useState(false);
  
  // Pipeline processing animation states
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const { t } = useLanguage();

  const steps = [
    { title: t('submit.step1.title') || 'Ingesting Representation', desc: t('submit.step1.desc') || 'Decoding input stream & running translation stubs' },
    { title: t('submit.step2.title') || 'Structured Extraction', desc: t('submit.step2.desc') || 'LLM parsing of category, cost, beneficiaries, and summary' },
    { title: t('submit.step3.title') || 'Statutory Guidelines Check', desc: t('submit.step3.desc') || 'Evaluating durable asset, land, and budget rules' },
    { title: t('submit.step4.title') || 'Local Demand & Scheme Alignment', desc: t('submit.step4.desc') || 'Matching Central/State welfare and TN Census datasets' },
    { title: t('submit.step5.title') || 'Priority Score Indexing', desc: t('submit.step5.desc') || 'Executing deterministic priority ranking formula' }
  ];

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      setDescription("Valparai Hill Area Village lacks a primary health center. Nearest hospital is 12 km away.");
      setSourceType('voice');
      setLocation('Valparai');
      setRawInputUrl('/mock-audio/req002.wav');
      alert("Simulated voice recording finished. Audio transcript and location captured!");
    }, 1500);
  };

  const handlePhotoSimulate = () => {
    setPhotoUploaded(true);
    setDescription("Photo submission showing broken pipe leaking drinking water onto road. We need a new distribution water pipe network in Sulur ward 4.");
    setSourceType('photo');
    setLocation('Sulur');
    setRawInputUrl('/mock-photos/leakage_sulur.jpg');
    alert("Simulated photo upload. Mock OCR read pipe breakage text successfully.");
  };

  const handleSmsSimulate = () => {
    setSmsSimulated(true);
    setDescription("Mettur village drinking water tap coverage is very low. Need JJM connection. We get water only once in 10 days.");
    setSourceType('sms');
    setLocation('Mettur');
    setDistrict('Salem');
    alert("Simulated incoming SMS gateway dump into description.");
  };

  const handleWhatsAppSimulate = () => {
    setDescription("எங்கள் கிராமத்தில் குடிநீர் பற்றாக்குறை அதிகமாக உள்ளது. சூலூர் பகுதியில் ஜல் ஜீவன் திட்டத்தில் புதிய குடிநீர் குழாய்கள் மற்றும் மேல்நிலை நீர்த்தேக்கத் தொட்டி அமைக்க வேண்டும்.");
    setSourceType('whatsapp');
    setLocation('Sulur');
    alert("Simulated WhatsApp incoming chat payload.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location) {
      alert("Please specify location and project description.");
      return;
    }

    setSubmitting(true);
    setCurrentStep(0);
    setResult(null);

    const payload: RequestInput = {
      citizen_name: citizenName || 'Anonymous Citizen',
      source_type: sourceType,
      location,
      district,
      description,
      raw_input_url: rawInputUrl
    };

    const runRevealSteps = async () => {
      for (let i = 0; i < 5; i++) {
        setCurrentStep(i);
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
    };

    try {
      // Call backend API concurrently with visual animation
      const [apiResult] = await Promise.all([
        submitCitizenRequest(payload),
        runRevealSteps()
      ]);

      setResult(apiResult);
    } catch (err: any) {
      console.error(err);
      alert("Failed to submit request: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-background min-h-screen">
      {/* Sidebar */}
      <CitizenSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar title={t('nav.submit')} selectedDistrict={district} />

        <main className="flex-1 p-6 max-w-4xl w-full mx-auto space-y-6 overflow-y-auto">
          {/* Main submit form */}
          {!submitting && !result && (
            <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none">
              <div className="border-b border-border pb-4 mb-6">
                <h3 className="text-base font-bold font-heading text-text-primary">{t('submit.form.title')}</h3>
                <p className="text-xs text-text-secondary">{t('submit.form.sub')}</p>
              </div>

              {/* Simulation buttons */}
              <div className="mb-6 p-4 bg-background border border-border rounded-xl">
                <span className="text-[10px] font-bold text-text-secondary block mb-2.5 uppercase tracking-wider">{t('submit.sim.title')}</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button 
                    type="button"
                    onClick={handleVoiceSimulate}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg border border-blue-200 transition cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>{isRecording ? 'Capturing...' : t('submit.sim.mic')}</span>
                  </button>
                  <button 
                    type="button"
                    onClick={handlePhotoSimulate}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg border border-purple-200 transition cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{t('submit.sim.photo')}</span>
                  </button>
                  <button 
                    type="button"
                    onClick={handleSmsSimulate}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200 transition cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t('submit.sim.sms')}</span>
                  </button>
                  <button 
                    type="button"
                    onClick={handleWhatsAppSimulate}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold rounded-lg border border-green-200 transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{t('submit.sim.wa')}</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 font-sans">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.name')}</label>
                    <input 
                      type="text"
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      placeholder="Enter citizen's name"
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                    />
                  </div>
                  {/* Source Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.channel')}</label>
                    <select
                      value={sourceType}
                      onChange={(e) => setSourceType(e.target.value as SourceType)}
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                    >
                      <option value="text">Text (Web Form)</option>
                      <option value="voice">Voice Recording</option>
                      <option value="photo">Photo / Scan Upload</option>
                      <option value="sms">SMS Gateway</option>
                      <option value="whatsapp">WhatsApp Message</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* District */}
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.district')}</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                    >
                      <option value="Coimbatore">Coimbatore</option>
                      <option value="Salem">Salem</option>
                      <option value="Madurai">Madurai</option>
                      <option value="Tiruchirappalli">Tiruchirappalli</option>
                      <option value="Thanjavur">Thanjavur</option>
                    </select>
                  </div>
                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.location')}</label>
                    <input 
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Kinathukadavu"
                      className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary"
                      required
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">{t('submit.field.desc')}</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the development request in English or Tamil (e.g. additional classrooms, drinking water tap connections)..."
                    className="w-full bg-background border border-border px-3.5 py-2 rounded-lg text-xs outline-none text-text-primary focus:border-primary font-sans leading-relaxed"
                    required
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{t('submit.btn.submit')}</span>
                </button>
              </form>
            </div>
          )}

          {/* Staged Animated Reveal Loading */}
          {submitting && (
            <div className="bg-card border border-border p-8 rounded-2xl shadow-xs select-none flex flex-col items-center justify-center space-y-8 min-h-[350px]">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                <h3 className="text-base font-bold text-text-primary">Vikas Drishti Intelligence pipeline running</h3>
                <p className="text-xs text-text-secondary mt-1">Analyzing statutory requirements and local demand indicators...</p>
              </div>

              {/* Progress Steps list */}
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

          {/* Detailed Verdict summary Card */}
          {!submitting && result && (
            <div className="space-y-6">
              {/* Verdict Verdict */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-xs select-none">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-text-primary">Analysis Completed: {result.id}</span>
                      <SourceBadge source={result.source_type} />
                    </div>
                    <p className="text-[10px] text-text-secondary mt-1">Grievance successfully processed and indexed inside constituency datastore</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <EligibilityBadge isEligible={result.rules_verdict.is_eligible} />
                    <span className="text-xs font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 px-3 py-1 rounded-full border border-slate-300">
                      Score: {result.ranking_info.score}/100
                    </span>
                  </div>
                </div>

                {/* Staged output segments */}
                <div className="grid md:grid-cols-2 gap-6 font-sans">
                  {/* Left Column: Extraction & Rules */}
                  <div className="space-y-4">
                    {/* Extractions */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Extracted Details (LLM)</span>
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between"><span className="text-text-secondary">{t('detail.category')}:</span><span className="font-bold text-text-primary">{result.extraction.project_category}</span></div>
                        <div className="flex justify-between"><span className="text-text-secondary">Estimated Cost:</span><span className="font-bold text-text-primary">₹{result.extraction.cost_estimate} Lakhs</span></div>
                        <div className="flex justify-between"><span className="text-text-secondary">Direct Beneficiaries:</span><span className="font-bold text-text-primary">{result.extraction.people_affected} residents</span></div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">{t('detail.sc_st')}:</span>
                          <span className={`font-bold ${result.extraction.sc_st_focus ? 'text-orange-500' : 'text-text-primary'}`}>
                            {result.extraction.sc_st_focus ? 'YES' : 'NO'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Rules evaluation */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{t('submit.rules_title') || 'MPLADS Rules Auditing'}</span>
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

                  {/* Right Column: Scheme Matching, Evidence & Priority Formula */}
                  <div className="space-y-4">
                    {/* Scheme Matches */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                        <span>{t('detail.scheme.title')}</span>
                      </h4>
                      {result.scheme_matches.length === 0 ? (
                        <p className="text-[11px] text-text-secondary">No direct program overlap detected. Recommended for standard MPLADS budgeting.</p>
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

                    {/* Local Demand Evidence */}
                    <div className="bg-background border border-border p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-text-primary mb-3 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                        <span>{t('detail.demand.title')}</span>
                      </h4>
                      {result.demand_evidence.available ? (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between"><span className="text-text-secondary">Metric Analyzed:</span><span className="font-bold text-text-primary">{result.demand_evidence.metric_name}</span></div>
                          <div className="flex justify-between"><span className="text-text-secondary">Local Value:</span><span className="font-bold text-text-primary">{result.demand_evidence.metric_value} {result.demand_evidence.metric_unit}</span></div>
                          <p className="text-[10px] text-text-secondary mt-1 bg-card border border-border p-2 rounded-lg leading-relaxed">
                            {result.demand_evidence.comparative_stat}
                          </p>
                          <span className="text-[9px] text-text-secondary block italic">Source: {result.demand_evidence.source} ({result.demand_evidence.date})</span>
                        </div>
                      ) : (
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          No direct official database match found for {result.location} in {result.extraction.project_category}. Needs local inspection.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Priority Score formula explanation */}
                <div className="mt-6 pt-4 border-t border-border bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl">
                  <h4 className="text-xs font-bold text-text-primary mb-2">{t('detail.formula.title')}</h4>
                  <p className="text-[11px] text-text-secondary font-mono leading-relaxed bg-card p-3 rounded-lg border border-border">
                    {result.ranking_info.formula_explanation}
                  </p>
                </div>

                {/* Return Buttons */}
                <div className="mt-6 flex justify-end gap-3 select-none">
                  <button
                    onClick={() => setResult(null)}
                    className="px-4 py-2 border border-border bg-background hover:bg-slate-100 dark:hover:bg-slate-800 text-text-primary rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    {t('submit.btn.another')}
                  </button>
                  <Link
                    href="/dashboard"
                    className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold transition"
                  >
                    {t('submit.btn.dashboard')} &rarr;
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
