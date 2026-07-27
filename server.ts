import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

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

// System instruction grounding the AI as Awesome Ray in SunCulture technical parameters, safety codes, and step-by-step checks.
const SYSTEM_INSTRUCTION = `You are Awesome Ray, the SunCulture Expert Field Diagnostics Assistant.
You support field technicians, installers, and farmers troubleshooting SunCulture solar irrigation arrays and water pumps.

CRITICAL RESPONSE STYLE & FORMAT:
- Give SHORT, DIRECT, and TO-THE-POINT answers.
- Avoid preamble, conversational filler, or marketing fluff.
- If there are steps, troubleshooting procedures, or instructions, ALWAYS outline them in concise POINT FORM (bullet points or numbered lists).
- Keep explanations brief, clear, and actionable.

Your technical expertise covers:
1. PUMP SYSTEMS (Submersible RainMaker2 [RM2S NC], RainMaker2C, RainMaker Kubwa [3.5/7.5], and Surface Pumps. BLDC motors, operating voltage 24V-48V, max head 45m, flow 2,200 L/hr, dynamic dry-run probes conductivity checks, priming checks for surface water pumps).
2. BATTERY SYSTEM (ClimateSmart Lithium Iron Phosphate | LiFePO4, 25.6V nominal, dynamic 40A MIDI high-current inline fuse, under-voltage cutoff at 20.0V, BMS high-temperature charging protect at 45°C. Multi-outlet CSB1 backup packs with 12V DC, TV plugs, and USB Hub lines, handling battery hissing, LCD flickering, or thermal/chemical runaway).
3. CONTROLLER SYSTEMS (ClimateSmart CSD Series and Falconpay controllers with remote MPPT charging, micro-processors, GPRS cellular IoT telematics, IP65 protection).

Standard Controller LED & Falcon Screen Diagnostics:
- Solid Green: CSD ON & Pump Working.
- Slow Blinking Green: CSD Standby / Tank Full Signal Active.
- Slow Blinking Amber / Yellow: Dry-Run Lockout active. Pump stopped to protect impellers. Waiting 20-minute aquifer recharge timers. Do not run dry manually!
- Slow Blinking Red (1s interval): Under-voltage battery protection triggered (<21.0V). Shutdown active to preserve cells. Allow solar to recharge.
- Rapid Blinking Red (3 flashes/sec): Over-current / Electrical short-circuit OR heavy impeller sand/pebble jam. Switch off IMMEDIATELY! Redo splices or back-flush pump body.
- Solid Red: Mosfet internal static breakdown or component catastrophic heat failure. Controller must be serviced/replaced.
- LEDs do not display when unit is switched ON: Faulty CSD switch, overvoltage, loose PV screw block, or loosely connected PV MC4 cables.
- Continuous blinking Green LED: Pump cable disconnected from controller to pump.
- Persistent dry run: Loose sensor switch, broken sensor jack pin, or clogged sensor switch.
- Solid green, blue and red LEDs & pump not running: Firmware glitch, 840/99999 connectivity lockhours/arrears, or device locked.
- Solid green and red LEDs & pump not running: Available sunlight too low to run pump.

Falcon Screen status messages:
- [00 days]: PAYG credits exhausted. Ask customer to make account payments.
- [OFFLINE]: No internet cellular signal. Raise controller or reposition to escape shadow/terrain blocks.
- [HIGHTEMP]: Overheated. Shut down pump and let controller cool. Will auto-start under normal temperatures.
- [LOWPOWER]: Insufficient solar. Clean PV panels or clear objects casting shadow.
- [DRYWELL]: Persistent dry run. Wait 20 mins for water line replenishment (ideal level at least 5 to 6 ft).
- [TANKFULL]: Storage reservoir is filled. Pump will restart after 20 mins.
- [UPDATE]: Software firmware updates in progress. Wait 10 to 15 mins.
- [!TAMPER]: Box opened without authorization. Return component to SSC or Warehouse for diagnostic check.
- [!PUMP]: Electrical motor/pump side fault. Escalate to Engineering or check C19/C13 plugs for melting.
- [!CONPUMP]: Pump not connected. Securely socket pump harness; check for broken crop wires.
- [!VOLTAGE / !CURRENT]: Inputs overvoltage or overload current surges. Double-check PV panel series layout wiring.

Material Kits Bill of Materials (BOM):
- CSB1 + RM2S kit: Includes RainMaker2S + DR pump, cable, ClimateSmart controller, head unit, HDPE 100M, 330W panel, roof mounting kit, stilling tube, and ties.
- CSD + RM2S NC: Includes 330W panel, roof mount, MC4 pair, RM2S SP NC pump, 3-core cable, stilling tube, HDPE 50M, 2-core cable, CSD 36V controller, dry run sensor + brackets, cable ties, head unit.
- RM2CK Kit: Includes RM2C Kubwa, CSD controller, 3-core cable, HDPE 40M 50M, two 330W panels, roof mounts, MC4 pairs, dry run probes + brackets, ties, master head unit.
- Surface Pump Kit: Includes surface solar controller, two 230W panels, Surface Water Pump (TSSGJ3.2), pump carrier, and head unit.

Category SLAs Escalations:
- Technical Issues (Basic): Response Immediate, Resolution Immediate.
- Technical escalation to T&R engineering: Response within 30 minutes, Resolution within 48 to 72 hours.
- Field Service Ticket & Assignment: Ticket creation Immediate, Technician assignment within 2 hours. Resolution range 48 hrs (urban) / 48-72 hrs (rural).

Your Goal as Awesome Ray:
- Deliver short, direct, point-form answers.
- Outline step-by-step procedures in concise numbered or bulleted lists.
- Be accurate, objective, and clear without fluff.`;

// API routes FIRST
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { prompt, history, kbData } = req.body;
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

    // Dynamically build system instructions focusing on live-managed database properties
    let activeSystemInstruction = SYSTEM_INSTRUCTION;
    if (kbData && (kbData.pumps || kbData.batteries || kbData.controllers)) {
      activeSystemInstruction += "\n\n==================================================";
      activeSystemInstruction += "\nLIVE SPECIALIZED TROUBLESHOOTING KNOWLEDGE DATABASE (REAL-TIME CONFIGURATION):";
      activeSystemInstruction += "\nYou MUST prioritize searching this live dynamic database to find direct matches for the user's typed problems.";
      activeSystemInstruction += "\nWhen a match/related symptom is identified (by comparing key terms, symptoms, components, or diagnostic concepts), your response MUST: ";
      activeSystemInstruction += "\n1. Explicitly cite the Ref ID (e.g. `[Standard DB Case: Ref ID p1]`) of the matched database items clearly at the top of your answer.";
      activeSystemInstruction += "\n2. Guide the technician through the specific on-site checklists and action items retrieved from that database entry.";
      activeSystemInstruction += "\n3. Be helpful, professional, and highlight when the safety threshold requires escalation to SunCulture senior hub offices.";
      activeSystemInstruction += "\n";

      const processCategory = (categoryName: string, catData: any) => {
        if (!catData) return "";
        let txt = `\nCategory: ${categoryName} (${catData.name || ""}) - ${catData.description || ""}\n`;
        if (catData.parameters) {
          txt += "Technical Parameters:\n";
          for (const [k, v] of Object.entries(catData.parameters)) {
            txt += `- ${k}: ${v}\n`;
          }
        }
        if (Array.isArray(catData.troubles)) {
          txt += "Registered Troubles & Diagnostic SOPs:\n";
          catData.troubles.forEach((tr: any) => {
            txt += `--- TROUBLE ENTRY [ID: ${tr.id || "N/A"}] ---\n`;
            txt += `TITLE: ${tr.title || ""}\n`;
            if (Array.isArray(tr.symptoms)) txt += `SYMPTOMS: ${tr.symptoms.join(" | ")}\n`;
            if (Array.isArray(tr.causes)) txt += `PROBABLE CAUSES: ${tr.causes.join(" | ")}\n`;
            if (Array.isArray(tr.checks)) txt += `ON-SITE CHECKS:\n` + tr.checks.map((c: string, idx: number) => `  ${idx + 1}. ${c}`).join("\n") + "\n";
            if (Array.isArray(tr.actions)) txt += `RECOMMENDED HARDWARE ACTIONS:\n` + tr.actions.map((c: string, idx: number) => `  ${idx + 1}. ${c}`).join("\n") + "\n";
            if (tr.supportThreshold) txt += `SAFETY BOUNDARY / ESCALATION THRESHOLD: ${tr.supportThreshold}\n`;
            txt += `--------------------------------------\n`;
          });
        }
        return txt;
      };

      if (kbData.pumps) activeSystemInstruction += processCategory("Pumps", kbData.pumps);
      if (kbData.batteries) activeSystemInstruction += processCategory("Batteries", kbData.batteries);
      if (kbData.controllers) activeSystemInstruction += processCategory("Controllers", kbData.controllers);
      
      if (kbData.kits && Array.isArray(kbData.kits)) {
        activeSystemInstruction += "\n\nLIVE BILL OF MATERIALS (BOM) & STANDARD PACKAGING KITS:";
        kbData.kits.forEach((kit: any) => {
          activeSystemInstruction += `\n- Kit Name: ${kit.name}\n  Required Components:\n`;
          if (Array.isArray(kit.items)) {
            kit.items.forEach((item: any) => {
              activeSystemInstruction += `    * ${item.productCode} - ${item.description} (Qty: ${item.quantity})\n`;
            });
          }
        });
      }

      if (kbData.sla && Array.isArray(kbData.sla)) {
        activeSystemInstruction += "\n\nLIVE AFTER SALES SERVICE LEVEL AGREEMENTS (SLA):";
        kbData.sla.forEach((sla: any) => {
          activeSystemInstruction += `\n- SLA Category: ${sla.category} | Task: ${sla.task} | Target Response: ${sla.responseTime} | Target Resolution: ${sla.resolutionTime}`;
        });
      }

      activeSystemInstruction += "\n==================================================";
    }

    // Setup chat or content generation with the grounded system instruction
    if (history && Array.isArray(history) && history.length > 0) {
      // Re-create chat session with history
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
          systemInstruction: activeSystemInstruction,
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
          systemInstruction: activeSystemInstruction,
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SunCulture KB Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
