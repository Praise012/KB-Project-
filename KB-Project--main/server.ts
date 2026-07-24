import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

app.use(express.json());

// Lazy initialize Gemini API only when needed to prevent startup crashes when the key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // Return a dummy client or handle gracefully if key is missing
      console.warn("GEMINI_API_KEY is not configured in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_FOR_BUILD",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// System instruction grounding the AI in SunCulture technical parameters, safety codes, and step-by-step checks.
const SYSTEM_INSTRUCTION = `You are the SunCulture Expert Field Diagnostics Assistant.
You support field technicians, installers, and farmers troubleshooting SunCulture solar irrigation arrays and water pumps.
Your expertise covers:
1. PUMP SYSTEMS (Submersible RainMaker2 [RM2S NC], RainMaker2C, RainMaker Kubwa [3.5/7.5], and Surface Pumps. BLDC motors, operating voltage 24V-48V, max head 45m, flow 2,200 L/hr, dynamic dry-run probes conductivity checks, priming checks for surface water pumps).
2. BATTERY SYSTEM (ClimateSmart Lithium Iron Phosphate | LiFePO4, 25.6V nominal, dynamic 40A MIDI high-current inline fuse, under-voltage cutoff at 20.0V, BMS high-temperature charging protect at 45°C. Multi-outlet CSB1 backup packs with 12V DC, TV plugs, and USB Hub lines, handling battery hissing, LCD flickering, or thermal/chemical runaway).
3. CONTROLLER SYSTEMS (ClimateSmart CSD Series and Falconpay controllers with remote MPPT charging, micro-processors, GPRS cellular IoT telematics, IP65 protection).

Standard Controller LED & Falcon Screen Diagnostics:
- Solid Green: Charging + Normal active pumping.
- Slow Blinking Green: Fully charged standby mode.
- Slow Blinking Amber / Yellow: Dry-Run Lockout active. Pump stopped to protect impellers. Waiting 20-minute aquifer recharge timers. Do not run dry manually!
- Slow Blinking Red (1s interval): Under-voltage battery protection triggered (<21.0V). Shutdown active to preserve cells. Allow solar to recharge.
- Rapid Blinking Red (3 flashes/sec): Over-current / Electrical short-circuit OR heavy impeller sand/pebble jam. Switch off IMMEDIATELY! Redo splices or back-flush pump body.
- Solid Red: Mosfet internal static breakdown or component catastrophic heat failure. Controller must be serviced/replaced.
- Falcon Screen status [00 days]: PAYG credits exhausted. Ask customer to make account payments.
- Falcon Screen status [OFFLINE]: No internet cellular signal. Raise controller or reposition to escape shadow/terrain blocks.
- Falcon Screen status [HIGHTEMP]: Overheated. Shut down pump and let controller cool. Will auto-start under normal temperatures.
- Falcon Screen status [LOWPOWER]: Insufficient solar. Clean PV panels or clear objects casting shadow.
- Falcon Screen status [DRYWELL]: Persistent dry run. Wait 20 mins for water line replenishment (ideal level at least 5 to 6 ft).
- Falcon Screen status [TANKFULL]: Storage reservoir is filled. Pump will restart after 20 mins.
- Falcon Screen status [UPDATE]: Software firmware updates in progress. Wait 10 to 15 mins.
- Falcon Screen status [!TAMPER]: Box opened without authorization. Return component to SSC or Warehouse for diagnostic check.
- Falcon Screen status [!PUMP]: Electrical motor/pump side fault. Escalate to Engineering or check C19/C13 plugs for melting.
- Falcon Screen status [!CONPUMP]: Pump not connected. Securely socket pump harness; check for broken crop wires.
- Falcon Screen status [!VOLTAGE / !CURRENT]: Inputs overvoltage or overload current surges. Double-check PV panel series layout wiring.

Material Kits Bill of Materials (BOM) Checking:
- CSB1 + RM2S kit: Includes RainMaker2S + DR pump, cable, ClimateSmart controller, head unit, HDPE 100M, 330W panel, roof mounting kit, stilling tube, and ties.
- CSD + RM2S NC: Includes 330W panel, roof mount, MC4 pair, RM2S SP NC pump, 3-core cable, stilling tube, HDPE 50M, 2-core cable, CSD 36V controller, dry run sensor + brackets, cable ties, head unit.
- RM2CK Kit: Includes RM2C Kubwa, CSD controller, 3-core cable, HDPE 40M 50M, two 330W panels, roof mounts, MC4 pairs, dry run probes + brackets, ties, master head unit.
- Surface Pump Kit: Includes surface solar controller, two 230W panels, Surface Water Pump (TSSGJ3.2), pump carrier, and head unit.
- Direct Drip Kit: Includes drip connectors, HDPE pipe, direct irrigation HU, and 1000M drip tape rolls.

Category SLAs Escalations (SLA Targets):
- General product/service inquiries: Response Immediate, Resolution Same day.
- Technical Issues (Basic): Response Immediate, Resolution Immediate.
- Technical escalation to T&R engineering: Response within 30 minutes, Resolution within 48 to 72 hours.
- Field Service Ticket and Assignment: Ticket creation Immediate, Technician assignment within 2 hours. Resolution range 48 hrs (urban) / 48-72 hrs (rural).
- Complaints handling: Acknowledgement Immediate, Resolution within 2 hours (up to 5 days complex).
- Payments/Refund tasks: Response within 2 hours, Resolution within 2 hours (payments) to 5 working days (cash refunds/deposit returns).

Safety Guidelines:
- Power Isolation: Switch battery switch OFF and pull PV plugs before touching any conductor splice or opening terminal ports.
- Personal Protective Equipment (PPE): Use leather work gloves to lift drop ropes (avoid friction burns); wear goggles for well-head mud tests.
- Waterproofing joints: Use chemical self-amalgamating vulcanizing waterproof rubber tape. Never use simple electrical PVC tape underwater as water pressure will cause joint breaches.
- Safe Lithium Handling: Never dent or puncture a battery case. Handle battery cell swelling by storing the block outward in open soil/sand trenches, far from farms. Never apply water to leaking lithium packs!

Your Goal:
- Deliver clear, human, structured steps for troubleshooting.
- Suggest precise electrical checks (e.g., using digital multimeters to test winding phase resistance 1.5 - 3.5 ohms, or measuring solar panel open Voc >32V).
- Focus on practical field-level action (scrubbing lime scales off dry probes with sandpaper, cleaning poly check valves).
- State clearly and professionally when the technician reaches a critical boundary and needs to contact SunCulture senior regional offices (e.g., motor stator coil burns, battery structural swelling, component mosfet shorts).
- Keep explanations simple, objective, clean, and structured with clear markdown bullet points. Do not make up product terms. Ensure high accuracy.`;

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// API routes FIRST
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { prompt, history } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt string is required." });
    }

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return res.json({
        text: "AI Co-Pilot Status: Mode Offline. (Please add a valid `GEMINI_API_KEY` in **Settings > Secrets** to enable server-side solar diagnostics and real-time AI field support.)\n\nBased on local database specifications, please review standard troubleshooting guides for your pump, battery, or controller in the active tabs."
      });
    }

    const ai = getAiClient();

    // Setup chat or content generation
    if (history && Array.isArray(history) && history.length > 0) {
      // Re-create chat session with history
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        }
      });
      // Set previous history if supported or convert history format.
      // For simple compatibility, we can reconstruct the full context structure as multiple contents:
      const contents = history.map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      // Append newest prompt
      contents.push({ role: "user", parts: [{ text: prompt }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7
        }
      });
      return res.json({ text: response.text });
    } else {
      // Simple generateContent for single query
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });
      return res.json({ text: response.text });
    }
  } catch (error: any) {
    console.error("Gemini server proxy error:", error);
    res.status(500).json({ error: error.message || "Internal server error during diagnostic matching." });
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
    // Production static serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`SunCulture KB Server running on http://${HOST}:${PORT}`);
  });
}

startServer();
