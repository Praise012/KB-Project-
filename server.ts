import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});
app.use(express.json({ limit: "100kb" }));

// Lazy initialize Gemini API only when configured
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
    });
  }
  return aiClient;
}

const SYSTEM_INSTRUCTION = `You are a SunCulture Field Diagnostics Assistant.
Deliver short, direct, point-form troubleshooting guidance grounded strictly in SunCulture product specifications.`;

// AI proxy route — disabled by default unless explicitly enabled with server-side secret/auth
app.post("/api/gemini/generate", async (req, res) => {
  try {
    if (process.env.ENABLE_AI_COPILOT !== "true") {
      return res.status(403).json({
        error: "AI diagnostics endpoint is currently disabled.",
      });
    }

    const authHeader = req.headers.authorization;
    const expectedSecret = process.env.AI_PROXY_TOKEN;
    if (expectedSecret && authHeader !== `Bearer ${expectedSecret}`) {
      return res.status(401).json({ error: "Unauthorized request." });
    }

    const { prompt, history } = req.body ?? {};
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000) {
      return res.status(400).json({ error: "Valid prompt string (1-4000 chars) is required." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "AI service is not configured.",
      });
    }

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-10)
          .filter(
            (msg: any) =>
              msg &&
              (msg.role === "user" || msg.role === "model") &&
              typeof msg.text === "string" &&
              msg.text.length <= 4000
          )
          .map((msg: any) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }],
          }))
      : [];

    if (safeHistory.length > 0) {
      const contents = [
        ...safeHistory,
        { role: "user", parts: [{ text: prompt.trim() }] },
      ];
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });
      return res.json({ text: response.text });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt.trim(),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });
    return res.json({ text: response.text });
  } catch (error) {
    console.error("Gemini server proxy error:", error instanceof Error ? error.name : "UnknownError");
    return res.status(500).json({ error: "Internal server error during diagnostic request." });
  }
});

// Vite middleware configuration for full-stack integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SunCulture KB Server running on port ${PORT}`);
  });
}

startServer();
