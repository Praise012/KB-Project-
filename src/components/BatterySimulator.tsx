import { useState, useEffect } from "react";
import { BatteryCharging, Eye, Clock, Cable, AlertTriangle, CheckCircle2, Usb, Lock } from "lucide-react";

export type BatteryLcdMode = "telemetry" | "message" | "blank" | "off";

export interface BatteryScreenPreset {
  id: string;
  model: "CSB1" | "CSB2";
  issueId: string;
  label: string;
  badge: string;
  lcdMode: BatteryLcdMode;
  message?: "Device Locked" | "Dry well" | "SIM Locked" | "Restarting";
  pvBars?: number; // 0..5
  outBars?: number; // 0..5
  battBars?: number; // 0..3
  gsmBars?: number; // 0..4
  dim?: boolean;
  statusTone: "normal" | "warn" | "error" | "off" | "dim";
  usbBlueOn?: boolean;
  caption: string;
}

export const BATTERY_DISPLAY_PRESETS: BatteryScreenPreset[] = [
  // ==================== CSB1 PRESETS ====================
  {
    id: "csb1-not-powering-view",
    model: "CSB1",
    issueId: "csb1-not-powering",
    label: "Unit Not Powering ON",
    badge: "Screen Blank / Off",
    lcdMode: "off",
    statusTone: "off",
    usbBlueOn: false,
    caption: "Unit fails to power ON when switched. Display stays completely blank/off.",
  },
  {
    id: "csb1-not-charging-view",
    model: "CSB1",
    issueId: "csb1-not-charging",
    label: "No PV Bars (Not Charging)",
    badge: "PV Empty | B, OUT, GSM",
    lcdMode: "telemetry",
    pvBars: 0,
    outBars: 0,
    battBars: 2,
    gsmBars: 3,
    statusTone: "warn",
    usbBlueOn: true,
    caption: "Solar panel is connected while battery is not full, yet PV bars remain empty on the LCD.",
  },
  {
    id: "csb1-blank-lcd-view",
    model: "CSB1",
    issueId: "csb1-blank-lcd",
    label: "Blank Display",
    badge: "LCD Blank",
    lcdMode: "blank",
    statusTone: "warn",
    usbBlueOn: true,
    caption: "LCD backlight turns ON when switched, but the screen remains blank.",
  },
  {
    id: "csb1-cycled-reboot-view",
    model: "CSB1",
    issueId: "csb1-cycled-reboot",
    label: "Restarting (Cycled Reboot)",
    badge: "LCD: Restarting",
    lcdMode: "message",
    message: "Restarting",
    statusTone: "warn",
    usbBlueOn: false,
    caption: "Device switches ON and OFF repeatedly; LCD shows Restarting during cycle reboot.",
  },
  {
    id: "csb1-device-locked-view",
    model: "CSB1",
    issueId: "csb1-device-locked",
    label: "Device Locked",
    badge: "LCD: Device Locked",
    lcdMode: "message",
    message: "Device Locked",
    statusTone: "error",
    usbBlueOn: true,
    caption: "LCD shows Device Locked; pump and accessory outputs remain disabled.",
  },
  {
    id: "csb1-sim-locked-view",
    model: "CSB1",
    issueId: "csb1-device-locked",
    label: "SIM Locked",
    badge: "LCD: SIM Locked",
    lcdMode: "message",
    message: "SIM Locked",
    statusTone: "error",
    usbBlueOn: true,
    caption: "LCD shows SIM Locked; check cellular reception, SIM registration, and AMT status.",
  },
  {
    id: "csb1-faulty-usb-view",
    model: "CSB1",
    issueId: "csb1-faulty-usb",
    label: "USB Hub Blue Light OFF",
    badge: "USB Hub LED OFF",
    lcdMode: "telemetry",
    pvBars: 5,
    outBars: 0,
    battBars: 2,
    gsmBars: 3,
    statusTone: "warn",
    usbBlueOn: false,
    caption: "Main LCD telemetry is normal, but the BLUE indicator LED on the USB hub stays off and phones do not charge.",
  },
  {
    id: "csb1-lvd-view",
    model: "CSB1",
    issueId: "csb1-lvd",
    label: "Reached LVD (Blank / Dim)",
    badge: "LVD Protection",
    lcdMode: "blank",
    dim: true,
    statusTone: "dim",
    usbBlueOn: false,
    caption: "Pump, lamp, and USB ports are disabled; display lights briefly then dims and stays blank.",
  },

  // ==================== CSB2 PRESETS ====================
  {
    id: "csb2-setup-view",
    model: "CSB2",
    issueId: "csb2-setup-runtime",
    label: "Normal Run (PV, OUT, B, GSM)",
    badge: "Normal Telemetry",
    lcdMode: "telemetry",
    pvBars: 5,
    outBars: 4,
    battBars: 3,
    gsmBars: 4,
    statusTone: "normal",
    caption: "Healthy backlit blue LCD displaying PV input, battery charge level (B), pump/load output (OUT), and GSM signal.",
  },
  {
    id: "csb2-drywell-view",
    model: "CSB2",
    issueId: "csb2-lcd-alerts",
    label: "Dry well",
    badge: "LCD: Dry well",
    lcdMode: "message",
    message: "Dry well",
    statusTone: "warn",
    caption: "Well float switch (GX plug, normally closed) opened as water dropped below pump intake. Rechecks every 20 min.",
  },
  {
    id: "csb2-tankfull-view",
    model: "CSB2",
    issueId: "csb2-lcd-alerts",
    label: "Tank Full (Blank Display)",
    badge: "Tank Float Closed",
    lcdMode: "blank",
    statusTone: "normal",
    caption: "Tank float switch (TX plug, usually open) closed when tank filled. Automatically restarts once tank empties.",
  },
  {
    id: "csb2-restarts-view",
    model: "CSB2",
    issueId: "csb2-restarts",
    label: "Restarting (Cycle Reboot / >90W)",
    badge: "LCD: Restarting",
    lcdMode: "message",
    message: "Restarting",
    statusTone: "error",
    caption: "Unit shows Restarting when a 5V USB, 12V jack, or pump short occurs, or when 12V appliances exceed 90 W.",
  },
  {
    id: "csb2-not-charging-view",
    model: "CSB2",
    issueId: "csb2-not-charging",
    label: "PV Bars Missing (Not Charging)",
    badge: "PV Empty | B, OUT, GSM",
    lcdMode: "telemetry",
    pvBars: 0,
    outBars: 0,
    battBars: 2,
    gsmBars: 3,
    statusTone: "warn",
    caption: "Empty PV meter when battery is not full points to MC4 reverse polarity, loose cable, or faulty panel (PV bars hide normally when 100% full).",
  },
  {
    id: "csb2-discharge-lvd-view",
    model: "CSB2",
    issueId: "csb2-discharge-lvd-spikes",
    label: "LVD / Fast Drop / Boot Mode",
    badge: "LCD Blank",
    lcdMode: "blank",
    dim: true,
    statusTone: "dim",
    caption: "Fast discharge, stuck in LVD (needs full charge+discharge coulomb reset), voltage spike, or stuck in Boot Mode.",
  },
  {
    id: "csb2-locked-view",
    model: "CSB2",
    issueId: "csb2-locked",
    label: "Device Locked",
    badge: "LCD: Device Locked",
    lcdMode: "message",
    message: "Device Locked",
    statusTone: "error",
    caption: "CSB2 shows Device Locked due to tamper trigger, >34 days offline on IoT platform (lock hours), or AMT payment arrears.",
  },
  {
    id: "csb2-sim-locked-view",
    model: "CSB2",
    issueId: "csb2-locked",
    label: "SIM Locked",
    badge: "LCD: SIM Locked",
    lcdMode: "message",
    message: "SIM Locked",
    statusTone: "error",
    caption: "CSB2 shows SIM Locked; inspect SIM card insertion, active data bundles, and GSM network coverage.",
  },
];

export interface BatteryLcdDisplayProps {
  preset: BatteryScreenPreset;
}

/**
 * Vector/CSS hardware depiction of the actual SunCulture CSB1 / CSB2 backlit cyan-blue 16x2 LCD.
 * Uses identical hardware appearance regardless of CSB1 or CSB2.
 */
export function BatteryLcdDisplay({ preset }: BatteryLcdDisplayProps) {
  const { lcdMode, message, pvBars = 0, outBars = 0, battBars = 0, gsmBars = 0, dim = false } = preset;
  const isOff = lcdMode === "off";

  return (
    <div className="rounded-xl p-[5px] bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
      <div
        className={`rounded-lg px-3.5 py-3 border-2 border-[#0f172a] font-mono relative overflow-hidden min-h-[68px] flex flex-col justify-center transition-all ${
          isOff
            ? "bg-[#06182c] opacity-80"
            : dim
            ? "bg-gradient-to-b from-[#0464b8] to-[#02488a] opacity-75"
            : "bg-gradient-to-b from-[#0099ff] via-[#0082f3] to-[#006be0] shadow-[inset_0_0_16px_rgba(125,211,252,0.45)]"
        }`}
      >
        {/* Subtle top backlight sheen */}
        {!isOff && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#bae6fd]/15 via-transparent to-[#0284c7]/20" />
        )}

        {/* Mode 1: Standard Telemetry (PV, OUT, B, GSM ONLY) */}
        {lcdMode === "telemetry" && (
          <div
            className="relative z-10 space-y-1.5 text-[12px] sm:text-[13px] font-bold tracking-[0.06em] text-[#fefce8] select-none"
            style={{ textShadow: "0 0 6px rgba(254, 252, 232, 0.7)" }}
          >
            {/* Row 1: PV :|█████| B:|███| */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <span className="whitespace-pre">PV :</span>
                <span className="inline-flex items-center border-x border-[#fefce8]/90 px-[3px] py-[1px] gap-[2px]">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <span
                      key={idx}
                      className={`w-[7px] h-[11px] inline-block border ${
                        idx < pvBars
                          ? "bg-[#fefce8] border-[#fefce8]"
                          : "bg-transparent border-[#fefce8]/75"
                      }`}
                    />
                  ))}
                </span>
              </div>

              {/* Battery Level B:|██ | with battery cap */}
              <div className="flex items-center gap-1">
                <span>B:</span>
                <div className="flex items-center">
                  <span className="inline-flex items-center border border-[#fefce8]/90 px-[3px] py-[1px] gap-[2px]">
                    {[0, 1, 2].map((idx) => (
                      <span
                        key={idx}
                        className={`w-[7px] h-[9px] inline-block border ${
                          idx < battBars
                            ? "bg-[#fefce8] border-[#fefce8]"
                            : "bg-transparent border-[#fefce8]/75"
                        }`}
                      />
                    ))}
                  </span>
                  <span className="w-[3px] h-[7px] bg-[#fefce8] inline-block rounded-r-[1px]" />
                </div>
              </div>
            </div>

            {/* Row 2: OUT:|_____| GSM: ▂▄▆█ */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <span>OUT:</span>
                <span className="inline-flex items-center border-x border-[#fefce8]/90 px-[3px] py-[1px] gap-[2px]">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <span
                      key={idx}
                      className={`w-[7px] h-[11px] inline-block border ${
                        idx < outBars
                          ? "bg-[#fefce8] border-[#fefce8]"
                          : "bg-transparent border-[#fefce8]/75"
                      }`}
                    />
                  ))}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span>GSM:</span>
                <span className="inline-flex items-end gap-[2px] h-[13px] pb-[1px]">
                  {[4, 7, 10, 13].map((heightPx, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${heightPx}px` }}
                      className={`w-[3px] inline-block ${
                        idx < gsmBars ? "bg-[#fefce8]" : "bg-[#fefce8]/25"
                      }`}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Mode 2: Error Message Only (PV, OUT, B and GSM are hidden) */}
        {lcdMode === "message" && message && (
          <div
            className="relative z-10 flex items-center justify-center text-center py-2 text-[14px] sm:text-[15px] font-bold tracking-[0.12em] text-[#fefce8] select-none"
            style={{ textShadow: "0 0 8px rgba(254, 252, 232, 0.8)" }}
          >
            {message}
          </div>
        )}

        {/* Mode 3 & 4: Blank / Off (remains completely blank) */}
        {(lcdMode === "blank" || lcdMode === "off") && (
          <div className="relative z-10 h-[38px]" aria-label="Blank LCD screen" />
        )}
      </div>
    </div>
  );
}

interface BatterySimulatorProps {
  selectedIssueId: string;
  onSelectIssue: (issueId: string) => void;
}

export default function BatterySimulator({
  selectedIssueId,
  onSelectIssue,
}: BatterySimulatorProps) {
  const [activeModel, setActiveModel] = useState<"CSB1" | "CSB2">(() =>
    selectedIssueId.startsWith("csb2") ? "CSB2" : "CSB1"
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>("csb1-not-powering-view");
  const [isOpen, setIsOpen] = useState(true);

  // Keep model & screen preset synchronized when issueId changes externally (e.g., Universal Search)
  useEffect(() => {
    if (!selectedIssueId) return;
    if (selectedIssueId.startsWith("csb2")) {
      setActiveModel("CSB2");
    } else if (selectedIssueId.startsWith("csb1")) {
      setActiveModel("CSB1");
    }
    const current = BATTERY_DISPLAY_PRESETS.find((p) => p.id === selectedPresetId);
    if (!current || current.issueId !== selectedIssueId) {
      const matched = BATTERY_DISPLAY_PRESETS.find((p) => p.issueId === selectedIssueId);
      if (matched) {
        setSelectedPresetId(matched.id);
      }
    }
  }, [selectedIssueId]);

  const modelPresets = BATTERY_DISPLAY_PRESETS.filter((p) => p.model === activeModel);
  const activePreset =
    modelPresets.find((p) => p.id === selectedPresetId) || modelPresets[0];

  const handleModelSwitch = (model: "CSB1" | "CSB2") => {
    setActiveModel(model);
    const first = BATTERY_DISPLAY_PRESETS.find((p) => p.model === model);
    if (first) {
      setSelectedPresetId(first.id);
      onSelectIssue(first.issueId);
    }
  };

  const handleSelectPreset = (preset: BatteryScreenPreset) => {
    setActiveModel(preset.model);
    setSelectedPresetId(preset.id);
    onSelectIssue(preset.issueId);
  };

  return (
    <div
      className="bg-[#0c0f0c] p-5 sm:p-6 rounded-2xl border border-[#1b221b] shadow-lg space-y-5"
      id="battery-simulator"
    >
      {/* Header & 2-Section Selector (CSB1 / CSB2) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1b221b] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
            <BatteryCharging className="w-3.5 h-3.5" /> CLIMATESMART BATTERIES — CSB1 &amp; CSB2
          </span>
          <h3 className="text-base font-serif font-medium text-white mt-0.5">
            Select Battery Model &amp; Observed Client Screen
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Choose CSB1 or CSB2 below, then click what the client sees to load CX Procedures &amp; Engineer Troubleshooting.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-[#0e120e] border border-[#1c241c]">
            {(["CSB1", "CSB2"] as const).map((model) => {
              const isSelected = activeModel === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => handleModelSwitch(model)}
                  id={`battery-model-tab-${model.toLowerCase()}`}
                  className={`px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-amber-600 text-white shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  🔋 {model}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-[#111611] border border-[#1c241c] text-xs font-semibold text-gray-300 hover:border-amber-500/40 cursor-pointer transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-amber-500" />
            {isOpen ? "Hide Depiction" : "Show Depiction"}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Unified SunCulture Battery Hardware & LCD Depiction */}
          <div className="lg:col-span-5 bg-[#0e120e] p-5 rounded-2xl border border-[#1c241c] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                WHAT THE CLIENT SEES ({activeModel})
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {activePreset.badge}
              </span>
            </div>

            {/* Black SunCulture Battery Faceplate (identical LCD housing for CSB1 & CSB2) */}
            <div className="rounded-2xl bg-[#14171c] border border-[#2a313b] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.45)] space-y-3.5">
              {/* Unit Top Bar */}
              <div className="flex items-center justify-between text-[11px] font-mono text-[#cbd5e1]">
                <span className="font-bold tracking-wider">
                  SunCulture {activeModel}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#94a3b8]">POWER</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      activePreset.lcdMode === "off"
                        ? "bg-[#23272e] border border-[#3b424d]"
                        : activePreset.statusTone === "error"
                        ? "bg-[#f43f5e] shadow-[0_0_8px_rgba(244,63,94,0.8)]"
                        : "bg-[#22c55e] shadow-[0_0_8px_rgba(34,197,94,0.8)]"
                    }`}
                  />
                </div>
              </div>

              {/* Standardized Cyan-Blue 16x2 Backlit LCD */}
              <BatteryLcdDisplay preset={activePreset} />

              {/* Model-specific Hardware Indicators */}
              {activeModel === "CSB1" ? (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-lg bg-[#0d1015] border border-[#252c37] p-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#cbd5e1]">
                      <Usb className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>USB HUB LED</span>
                    </div>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        activePreset.usbBlueOn
                          ? "bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.9)]"
                          : "bg-[#1f2937] border border-[#374151]"
                      }`}
                    />
                  </div>
                  <div className="rounded-lg bg-[#0d1015] border border-[#252c37] p-2.5 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#94a3b8]">OUTPUTS</span>
                    <span
                      className={
                        activePreset.issueId === "csb1-lvd" ||
                        activePreset.issueId === "csb1-device-locked" ||
                        activePreset.issueId === "csb1-not-powering"
                          ? "text-[#fb7185] font-bold"
                          : "text-[#4ade80] font-bold"
                      }
                    >
                      {activePreset.issueId === "csb1-lvd" ||
                      activePreset.issueId === "csb1-device-locked" ||
                      activePreset.issueId === "csb1-not-powering"
                        ? "DISABLED"
                        : "ACTIVE"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-mono">
                  <div className="rounded-lg bg-[#0d1015] border border-[#252c37] p-2 text-center">
                    <span className="text-[#94a3b8] block">PV / 12V</span>
                    <span className="text-[#e2e8f0] font-bold">MC4 / 90W</span>
                  </div>
                  <div className="rounded-lg bg-[#0d1015] border border-[#252c37] p-2 text-center">
                    <span className="text-[#94a3b8] block">PUMP PLUG</span>
                    <span className="text-[#e2e8f0] font-bold">C20 (C19-14)</span>
                  </div>
                  <div className="rounded-lg bg-[#0d1015] border border-[#252c37] p-2 text-center">
                    <span className="text-[#94a3b8] block">SENSORS</span>
                    <span className="text-[#e2e8f0] font-bold">GX / TX</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Runtime & Port Strip when CSB2 is active */}
            {activeModel === "CSB2" && (
              <div className="p-3.5 rounded-xl bg-[#0c0f0c] border border-[#1b221b] space-y-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  CSB2 Full-Charge Pump Runtime
                </div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono">
                  <div className="p-2 rounded-lg bg-[#111611] border border-[#1c241c]">
                    <span className="text-xs font-bold text-white block">~3 h</span>
                    <span className="text-[10px] text-gray-400">Kubwa Max FM1</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#111611] border border-[#1c241c]">
                    <span className="text-xs font-bold text-white block">~3.5 h</span>
                    <span className="text-[10px] text-gray-400">RainMaker 2S</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#111611] border border-[#1c241c]">
                    <span className="text-xs font-bold text-white block">~2 h</span>
                    <span className="text-[10px] text-gray-400">Surface SR1</span>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 flex items-center gap-1.5">
                  <Cable className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Pump cable: 2.5 mm standard; use 4 mm if &gt;75 m.</span>
                </p>
              </div>
            )}

            <p className="text-[11px] text-gray-300 leading-relaxed bg-[#0c0f0c] p-3 rounded-xl border border-[#1b221b]">
              {activePreset.caption}
            </p>
          </div>

          {/* Right Column: Clickable Failure / Client Screen Selectors */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                {activeModel} CLIENT SCREENS &amp; FAILURES
              </span>
              <span className="text-[10px] font-mono text-amber-400">
                Click any item to view CX &amp; Engineer steps below
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {modelPresets.map((preset) => {
                const isSelected = activePreset.id === preset.id;
                const Icon =
                  preset.statusTone === "error"
                    ? Lock
                    : preset.statusTone === "normal"
                    ? CheckCircle2
                    : AlertTriangle;
                const iconColor =
                  preset.statusTone === "error"
                    ? "text-rose-400"
                    : preset.statusTone === "normal"
                    ? "text-emerald-400"
                    : "text-amber-400";

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    id={`battery-preset-${preset.id}`}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? "border-amber-500 bg-[#16120e] text-white shadow-[0_0_12px_rgba(242,101,34,0.18)]"
                        : "border-[#1c221c] bg-[#0c100c]/85 text-gray-300 hover:border-amber-500/40"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-snug">{preset.label}</p>
                      <p className="text-[10px] text-gray-400 font-mono mt-1 truncate">
                        {preset.badge}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
