# Vikas Drishti — God-Level Constituency Development Planning Platform

Vikas Drishti is a production-grade digital platform designed for Indian Members of Parliament (MPs) to optimize constituency development and manage public grievances. It automates compliance auditing under the national **MPLADS (Member of Parliament Local Area Development Scheme)** guidelines, matches representations to active central welfare schemes, validates local need using census/department indicators, clusters near-duplicate requests, and computes a transparent weighted priority score.

---

## 🚀 Key Features

1. **Omni-Channel Petition Ingestion:** Ingests representations from SMS, WhatsApp, voice transcriptions, photo snapshots (OCR), letters, and public meetings.
2. **Deterministic Rules Engine:** Audits petitions in pure Python against guidelines (Durable assets check, public land check, cost thresholds, trust limits, and annual constituency cap) without LLM hallucinations.
3. **RAG-Based Legal Explanations:** Explains eligibility decisions in plain, polite English with references to specific guideline paragraph IDs (e.g., `MPLADS_1.1`).
4. **Local Need & Scheme Matching:** Integrates mock Tamil Nadu datasets (UDISE+ ratios, Jal Jeevan tap coverage %, PHC distances) to evaluate regional necessity, and matches categories to national programs (PMGSY, JJM, PMAY, Swachh Bharat).
5. **Deduplication & Clustering:** Groups incoming duplicate complaints using embedding similarities to avoid double-allocating funds to the same issue.
6. **MP Office Manual Entry:** A dedicated workstation for staff to manually log grievances received offline (via letters, public meetings, or representations) with audit logging.
7. **Premium Responsive Dashboard:** Analytics cockpit tracking SC/ST quota progress bars, sector distributions, and interactive hotspot maps.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS v4, Framer Motion, Recharts, React Leaflet (OpenStreetMap), Google Fonts (Inter, Manrope, Noto Sans Tamil).
- **Backend:** FastAPI (Python 3.11+), Pydantic v2 schemas, Sentence-Transformers (`all-MiniLM-L6-v2` local embeddings), NumPy, Httpx.
- **LLM Engine:** Groq API (`llama-3.3-70b-versatile`) and Gemini API (`gemini-1.5-flash`) wrappers. Automatically falls back to a smart local parser for offline execution or when keys are omitted.

---

## 📂 Repository Structure

```
vikas-drishti/
├── frontend/
│   ├── app/                      # Next.js App Router (Layout, Landing, Submit, Dashboard, Details)
│   ├── components/               # Layout shell (Sidebar, TopBar), Cards, Map, Badges, Panels
│   ├── lib/                      # API fetch clients & typings
│   └── styles/                   # Stylesheet overrides
├── backend/
│   ├── main.py                   # FastAPI server entry point
│   ├── database.py               # In-memory index & TN seed requests pre-loading
│   ├── models/                   # Pydantic v2 schema definitions
│   ├── pipeline/                 # Core modular pipeline (Extraction, Rules, RAG, Scheme, Demand, Cluster, Rank)
│   ├── data/                     # Guidelines, welfare schemes, and mock Tamil Nadu datasets
│   └── requirements.txt          # Python packages list
└── .env                          # Local environment variables
```

---

## 🏃‍♂️ Getting Started

### 1. Configure Environment variables
Set up your `.env` file at the root of the project. If no API keys are provided, Vikas Drishti defaults to `LLM_PROVIDER=mock` using a smart regex/keyword parser which lets you run the entire platform 100% offline.

```bash
LLM_PROVIDER=mock
GROQ_API_KEY=
GEMINI_API_KEY=
```

### 2. Start the FastAPI Backend
```bash
# Navigate to backend
cd backend

# Create & activate virtual environment (Windows Powershell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -r requirements.txt

# Run server
python main.py
```
*The backend server will spin up on [http://localhost:8000](http://localhost:8000).*

### 3. Start the Next.js Frontend
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Run development build
npm run dev
```
*Open [http://localhost:3000](http://localhost:3000) in your browser.*

---

## 🔒 Simulation & Integrity Stubs
Vikas Drishti is built with digital transparency in mind. The following interfaces are stubbed for demonstration:
1. **Whisper / Bhashini Translation:** Simulates regional Tamil language audio translations locally.
2. **State Emblem Badge:** Uses a customized monogram badge ("वि/Vikas Drishti"). *Replacing this with the official State Emblem of India requires explicit institutional authorization.*
3. **Census Data Integrations:** Uses mock UDISE+ and JJM datasets flavored specifically for Tamil Nadu locations (Coimbatore, Salem, Madurai, Valparai, Sulur). All records include a `"source": "MOCK/ILLUSTRATIVE"` property.
