import os
import json
import logging
from typing import Dict, List, Any
from backend.models.schemas import RequestInput, PipelineResult, ExtractedInfo, SourceType
from backend.pipeline.runner import run_pipeline
from backend.pipeline.rules_engine import tracker

logger = logging.getLogger(__name__)

# Shared in-memory database of processed requests
db_requests: Dict[str, PipelineResult] = {}

# Hand-crafted extractions for the 30 seed requests to guarantee instant load and zero LLM cost on startup
SEED_EXTRACTIONS = {
    "REQ_001": {
        "project_category": "Education", "cost_estimate": 24.0, "people_affected": 450, "sc_st_focus": False,
        "summary_en": "Construction of three new classrooms at Kinathukadavu Government Higher Secondary School.",
        "summary_ta": "கிணத்துக்கடவு அரசு மேல்நிலைப் பள்ளிக்கு மூன்று புதிய வகுப்பறைகள் கட்டுதல்.",
        "summary_hi": "किणत्तुक्कडवु सरकारी उच्चतर माध्यमिक विद्यालय में तीन नए कक्षाओं का निर्माण।"
    },
    "REQ_002": {
        "project_category": "Health", "cost_estimate": 30.0, "people_affected": 1200, "sc_st_focus": True,
        "summary_en": "Establishment of a primary health sub-center in Valparai Hill Area village.",
        "summary_ta": "வால்பாறை மலைப்பகுதியில் புதிய ஆரம்ப சுகாதார துணை நிலையம் அமைத்தல்.",
        "summary_hi": "वालपाराई पहाड़ी क्षेत्र के गाँव में एक प्राथमिक स्वास्थ्य उप-केंद्र की स्थापना।"
    },
    "REQ_003": {
        "project_category": "Water", "cost_estimate": 15.0, "people_affected": 850, "sc_st_focus": False,
        "summary_en": "Installation of drinking water pipelines and an overhead water tank in Sulur.",
        "summary_ta": "சூலூரில் குடிநீர் விநியோக குழாய்கள் மற்றும் மேல்நிலை நீர்த்தேக்கத் தொட்டி அமைத்தல்.",
        "summary_hi": "सुलूर में पीने के पानी की पाइपलाइनों और एक ओवरहेड पानी की टंकी की स्थापना।"
    },
    "REQ_004": {
        "project_category": "Sanitation", "cost_estimate": 10.0, "people_affected": 300, "sc_st_focus": False,
        "summary_en": "Construction of a public toilet facility near the Pollachi weekly market area.",
        "summary_ta": "பொள்ளாச்சி வாரச்சந்தை அருகே பொதுக் கழிப்பறை வசதி அமைத்தல்.",
        "summary_hi": "पॉलची साप्ताहिक बाजार क्षेत्र के पास एक सार्वजनिक शौचालय सुविधा का निर्माण।"
    },
    "REQ_005": {
        "project_category": "Roads", "cost_estimate": 45.0, "people_affected": 600, "sc_st_focus": False,
        "summary_en": "Laying of a tar-paved road connecting Annur village to the local highway.",
        "summary_ta": "அன்னூர் கிராமத்தை நெடுஞ்சாலையுடன் இணைக்கும் தார் சாலை அமைத்தல்.",
        "summary_hi": "अन्नूर गाँव को स्थानीय राजमार्ग से जोड़ने वाली एक डामर सड़क का निर्माण।"
    },
    "REQ_006": {
        "project_category": "Water", "cost_estimate": 12.0, "people_affected": 400, "sc_st_focus": True,
        "summary_en": "Drilling of a deep borewell and solar pump installation for drinking water at Thondamuthur Harijan Colony.",
        "summary_ta": "தொண்டாமுத்தூர் ஹரிஜன் காலனியில் ஆழ்துளை கிணறு மற்றும் சோலார் பம்ப் அமைத்தல்.",
        "summary_hi": "तौंदामुत्तूर हरिजन कॉलोनी में पीने के पानी के लिए एक गहरे बोरवेल और सौर पंप की स्थापना।"
    },
    "REQ_007": {
        "project_category": "Other", "cost_estimate": 15.0, "people_affected": 150, "sc_st_focus": False,
        "summary_en": "Request for concrete assembly hall construction inside private temple premises.",
        "summary_ta": "தனியார் கோவில் வளாகத்திற்குள் மண்டபம் கட்டக் கோரும் மனு.",
        "summary_hi": "निजी मंदिर परिसर के भीतर सामुदायिक सभा हॉल के निर्माण के लिए अनुरोध।"
    },
    "REQ_008": {
        "project_category": "Other", "cost_estimate": 20.0, "people_affected": 30, "sc_st_focus": False,
        "summary_en": "Request for routine painting and repair works of the Pollachi Municipality Revenue Office.",
        "summary_ta": "பொள்ளாச்சி நகராட்சி வருவாய் அலுவலக கட்டிட பராமரிப்பு பணி கோரும் மனு.",
        "summary_hi": "पॉलची नगर पालिका राजस्व कार्यालय भवन की सामान्य पेंटिंग और मरम्मत कार्य।"
    },
    "REQ_009": {
        "project_category": "Water", "cost_estimate": 18.0, "people_affected": 900, "sc_st_focus": False,
        "summary_en": "Expansion of JJM drinking water tap connection coverage in Mettur village.",
        "summary_ta": "மேட்டூர் கிராமத்தில் ஜேஜேஎம் குடிநீர் குழாய் இணைப்புகளை விரிவாக்கம் செய்தல்.",
        "summary_hi": "मेट्टूर गाँव में जेजेएम पेयजल नल कनेक्शन कवरेज का विस्तार।"
    },
    "REQ_010": {
        "project_category": "Education", "cost_estimate": 25.0, "people_affected": 350, "sc_st_focus": False,
        "summary_en": "Construction of a new Science Laboratory for the government high school in Melur, Madurai.",
        "summary_ta": "மதுரை மேலூர் அரசு மேல்நிலைப் பள்ளிக்கு புதிய அறிவியல் ஆய்வகம் கட்டுதல்.",
        "summary_hi": "मेलूर, मदुरै में सरकारी उच्च विद्यालय के लिए एक नई विज्ञान प्रयोगशाला का निर्माण।"
    },
    "REQ_011": {
        "project_category": "Sanitation", "cost_estimate": 35.0, "people_affected": 1500, "sc_st_focus": False,
        "summary_en": "Construction of storm water drainage network to prevent flooding in Palayamkottai main street.",
        "summary_ta": "பாளையங்கோட்டை மெயின் தெருவில் வெள்ளத்தைத் தடுக்க வடிகால் வசதி அமைத்தல்.",
        "summary_hi": "पालयमकोट्टई मुख्य सड़क में बाढ़ को रोकने के लिए तूफान जल निकासी नेटवर्क का निर्माण।"
    },
    "REQ_012": {
        "project_category": "Health", "cost_estimate": 15.0, "people_affected": 5000, "sc_st_focus": False,
        "summary_en": "Provision of a fully equipped ambulance for Lalgudi Government Hospital in Trichy.",
        "summary_ta": "திருச்சி லால்குடி அரசு மருத்துவமனைக்கு முழுமையாக பொருத்தப்பட்ட ஆம்புலன்ஸ் வழங்குதல்.",
        "summary_hi": "त्रिची के लालगुडी सरकारी अस्पताल के लिए एक पूर्ण सुसज्जित एम्बुलेंस का प्रावधान।"
    },
    "REQ_013": {
        "project_category": "Education", "cost_estimate": 16.0, "people_affected": 300, "sc_st_focus": False,
        "summary_en": "Adding additional classrooms at Kinathukadavu Government Higher Secondary School.",
        "summary_ta": "கிணத்துக்கடவு அரசு மேல்நிலைப் பள்ளிக்கு கூடுதல் வகுப்பறைகள் கட்டுதல்.",
        "summary_hi": "किणत्तुक्कडवु सरकारी उच्चतर माध्यमिक विद्यालय में अतिरिक्त कक्षाओं का निर्माण।"
    },
    "REQ_014": {
        "project_category": "Water", "cost_estimate": 8.0, "people_affected": 250, "sc_st_focus": False,
        "summary_en": "Repairing and replacing broken drinking water pipelines in Sulur Ward 4.",
        "summary_ta": "சூலூர் வார்டு 4 இல் சேதமடைந்த குடிநீர் குழாய்களை மாற்றுதல்.",
        "summary_hi": "सुलूर वार्ड 4 में टूटी हुई पेयजल पाइपलाइनों की मरम्मत और बदलाव।"
    },
    "REQ_015": {
        "project_category": "Roads", "cost_estimate": 50.0, "people_affected": 700, "sc_st_focus": False,
        "summary_en": "Converting the muddy access road in Delta village, Thanjavur, into a tar-paved road.",
        "summary_ta": "தஞ்சாவூர் டெல்டா கிராம மண் சாலையை தார் சாலையாக தரம் உயர்த்துதல்.",
        "summary_hi": "तंजावुर के डेल्टा गाँव में मिट्टी की सड़क को डामर सड़क में तब्दील करना।"
    },
    "REQ_016": {
        "project_category": "Education", "cost_estimate": 40.0, "people_affected": 200, "sc_st_focus": True,
        "summary_en": "Construction of a vocational training center for tribal youth in Valparai by a registered Welfare Trust.",
        "summary_ta": "பதிவு செய்யப்பட்ட அறக்கட்டளை மூலம் வால்பாறையில் பழங்குடியின இளைஞர்களுக்கான தொழிற்பயிற்சி நிலையம் அமைத்தல்.",
        "summary_hi": "पंजीकृत कल्याण ट्रस्ट द्वारा वालपाराई में आदिवासी युवाओं के लिए एक व्यावसायिक प्रशिक्षण केंद्र का निर्माण।"
    },
    "REQ_017": {
        "project_category": "Other", "cost_estimate": 65.0, "people_affected": 800, "sc_st_focus": True,
        "summary_en": "Construction of a community assembly hall in Valparai tribal hamlet (ST population area) on Panchayat land.",
        "summary_ta": "வால்பாறை பழங்குடியின கிராமத்தில் (ST பகுதி) ஊராட்சி நிலத்தில் சமுதாய கூடம் கட்டுதல்.",
        "summary_hi": "पंचांग भूमि पर वालपाराई आदिवासी बस्ती (ST क्षेत्र) में एक सामुदायिक सभा हॉल का निर्माण।"
    },
    "REQ_018": {
        "project_category": "Water", "cost_estimate": 6.5, "people_affected": 500, "sc_st_focus": False,
        "summary_en": "Installation of a drinking water RO plant for students at Kinathukadavu government high school.",
        "summary_ta": "கிணத்துக்கடவு அரசு உயர்நிலைப் பள்ளி மாணவர்களுக்கு குடிநீர் ஆர்.ஓ சுத்திகரிப்பு நிலையம் அமைத்தல்.",
        "summary_hi": "किणत्तुक्कडवु सरकारी उच्च विद्यालय में छात्रों के लिए पेयजल आरओ संयंत्र की स्थापना।"
    },
    "REQ_019": {
        "project_category": "Roads", "cost_estimate": 32.0, "people_affected": 1000, "sc_st_focus": False,
        "summary_en": "Paving and repair of internal roads at the Erode weekly market area.",
        "summary_ta": "ஈரோடு வாரச்சந்தை பகுதியின் உள்புறச் சாலைகளை சீரமைத்து அமைத்தல்.",
        "summary_hi": "ईरोड साप्ताहिक बाजार क्षेत्र में आंतरिक सड़कों की मरम्मत और डामरीकरण।"
    },
    "REQ_020": {
        "project_category": "Other", "cost_estimate": 35.0, "people_affected": 1200, "sc_st_focus": True,
        "summary_en": "Installation of a solar power fence in Valparai village to prevent animal-human conflict.",
        "summary_ta": "விலங்கு-மனித மோதல்களைத் தடுக்க வால்பாறையில் சூரிய சக்தி மின்வேலி அமைத்தல்.",
        "summary_hi": "पशु-मानव संघर्ष को रोकने के लिए वालपाराई गाँव में एक सौर ऊर्जा बाड़ की स्थापना।"
    },
    "REQ_021": {
        "project_category": "Other", "cost_estimate": 55.0, "people_affected": 2500, "sc_st_focus": False,
        "summary_en": "Construction of a sports library and indoor gym in Pollachi Municipal Park.",
        "summary_ta": "பொள்ளாச்சி நகராட்சி பூங்காவில் விளையாட்டு நூலகம் மற்றும் உடற்பயிற்சி கூடம் கட்டுதல்.",
        "summary_hi": "पॉलची नगर पालिका पार्क में एक खेल पुस्तकालय और इनडोर जिम का निर्माण।"
    },
    "REQ_022": {
        "project_category": "Water", "cost_estimate": 45.0, "people_affected": 1500, "sc_st_focus": False,
        "summary_en": "Construction of a concrete check dam across the stream in Annur for groundwater recharge.",
        "summary_ta": "நிலத்தடி நீர் செறிவூட்டலுக்காக அன்னூரில் உள்ள ஓடையின் குறுக்கே தடுப்பணை கட்டுதல்.",
        "summary_hi": "भूजल पुनर्भरण के लिए अन्नूर में ओडई के पार एक कंक्रीट चेक डैम का निर्माण।"
    },
    "REQ_023": {
        "project_category": "Health", "cost_estimate": 25.0, "people_affected": 3000, "sc_st_focus": False,
        "summary_en": "Procuring laboratory diagnostic equipment for Sulur Primary Health Center.",
        "summary_ta": "சூலூர் ஆரம்ப சுகாதார நிலையத்திற்கு ஆய்வக கண்டறியும் உபகரணங்கள் வாங்குதல்.",
        "summary_hi": "सुलूर प्राथमिक स्वास्थ्य केंद्र के लिए नैदानिक प्रयोगशाला उपकरण की खरीद।"
    },
    "REQ_024": {
        "project_category": "Roads", "cost_estimate": 12.0, "people_affected": 1800, "sc_st_focus": False,
        "summary_en": "Installation of high-mast solar street lights at Vellore local bazaar street.",
        "summary_ta": "வேலூர் பஜார் தெருவில் உயர்கோபுர சூரிய மின்விளக்குகள் அமைத்தல்.",
        "summary_hi": "वेल्लोर स्थानीय बाजार सड़क पर उच्च-मस्तूल सौर स्ट्रीट लाइट की स्थापना।"
    },
    "REQ_025": {
        "project_category": "Water", "cost_estimate": 12.0, "people_affected": 350, "sc_st_focus": True,
        "summary_en": "Laying drinking water pipelines and public taps for SC Colony in Sulur Ward 10.",
        "summary_ta": "சூலூர் வார்டு 10 இல் உள்ள எஸ்சி காலனிக்கு குடிநீர் விநியோக குழாய் மற்றும் பொது குழாய் அமைத்தல்.",
        "summary_hi": "सुलूर वार्ड 10 में एससी कॉलोनी के लिए पेयजल पाइपलाइन और सार्वजनिक नल बिछाना।"
    },
    "REQ_026": {
        "project_category": "Education", "cost_estimate": 14.0, "people_affected": 100, "sc_st_focus": False,
        "summary_en": "Construction of a permanent Anganwadi pre-school building in Kinathukadavu village.",
        "summary_ta": "கிணத்துக்கடவு கிராமத்தில் நிரந்தர அங்கன்வாடி முன்பள்ளி கட்டிடம் கட்டுதல்.",
        "summary_hi": "किणत्तुक्कडवु गाँव में एक स्थायी आंगनवाड़ी प्री-स्कूल भवन का निर्माण।"
    },
    "REQ_027": {
        "project_category": "Water", "cost_estimate": 28.0, "people_affected": 800, "sc_st_focus": False,
        "summary_en": "Concrete lining of the local agricultural irrigation canal in Annur village.",
        "summary_ta": "அன்னூர் கிராமத்தில் விவசாய பாசன கால்வாயை கான்கிரீட் மூலம் சீரமைத்தல்.",
        "summary_hi": "अन्नूर गाँव में स्थानीय कृषि सिंचाई नहर की कंक्रीट अस्तर।"
    },
    "REQ_028": {
        "project_category": "Health", "cost_estimate": 35.0, "people_affected": 20, "sc_st_focus": False,
        "summary_en": "Construction of residential staff quarters for doctors at the Valparai PHC compound.",
        "summary_ta": "வால்பாறை ஆரம்ப சுகாதார நிலைய வளாகத்தில் மருத்துவர்களுக்கான தங்குமிடம் கட்டுதல்.",
        "summary_hi": "वालपाराई पीएचसी परिसर में डॉक्टरों के लिए आवासीय स्टाफ क्वार्टर का निर्माण।"
    },
    "REQ_029": {
        "project_category": "Roads", "cost_estimate": 12.0, "people_affected": 2000, "sc_st_focus": False,
        "summary_en": "Construction of a passenger shelter at the Pollachi bus stand for auto commuters.",
        "summary_ta": "பொள்ளாச்சி பேருந்து நிலையத்தில் பயணிகள் நிழற்குடை அமைத்தல்.",
        "summary_hi": "ऑटो यात्रियों के लिए पॉलची बस स्टैंड पर एक यात्री शेल्टर का निर्माण।"
    },
    "REQ_030": {
        "project_category": "Education", "cost_estimate": 8.5, "people_affected": 150, "sc_st_focus": False,
        "summary_en": "Construction of a safety compound wall for the government primary school in Mettur.",
        "summary_ta": "மேட்டூர் அரசு தொடக்கப்பள்ளிக்கு பாதுகாப்பு சுற்றுச்சுவர் கட்டுதல்.",
        "summary_hi": "मेट्टूर में सरकारी प्राथमिक विद्यालय के लिए एक सुरक्षा बाउंड्री वॉल का निर्माण।"
    }
}

def initialize_db():
    """Reads seed requests and executes the pipeline for each request using pre-defined extractions to save LLM cost."""
    global db_requests
    if db_requests:
        return
        
    logger.info("Initializing in-memory database with Tamil Nadu seed requests...")
    tracker.reset()
    
    filepath = os.path.join(os.path.dirname(__file__), "data", "seed_requests_tn.json")
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            seed_data = json.load(f)
            
        # First pass: load and process
        existing = []
        for req in seed_data:
            req_id = req["id"]
            
            # Create request input
            input_data = RequestInput(
                citizen_name=req["citizen_name"],
                source_type=SourceType(req["source_type"]),
                location=req["location"],
                district=req["district"],
                description=req["description"],
                date_received=req["date_received"],
                staff_name=req["staff_name"],
                raw_input_url=req["raw_input_url"]
            )
            
            # Inject precomputed extraction if available to bypass LLM on startup
            if req_id in SEED_EXTRACTIONS:
                mock_ext = SEED_EXTRACTIONS[req_id]
                extracted_info = ExtractedInfo(
                    project_category=mock_ext["project_category"],
                    cost_estimate=mock_ext["cost_estimate"],
                    people_affected=mock_ext["people_affected"],
                    sc_st_focus=mock_ext["sc_st_focus"],
                    summary_en=mock_ext["summary_en"],
                    summary_ta=mock_ext["summary_ta"],
                    summary_hi=mock_ext["summary_hi"]
                )
                
                # Run the pipeline with pre-calculated extraction
                from backend.pipeline.rules_engine import evaluate_rules
                from backend.pipeline.rag_layer import explain_eligibility_verdict
                from backend.pipeline.scheme_matcher import match_schemes
                from backend.pipeline.demand_evidence import lookup_demand_evidence
                from backend.pipeline.clustering import check_duplicate_and_cluster
                from backend.pipeline.ranking import calculate_priority_rank
                
                is_trust = "trust" in input_data.description.lower() or "ngo" in input_data.description.lower() or "society" in input_data.description.lower()
                rules_verdict = evaluate_rules(input_data.description, extracted_info, is_manual_trust=is_trust)
                
                failed_citation = None
                if not rules_verdict.is_eligible:
                    for r in rules_verdict.rules_checked:
                        if not r.passed:
                            failed_citation = r.rule_cited
                            break
                
                # Make a local fast explanation sentence
                explanation_sentence = "The request meets initial guidelines."
                if not rules_verdict.is_eligible:
                    explanation_sentence = f"The request is ineligible under {failed_citation}."
                
                scheme_matches = match_schemes(input_data.description, extracted_info)
                demand_evidence = lookup_demand_evidence(input_data.district, input_data.location, extracted_info.project_category)
                cluster_info = check_duplicate_and_cluster(req_id, input_data.description, existing)
                ranking_info = calculate_priority_rank(extracted_info, rules_verdict, demand_evidence)
                
                # Update global tracker
                if rules_verdict.is_eligible and not cluster_info.is_duplicate:
                    is_sc = extracted_info.sc_st_focus and ("sc" in input_data.description.lower() or "harijan" in input_data.description.lower() or "colony" in input_data.description.lower())
                    is_st = extracted_info.sc_st_focus and ("st" in input_data.description.lower() or "tribal" in input_data.description.lower() or "hamlet" in input_data.description.lower() or "மலை" in input_data.description.lower())
                    if extracted_info.sc_st_focus and not is_sc and not is_st:
                        is_sc = True
                    tracker.add_project(
                        cost=extracted_info.cost_estimate,
                        is_sc=is_sc,
                        is_st=is_st,
                        is_trust=is_trust
                    )
                
                pipeline_result = PipelineResult(
                    id=req_id,
                    citizen_name=input_data.citizen_name,
                    source_type=input_data.source_type,
                    location=input_data.location,
                    district=input_data.district,
                    description=input_data.description,
                    date_received=input_data.date_received,
                    staff_name=input_data.staff_name,
                    raw_input_url=input_data.raw_input_url,
                    extraction=extracted_info,
                    rules_verdict=rules_verdict,
                    scheme_matches=scheme_matches,
                    demand_evidence=demand_evidence,
                    cluster_info=cluster_info,
                    ranking_info=ranking_info
                )
            else:
                # Normal pipeline flow
                pipeline_result = run_pipeline(req_id, input_data, existing)
                
            db_requests[req_id] = pipeline_result
            existing.append(pipeline_result.model_dump())
            
        logger.info(f"Successfully processed and indexed {len(db_requests)} seed requests with Hindi summary values.")
    except Exception as e:
        logger.error(f"Critical error initializing seed database: {e}", exc_info=True)
