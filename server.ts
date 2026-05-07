import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import multer from "multer";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use multer for file uploads
  const upload = multer({ dest: "uploads/" });

  // Make sure we parse JSON
  app.use(express.json());

  // API POST Route mapping the FastApi extracted functionality
  app.post("/api/extract", upload.single("file"), (req, res) => {
    try {
      // 1. Read Limitation Rules
      const rulesFile = fs.readFileSync(path.join(__dirname, "limitation_rules.yaml"), "utf8");
      const rules = yaml.load(rulesFile) as any;

      // In a real scenario we'd use pdfplumber equivalent here, but we are simulating the LLM anyway
      // based on the instruction "Mocked here for your hackathon speedrun"

      // 2. Simulate LLM Response based on the blueprint
      const aiResponse: any = {
        case_number: "WP/1234/2024",
        date_of_order: "2024-03-15",
        parties: { petitioner: "John Doe", respondent: "State of Karnataka" },
        directives: [
          {
            id: "D1",
            text: "The respondent shall pay compensation of Rs. 2,00,000 to the petitioner. The amount shall be deposited within the appropriate statutory limit and a compliance report must be filed.",
            category: "COMPLIANCE_REQUIRED",
            deadline_explicit: null,
            confidence: 0.65, // Low confidence to show off UI flag
            source_page: 1, // pdfplumber pages are 1-indexed, PDF.js can also be 1-indexed
            source_char_offset: [452, 580],
            // Add mock bounding box for react-pdf-highlighter (which takes [x1, y1, x2, y2, width, height] format generally)
            // Coordinates based on react-pdf-highlighter Rect structure
            bounding_box: { x1: 90, y1: 200, x2: 500, y2: 240, width: 800, height: 1131 }
          }
        ],
        affected_departments: ["Revenue Department"]
      };

      // 3. Apply Priority 3: Limitation Period Logic
      const orderDate = new Date(aiResponse.date_of_order);
      const limitationDays = rules.limitation_periods.default;

      aiResponse.appeal_window_days = limitationDays;
      
      const deadlineDate = new Date(orderDate);
      deadlineDate.setDate(deadlineDate.getDate() + limitationDays);
      aiResponse.appeal_deadline = deadlineDate.toISOString().split('T')[0];

      // Process directives for inferred deadlines
      aiResponse.directives.forEach((d: any) => {
        if (!d.deadline_explicit) {
          d.deadline_inferred = aiResponse.appeal_deadline;
          d.is_inferred = true;
        }
      });

      res.json(aiResponse);
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
