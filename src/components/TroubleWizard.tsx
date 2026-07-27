import { useState, useEffect } from "react";
import { PUMP_DATA, BATTERY_DATA, CONTROLLER_DATA } from "../data/kbData";
import { Check, AlertCircle, Play, Layers, Radio, Wrench, Sparkles, CheckCircle, ShieldAlert, Thermometer, Zap, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { renderFormattedText, parseSpanFormatting } from "../utils/textFormatter";

interface TroubleWizardProps {
  pumpData?: typeof PUMP_DATA;
  batteryData?: typeof BATTERY_DATA;
  controllerData?: typeof CONTROLLER_DATA;
  initialSystem?: "leds" | "pumps" | "batteries" | "controllers";
  onSystemChange?: (sys: "leds" | "pumps" | "batteries" | "controllers") => void;
}

export default function TroubleWizard({
  pumpData = PUMP_DATA,
  batteryData = BATTERY_DATA,
  controllerData = CONTROLLER_DATA,
  initialSystem = "leds",
  onSystemChange,
}: TroubleWizardProps) {
  const [activeSystem, setActiveSystem] = useState<"leds" | "pumps" | "batteries" | "controllers">(initialSystem);
  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [selectedLed, setSelectedLed] = useState<any>(null);

  // Sync state if initialSystem changes externally (e.g. from App tab clicks)
  useEffect(() => {
    setActiveSystem(initialSystem);
    setSelectedIssueId("");
    setSelectedLed(null);
    setCheckedSteps({});
  }, [initialSystem]);

  const ledList = controllerData.ledCodes || [];

  // Automatically select the first LED code by default if none selected
  useEffect(() => {
    if (activeSystem === "leds" && ledList.length > 0 && !selectedLed) {
      setSelectedLed(ledList[0]);
    }
  }, [activeSystem, ledList, selectedLed]);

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
  const handleSystemChange = (sys: "leds" | "pumps" | "batteries" | "controllers") => {
    setActiveSystem(sys);
    setSelectedIssueId("");
    setCheckedSteps({});
    if (sys === "leds" && ledList.length > 0) {
      setSelectedLed(ledList[0]);
    } else {
      setSelectedLed(null);
    }
    if (onSystemChange) {
      onSystemChange(sys);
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

  const renderLedSpheres = (codeName: string, sizeClass = "w-2.5 h-2.5", outerSizeClass = "w-4.5 h-4.5") => {
    const isBlinking = codeName.toLowerCase().includes("blinking");
    const codeLower = codeName.toLowerCase();
    
    const colors: { name: string; bg: string; pulseGlow: string }[] = [];
    if (codeLower.includes("green")) {
      colors.push({ name: "green", bg: "bg-emerald-500", pulseGlow: "shadow-emerald-500/60" });
    }
    if (codeLower.includes("red") || codeLower.includes("dry")) {
      colors.push({ name: "red", bg: "bg-rose-500", pulseGlow: "shadow-rose-500/60" });
    }
    if (codeLower.includes("blue")) {
      colors.push({ name: "blue", bg: "bg-sky-500", pulseGlow: "shadow-sky-500/60" });
    }

    if (colors.length === 0) {
      // Unlit/Off LED
      colors.push({ name: "off", bg: "bg-gray-700 opacity-60", pulseGlow: "" });
    }

    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0e120e] border border-[#1b221b] shrink-0">
        {colors.map((color, idx) => (
          <div key={idx} className={`relative ${outerSizeClass} rounded-full flex items-center justify-center`}>
            {isBlinking && color.name !== "off" && (
              <div
                className={`absolute inset-0 rounded-full ${color.bg} opacity-50 animate-ping`}
                style={{ animationDuration: "1.2s" }}
              ></div>
            )}
            {isBlinking && color.name !== "off" && (
              <div
                className={`absolute inset-0 rounded-full ${color.bg} opacity-70 animate-pulse`}
                style={{ animationDuration: "0.8s" }}
              ></div>
            )}
            <div className={`relative ${sizeClass} rounded-full ${color.bg} border border-[#111]/40 shadow-md ${color.pulseGlow} shadow-lg`}></div>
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

        {/* Brand System Selector (Combine LED Decoder directly with Diagnostics) */}
        <div className="space-y-2 pt-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">
            SELECT DIAGNOSTIC DOMAIN
          </label>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {([
              { id: "leds", label: "📟 LED Signals", desc: "Blink Code Decoder" },
              { id: "controllers", label: "🕹️ Falcon CSD", desc: "CSD & PAYG Units" },
              { id: "pumps", label: "💧 Pump Systems", desc: "Motor & Dry Run" },
              { id: "batteries", label: "🔋 Batteries", desc: "LiFePO4 Power" }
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
      <div className="bg-[#080b08]/30 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* ==================== A. LED DECODER ACTIVE VIEW ==================== */}
        {activeSystem === "leds" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="led-decoder">
            
            {/* LED Left Selection List */}
            <div className="lg:col-span-5 bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] space-y-4">
              <div className="flex items-center justify-between border-b border-[#1b221b] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                  OBSERVED LED CODE
                </span>
                <span className="text-[10px] text-gray-500 italic">Select code to analyze</span>
              </div>
              
              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {ledList.map((led, index) => {
                  const isSelected = selectedLed?.code === led.code;
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedLed(led)}
                      className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        isSelected
                          ? "border-amber-500 bg-[#16120e] text-white shadow-[0_0_12px_rgba(242,101,34,0.18)]"
                          : "border-[#1c221c]/70 bg-[#0c100c]/40 text-gray-300 hover:border-[#222e22] hover:bg-[#0c100c]"
                      }`}
                      id={`led-selector-btn-${index}`}
                    >
                      <div className="flex items-center gap-4">
                        {renderLedSpheres(led.code, "w-2 h-2", "w-4 h-4")}
                        <div>
                          <p className="text-xs font-bold text-gray-200 leading-none">{led.code}</p>
                          <p className="text-[10px] text-gray-500 mt-1.5 truncate max-w-44 lg:max-w-40">{led.meaning}</p>
                        </div>
                      </div>
                      <Play className={`w-3 h-3 text-gray-600 transition-transform ${isSelected ? "rotate-90 text-amber-500" : ""}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LED Selected Diagnostic Display (HIGHLY NOTICEABLE & HIGH-CONTRAST) */}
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
                        ACTIVE DECODER SIGNAL ANALYSIS
                      </span>
                      <span className="text-[10px] font-mono font-bold text-gray-500">REF: LED-CSD</span>
                    </div>

                    <div className="flex items-center gap-4 py-4 px-2">
                      {renderLedSpheres(selectedLed.code, "w-4.5 h-4.5", "w-8 h-8")}
                      <div>
                        <h3 className="text-xl font-serif text-white leading-tight font-medium">
                          {selectedLed.code}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">
                          Calculated Diagnostic: <span className="text-amber-500 font-bold underline decoration-wavy decoration-amber-500/30">{selectedLed.meaning}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* recommended action card */}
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

                  {/* Escalate Support Banner */}
                  <div className="bg-rose-950/15 text-rose-300 p-5 rounded-xl border border-rose-950/35 flex gap-3.5 shadow-inner">
                    <ShieldAlert className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5 animate-pulse" />
                    <div className="text-[11px] leading-relaxed">
                      <strong className="font-semibold block uppercase tracking-wider mb-1.5 text-rose-400 font-mono">SAFETY BOUNDARY STANDARD</strong>
                      Always toggle off the physical battery switch and discharge solar connections prior to handling water line copper connections or dry-well probe hardware. If this code remains permanently frozen after re-booting, do not attempt to dismantle the sealed PCB. Escalate component for physical replacement.
                    </div>
                  </div>

                </motion.div>
              ) : (
                <div className="py-24 text-center text-xs text-gray-500 bg-[#0c0f0c] rounded-2xl border border-dashed border-[#1b221b] flex items-center justify-center flex-1">
                  Please pick an active controller status LED option from the panel to view precise fieldpack instructions.
                </div>
              )}
            </div>

          </div>
        )}

        {/* ==================== B. CATEGORY TROUBLESHOOTING WIZARD ==================== */}
        {activeSystem !== "leds" && (
          <div className="bg-[#0c0f0c] p-6 rounded-2xl border border-[#1b221b] space-y-6" id="wizard-engine">
            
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

            {/* Step 1: Active Fault Dropdown Picker */}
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

            {/* Step 2: Show Active Diagnostic Guide (HIGHLY NOTICEABLE & POWERFUL) */}
            <AnimatePresence mode="wait">
              {activeIssue ? (
                <motion.div
                  key={selectedIssueId}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 border-t border-[#121a12] pt-6"
                  id="active-fault-panel"
                >
                  <div className="bg-[#121612]/35 border border-[#1c241c] rounded-2xl p-5 shadow-sm">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block mb-1 font-mono">SYSTEM FAULT IDENTIFIED</span>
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

                  {/* Checkpoints Checklist & Interactive Progress Tracker (HIGH-ACCURACY / STRETCH GOAL) */}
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

                  {/* Recommended Action Card (MADE NOTICEABLE) */}
                  <div className="bg-[#16120e] p-6 rounded-2xl border border-amber-500/30 shadow-[0_0_20px_rgba(242,101,34,0.06)] space-y-4">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block font-mono border-b border-amber-550/15 pb-2">
                      🛠️ RECOMMEND SYSTEM RESOLUTION STEPS
                    </span>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeIssue.actions.map((act, i) => (
                        <li key={i} className="text-xs text-gray-200 font-medium leading-relaxed flex items-start gap-4">
                          <span className="bg-[#1b1612] border border-amber-500/35 text-amber-500 text-xs w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold mt-0.5 shadow-sm">
                            {i + 1}
                          </span>
                          <span className="flex-1 mt-0.5">{renderFormattedText(act)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Safety Boundary Escalation Support (HIGHLY NOTICEABLE & DESTRUCT-PROOF WARNING CARD) */}
                  <div className="bg-rose-955/15 bg-[#1b0d0d] text-rose-300 p-6 rounded-2xl border border-rose-500/30 flex gap-4 shadow-xl">
                    <ShieldAlert className="w-6.5 h-6.5 text-rose-500 flex-shrink-0 mt-0.5 animate-pulse" />
                    <div className="text-xs leading-relaxed font-semibold">
                      <strong className="font-extrabold block uppercase tracking-widest mb-2 text-rose-400 font-mono">
                        Support SLA Boundary / Escort support Threshold
                      </strong>
                      {renderFormattedText(activeIssue.supportThreshold)}
                    </div>
                  </div>

                </motion.div>
              ) : (
                <div className="py-24 text-center text-xs text-gray-500 bg-[#0c0f0c] rounded-2xl border border-dashed border-[#1b221b]">
                  Please choose a troubleshooting fault/symptom from the dropdown above to display dynamic checkpoints, diagnostic tests, and official resolutions.
                </div>
              )}
            </AnimatePresence>

          </div>
        )}

      </div>

    </div>
  );
}
