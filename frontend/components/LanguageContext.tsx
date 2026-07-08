'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'ta' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    ta: string;
    hi: string;
  };
}

const TRANSLATIONS: Translations = {
  // Navigation & Shell
  'nav.dashboard': {
    en: 'MP Dashboard',
    ta: 'நாடாளுமன்ற எம்பி டேஷ்போர்டு',
    hi: 'सांसद डैशबोर्ड'
  },
  'nav.log': {
    en: 'Log Request (Staff)',
    ta: 'மனுவை பதிவிடு (அலுவலகம்)',
    hi: 'अनुरोध दर्ज करें (कर्मचारी)'
  },
  'nav.submit': {
    en: 'Submit Request (Citizen)',
    ta: 'மனு சமர்ப்பி (பொதுமக்கள்)',
    hi: 'अनुरोध भेजें (नागरिक)'
  },
  'nav.signout': {
    en: 'Sign Out',
    ta: 'வெளியேறு',
    hi: 'साइन आउट'
  },
  'nav.coimbatore': {
    en: 'Coimbatore Constituency',
    ta: 'கோயம்புத்தூர் தொகுதி',
    hi: 'कोयंबटूर निर्वाचन क्षेत्र'
  },
  'nav.staff': {
    en: 'MP Office Staff',
    ta: 'எம்பி அலுவலக பணியாளர்',
    hi: 'सांसद कार्यालय कर्मचारी'
  },
  
  // TopBar
  'topbar.title': {
    en: 'Constituency Development Planning Console',
    ta: 'தொகுதி வளர்ச்சி திட்டமிடல் முனையம்',
    hi: 'संसदीय क्षेत्र विकास योजना कंसोल'
  },
  'topbar.subtitle': {
    en: 'Official MP Office Planning Workspace',
    ta: 'அதிகாரப்பூர்வ எம்பி அலுவலக திட்டமிடல் தளம்',
    hi: 'आधिकारिक सांसद कार्यालय योजना कार्यक्षेत्र'
  },
  'topbar.hq': {
    en: 'Coimbatore HQ',
    ta: 'கோவை தலைமை',
    hi: 'कोयंबटूर मुख्यालय'
  },

  // KPI Cards
  'kpi.total': {
    en: 'Total Requests Ingested',
    ta: 'பெறப்பட்ட மொத்த மனுக்கள்',
    hi: 'कुल प्राप्त अनुरोध'
  },
  'kpi.eligible': {
    en: 'Eligible & Ready Works',
    ta: 'தகுதியான & தயார் பணிகள்',
    hi: 'योग्य और तैयार कार्य'
  },
  'kpi.score': {
    en: 'Avg Priority Score',
    ta: 'சராசரி முன்னுரிமை மதிப்பெண்',
    hi: 'औसत प्राथमिकता स्कोर'
  },
  'kpi.fund': {
    en: 'Fund Utilized (Lakhs)',
    ta: 'பயன்படுத்தப்பட்ட நிதி (இலட்சத்தில்)',
    hi: 'उपयोग की गई निधि (लाख)'
  },
  'kpi.all_channels': {
    en: 'All intake channels active',
    ta: 'அனைத்து சேனல்களும் செயல்பாட்டில்',
    hi: 'सभी माध्यम सक्रिय हैं'
  },
  'kpi.passed_audits': {
    en: 'Passed statutory audits',
    ta: 'அனைத்து தணிக்கைகளிலும் தேர்ச்சி',
    hi: 'वैधानिक ऑडिट में उत्तीर्ण'
  },
  'kpi.high_value': {
    en: 'High development value',
    ta: 'உயர்ந்த தொகுதி மேம்பாட்டு மதிப்பு',
    hi: 'उच्च विकास मूल्य'
  },
  'kpi.budget_cap': {
    en: 'Out of ₹500L annual cap',
    ta: '₹5 கோடி ஆண்டு வரம்பில்',
    hi: '₹500 लाख वार्षिक सीमा में'
  },

  // Map & Quota
  'map.title': {
    en: 'Constituency Development Hotspots',
    ta: 'தொகுதி வளர்ச்சி பகுதிகள் (வரைபடம்)',
    hi: 'संसदीय क्षेत्र विकास हॉटस्पॉट'
  },
  'map.sub': {
    en: 'Eligible request geographic clustering and priority indices',
    ta: 'தகுதியான மனுக்களின் இருப்பிடங்கள் மற்றும் முன்னுரிமை குறியீடுகள்',
    hi: 'योग्य अनुरोध भौगोलिक क्लस्टरिंग और प्राथमिकता सूचकांक'
  },
  'quota.title': {
    en: 'MPLADS Quota Tracking',
    ta: 'இட ஒதுக்கீடு கண்காணிப்பு (SC/ST)',
    hi: 'सांसद निधि कोटा ट्रैकिंग'
  },
  'quota.sub': {
    en: 'Mandatory regulatory spend allocation for marginalized community areas.',
    ta: 'ஒடுக்கப்பட்ட மக்களின் பகுதிகளுக்கான கட்டாய நிதி ஒதுக்கீடு கண்காணிப்பு.',
    hi: 'हाशिए पर मौजूद समुदायों के लिए अनिवार्य नियामक खर्च आवंटन।'
  },
  'quota.sc': {
    en: 'SC Habitation (15% Target)',
    ta: 'பட்டியலின மக்கள் பகுதி (15% இலக்கு)',
    hi: 'अनुसूचित जाति बस्ती (15% लक्ष्य)'
  },
  'quota.st': {
    en: 'ST Habitation (7.5% Target)',
    ta: 'பழங்குடியின மக்கள் பகுதி (7.5% இலக்கு)',
    hi: 'अनुसूचित जनजाति बस्ती (7.5% लक्ष्य)'
  },
  'quota.met': {
    en: 'Met',
    ta: 'நிறைவடைந்தது',
    hi: 'पूर्ण'
  },
  'quota.pending': {
    en: 'Pending',
    ta: 'நிலுவையில்',
    hi: 'लंबित'
  },

  // Fund Panel
  'fund.title': {
    en: 'MPLADS Fund Utilization',
    ta: 'நிதி பயன்பாடு சுருக்கம்',
    hi: 'सांसद निधि उपयोग सारांश'
  },
  'fund.sub': {
    en: 'Cumulative financial summary of recommended works for this fiscal year.',
    ta: 'நடப்பு நிதியாண்டில் பரிந்துரைக்கப்பட்ட பணிகளின் ஒட்டுமொத்த நிதிச் சுருக்கம்.',
    hi: 'इस वित्तीय वर्ष के लिए अनुशंसित कार्यों का संचयी वित्तीय सारांश।'
  },
  'fund.recommended': {
    en: 'RECOMMENDED SPEND',
    ta: 'பரிந்துரைக்கப்பட்ட தொகை',
    hi: 'अनुशंसित खर्च'
  },
  'fund.balance': {
    en: 'AVAILABLE BALANCE',
    ta: 'மீதமுள்ள தொகை',
    hi: 'उपलब्ध शेष'
  },
  'fund.overall': {
    en: 'Overall Utilization',
    ta: 'ஒட்டுமொத்த நிதி பயன்பாடு',
    hi: 'कुल उपयोग'
  },
  'fund.category_share': {
    en: 'Project Category Share',
    ta: 'வகை வாரியான திட்டங்களின் பங்கு',
    hi: 'परियोजना श्रेणी हिस्सेदारी'
  },
  
  // Table / Pipeline List
  'list.title': {
    en: 'Prioritized Requests Pipeline',
    ta: 'முன்னுரிமை மனுக்கள் பட்டியல்',
    hi: 'प्राथमिकता प्राप्त अनुरोध पाइपलाइन'
  },
  'list.sub': {
    en: 'Transparent ranking based on eligibility, local demand, beneficiaries, and cost effectiveness',
    ta: 'தகுதி, உள்ளூர் தேவை, பயனாளிகள் மற்றும் செலவு செயல்திறன் ஆகியவற்றின் அடிப்படையில் வெளிப்படையான தரவரிசை',
    hi: 'प्राथमिकता तर्कसंगत और पारदर्शी स्कोर पर आधारित है'
  },
  'list.cols.rank': {
    en: 'Rank',
    ta: 'வரிசை',
    hi: 'रैंक'
  },
  'list.cols.project': {
    en: 'Proposed Project',
    ta: 'பரிந்துரைக்கப்பட்ட பணி',
    hi: 'प्रस्तावित परियोजना'
  },
  'list.cols.location': {
    en: 'Location',
    ta: 'இருப்பிடம்',
    hi: 'स्थान'
  },
  'list.cols.source': {
    en: 'Origin Source',
    ta: 'வரப்பெற்ற வழி',
    hi: 'स्रोत माध्यम'
  },
  'list.cols.cost': {
    en: 'Cost (Lakh)',
    ta: 'மதிப்பீடு (லட்சம்)',
    hi: 'लागत (लाख)'
  },
  'list.cols.score': {
    en: 'Score',
    ta: 'மதிப்பெண்',
    hi: 'स्कोर'
  },
  'list.total': {
    en: 'Total',
    ta: 'மொத்தம்',
    hi: 'कुल'
  },
  'list.beneficiaries': {
    en: 'beneficiaries',
    ta: 'பயனாளிகள்',
    hi: 'लाभार्थी'
  },
  'list.sc_st_target': {
    en: 'SC/ST Target',
    ta: 'SC/ST பகுதி',
    hi: 'एससी/एसटी लक्ष्य'
  },
  'list.trace': {
    en: 'View Pipeline Trace',
    ta: 'தணிக்கை தடத்தை காண்',
    hi: 'विश्लेषण देखें'
  },
  
  // Disclaimer
  'disclaimer.title': {
    en: 'ILLUSTRATIVE DEMO',
    ta: 'மாதிரி செயல்விளக்கம்',
    hi: 'काल्पनिक प्रदर्शन'
  },
  'disclaimer.desc': {
    en: 'This is a simulated portal. The state emblem and data are illustrative for development review purposes.',
    ta: 'இது ஒரு மாதிரி தளம். அரசு சின்னம் மற்றும் தரவுகள் தணிக்கை மதிப்பாய்வு நோக்கங்களுக்காக மட்டுமே காட்டப்படுகின்றன.',
    hi: 'यह एक सिम्युलेटेड पोर्टल है। राज्य प्रतीक और डेटा केवल समीक्षा के उद्देश्य से प्रदर्शित हैं।'
  },

  // Landing Page (/)
  'landing.tag': {
    en: 'Government-Grade Civic Tech Prototype',
    ta: 'அரசு தணிக்கை தரம் கொண்ட மாதிரி தளம்',
    hi: 'सरकारी ग्रेड नागरिक तकनीक प्रोटोटाइप'
  },
  'landing.title': {
    en: 'Vikas Drishti Constituency Development & Planning Portal',
    ta: 'விகாஸ் த்ரிஷ்டி தொகுதி வளர்ச்சி & திட்டமிடல் தளம்',
    hi: 'विकास दृष्टि संसदीय क्षेत्र विकास और योजना पोर्टल'
  },
  'landing.desc': {
    en: 'Transparently bridging citizen grievances and constituency funding. Designed for Lok Sabha MPs to optimize MPLADS fund utilization under guidelines with RAG verification.',
    ta: 'பொதுமக்களின் மனுக்களையும் தொகுதி நிதியையும் வெளிப்படையான முறையில் இணைக்கிறது. எம்பிஎல்ஏடிஎஸ் நிதிப் பயன்பாட்டை நெறிமுறைப்படுத்த வடிவமைக்கப்பட்டுள்ளது.',
    hi: 'नागरिक शिकायतों और निर्वाचन क्षेत्र निधि को पारदर्शी रूप से जोड़ना। दिशा-निर्देशों के तहत सांसद निधि के उपयोग को अनुकूलित करने के लिए डिज़ाइन किया गया।'
  },
  'landing.staff_card.title': {
    en: 'MP Office Workspace',
    ta: 'நாடாளுமன்ற எம்பி அலுவலக தளம்',
    hi: 'सांसद कार्यालय कार्यक्षेत्र'
  },
  'landing.staff_card.desc': {
    en: 'Review development requests, check automatically calculated eligibility under MPLADS rules, match overlapping national welfare schemes, view demand hotspots, and track quotas.',
    ta: 'தொகுதி மேம்பாட்டு மனுக்களை மதிப்பாய்வு செய்யவும், தகுதியை தானாகவே சரிபார்க்கவும், தேசிய நலத்திட்டங்களை ஒப்பிடவும் மற்றும் ஒதுக்கீடுகளைக் கண்காணிக்கவும்.',
    hi: 'विकास अनुरोधों की समीक्षा करें, नियमों के तहत पात्रता की जांच करें, राष्ट्रीय कल्याण योजनाओं का मिलान करें, मांग हॉटस्पॉट और कोटा ट्रैक करें।'
  },
  'landing.staff_card.btn': {
    en: 'Enter MP Dashboard',
    ta: 'நிர்வாக டேஷ்போர்டுக்குள் செல்',
    hi: 'प्रवेश व्यवस्थापक डैशबोर्ड'
  },
  'landing.staff_card.footer': {
    en: 'For MP, PAs, and District Grievance Officers',
    ta: 'நாடாளுமன்ற உறுப்பினர்கள் மற்றும் தொகுதி அலுவலர்களுக்காக',
    hi: 'सांसद, पीए और जिला शिकायत अधिकारियों के लिए'
  },
  'landing.citizen_card.title': {
    en: 'Citizen Public Portal',
    ta: 'பொதுமக்கள் மனு சமர்ப்பிக்கும் தளம்',
    hi: 'नागरिक सार्वजनिक पोर्टल'
  },
  'landing.citizen_card.desc': {
    en: 'Submit development requests for your village or ward. Supports voice recordings, text descriptions, or photo uploads. Simulate WhatsApp-style representation messaging.',
    ta: 'உங்கள் கிராமம் அல்லது வார்டுக்கான வளர்ச்சிப் பணிகளை கோரவும். குரல் பதிவுகள், உரை விவரங்கள் அல்லது புகைப்படப் பதிவேற்றங்களை ஆதரிக்கிறது.',
    hi: 'अपने गांव या वार्ड के लिए विकास अनुरोध भेजें। आवाज रिकॉर्डिंग, पाठ विवरण या फोटो अपलोड का समर्थन करता है।'
  },
  'landing.citizen_card.btn': {
    en: 'Submit Grievance or Request',
    ta: 'புதிய மனுவை சமர்ப்பிக்கவும்',
    hi: 'शिकायत या अनुरोध भेजें'
  },
  'landing.citizen_card.footer': {
    en: 'Open representation panel for public submissions',
    ta: 'பொதுமக்கள் சமர்ப்பிப்பதற்கான திறந்த தளம்',
    hi: 'सार्वजनिक प्रस्तुतियों के लिए खुला प्रतिनिधित्व पैनल'
  },

  // Citizen Submit Page (/submit)
  'submit.form.title': {
    en: 'File a Local Development Request',
    ta: 'வளர்ச்சி கோரிக்கை மனு சமர்ப்பிக்கவும்',
    hi: 'स्थानीय विकास अनुरोध दर्ज करें'
  },
  'submit.form.sub': {
    en: 'Simulate citizen petition intakes through various digital channels.',
    ta: 'பல்வேறு டிஜிட்டல் வழிகள் மூலம் பொதுமக்களின் மனுக்களை சமர்ப்பிப்பதை உருவகப்படுத்தவும்.',
    hi: 'विभिन्न डिजिटल माध्यमों से नागरिक याचिकाओं को दर्ज करना।'
  },
  'submit.sim.title': {
    en: 'Fast Simulation Shortcuts',
    ta: 'விரைவான உள்ளீட்டு குறுக்குவழிகள்',
    hi: 'त्वरित सिमुलेशन शॉर्टकट'
  },
  'submit.sim.mic': {
    en: 'Simulate Mic',
    ta: 'குரல் உள்ளீடு',
    hi: 'माइक सिमुलेशन'
  },
  'submit.sim.photo': {
    en: 'Simulate Photo',
    ta: 'புகைப்பட உள்ளீடு',
    hi: 'फोटो सिमुलेशन'
  },
  'submit.sim.sms': {
    en: 'Simulate SMS',
    ta: 'எஸ்எம்எஸ் உள்ளீடு',
    hi: 'एसएमएस सिमुलेशन'
  },
  'submit.sim.wa': {
    en: 'WhatsApp Tamil',
    ta: 'வாட்ஸ்அப் தமிழ்',
    hi: 'व्हाट्सएप तमिल'
  },
  'submit.field.name': {
    en: 'Citizen Name (Optional)',
    ta: 'பொதுமக்கள் பெயர் (விருப்பத்திற்குரியது)',
    hi: 'नागरिक का नाम (वैकल्पिक)'
  },
  'submit.field.channel': {
    en: 'Input Channel',
    ta: 'வரப்பெற்ற வழிமுறை',
    hi: 'इनपुट चैनल'
  },
  'submit.field.district': {
    en: 'District',
    ta: 'மாவட்டம்',
    hi: 'जिला'
  },
  'submit.field.location': {
    en: 'Location / Village / Ward',
    ta: 'இருப்பிடம் / கிராமம் / வார்டு',
    hi: 'स्थान / गांव / वार्ड'
  },
  'submit.field.desc': {
    en: 'Request Details (Free Text or Voice Transcript)',
    ta: 'கோரிக்கை விவரங்கள் (உரை அல்லது குரல் விவரம்)',
    hi: 'अनुरोध विवरण (पाठ या आवाज प्रतिलेख)'
  },
  'submit.btn.submit': {
    en: 'Submit Representation to Pipeline',
    ta: 'மனுவை தணிக்கைக்கு சமர்ப்பிக்கவும்',
    hi: 'पाइपलाइन में अनुरोध जमा करें'
  },
  'submit.btn.another': {
    en: 'Submit Another Request',
    ta: 'மற்றொரு மனுவை சமர்ப்பிக்கவும்',
    hi: 'दूसरा अनुरोध दर्ज करें'
  },
  'submit.btn.dashboard': {
    en: 'Go to MP Dashboard',
    ta: 'டேஷ்போர்டுக்குச் செல்லவும்',
    hi: 'सांसद डैशबोर्ड पर जाएं'
  },
  
  // Staff Log Request (/log-request)
  'log.banner.title': {
    en: 'INTERNAL STAFF WORKSTATION ONLY',
    ta: 'அலுவலக பணியாளர்கள் பயன்பாட்டிற்கு மட்டும்',
    hi: 'केवल आंतरिक कर्मचारी कार्यस्थान'
  },
  'log.banner.desc': {
    en: 'Use this portal to log paper petitions, letters, representations from public meetings, or grievances imported via social media and regional portals. Recorded work tracks audit trail credentials.',
    ta: 'பொதுக்கூட்டங்கள் அல்லது மனுக்கள் மூலம் பெறப்படும் கோரிக்கைகளை பதிய இத்தளத்தை பயன்படுத்தவும். பதிவு செய்யப்படும் விவரங்கள் தணிக்கை செய்யப்படுகின்றன.',
    hi: 'आधिकारिक याचिकाओं, पत्रों या बैठकों से प्राप्त अनुरोधों को दर्ज करने के लिए इस पोर्टल का उपयोग करें। यह ऑडिट क्रेडेंशियल्स को ट्रैक करता है।'
  },
  'log.form.title': {
    en: 'Log a Citizen Representation',
    ta: 'பொதுமக்கள் மனுவை பதிவு செய்யவும்',
    hi: 'नागरिक प्रतिनिधित्व दर्ज करें'
  },
  'log.form.sub': {
    en: 'Input official representation details received offline.',
    ta: 'அலுவலகத்தில் பெறப்பட்ட அதிகாரப்பூர்வ கோரிக்கை விவரங்களை உள்ளிடவும்.',
    hi: 'ऑफलाइन प्राप्त आधिकारिक प्रतिनिधित्व विवरण इनपुट करें।'
  },
  'log.templates': {
    en: 'Templates',
    ta: 'மாதிரிகள்',
    hi: 'टेम्पलेट'
  },
  'log.field.staff': {
    en: 'Logging Staff Name / Designation *',
    ta: 'பதிவு செய்யும் அலுவலர் பெயர் / பதவி *',
    hi: 'दर्ज करने वाले कर्मचारी का नाम / पद *'
  },
  'log.field.desc': {
    en: 'Petition Content / Staff Paraphrasing *',
    ta: 'மனுவின் உள்ளடக்கம் / சுருக்கம் *',
    hi: 'याचिका सामग्री / कर्मचारी संक्षेपण *'
  },
  'log.btn.submit': {
    en: 'Audit and Index Representation',
    ta: 'மனுவை தணிக்கை செய்து பதியவும்',
    hi: 'ऑडिट और प्रतिनिधित्व अनुक्रमित करें'
  },
  'log.btn.another': {
    en: 'Log Another Petition',
    ta: 'மற்றொரு மனுவை பதியவும்',
    hi: 'दूसरा अनुरोध दर्ज करें'
  },
  'log.btn.trace': {
    en: 'View Full Pipeline Trace',
    ta: 'முழு தணிக்கை தடத்தை காண்',
    hi: 'संपूर्ण पाइपलाइन विश्लेषण देखें'
  },

  // Request Details Page (/request/[id])
  'detail.back': {
    en: 'Back to MP Dashboard',
    ta: 'டேஷ்போர்டுக்குத் திரும்புக',
    hi: 'सांसद डैशबोर्ड पर वापस जाएं'
  },
  'detail.title': {
    en: 'Request Auditing',
    ta: 'மனு தணிக்கை விவரம்',
    hi: 'अनुरोध ऑडिटिंग'
  },
  'detail.ingested': {
    en: 'Ingested on',
    ta: 'பெறப்பட்ட நாள்',
    hi: 'दर्ज किया गया'
  },
  'detail.citizen': {
    en: 'Citizen Submitter',
    ta: 'மனுதாரர்',
    hi: 'नागरिक आवेदक'
  },
  'detail.staff': {
    en: 'Staff Auditor',
    ta: 'அலுவலக தணிக்கையாளர்',
    hi: 'कर्मचारी लेखा परीक्षक'
  },
  'detail.location': {
    en: 'Panchayat / Location',
    ta: 'ஊராட்சி / இருப்பிடம்',
    hi: 'पंचायत / स्थान'
  },
  'detail.raw': {
    en: 'Raw Input Source',
    ta: 'மூல உள்ளீடு விவரம்',
    hi: 'मूल इनपुट स्रोत'
  },
  'detail.desc': {
    en: 'Original representation description',
    ta: 'மனுவின் அசல் உள்ளடக்கம்',
    hi: 'मूल प्रतिनिधित्व विवरण'
  },
  'detail.parameters': {
    en: 'Extracted project parameters',
    ta: 'பிரித்தெடுக்கப்பட்ட திட்ட அளவுருக்கள்',
    hi: 'निकाले गए परियोजना मापदंड'
  },
  'detail.category': {
    en: 'Work Category',
    ta: 'பணி வகை',
    hi: 'कार्य श्रेणी'
  },
  'detail.cost': {
    en: 'Cost Estimate (Lakhs)',
    ta: 'மதிப்பீட்டு செலவு (இலட்சத்தில்)',
    hi: 'अनुमानित लागत (लाख में)'
  },
  'detail.beneficiary': {
    en: 'Direct Beneficiaries',
    ta: 'நேரடி பயனாளிகள்',
    hi: 'प्रत्यक्ष लाभार्थी'
  },
  'detail.sc_st': {
    en: 'SC/ST Community Area',
    ta: 'SC/ST மக்கள் பகுதி',
    hi: 'एससी/एसटी समुदाय क्षेत्र'
  },
  'detail.rules.title': {
    en: 'MPLADS statutory evaluation audit details',
    ta: 'எம்பிஎல்ஏடிஎஸ் தணிக்கை விதிமுறைகள் விவரம்',
    hi: 'सांसद निधि वैधानिक मूल्यांकन ऑडिट विवरण'
  },
  'detail.rules.sub': {
    en: 'Deterministically checked using local rules engine.',
    ta: 'உள்ளூர் விதிமுறை இயந்திரம் மூலம் உறுதிப்படுத்தப்பட்டது.',
    hi: 'स्थानीय नियम इंजन का उपयोग करके जांचा गया।'
  },
  'detail.rag.title': {
    en: 'RAG Plain-Language explanations (LLM)',
    ta: 'எளிய மொழி விளக்க தணிக்கை (LLM RAG)',
    hi: 'आरएजी सरल-भाषा स्पष्टीकरण (LLM)'
  },
  'detail.rag.sub': {
    en: 'Paraphrased from guidelines without being the deciding authority.',
    ta: 'நெறிமுறைகளில் இருந்து பெறப்பட்ட சுருக்கம், இது இறுதி முடிவல்ல.',
    hi: 'अंतिम निर्णय के बिना दिशानिर्देशों से संक्षेपण।'
  },
  'detail.rag.chunk': {
    en: 'Retrieved Guideline Chunk',
    ta: 'ஒப்பீடு செய்யப்பட்ட நெறிமுறை பகுதி',
    hi: 'पुनर्प्राप्त दिशानिर्देश खंड'
  },
  'detail.scheme.title': {
    en: 'Program Integration',
    ta: 'இணைக்கப்படக்கூடிய திட்டங்கள்',
    hi: 'योजना एकीकरण'
  },
  'detail.scheme.sub': {
    en: 'Overlapping National welfare schemas.',
    ta: 'ஒரே மாதிரியான பிற அரசு திட்டங்கள்.',
    hi: 'समान सरकारी कल्याण योजनाएं।'
  },
  'detail.demand.title': {
    en: 'Demand Evidence',
    ta: 'தேவை ஆதார தணிக்கை',
    hi: 'मांग साक्ष्य'
  },
  'detail.demand.sub': {
    en: 'Census & department metrics validation.',
    ta: 'மக்கள் தொகை கணக்கெடுப்பு மற்றும் துறை சார்ந்த புள்ளிவிவரங்கள்.',
    hi: 'जनगणना और विभागीय डेटा सत्यापन।'
  },
  'detail.cluster.title': {
    en: 'Deduplication & Clustering',
    ta: 'மனு நகல் கண்டறிதல் & தொகுத்தல்',
    hi: 'डुप्लीकेशन और क्लस्टरिंग'
  },
  'detail.cluster.sub': {
    en: 'Cross-reference indexing for similar petitions.',
    ta: 'ஒரே மாதிரியான மனுக்களை கண்டறிதல்.',
    hi: 'समान याचिकाओं के लिए क्रॉस-रेफरेंस इंडेक्सिंग।'
  },
  'detail.formula.title': {
    en: 'Arithmetic priority score breakdown',
    ta: 'முன்னுரிமை மதிப்பெண் கணக்கீடு விவரம்',
    hi: 'प्राथमिकता स्कोर गणना विवरण'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('vikas-drishti-lang') as Language;
    if (savedLang) {
      setLanguage(savedLang);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem('vikas-drishti-lang', language);
  }, [language, mounted]);

  const t = (key: string): string => {
    if (!TRANSLATIONS[key]) {
      return key;
    }
    return TRANSLATIONS[key][language] || TRANSLATIONS[key]['en'];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
