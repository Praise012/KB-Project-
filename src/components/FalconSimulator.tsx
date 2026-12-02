import { useState, useEffect, useRef } from "react";
import { FalconScreenDepiction } from "../data/kbData";
import { Radio, Timer, Power, Play, Shuffle, Eye } from "lucide-react";

export interface FalconPreset extends FalconScreenDepiction {
  group: "startup" | "blue" | "red" | "system";
  issueId: string;
}

export const FALCON_DISPLAY_PRESETS: FalconPreset[] = [
  {
    id: "off",
    group: "startup",
    label: "Controller OFF",
    screenText: "",
    ledColor: "off",
    badge: "PV Not Connected",
    caption: "No power button. Controller, top-right LED, and display stay OFF until PV is connected.",
    issueId: "csd2-startup",
  },
  {
    id: "booting",
    group: "startup",
    label: "BOOTING",
    screenText: "BOOTING",
    ledColor: "off",
    badge: "Startup Sequence",
    caption: "PV connected. Controller powers on and shows BOOTING with top-right LED off.",
    issueId: "csd2-startup",
  },
  {
    id: "cfg1",
    group: "startup",
    label: "CFG-1",
    screenText: "CFG-1",
    ledColor: "off",
    badge: "Pump Config 1",
    caption: "Profile for Hydromax, RM2S-NC, and Old C-Kubwa.",
    issueId: "csd2-pump-config",
  },
  {
    id: "cfg2",
    group: "startup",
    label: "CFG-2",
    screenText: "CFG-2",
    ledColor: "off",
    badge: "Pump Config 2",
    caption: "Intermediate configuration step during 65–67 s button hold.",
    issueId: "csd2-pump-config",
  },
  {
    id: "cfg3",
    group: "startup",
    label: "CFG-3",
    screenText: "CFG-3",
    ledColor: "off",
    badge: "Pump Config 3",
    caption: "Profile for FM1 (Kubwa 7.5) and FR2 (Kubwa 3.5).",
    issueId: "csd2-pump-config",
  },
  {
    id: "payg",
    group: "startup",
    label: "014 DAYS",
    screenText: "014 DAYS",
    ledColor: "blue",
    badge: "Active PAYG Client",
    caption: "Example active PAYG countdown. Locks at 0 DAYS without a new subscription.",
    issueId: "csd2-startup",
  },
  {
    id: "suncultr",
    group: "startup",
    label: "SUNCULTR",
    screenText: "SUNCULTR",
    ledColor: "green",
    badge: "Cash / Paid Off",
    caption: "Cash or paid-off device; should never lock. Green LED on Pump ON = no fault.",
    issueId: "csd2-startup",
  },
  {
    id: "offline",
    group: "startup",
    label: "OFFLINE",
    screenText: "OFFLINE",
    ledColor: "blue",
    badge: "Not Connected",
    caption: "SIM & antennas pre-installed. Blue LED + OFFLINE: move to a better connectivity area.",
    issueId: "csd2-startup",
  },
  {
    id: "drywell",
    group: "blue",
    label: "DRYWELL",
    screenText: "DRYWELL",
    ledColor: "blue",
    badge: "Blue LED (Low Priority)",
    caption: "Well is dry or DR sensor dirty/disconnected (submersible only). Waits 20 min before retrying.",
    issueId: "csd2-blue-leds",
  },
  {
    id: "tankfull",
    group: "blue",
    label: "TANKFULL",
    screenText: "TANKFULL",
    ledColor: "blue",
    badge: "Blue LED (Low Priority)",
    caption: "Customer tank is full or tank-full sensor dirty/faulty. Waits 20 min before retrying.",
    issueId: "csd2-blue-leds",
  },
  {
    id: "lowpower",
    group: "blue",
    label: "LOWPOWER",
    screenText: "LOWPOWER",
    ledColor: "blue",
    badge: "Blue LED (Low Priority)",
    caption: "Low sunshine, shadowed/dirty panels, or wrong CFG (e.g., FM1 on Config 1 instead of Config 3).",
    issueId: "csd2-blue-leds",
  },
  {
    id: "hightemp",
    group: "blue",
    label: "HIGHTEMP",
    screenText: "HIGHTEMP",
    ledColor: "blue",
    badge: "Blue LED — Thermal Limit",
    caption: "Controller overheated (>65°C). Turn off pump and shade controller until cool.",
    issueId: "c10",
  },
  {
    id: "locked",
    group: "red",
    label: "LOCKED",
    screenText: "LOCKED",
    ledColor: "red",
    badge: "Red LED — Account Locked",
    caption: "Account in arrears, incomplete JSF, FW <v6.75, low GSM signal, or spoilt Simcom modem.",
    issueId: "csd2-locked",
  },
  {
    id: "tamper",
    group: "red",
    label: "!TAMPER",
    screenText: "!TAMPER",
    ledColor: "red",
    badge: "Red LED — Tamper Lock",
    caption: "Device is tampered; pump will not run. Contact the After Sales team.",
    issueId: "csd2-tamper-update-sleep",
  },
  {
    id: "conpump",
    group: "red",
    label: "!CONPUMP",
    screenText: "!CONPUMP",
    ledColor: "red",
    badge: "Red LED — Connection / Config",
    caption: "Pump not connected or wrong config. Wait 2 min with PV off, reconnect or switch CFG (65–67 s).",
    issueId: "csd2-pump-errors",
  },
  {
    id: "pump-fault",
    group: "red",
    label: "!PUMP",
    screenText: "!PUMP",
    ledColor: "red",
    badge: "Red LED — Pump Fault",
    caption: "Loose/broken cables, burnt terminal block, pump power cable short circuit, or wrong CFG.",
    issueId: "csd2-pump-errors",
  },
  {
    id: "voltage",
    group: "red",
    label: "!VOLTAGE",
    screenText: "!VOLTAGE",
    ledColor: "red",
    badge: "Red LED — Overvoltage",
    caption: "Input voltage exceeded threshold or incorrect PV array wiring.",
    issueId: "c10",
  },
  {
    id: "current",
    group: "red",
    label: "!CURRENT",
    screenText: "!CURRENT",
    ledColor: "red",
    badge: "Red LED — Overcurrent",
    caption: "Output overcurrent detected due to pump fault or cable short circuit.",
    issueId: "c10",
  },
  {
    id: "updating",
    group: "system",
    label: "UPDATING",
    screenText: "UPDATING",
    ledColor: "off",
    badge: "OTA Update Active",
    caption: "OTA update running in background. Wait (<20 min) with good GSM signal before turning pump on.",
    issueId: "csd2-tamper-update-sleep",
  },
  {
    id: "sleep",
    group: "system",
    label: "Sleep Mode",
    screenText: "",
    ledColor: "off",
    badge: "Blank Display (Running)",
    caption: "Display goes blank while pump keeps running despite PV connected; button unresponsive. Contact After Sales.",
    issueId: "csd2-tamper-update-sleep",
  },
];

interface BootSequenceRun {
  name: string;
  steps: string[]; // preset IDs
  activeStepIdx: number;
}

const RANDOM_ERROR_POOL = ["locked", "tamper", "conpump", "pump-fault", "voltage", "current", "hightemp"];
const RANDOM_OUTCOME_POOL = [
  "drywell",
  "tankfull",
  "lowpower",
  "offline",
  "locked",
  "tamper",
  "conpump",
  "pump-fault",
  "updating",
  "sleep",
  "suncultr",
];

interface FalconUnitFaceProps {
  screenText: string;
  ledColor: "off" | "blue" | "red" | "green";
  ledBlinking?: boolean;
  flickering?: boolean;
  onButtonPress?: () => void;
  buttonPulse?: boolean;
  compact?: boolean;
}

/**
 * Vector/CSS hardware depiction of the SunCulture CSD2 (Falcon) faceplate.
 * Uses explicit non-overridden dark enclosure hex values so it looks authentic in both Night and Day themes.
 */
export function FalconUnitFace({
  screenText,
  ledColor,
  ledBlinking = false,
  flickering = false,
  onButtonPress,
  buttonPulse = false,
  compact = false,
}: FalconUnitFaceProps) {
  const paddedDisplay = screenText ? screenText.slice(0, 8) : "";

  const ledStyleMap: Record<string, string> = {
    off: "bg-[#23272e] border border-[#323842] shadow-inner",
    blue: "bg-[#38bdf8] border border-[#bae6fd] shadow-[0_0_12px_3px_rgba(56,189,248,0.85)]",
    red: "bg-[#f43f5e] border border-[#fecdd3] shadow-[0_0_12px_3px_rgba(244,63,94,0.9)]",
    green: "bg-[#22c55e] border border-[#bbf7d0] shadow-[0_0_12px_3px_rgba(34,197,94,0.85)]",
  };

  return (
    <div
      className={`mx-auto select-none rounded-[20px] p-[5px] bg-gradient-to-b from-[#eef2f6] to-[#cfd6de] shadow-[0_14px_30px_rgba(0,0,0,0.45)] ${
        compact ? "w-[178px]" : "w-[216px]"
      }`}
    >
      {/* Inner matte dark faceplate */}
      <div
        className={`rounded-[15px] bg-[#14171c] border border-[#2a2f37] flex flex-col justify-between relative overflow-hidden ${
          compact ? "px-3 pt-2.5 pb-3 h-[194px]" : "px-4 pt-3.5 pb-4 h-[236px]"
        }`}
      >
        {/* Subtle glass sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.06]" />

        {/* Top Row: SunCulture Wordmark + Top-Right Status LED */}
        <div className="relative z-10 flex items-center justify-center pt-0.5">
          <span
            className={`font-sans font-medium tracking-tight text-[#d7dde5] ${
              compact ? "text-[11px]" : "text-[13px]"
            }`}
          >
            SunCulture
          </span>

          {/* Top-right indicator LED */}
          <div className="absolute right-0.5 top-0 flex items-center justify-center">
            {ledBlinking && ledColor !== "off" && (
              <span
                className={`absolute rounded-full animate-ping opacity-60 ${
                  compact ? "w-4 h-4" : "w-5 h-5"
                } ${ledColor === "red" ? "bg-[#f43f5e]" : ledColor === "blue" ? "bg-[#38bdf8]" : "bg-[#22c55e]"}`}
              />
            )}
            <span
              className={`rounded-full transition-all duration-300 ${
                compact ? "w-2.5 h-2.5" : "w-3 h-3"
              } ${ledStyleMap[ledColor] || ledStyleMap.off}`}
              title={`Top-right LED: ${ledColor.toUpperCase()}`}
            />
          </div>
        </div>

        {/* Center: SunCulture Ring Emblem */}
        <div className="relative z-10 flex items-center justify-center my-auto">
          <svg
            viewBox="0 0 80 80"
            className={compact ? "w-16 h-16" : "w-20 h-20"}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="falconRingGrad" x1="10%" y1="90%" x2="90%" y2="10%">
                <stop offset="0%" stopColor="#139c49" />
                <stop offset="35%" stopColor="#22c55e" />
                <stop offset="60%" stopColor="#0ea5e9" />
                <stop offset="82%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f26522" />
              </linearGradient>
            </defs>
            <circle
              cx="40"
              cy="40"
              r="28"
              fill="none"
              stroke="url(#falconRingGrad)"
              strokeWidth="4.2"
            />
          </svg>
        </div>

        {/* Bottom Row: 8-char 7-Segment Window + Green Push Button */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div
            className={`flex-1 rounded-[5px] bg-[#070a0e] border border-[#2c333d] shadow-inner flex items-center justify-center relative overflow-hidden ${
              compact ? "h-7 px-1.5" : "h-8.5 px-2"
            }`}
          >
            {/* Faint unlit segment matrix background */}
            <span
              className={`font-mono font-bold tracking-[0.14em] text-[#17202b] select-none ${
                compact ? "text-[11px]" : "text-[13px]"
              }`}
            >
              88888888
            </span>

            {/* Active lit ice-blue segment characters */}
            {paddedDisplay && (
              <span
                className={`absolute inset-0 flex items-center justify-center font-mono font-bold tracking-[0.12em] text-[#7dd3fc] transition-opacity ${
                  flickering ? "animate-pulse opacity-60" : "opacity-100"
                } ${compact ? "text-[11px]" : "text-[13px]"}`}
                style={{
                  textShadow: "0 0 8px rgba(56, 189, 248, 0.85), 0 0 2px rgba(186, 230, 253, 0.9)",
                }}
              >
                {paddedDisplay}
              </span>
            )}
          </div>

          {/* Green Push Button */}
          <button
            type="button"
            onClick={onButtonPress}
            disabled={!onButtonPress}
            title={onButtonPress ? "Press Falcon Push Button" : "Falcon Push Button"}
            className={`rounded-full shrink-0 border-2 border-[#0e3f21] bg-gradient-to-b from-[#4ade80] to-[#16a34a] shadow-[0_0_8px_rgba(34,197,94,0.45)] transition-transform ${
              compact ? "w-4.5 h-4.5" : "w-5.5 h-5.5"
            } ${onButtonPress ? "cursor-pointer hover:scale-110 active:scale-95" : "cursor-default"} ${
              buttonPulse ? "ring-2 ring-amber-400 animate-pulse" : ""
            }`}
          />
        </div>
      </div>
    </div>
  );
}

interface FalconSimulatorProps {
  onSelectIssue: (issueId: string) => void;
  selectedIssueId?: string;
}

export default function FalconSimulator({ onSelectIssue, selectedIssueId }: FalconSimulatorProps) {
  const [selectedId, setSelectedId] = useState<string>("booting");
  const [holdStep, setHoldStep] = useState<0 | 1 | 2>(0); // 0=idle, 1=holding (~65s), 2=switched
  const [pumpOnMode, setPumpOnMode] = useState<null | "green" | "blue" | "red">(null);
  const [sequenceRun, setSequenceRun] = useState<BootSequenceRun | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const sequenceTimerRef = useRef<number | null>(null);

  const activePreset =
    FALCON_DISPLAY_PRESETS.find((p) => p.id === selectedId) || FALCON_DISPLAY_PRESETS[1];

  // Sync preset if external navigation (e.g. Universal Search) selects a specific Falcon issueId
  useEffect(() => {
    if (!selectedIssueId) return;
    const currentMatchesIssue = activePreset.issueId === selectedIssueId;
    if (!currentMatchesIssue) {
      const matched = FALCON_DISPLAY_PRESETS.find((p) => p.issueId === selectedIssueId);
      if (matched) {
        setSelectedId(matched.id);
      }
    }
  }, [selectedIssueId]);

  // Clean up running boot sequence timer on unmount
  useEffect(() => {
    return () => {
      if (sequenceTimerRef.current) {
        window.clearTimeout(sequenceTimerRef.current);
      }
    };
  }, []);

  // Advance boot sequence automatically step-by-step
  useEffect(() => {
    if (!sequenceRun) return;
    const currentStepPresetId = sequenceRun.steps[sequenceRun.activeStepIdx];
    const stepPreset = FALCON_DISPLAY_PRESETS.find((p) => p.id === currentStepPresetId);
    if (stepPreset) {
      setSelectedId(stepPreset.id);
    }

    if (sequenceRun.activeStepIdx < sequenceRun.steps.length - 1) {
      sequenceTimerRef.current = window.setTimeout(() => {
        setSequenceRun((prev) =>
          prev
            ? {
                ...prev,
                activeStepIdx: prev.activeStepIdx + 1,
              }
            : null
        );
      }, 1250);
    } else if (stepPreset) {
      // Automatically load the final step's fault & procedures
      onSelectIssue(stepPreset.issueId);
    }

    return () => {
      if (sequenceTimerRef.current) {
        window.clearTimeout(sequenceTimerRef.current);
      }
    };
  }, [sequenceRun]);

  // 65s button hold simulator effect
  useEffect(() => {
    if (holdStep !== 1) return;
    const t = setTimeout(() => {
      setHoldStep(2);
      setSelectedId((prev) => {
        if (prev === "cfg1") return "cfg2";
        if (prev === "cfg2") return "cfg3";
        return "cfg2";
      });
      onSelectIssue("csd2-pump-config");
    }, 1700);
    return () => clearTimeout(t);
  }, [holdStep]);

  const displayedScreenText =
    holdStep === 1
      ? activePreset.screenText.startsWith("CFG")
        ? activePreset.screenText
        : "CFG-1"
      : activePreset.screenText;

  const displayedLedColor: "off" | "blue" | "red" | "green" = pumpOnMode
    ? pumpOnMode
    : activePreset.ledColor;

  const handleSelectScreen = (preset: FalconPreset) => {
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current);
    }
    setSequenceRun(null);
    setPumpOnMode(null);
    setHoldStep(0);
    setSelectedId(preset.id);
    onSelectIssue(preset.issueId);
  };

  const startBootSequence = (name: string, steps: string[]) => {
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current);
    }
    setPumpOnMode(null);
    setHoldStep(0);
    const finalPreset = FALCON_DISPLAY_PRESETS.find((p) => p.id === steps[steps.length - 1]);
    if (finalPreset) {
      onSelectIssue(finalPreset.issueId);
    }
    setSequenceRun({ name, steps, activeStepIdx: 0 });
  };

  const handleRandomErrorSequence = () => {
    const errId = RANDOM_ERROR_POOL[Math.floor(Math.random() * RANDOM_ERROR_POOL.length)];
    const errLabel = FALCON_DISPLAY_PRESETS.find((p) => p.id === errId)?.label || errId;
    startBootSequence(`Booting > Days Remaining > ${errLabel}`, ["booting", "payg", errId]);
  };

  const handleRandomRestSequence = () => {
    const dayOrCash = Math.random() > 0.3 ? "payg" : "suncultr";
    const outcomeId = RANDOM_OUTCOME_POOL[Math.floor(Math.random() * RANDOM_OUTCOME_POOL.length)];
    const outcomeLabel = FALCON_DISPLAY_PRESETS.find((p) => p.id === outcomeId)?.label || outcomeId;
    const includeUpdating = Math.random() > 0.65 && outcomeId !== "updating";
    const steps = includeUpdating
      ? ["booting", dayOrCash, "updating", outcomeId]
      : ["booting", dayOrCash, outcomeId];
    startBootSequence(`Random Sequence > ${outcomeLabel}`, steps);
  };

  const handlePumpButtonSim = () => {
    setSequenceRun(null);
    setHoldStep(0);
    setPumpOnMode((prev) => {
      if (prev === null) return "green";
      if (prev === "green") return "blue";
      if (prev === "blue") return "red";
      return null;
    });
  };

  const handleStartConfigHold = () => {
    setSequenceRun(null);
    setPumpOnMode(null);
    if (!activePreset.screenText.startsWith("CFG")) {
      setSelectedId("cfg1");
    }
    setHoldStep(1);
    onSelectIssue("csd2-pump-config");
  };

  const handlePvRebootSave = () => {
    setHoldStep(0);
    setPumpOnMode(null);
  };

  const grouped: { title: string; items: FalconPreset[] }[] = [
    {
      title: "Start-Up & Subscription Displays",
      items: FALCON_DISPLAY_PRESETS.filter((p) => p.group === "startup"),
    },
    {
      title: "Blue LED Codes (Low Priority)",
      items: FALCON_DISPLAY_PRESETS.filter((p) => p.group === "blue"),
    },
    {
      title: "Red LED Codes (Lock & Pump Faults)",
      items: FALCON_DISPLAY_PRESETS.filter((p) => p.group === "red"),
    },
    {
      title: "Background Update & Sleep Mode",
      items: FALCON_DISPLAY_PRESETS.filter((p) => p.group === "system"),
    },
  ];

  return (
    <div className="bg-[#0c0f0c] p-5 sm:p-6 rounded-2xl border border-[#1b221b] shadow-lg space-y-5" id="falcon-display-simulator">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1b221b] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> CSD2 (FALCON) SCREEN SELECTOR & BOOT SIMULATOR
          </span>
          <h3 className="text-base font-serif font-medium text-white mt-0.5">
            Select Any Screen or Run a Boot Sequence
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Picking a screen or running a boot sequence automatically matches the fault and loads CX Procedures & Engineer Troubleshooting directly below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-[#111611] border border-[#1c241c] text-xs font-semibold text-gray-300 hover:border-amber-500/40 cursor-pointer transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Eye className="w-3.5 h-3.5 text-amber-500" />
          {isOpen ? "Hide Simulator" : "Show Simulator"}
        </button>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Live Hardware Unit & Boot Sequence Stepper */}
          <div className="lg:col-span-5 bg-[#0e120e] p-5 rounded-2xl border border-[#1c241c] space-y-4 flex flex-col items-center">
            <FalconUnitFace
              screenText={displayedScreenText}
              ledColor={displayedLedColor}
              ledBlinking={displayedLedColor === "red" || holdStep === 1}
              flickering={holdStep === 1}
              onButtonPress={handlePumpButtonSim}
              buttonPulse={holdStep === 1}
            />

            {/* Boot Sequence Breadcrumb Progress */}
            {sequenceRun && (
              <div className="w-full p-3 rounded-xl bg-[#0c0f0c] border border-amber-500/30 space-y-2">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block font-mono">
                  ACTIVE BOOT SEQUENCE
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sequenceRun.steps.map((stepId, idx) => {
                    const stepPreset = FALCON_DISPLAY_PRESETS.find((p) => p.id === stepId);
                    const isCurrent = idx === sequenceRun.activeStepIdx;
                    const isPassed = idx < sequenceRun.activeStepIdx;
                    return (
                      <div key={`${stepId}-${idx}`} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSequenceRun((prev) =>
                              prev ? { ...prev, activeStepIdx: idx } : null
                            )
                          }
                          className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold border cursor-pointer transition-all ${
                            isCurrent
                              ? "border-amber-500 bg-[#16120e] text-white"
                              : isPassed
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                              : "border-[#1c221c] bg-[#0c100c] text-gray-500"
                          }`}
                        >
                          {stepPreset?.label || stepId}
                        </button>
                        {idx < sequenceRun.steps.length - 1 && (
                          <span className="text-gray-500 text-xs">&gt;</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Readout Summary */}
            <div className="w-full p-3.5 rounded-xl bg-[#0c0f0c] border border-[#1b221b] space-y-2 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white font-mono">
                  {pumpOnMode
                    ? `Pump ON Check (${pumpOnMode.toUpperCase()} LED)`
                    : activePreset.label}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase ${
                    displayedLedColor === "red"
                      ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      : displayedLedColor === "blue"
                      ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                      : displayedLedColor === "green"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-neutral-800/70 text-gray-400 border border-neutral-700"
                  }`}
                >
                  LED: {displayedLedColor.toUpperCase()}
                </span>
              </div>

              <p className="text-[11px] text-gray-300 leading-relaxed">
                {pumpOnMode === "green"
                  ? "Pump ON pressed -> Green LED: No fault detected; pump operates normally."
                  : pumpOnMode === "blue"
                  ? "Pump ON pressed -> Blue LED: Low power (low sun or shaded panels); resolves itself once conditions improve."
                  : pumpOnMode === "red"
                  ? "Pump ON pressed -> Red LED: Hardware/pump fault or lock active. Consult Aftersales."
                  : holdStep === 1
                  ? "Holding green push button (65–67 s)... Do not release even if screen flickers!"
                  : holdStep === 2
                  ? `Switched to ${activePreset.label}. Disconnect PV for 2 minutes, then reconnect to save.`
                  : activePreset.caption}
              </p>

              {/* Quick Hardware Button Simulations */}
              <div className="pt-2 border-t border-[#1b221b] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePumpButtonSim}
                  className="px-2.5 py-1.5 rounded-lg bg-[#111611] border border-[#1c241c] hover:border-emerald-500/50 text-[11px] font-semibold text-emerald-400 cursor-pointer flex items-center gap-1 transition-colors"
                >
                  <Power className="w-3 h-3" />
                  {pumpOnMode ? "Cycle Pump ON LED" : "Test Pump ON"}
                </button>
                <button
                  type="button"
                  onClick={holdStep === 2 ? handlePvRebootSave : handleStartConfigHold}
                  disabled={holdStep === 1}
                  className="px-2.5 py-1.5 rounded-lg bg-[#111611] border border-[#1c241c] hover:border-amber-500/50 text-[11px] font-semibold text-amber-400 cursor-pointer flex items-center gap-1 transition-colors disabled:opacity-60"
                >
                  <Timer className="w-3 h-3" />
                  {holdStep === 1
                    ? "Holding 65 s..."
                    : holdStep === 2
                    ? "Simulate 2-min PV Reboot"
                    : "Simulate 65 s Config Hold"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Boot Sequences + All Screen Presets */}
          <div className="lg:col-span-7 space-y-4">
            {/* Boot Sequence Simulations */}
            <div className="p-3.5 rounded-xl bg-[#0e120e] border border-[#1c241c] space-y-2.5">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block font-mono">
                BOOT SEQUENCE SIMULATIONS
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRandomErrorSequence}
                  className="px-3 py-2 rounded-xl border border-[#1c221c] bg-[#0c100c]/85 hover:border-amber-500 text-left text-[11px] font-mono text-gray-200 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Play className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>Booting &gt; Days Remaining &gt; Any Error</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    startBootSequence("Booting > Days Remaining > DRYWELL", [
                      "booting",
                      "payg",
                      "drywell",
                    ])
                  }
                  className="px-3 py-2 rounded-xl border border-[#1c221c] bg-[#0c100c]/85 hover:border-amber-500 text-left text-[11px] font-mono text-gray-200 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Play className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>Booting &gt; Days Remaining &gt; DRYWELL</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    startBootSequence("Booting > Days Remaining > UPDATING > CFG Change", [
                      "booting",
                      "payg",
                      "updating",
                      "cfg1",
                      "cfg3",
                    ])
                  }
                  className="px-3 py-2 rounded-xl border border-[#1c221c] bg-[#0c100c]/85 hover:border-amber-500 text-left text-[11px] font-mono text-gray-200 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Booting &gt; Days &gt; Updating &gt; CFG Change</span>
                </button>
                <button
                  type="button"
                  onClick={handleRandomRestSequence}
                  className="px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-left text-[11px] font-mono font-semibold text-amber-400 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                  <span>Randomize Other Sequences</span>
                </button>
              </div>
            </div>

            {/* Individual Screen Selectors (auto-match fault directly) */}
            {grouped.map((grp) => (
              <div key={grp.title} className="space-y-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                  {grp.title}
                </span>
                <div className="flex flex-wrap gap-2">
                  {grp.items.map((item) => {
                    const isSelected = activePreset.id === item.id && !pumpOnMode;
                    const dotColor =
                      item.ledColor === "red"
                        ? "bg-rose-500"
                        : item.ledColor === "blue"
                        ? "bg-sky-400"
                        : item.ledColor === "green"
                        ? "bg-emerald-500"
                        : "bg-gray-600";
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectScreen(item)}
                        className={`px-3 py-2 rounded-xl border text-xs font-mono font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? "border-amber-500 bg-[#16120e] text-white shadow-[0_0_10px_rgba(242,101,34,0.18)]"
                            : "border-[#1c221c] bg-[#0c100c]/85 text-gray-300 hover:border-amber-500/40"
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
