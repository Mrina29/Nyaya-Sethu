# 🏛️ Nyaya-Sethu 

**100% Verifiable Legal Judgment Extraction with HITL (Human-in-the-Loop) Risk Mitigation.**

Built for the GovTech Hackathon, Nyaya-Sethu addresses the critical problem of reading complex court judgments and translating them into actionable directives without the massive compliance and "contempt of court" risks associated with pure, unverified AI automation.

## ⚠️ The Problem: The "Black Box" Risk
Government departments process thousands of court judgments daily. If a pure AI system hallucinates a limitation period (deadline) or misinterprets a directive, the department faces severe penalties and contempt of court charges. **Unverified AI is a massive liability.**

## 🛡️ The Solution: Traceability & Human-In-The-Loop
Nyaya-Setu acts as a reliable bridge (Sethu) between raw legal text and executive action. We don't just rely on the LLM to extract data; we enforce **100% human verification** through an intuitive interface.

### Key Features
1. **Interactive Traceability:** Click on any extracted AI directive, and the system instantly highlights the exact source text within the original PDF. No hunting for context. 
2. **Confidence-Driven Workflows:** 
   - ✨ **High Confidence (> 85%):** Clearly verifiable AI matches.
   - ⚠️ **Low Confidence (< 70%):** Ambiguous or complex directives mandate strict human review.
3. **Limitation Period Engine:** When explicit deadlines aren't present in the document, our YAML-based rule engine cross-references the order date against standard Limitation Periods (e.g., 90 days for High Court Writs) to infer actionable deadlines.
4. **Zero-Hallucination Dashboard:** Unverified AI output *never* touches the final executive dashboard. Only human-approved, verified actions are tracked for compliance.

---

## 🛠️ Tech Stack & Architecture
- **Frontend Stack:** React 18, Vite, Tailwind CSS
- **Backend Stack:** Express (Node.js), Multer
- **AI/Extraction:** `@google/genai` (Gemini 2.5 Flash)
- **PDF Processing:** `pdfjs-dist`, `react-pdf-highlighter`

---

## 🚀 Running Locally

1. **Clone the repository:**
   ```bash
   git clone <your-repo-link>
   cd nyaya-setu
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```

5. **Access the App:**
   Open your browser and navigate to `http://localhost:3000`

---

## 🏗️ Core Architecture (The JSON Pipeline)
1. **Upload:** User uploads a raw, messy PDF judgment.
2. **Extraction Engine:** The backend sends the text to the Gemini API with a rigid, structured JSON schema.
3. **Bounding Box Calculation:** Our system cross-references the AI's exact text snippets back into the PDF coordinates using PDF.js.
4. **Limitation Logic:** `limitation_rules.yaml` injects limitation logic where deadlines are missing.
5. **HITL Review:** The `HITLInterface.tsx` allows the human reviewer to Approve, Edit, or Reject outputs while validating against the interactive PDF view.

---

**Built with resilience, security, and traceability for modern e-governance.**
