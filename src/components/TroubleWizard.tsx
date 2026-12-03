import { useState, useEffect } from "react";
import { PUMP_DATA, BATTERY_DATA, CONTROLLER_DATA } from "../data/kbData";
import { Check, Play, Radio, Wrench, Sparkles, Headset, ClipboardCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { renderFormattedText, parseSpanFormatting } from "../utils/textFormatter";
import FalconSimulator from "./FalconSimulator";
import BatterySimulator from "./BatterySimulator";

interface TroubleWizardProps {
  pumpData?: typeof PUMP_DATA;
  batteryData?: typeof BATTERY_DATA;
  controllerData?: typeof CONTROLLER_DATA;
  initialSystem?: "leds" | "pumps" | "batteries" | "controllers";
  initialIssueId?: string;
  initialLedCode?: string;
  navNonce?: number;
  onSystemChange?: (sys: "leds" | "pumps" | "batteries" | "controllers") => void;
}

export default function TroubleWizard({
  pumpData = PUMP_DATA,
  batteryData = BATTERY_DATA,
  controllerData = CONTROLLER_DATA,
  initialSystem = "controllers",
  initialIssueId = "",
  initialLedCode = "",
  navNonce = 0,
  onSystemChange,
}: TroubleWizardProps) {
  const [activeSystem, setActiveSystem] = useState<"controllers" | "batteries" | "pumps">(() =>
    initialSystem === "leds" ? "controllers" : initialSystem
  );
  const [activeCsdModel, setActiveCsdModel] = useState<"CSD1" | "CSD2">(() =>
    initialSystem === "leds" || Boolean(initialLedCode) ? "CSD1" : "CSD2"
  );
  const [selectedIssueId, setSelectedIssueId] = useState(
    initialIssueId || (initialSystem === "controllers" ? "csd2-startup" : "")
  );
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [selectedLed, setSelectedLed] = useState<any>(null);

  const ledList = controllerData.ledCodes || [];

  // Sync state if initialSystem or navigation target changes externally (e.g. from Universal Search)
  useEffect(() => {
    const normalizedSys: "controllers" | "batteries" | "pumps" =
      initialSystem === "leds" ? "controllers" : initialSystem;
    setActiveSystem(normalizedSys);

    if (initialSystem === "leds" || initialLedCode) {
      setActiveCsdModel("CSD1");
      const matchedLed = ledList.find((l) => l.code === initialLedCode);
      setSelectedLed(matchedLed || ledList[0] || null);
      setSelectedIssueId("");
    } else if (normalizedSys === "controllers") {
      setActiveCsdModel("CSD2");
      setSelectedIssueId(initialIssueId || "csd2-startup");
      setSelectedLed(null);
    } else if (normalizedSys === "batteries") {
      setSelectedIssueId(initialIssueId || "csb1-not-powering");
      setSelectedLed(null);
    } else {
      setSelectedIssueId(initialIssueId || "");
      setSelectedLed(null);
    }
    setCheckedSteps({});
  }, [initialSystem, initialIssueId, initialLedCode, navNonce]);

  // Automatically select the first LED code by default when viewing CSD1
  useEffect(() => {
    if (activeSystem === "controllers" && activeCsdModel === "CSD1" && ledList.length > 0 && !selectedLed) {
      setSelectedLed(ledList[0]);
    }
  }, [activeSystem, activeCsdModel, ledList, selectedLed]);

  // Determine current dataset for component troubleshooting wizard
  const currentCategory =
    activeSystem === "pumps"
      ? pumpData
      : activeSystem === "batteries"
      ? batteryData
      : controllerData;

  // Selected issue details
  const activeIssue = currentCategory.troubles.find((t) => t.id === selectedIssueId);

  // Reset selected issues / checklists on category switch
  const handleSystemChange = (sys: "controllers" | "batteries" | "pumps") => {
    setActiveSystem(sys);
    setCheckedSteps({});
    if (sys === "controllers") {
      if (activeCsdModel === "CSD1") {
        setSelectedIssueId("");
        if (ledList.length > 0 && !selectedLed) {
          setSelectedLed(ledList[0]);
        }
      } else {
        setSelectedIssueId("csd2-startup");
        setSelectedLed(null);
      }
    } else if (sys === "batteries") {
      setSelectedIssueId("csb1-not-powering");
      setSelectedLed(null);
    } else {
      setSelectedIssueId("");
      setSelectedLed(null);
    }
    if (onSystemChange) {
      onSystemChange(sys);
    }
  };

  const handleCsdModelSwitch = (model: "CSD1" | "CSD2") => {
    setActiveCsdModel(model);
    setCheckedSteps({});
    if (model === "CSD1") {
      setSelectedIssueId("");
      if (ledList.length > 0) {
        setSelectedLed(ledList[0]);
      }
    } else {
      setSelectedLed(null);
      setSelectedIssueId("csd2-startup");
    }
  };

  const handleIssueChange = (issueId: string) => {
    setSelectedIssueId(issueId);
    setCheckedSteps({});
  };

  const toggleCheck = (index: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Authentic vertical 3-LED strip for CSD1 (Top = Blue, Middle = Red, Bottom = Green; only required colors)
  const renderLedSpheres = (codeName: string, large = false) => {
    const codeLower = codeName.toLowerCase();
    const isAllOff = codeLower.includes("do not display");
    const isFlashAll =
      !isAllOff &&
      codeLower.includes("flashing") &&
      codeLower.includes("green") &&
      codeLower.includes("red") &&
      codeLower.includes("blue");
    const isSequential = codeLower.includes("erasing external flash");

    const greenOn = !isAllOff && codeLower.includes("green");
    const redOn = !isAllOff && codeLower.includes("red");
    const blueOn = !isAllOff && codeLower.includes("blue");

    const greenBlink =
      greenOn &&
      (codeLower.includes("green flashing") || isFlashAll);
    const redBlink =
      redOn &&
      (codeLower.includes("blinking every 5 s") || isFlashAll);
    const blueBlink = blueOn && isFlashAll;

    const slots: {
      key: "blue" | "red" | "green";
      active: boolean;
      blink: boolean;
      litClass: string;
      pingClass: string;
      label: string;
    }[] = [
      {
        key: "blue",
        active: blueOn,
        blink: blueBlink,
        litClass: "bg-[#2563eb] shadow-[0_0_10px_2px_rgba(37,99,235,0.85)]",
        pingClass: "bg-[#3b82f6]",
        label: "Blue LED (Top)",
      },
      {
        key: "red",
        active: redOn,
        blink: redBlink,
        litClass: "bg-[#dc2626] shadow-[0_0_10px_2px_rgba(220,38,38,0.85)]",
        pingClass: "bg-[#ef4444]",
        label: "Red LED (Middle)",
      },
      {
        key: "green",
        active: greenOn,
        blink: greenBlink,
        litClass: "bg-[#16a34a] shadow-[0_0_10px_2px_rgba(22,163,74,0.85)]",
        pingClass: "bg-[#22c55e]",
        label: "Green LED (Bottom)",
      },
    ];

    return (
      <div
        className={`flex flex-col items-center justify-center rounded-lg bg-[#e5e7eb] border border-[#9ca3af] shadow-inner shrink-0 ${
          large ? "px-2.5 py-2 gap-2" : "px-1.5 py-1.5 gap-1"
        }`}
        title={isSequential ? "1s Green -> 1s Red -> 1s Blue" : "CSD1 3-LED Stack (Blue / Red / Green)"}
      >
        {slots.map((slot) => (
          <div
            key={slot.key}
            title={slot.label}
            className={`relative rounded-full bg-[#374151] p-[2px] flex items-center justify-center border border-[#6b7280] ${
              large ? "w-5 h-5" : "w-3.5 h-3.5"
            }`}
          >
            {slot.active && slot.blink && (
              <span
                className={`absolute inset-0 rounded-full ${slot.pingClass} opacity-65 animate-ping`}
                style={{ animationDuration: codeLower.includes("5 s") ? "2s" : "0.9s" }}
              />
            )}
            <span
              className={`relative w-full h-full rounded-full ${
                slot.active ? slot.litClass : "bg-[#111827]"
              } ${slot.active && slot.blink ? "animate-pulse" : ""}`}
            />
          </div>
        ))}
      </div>
    );
  };

  // Progress calculator for checkpoint steps
  const totalSteps = activeIssue?.checks.length || 0;
  const completedSteps = Object.values(checkedSteps).filter(Boolean).length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-6" id="trouble-suite-combined">
      
      {/* 1. Header & Navigation Panel */}
      <div className="bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] shadow-xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl -z-0"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-10 relative">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-500">
                <Wrench className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-serif font-medium text-white tracking-tight">
                SunCulture Unified Diagnostic Suite
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
              Analyze physical indicators, troubleshoot active field faults, and follow certified checkpoints to safely resolve solar irrigation issues on-site.
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111611] border border-[#1c241c] text-xs font-semibold text-emerald-400 font-mono shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            V3.2 FIELD CALIBRATOR ACTIVE
          </div>
        </div>

        {/* 3 Unified Domain Tabs: CSDs -> Batteries -> Pump Systems */}
        <div className="space-y-2 pt-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">
            SELECT DIAGNOSTIC DOMAIN
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([
              { id: "controllers", label: "🎛️ CSDs", desc: "CSD1 (LEDs) & CSD2 (Falcon)" },
              { id: "batteries", label: "🔋 Batteries", desc: "CSB1 & CSB2 Units" },
              { id: "pumps", label: "💧 Pump Systems", desc: "Motor, Install & Dry Run" }
            ] as const).map((tab) => {
              const isSelected = activeSystem === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSystemChange(tab.id)}
                  className={`p-3 rounded-xl border flex flex-col items-start gap-1 text-left transition-all cursor-pointer relative overflow-hidden group ${
                    isSelected
                      ? "border-amber-500 bg-[#16120e] text-white shadow-[0_0_15px_rgba(242,101,34,0.15)] ring-1 ring-amber-500/20"
                      : "border-[#1b221b] bg-[#0c100c]/85 text-gray-400 hover:border-[#1c2e1c] hover:bg-[#111611]/60"
                  }`}
                  id={`diagnostic-domain-tab-${tab.id}`}
                >
                  <span className="text-xs font-bold leading-none">{tab.label}</span>
                  <span className="text-[10px] text-gray-500 font-mono mt-0.5 group-hover:text-amber-500/70 transition-colors">{tab.desc}</span>
                  {isSelected && (
                    <div className="absolute top-0 right-0 w-2 h-full bg-amber-500"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Interactive Workspace Pane */}
      <div className="bg-[#080b08]/30 rounded-2xl overflow-hidden shadow-2xl space-y-6">

        {/* ==================== UNIFIED CSDs MODEL SWITCHER (CSD1 LED Signals / CSD2 Falcon) ==================== */}
        {activeSystem === "controllers" && (
          <div className="bg-[#0c0f0c] p-5 sm:p-6 rounded-2xl border border-[#1b221b] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                <Radio className="w-3.5 h-3.5" /> CLIMATESMART DIRECT CONTROLLERS — CSD1 &amp; CSD2
              </span>
              <h3 className="text-base font-serif font-medium text-white mt-0.5">
                Select Controller Type to Inspect
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Switch between CSD1 (GD32 UX LED Signals) and CSD2 (Falcon Display &amp; Faults).
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#0e120e] border border-[#1c241c] self-start md:self-center">
              {(["CSD1", "CSD2"] as const).map((model) => {
                const isSelected = activeCsdModel === model;
                return (
                  <button
                    key={model}
                    type="button"
                    onClick={() => handleCsdModelSwitch(model)}
                    id={`csd-model-tab-${model.toLowerCase()}`}
                    className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-600 text-white shadow-sm"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {model === "CSD1" ? "📟 CSD1 (LED Signals)" : "🕹️ CSD2 (Falcon)"}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
        {/* ==================== A. CSD1 (LED SIGNALS) ACTIVE VIEW ==================== */}
        {activeSystem === "controllers" && activeCsdModel === "CSD1" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="led-decoder">
            
            {/* LED Left Selection List */}
            <div className="lg:col-span-5 bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] space-y-4">
              <div className="flex items-center justify-between border-b border-[#1b221b] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                  CSD1 OBSERVED LED CODE
                </span>
                <span className="text-[10px] text-gray-500 italic">Top: Blue • Mid: Red • Bot: Green</span>
              </div>
              
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {ledList.map((led, index) => {
                  const isSelected = selectedLed?.code === led.code;
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedLed(led)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        isSelected
                          ? "border-amber-500 bg-[#16120e] text-white shadow-[0_0_12px_rgba(242,101,34,0.18)]"
                          : "border-[#1c221c]/70 bg-[#0c100c]/40 text-gray-300 hover:border-[#222e22] hover:bg-[#0c100c]"
                      }`}
                      id={`led-selector-btn-${index}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {renderLedSpheres(led.code, false)}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-200 leading-snug">{led.code}</p>
                          <p className="text-[10px] text-gray-500 mt-1 truncate">{led.meaning}</p>
                        </div>
                      </div>
                      <Play className={`w-3 h-3 shrink-0 text-gray-600 transition-transform ${isSelected ? "rotate-90 text-amber-500" : ""}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LED Selected Diagnostic Display */}
            <div className="lg:col-span-7 flex flex-col">
              {selectedLed ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] shadow-xl space-y-6 flex-1 flex flex-col justify-between"
                  id="led-diagnosis"
                >
                  {/* Top Branding Section */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0d120d] p-3.5 rounded-xl border border-[#1c241c] shadow-sm">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 border border-amber-500/25 text-amber-500 shadow-inner">
                        <Radio className="w-3.5 h-3.5 animate-pulse text-amber-500" />
                        CSD1 GD32 UX SIGNAL ANALYSIS
                      </span>
                      <span className="text-[10px] font-mono font-bold text-gray-500">REF: CSD1-LED</span>
                    </div>

                    <div className="flex items-center gap-5 py-3 px-2">
                      {renderLedSpheres(selectedLed.code, true)}
                      <div>
                        <h3 className="text-xl font-serif text-white leading-tight font-medium">
                          {selectedLed.code}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1.5">
                          Calculated Diagnostic: <span className="text-amber-500 font-bold underline decoration-wavy decoration-amber-500/30">{selectedLed.meaning}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Recommended action card */}
                  <div className="bg-[#16120e] p-6 rounded-2xl border border-amber-500/30 shadow-[0_0_20px_rgba(242,101,34,0.08)] space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-amber-500/5 blur-2xl"></div>
                    
                    <div className="flex items-center gap-2 pb-1.5 border-b border-amber-550/10">
                      <div className="w-6 h-6 rounded-md bg-amber-500/20 flex items-center justify-center text-amber-500">
                        <Check className="w-4 h-4 text-amber-500" />
                      </div>
                      <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                        TROUBLESHOOTING PROCEDURE
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-200 leading-relaxed font-medium font-sans">
                      {renderFormattedText(selectedLed.action)}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="py-24 text-center text-xs text-gray-500 bg-[#0c0f0c] rounded-2xl border border-dashed border-[#1b221b] flex items-center justify-center flex-1">
                  Please pick an active CSD1 LED code from the left panel to view precise instructions.
                </div>
              )}
            </div>

          </div>
        )}

        {/* ==================== B. CATEGORY TROUBLESHOOTING WIZARD (CSD2 FALCON, BATTERIES, PUMP SYSTEMS) ==================== */}
        {!(activeSystem === "controllers" && activeCsdModel === "CSD1") && (
          <div className="space-y-6" id="wizard-engine">
            {activeSystem === "controllers" && activeCsdModel === "CSD2" && (
              <FalconSimulator
                onSelectIssue={(issueId) => handleIssueChange(issueId)}
                selectedIssueId={selectedIssueId}
              />
            )}

            {activeSystem === "batteries" && (
              <BatterySimulator
                onSelectIssue={(issueId) => handleIssueChange(issueId)}
                selectedIssueId={selectedIssueId}
              />
            )}

            <div className="bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] space-y-6">
            
            {activeSystem === "pumps" && (
              <>
                {/* Header Description of Wizard tab */}
                <div className="flex border-b border-[#1b221b] pb-4 items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block font-mono">
                      ACTIVE FAULT SELECTION WIZARD
                    </span>
                    <span className="text-[11px] text-gray-500 italic">Select the dynamic symptom observed below:</span>
                  </div>
                  <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-[#111611] text-[#139c49] border border-[#1c241c] font-mono">
                    {activeSystem} DB CONNECTED
                  </span>
                </div>

                {/* Step 1: Active Fault Dropdown Picker (Pump & Battery Systems) */}
                <div className="space-y-2 max-w-xl">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block font-mono">
                    Select Observed Symptom / Fault
                  </label>
                  <select
                    value={selectedIssueId}
                    onChange={(e) => handleIssueChange(e.target.value)}
                    className="w-full p-3.5 border border-[#1b221b] rounded-xl bg-[#080d09] text-gray-250 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500 cursor-pointer text-white shadow-inner"
                    id="fault-selector-dropdown"
                  >
                    <option value="" className="text-gray-500">-- Click to choose observed issue --</option>
                    {currentCategory.troubles.map((tr) => (
                      <option key={tr.id} value={tr.id} className="text-gray-250 bg-[#0c0f0c] py-2">
                        {tr.title}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Step 2: Show Active Diagnostic Guide */}
            <AnimatePresence mode="wait">
              {activeIssue ? (
                <motion.div
                  key={selectedIssueId}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className={`space-y-6 ${activeSystem === "pumps" ? "border-t border-[#121a12] pt-6" : ""}`}
                  id="active-fault-panel"
                >
                  <div className="bg-[#121612]/35 border border-[#1c241c] rounded-2xl p-5 shadow-sm">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block mb-1 font-mono">MATCHED SYSTEM FAULT</span>
                    <h3 className="text-lg font-serif font-medium text-white">
                      {activeIssue.title}
                    </h3>
                  </div>

                  {/* Symptoms & Causes Bento Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Symptoms */}
                    <div className="bg-[#111611]/30 p-5 rounded-xl border border-[#1c241c]/80 shadow-inner space-y-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono border-b border-[#1c241c] pb-2">
                        🛑 CONFIRMING SYMPTOMS
                      </span>
                      <ul className="space-y-2.5">
                        {activeIssue.symptoms.map((sym, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-2.5 leading-relaxed font-semibold">
                            <span className="text-rose-500 font-bold select-none">•</span>
                            <span>{sym}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Causes */}
                    <div className="bg-[#111611]/30 p-5 rounded-xl border border-[#1c241c]/80 shadow-inner space-y-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono border-b border-[#1c241c] pb-2">
                        🕵️‍♂️ PROBABLE CAUSES
                      </span>
                      <ul className="space-y-2.5">
                        {activeIssue.causes.map((cause, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-2.5 leading-relaxed">
                            <span className="text-amber-500 font-bold select-none">•</span>
                            <span>{cause}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Two-Track Troubleshooting: CX Procedures FIRST, then Engineer Troubleshooting (Tick to 100%) */}
                  {(activeSystem === "controllers" ||
                    activeSystem === "batteries" ||
                    (activeSystem === "pumps" && Boolean(activeIssue.cxProcedures?.length))) && (
                    <div className="space-y-6">
                      {/* 1. CX Procedures (Customer Guidance, Internal Systems & Escalations) */}
                      {activeIssue.cxProcedures && activeIssue.cxProcedures.length > 0 && (
                        <div className="bg-[#0e120e] p-6 rounded-2xl border border-amber-500/25 space-y-4 shadow-xl" id="cx-procedures-panel">
                          <div className="border-b border-[#1c241c] pb-3">
                            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                              <Headset className="w-4 h-4" />
                              CX PROCEDURES
                            </span>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              Customer instructions, internal system verifications (AMT, Pump Metrics, JSF), and escalation workflows.
                            </p>
                          </div>

                          <ul className="space-y-3">
                            {activeIssue.cxProcedures.map((proc, idx) => (
                              <li
                                key={idx}
                                className="p-3.5 rounded-xl border border-[#1c221c] bg-[#0c100c]/40 flex items-start gap-3 text-xs text-gray-200 leading-relaxed"
                              >
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono font-bold text-[10px] shrink-0 mt-0.5">
                                  CX {idx + 1}
                                </span>
                                <span>{parseSpanFormatting(proc)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* 2. Engineer Troubleshooting (Manual Work / Physical Fixes with Ticks to 100%) */}
                      <div className="bg-[#0e120e] p-6 rounded-2xl border border-[#1c241c] space-y-4 shadow-xl relative overflow-hidden" id="engineer-troubleshooting-panel">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1c241c]">
                          <div>
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                              <ClipboardCheck className="w-4 h-4" />
                              ENGINEER TROUBLESHOOTING
                            </span>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              Physical checks, wiring, sensor cleaning, and configuration steps. Tick each step below to verify completion up to 100%.
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-gray-400 font-medium font-mono">
                              {completedSteps}/{totalSteps} Steps
                            </span>
                            <div
                              className={`px-3.5 py-2 rounded-xl border flex items-center justify-center font-bold text-sm font-mono shadow-inner transition-colors ${
                                progressPercent === 100
                                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                                  : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                              }`}
                              id="engineer-progress-percent"
                            >
                              {progressPercent}%
                            </div>
                          </div>
                        </div>

                        {/* Animated Progress Bar 0% -> 100% */}
                        <div className="w-full bg-[#1c241c] h-2.5 rounded-full overflow-hidden shadow-inner">
                          <motion.div
                            className="h-full bg-emerald-500 shadow-lg shadow-emerald-500/50"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                          {activeIssue.checks.map((check, index) => {
                            const isChecked = !!checkedSteps[index];
                            return (
                              <div
                                key={index}
                                onClick={() => toggleCheck(index)}
                                className={`p-4 rounded-xl border flex items-start gap-3.5 cursor-pointer select-none transition-all ${
                                  isChecked
                                    ? "border-emerald-600 bg-[#0e1c12] text-white shadow-[0_0_12px_rgba(19,156,73,0.12)] ring-1 ring-emerald-500/20"
                                    : "border-[#1c221c] bg-[#0c100c]/40 hover:bg-[#111611]/55"
                                }`}
                                id={`engineer-step-btn-${index}`}
                              >
                                <div
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isChecked
                                      ? "bg-emerald-600 border-emerald-600 text-white"
                                      : "border-[#252f25] bg-[#080c08]"
                                  }`}
                                >
                                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </div>
                                <div className={`text-xs leading-relaxed font-semibold ${isChecked ? "text-white" : "text-gray-300"}`}>
                                  <strong className="text-amber-500 font-extrabold mr-1.5 font-mono">
                                    STEP {index + 1}:
                                  </strong>
                                  {parseSpanFormatting(check)}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Temporarily hidden from display for legacy Pump Systems — kept in code */}
                  {activeSystem === "pumps" && !activeIssue.cxProcedures?.length && false && (
                    <div className="bg-[#0e120e] p-6 rounded-2xl border border-[#1c241c] space-y-4 shadow-xl relative overflow-hidden">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-[#1c241c]">
                        <div>
                          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block font-mono">
                            ON-SITE TROUBLESHOOTING CHECKPOINTS
                          </span>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Follow each electrical/mechanical diagnostic sequence below and record success.
                          </p>
                        </div>
                        
                        {/* Completed Progress Box */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 font-medium font-mono">{completedSteps}/{totalSteps} Completed</span>
                          <div className="w-16 h-16 rounded-full bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center font-bold text-xs text-emerald-400 font-mono shadow-inner">
                            {progressPercent}%
                          </div>
                        </div>
                      </div>

                      {/* Custom Animated Progress Bar */}
                      <div className="w-full bg-[#1c241c] h-2 rounded-full overflow-hidden shadow-inner">
                        <motion.div
                          className="h-full bg-emerald-500 shadow-lg shadow-emerald-500/50"
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        ></motion.div>
                      </div>

                      {/* Steps Checkers lists */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                        {activeIssue.checks.map((check, index) => {
                          const isChecked = !!checkedSteps[index];
                          return (
                            <div
                              key={index}
                              onClick={() => toggleCheck(index)}
                              className={`p-4 rounded-xl border flex items-start gap-3.5 cursor-pointer select-none transition-all ${
                                isChecked
                                  ? "border-emerald-600 bg-[#0e1c12] text-white shadow-[0_0_12px_rgba(19,156,73,0.12)] ring-1 ring-emerald-500/20"
                                  : "border-[#1c221c] bg-[#0c100c]/30 hover:bg-[#111611]/55"
                              }`}
                              id={`checkpoint-btn-${index}`}
                            >
                              <div className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                                isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "border-[#252f25] bg-[#080c08]"
                              }`}>
                                {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                              </div>
                              <div className={`text-xs leading-relaxed font-semibold ${isChecked ? "text-white" : "text-gray-300"}`}>
                                <strong className="text-amber-500 font-extrabold mr-1.5 font-mono">STEP {index + 1}:</strong> {parseSpanFormatting(check)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </motion.div>
              ) : (
                <div className="py-24 text-center text-xs text-gray-500 bg-[#0c0f0c] rounded-2xl border border-dashed border-[#1b221b]">
                  Please choose a troubleshooting fault/symptom from the dropdown above to display dynamic checkpoints, diagnostic tests, and official resolutions.
                </div>
              )}
            </AnimatePresence>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
