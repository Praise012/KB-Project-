import { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Power,
  RotateCcw,
  Sun,
  Droplets,
  Radio,
  ArrowRight,
  Layers,
  Wrench,
  Package,
  Gauge,
} from "lucide-react";
import { FalconUnitFace } from "./FalconSimulator";
import { BatteryLcdDisplay, BatteryScreenPreset } from "./BatterySimulator";
import { KITS_DATA, SELLABLE_HEAD_FLOW_DATA } from "../data/kbData";

export type SimSolarLevel = "full" | "cloudy" | "shaded";
export type SimWellState = "submerged" | "dry";
export type SimAccountState = "payg" | "cash" | "locked" | "offline";
export type BootStage = 0 | 1 | 2 | 3 | 4; // 0=OFF, 1=BOOTING, 2=CFG, 3=AUTH/GSM, 4=LIVE

interface DashboardSimulatorProps {
  kitsData: typeof KITS_DATA;
  onOpenWizard: (target: {
    system: "leds" | "pumps" | "batteries" | "controllers";
    issueId?: string;
    ledCode?: string;
  }) => void;
  onOpenKitSpecs: (kitIdx: number) => void;
}

const BOOT_STAGE_LABELS: { stage: BootStage; short: string }[] = [
  { stage: 0, short: "OFF" },
  { stage: 1, short: "BOOT" },
  { stage: 2, short: "CFG" },
  { stage: 3, short: "SYNC" },
  { stage: 4, short: "RUN" },
];

export default function DashboardSimulator({
  kitsData,
  onOpenWizard,
  onOpenKitSpecs,
}: DashboardSimulatorProps) {
  const [simMode, setSimMode] = useState<"dual" | "packaging">("dual");
  const [csbModel, setCsbModel] = useState<"CSB1" | "CSB2">("CSB2");
  const [csd2Cfg, setCsd2Cfg] = useState<"CFG-1" | "CFG-3">("CFG-1");

  // Standard packaging kits that include a controller/battery power unit
  const simulatableKits = useMemo(() => {
    return kitsData
      .map((kit, idx) => ({ kit, idx }))
      .filter(({ kit }) =>
        kit.items.some((it) => {
          const desc = `${it.productCode} ${it.description}`.toUpperCase();
          return (
            desc.includes("CSD") ||
            desc.includes("CSB") ||
            desc.includes("CLIMATESMART") ||
            desc.includes("CONTROLLER")
          );
        })
      );
  }, [kitsData]);

  const defaultKitIdx = useMemo(() => {
    const found = simulatableKits.find(({ kit }) => kit.name.includes("CSD2 + RM2S"));
    return found ? found.idx : simulatableKits[0]?.idx ?? 0;
  }, [simulatableKits]);

  const [selectedKitIdx, setSelectedKitIdx] = useState<number>(defaultKitIdx);

  // Power-on & boot sequence state
  const [poweredOn, setPoweredOn] = useState<boolean>(true);
  const [bootStage, setBootStage] = useState<BootStage>(4);
  const [bootCycleId, setBootCycleId] = useState<number>(0);
  const [pumpButtonActive, setPumpButtonActive] = useState<boolean>(true);

  // Environment / field condition controls
  const [solarLevel, setSolarLevel] = useState<SimSolarLevel>("full");
  const [wellState, setWellState] = useState<SimWellState>("submerged");
  const [accountState, setAccountState] = useState<SimAccountState>("payg");

  // Run smooth staged boot animation whenever poweredOn toggles ON or Replay is pressed
  useEffect(() => {
    if (!poweredOn) {
      setBootStage(0);
      return;
    }

    setBootStage(1);
    const t1 = window.setTimeout(() => setBootStage(2), 900);
    const t2 = window.setTimeout(() => setBootStage(3), 1850);
    const t3 = window.setTimeout(() => setBootStage(4), 2850);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [poweredOn, bootCycleId]);

  const handlePowerToggle = () => {
    if (poweredOn) {
      setPoweredOn(false);
    } else {
      setPoweredOn(true);
      setBootCycleId((c) => c + 1);
    }
  };

  const handleReplayBoot = () => {
    setPoweredOn(true);
    setBootCycleId((c) => c + 1);
  };

  // Active selected kit metadata & hardware classification
  const activeKitEntry = useMemo(() => {
    const fallback = simulatableKits[0] || { kit: kitsData[0], idx: 0 };
    return simulatableKits.find((entry) => entry.idx === selectedKitIdx) || fallback;
  }, [simulatableKits, kitsData, selectedKitIdx]);

  const kitProfile = useMemo(() => {
    const kit = activeKitEntry?.kit;
    const items = kit?.items || [];
    const nameUpper = (kit?.name || "").toUpperCase();
    const joined = items.map((i) => `${i.productCode} ${i.description}`.toUpperCase()).join(" | ");

    const controllerType: "CSD2" | "CSB2" | "CSB1" | "CSD1" = joined.includes("CSD2")
      ? "CSD2"
      : joined.includes("CSB2")
      ? "CSB2"
      : joined.includes("CS-C-444") || nameUpper.includes("CSB1")
      ? "CSB1"
      : "CSD1";

    const panelItem = items.find(
      (i) =>
        i.productCode.toUpperCase().includes("SM-") ||
        i.description.toUpperCase().includes("SOLAR MODULE") ||
        i.description.toUpperCase().includes("SOLAR PANEL")
    );
    const powerItem = items.find((i) => {
      const s = `${i.productCode} ${i.description}`.toUpperCase();
      return s.includes("CSD") || s.includes("CSB") || s.includes("CONTROLLER");
    });
    const pumpItem = items.find((i) => {
      const s = `${i.productCode} ${i.description}`.toUpperCase();
      return s.includes("PUMP") || s.includes("RM2S") || s.includes("RM2C") || s.includes("4TSSC");
    });
    const hasDryRun = items.some((i) => i.productCode.toUpperCase().includes("DR-S"));

    const isSeriesDualPanel = (panelItem?.quantity || 1) >= 2;
    const isCfg3 = joined.includes("FM1") || joined.includes("RM2CK") || joined.includes("4TSSC");

    // Match sellable head/flow telemetry from kbData
    const perfMatch =
      SELLABLE_HEAD_FLOW_DATA.find((row) => {
        if (controllerType === "CSD2" && !row.bundle.includes("Direct 2")) return false;
        if (controllerType === "CSB2" && !row.bundle.includes("Battery 2")) return false;
        if (controllerType === "CSD1" && !row.bundle.includes("Legacy")) return false;
        if (isCfg3 && row.pump.includes("Kubwa")) return true;
        if (joined.includes("HYDROMAX") || joined.includes("ZDK")) return row.pump.includes("HydroMax");
        if (joined.includes("S-WP")) return row.pump.includes("SR1");
        return row.pump === "RainMaker 2S";
      }) || SELLABLE_HEAD_FLOW_DATA[1];

    return {
      controllerType,
      panelLabel: panelItem
        ? `${panelItem.quantity > 1 ? `${panelItem.quantity}× ` : ""}${
            panelItem.description.includes("360W")
              ? "360W Mono PV"
              : panelItem.description.includes("330W")
              ? "330W Mono PV"
              : "230W Solar PV"
          }`
        : "330W Mono PV",
      powerLabel: powerItem ? powerItem.productCode : controllerType,
      pumpLabel: pumpItem
        ? isCfg3
          ? "Kubwa Max FM1"
          : joined.includes("ZDK")
          ? "HydroMax Surface"
          : joined.includes("S-WP")
          ? "SR1 Surface"
          : "RainMaker 2S"
        : "RainMaker 2S",
      hasDryRun,
      isSeriesDualPanel,
      cfgLabel: isCfg3 ? ("CFG-3" as const) : ("CFG-1" as const),
      nominalSellableHead: perfMatch.sellableHeadM,
      nominalFlowLph: perfMatch.flowRateLph,
    };
  }, [activeKitEntry]);

  const effectiveCfg = simMode === "packaging" ? kitProfile.cfgLabel : csd2Cfg;
  const effectiveCsbModel =
    simMode === "packaging" && (kitProfile.controllerType === "CSB1" || kitProfile.controllerType === "CSB2")
      ? kitProfile.controllerType
      : csbModel;
  const usesSeries54V = simMode === "packaging" ? kitProfile.isSeriesDualPanel : effectiveCfg === "CFG-3";

  // Derived electrical & hydraulic telemetry
  const telemetry = useMemo(() => {
    const pvMultiplier = solarLevel === "full" ? 1 : solarLevel === "cloudy" ? 0.72 : 0.44;
    const baseVmp = usesSeries54V ? 56.8 : 35.6;
    const pvVolts = !poweredOn ? 0 : Number((baseVmp * pvMultiplier).toFixed(1));

    const isFaultBlockingPump =
      !poweredOn ||
      bootStage < 4 ||
      !pumpButtonActive ||
      wellState === "dry" ||
      accountState === "locked" ||
      (solarLevel === "shaded" &&
        (simMode === "dual" ||
          kitProfile.controllerType === "CSD2" ||
          kitProfile.controllerType === "CSD1"));

    const nominalFlow =
      simMode === "packaging"
        ? kitProfile.nominalFlowLph
        : effectiveCfg === "CFG-3"
        ? 500
        : 441;
    const flowFactor = solarLevel === "full" ? 1 : solarLevel === "cloudy" ? 0.62 : 0;
    const flowLph = isFaultBlockingPump ? 0 : Math.round(nominalFlow * flowFactor);

    const headM =
      simMode === "packaging"
        ? kitProfile.nominalSellableHead
        : effectiveCfg === "CFG-3"
        ? 37
        : 50;

    return {
      pvVolts,
      flowLph,
      headM,
      isPumping: flowLph > 0,
    };
  }, [
    poweredOn,
    bootStage,
    pumpButtonActive,
    wellState,
    accountState,
    solarLevel,
    simMode,
    kitProfile,
    effectiveCfg,
    usesSeries54V,
  ]);

  // Compute live CSD2 Falcon Screen & Top-Right LED state
  const falconState = useMemo(() => {
    if (!poweredOn || bootStage === 0) {
      return {
        screenText: "",
        ledColor: "off" as const,
        ledBlinking: false,
        statusNote: "PV disconnected — CSD2 stays OFF (no power button).",
        wizardIssueId: "csd2-startup",
      };
    }
    if (bootStage === 1) {
      return {
        screenText: "BOOTING",
        ledColor: "off" as const,
        ledBlinking: false,
        statusNote: "PV power applied — initializing ARM firmware.",
        wizardIssueId: "csd2-startup",
      };
    }
    if (bootStage === 2) {
      return {
        screenText: effectiveCfg,
        ledColor: "off" as const,
        ledBlinking: false,
        statusNote:
          effectiveCfg === "CFG-3"
            ? "Loaded Profile CFG-3 (FM1 Kubwa 7.5 / FR2 Kubwa 3.5)."
            : "Loaded Profile CFG-1 (RM2S-NC / HydroMax / Old C-Kubwa).",
        wizardIssueId: "csd2-pump-config",
      };
    }
    if (bootStage === 3) {
      const subText =
        accountState === "locked"
          ? "LOCKED"
          : accountState === "offline"
          ? "OFFLINE"
          : accountState === "cash"
          ? "SUNCULTR"
          : "014 DAYS";
      return {
        screenText: subText,
        ledColor:
          accountState === "locked"
            ? ("red" as const)
            : accountState === "offline"
            ? ("blue" as const)
            : ("off" as const),
        ledBlinking: false,
        statusNote:
          accountState === "offline"
            ? "Pre-installed SIM searching for GSM towers."
            : "Verifying PAYG subscription & GSM registration.",
        wizardIssueId: accountState === "locked" ? "csd2-locked" : "csd2-startup",
      };
    }

    // Stage 4: Live Run checks priority order (Red fault -> Blue low-priority -> Normal)
    if (accountState === "locked") {
      return {
        screenText: "LOCKED",
        ledColor: "red" as const,
        ledBlinking: false,
        statusNote: "Red LED: Device locked (arrears, incomplete JSF, or lockhours).",
        wizardIssueId: "csd2-locked",
      };
    }
    if (accountState === "offline") {
      return {
        screenText: "OFFLINE",
        ledColor: "blue" as const,
        ledBlinking: false,
        statusNote: "Blue LED + OFFLINE: Move unit to open GSM reception.",
        wizardIssueId: "csd2-startup",
      };
    }
    if (wellState === "dry") {
      return {
        screenText: "DRYWELL",
        ledColor: "blue" as const,
        ledBlinking: false,
        statusNote: "Blue LED: Well dry or DR sensor open — 20 min auto-recheck.",
        wizardIssueId: "csd2-blue-leds",
      };
    }
    if (solarLevel === "shaded") {
      return {
        screenText: "LOWPOWER",
        ledColor: "blue" as const,
        ledBlinking: false,
        statusNote: "Blue LED: Low irradiance (<20%) — clear shade or check CFG.",
        wizardIssueId: "csd2-blue-leds",
      };
    }

    return {
      screenText: accountState === "cash" ? "SUNCULTR" : "014 DAYS",
      ledColor: pumpButtonActive ? ("green" as const) : ("off" as const),
      ledBlinking: false,
      statusNote: pumpButtonActive
        ? "Green LED: MPPT active, pump pumping nominally."
        : "Standby: Press green Falcon button to start pump.",
      wizardIssueId: "csd2-startup",
    };
  }, [poweredOn, bootStage, effectiveCfg, accountState, wellState, solarLevel, pumpButtonActive]);

  // Compute live CSB1 / CSB2 LCD Preset (strictly PV, OUT, B, GSM or isolated error messages)
  const csbPreset: BatteryScreenPreset = useMemo(() => {
    if (!poweredOn || bootStage === 0) {
      return {
        id: "sim-off",
        model: effectiveCsbModel,
        issueId: effectiveCsbModel === "CSB2" ? "csb2-setup-runtime" : "csb1-not-powering",
        label: "Powered OFF",
        badge: "OFF",
        lcdMode: "off",
        statusTone: "off",
        caption: "Switch off / LVD off — LCD stays blank.",
      };
    }
    if (bootStage === 1) {
      return {
        id: "sim-boot",
        model: effectiveCsbModel,
        issueId: effectiveCsbModel === "CSB2" ? "csb2-restarts" : "csb1-cycled-reboot",
        label: "Boot Check",
        badge: "Restarting",
        lcdMode: "message",
        message: "Restarting",
        statusTone: "warn",
        caption: "Power-on self-test & LFP BMS wake sequence.",
      };
    }
    if (accountState === "locked") {
      return {
        id: "sim-locked",
        model: effectiveCsbModel,
        issueId: effectiveCsbModel === "CSB2" ? "csb2-locked" : "csb1-device-locked",
        label: "Device Locked",
        badge: "Device Locked",
        lcdMode: "message",
        message: "Device Locked",
        statusTone: "error",
        caption: "Device Locked displayed — PV, OUT, B & GSM hidden.",
      };
    }
    if (accountState === "offline") {
      return {
        id: "sim-gsm-locked",
        model: effectiveCsbModel,
        issueId: effectiveCsbModel === "CSB2" ? "csb2-locked" : "csb1-device-locked",
        label: "SIM Locked",
        badge: "SIM Locked",
        lcdMode: "message",
        message: "SIM Locked",
        statusTone: "error",
        caption: "SIM Locked / GSM registration pending — PV, OUT, B & GSM hidden.",
      };
    }
    if (wellState === "dry" && bootStage >= 4) {
      return {
        id: "sim-dry",
        model: effectiveCsbModel,
        issueId: effectiveCsbModel === "CSB2" ? "csb2-lcd-alerts" : "csb1-not-powering",
        label: "Dry well",
        badge: "Dry well",
        lcdMode: "message",
        message: "Dry well",
        statusTone: "warn",
        caption: "Dry well alert displayed — PV, OUT, B & GSM hidden.",
      };
    }

    const pvBars = solarLevel === "full" ? 5 : solarLevel === "cloudy" ? 3 : 1;
    const outBars =
      bootStage < 4 || !pumpButtonActive ? 0 : solarLevel === "full" ? 4 : solarLevel === "cloudy" ? 3 : 2;
    const battBars = solarLevel === "full" ? 3 : 2;
    const gsmBars = bootStage >= 3 ? 4 : 1;

    return {
      id: "sim-live",
      model: effectiveCsbModel,
      issueId: effectiveCsbModel === "CSB2" ? "csb2-setup-runtime" : "csb1-not-charging",
      label: "Live Telemetry",
      badge: "PV · OUT · B · GSM",
      lcdMode: "telemetry",
      pvBars,
      outBars,
      battBars,
      gsmBars,
      statusTone: "normal",
      caption: `${effectiveCsbModel} LFP bus running (25.6V DC) — buffers cloudy PV drops seamlessly.`,
    };
  }, [poweredOn, bootStage, effectiveCsbModel, accountState, wellState, solarLevel, pumpButtonActive]);

  // Compute CSD1 3-LED signal state (Top: Blue, Middle: Red, Bottom: Green) for legacy CSD1 kits
  const csd1LedState = useMemo(() => {
    if (!poweredOn || bootStage === 0) {
      return {
        blue: false,
        red: false,
        green: false,
        blinking: false,
        ledCode: "LEDs do not display when unit is switched ON",
        note: "PV disconnected or switch OFF — no LEDs lit.",
      };
    }
    if (accountState === "locked") {
      return {
        blue: true,
        red: true,
        green: true,
        blinking: false,
        ledCode: "Solid green, red and blue",
        note: "Solid Green + Red + Blue — Device Locked on IoT / AMT.",
      };
    }
    if (wellState === "dry") {
      return {
        blue: true,
        red: true,
        green: true,
        blinking: true,
        ledCode: "Flashing green, red and blue",
        note: "Flashing Green, Red & Blue — Well Dry / Sensor Disconnected.",
      };
    }
    if (solarLevel === "shaded") {
      return {
        blue: false,
        red: true,
        green: true,
        blinking: false,
        ledCode: "Solid green and red",
        note: "Solid Green and Red — Sunlight Too Low (Pump Cannot Run).",
      };
    }
    return {
      blue: true,
      red: false,
      green: true,
      blinking: false,
      ledCode: "Solid green + blue",
      note: "Solid Green + Blue — MPPT Active & Delivering Power.",
    };
  }, [poweredOn, bootStage, accountState, wellState, solarLevel]);

  // Target Wizard jump based on current simulated scenario
  const handleJumpToWizard = () => {
    if (simMode === "packaging" && kitProfile.controllerType === "CSD1") {
      onOpenWizard({ system: "leds", ledCode: csd1LedState.ledCode });
      return;
    }
    if (
      simMode === "packaging" &&
      (kitProfile.controllerType === "CSB1" || kitProfile.controllerType === "CSB2")
    ) {
      onOpenWizard({ system: "batteries", issueId: csbPreset.issueId });
      return;
    }
    onOpenWizard({ system: "controllers", issueId: falconState.wizardIssueId });
  };

  return (
    <div className="lg:col-span-5 bg-[#0d0d0d] p-5 sm:p-6 rounded-2xl border border-[#1a1a1a] flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Top Header + Power / Replay Controls */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="font-serif text-base text-white font-medium flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-amber-500" />
              Power-On &amp; Kit Simulation Panel
            </h4>
            <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
              Test CSB &amp; CSD2 boot sequences or power up Standard Packaging kits from the Specs Sheet.
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePowerToggle}
              id="sim-power-toggle-btn"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all cursor-pointer whitespace-nowrap ${
                poweredOn
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25"
                  : "bg-[#151515] border-[#262626] text-gray-400 hover:text-white"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {poweredOn ? "PV ON" : "PV OFF"}
            </button>
            <button
              type="button"
              onClick={handleReplayBoot}
              id="sim-replay-boot-btn"
              title="Replay power-on boot sequence"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-[#151515] border border-[#262626] text-gray-300 hover:text-amber-400 hover:border-amber-500/40 transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              Boot
            </button>
          </div>
        </div>

        {/* Mode Switcher: CSB + CSD2 Power-On vs Standard Packaging Rig */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#111] border border-[#1f1f1f]">
          <button
            type="button"
            onClick={() => setSimMode("dual")}
            id="sim-mode-dual-btn"
            className={`px-3 py-2 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              simMode === "dual"
                ? "bg-amber-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            CSB + CSD2 Power-On
          </button>
          <button
            type="button"
            onClick={() => setSimMode("packaging")}
            id="sim-mode-packaging-btn"
            className={`px-3 py-2 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              simMode === "packaging"
                ? "bg-amber-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Package className="w-3.5 h-3.5 shrink-0" />
            Standard Packaging
          </button>
        </div>

        {/* Boot Sequence Timeline Stepper (interactive scrub) */}
        <div className="flex items-center justify-between gap-1 bg-[#111] px-2.5 py-2 rounded-xl border border-[#1f1f1f]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 pr-1 shrink-0">
            Sequence
          </span>
          <div className="flex items-center gap-1 flex-1 justify-end">
            {BOOT_STAGE_LABELS.map((item) => {
              const isCurrent = bootStage === item.stage;
              const isDone = poweredOn && bootStage > item.stage;
              return (
                <button
                  key={item.stage}
                  type="button"
                  onClick={() => {
                    if (item.stage === 0) {
                      setPoweredOn(false);
                    } else {
                      setPoweredOn(true);
                      setBootStage(item.stage);
                    }
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-amber-600 text-white"
                      : isDone
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== VIEW A: CSB + CSD2 DUAL POWER-ON ==================== */}
        {simMode === "dual" && (
          <div className="space-y-3">
            {/* Unit variant mini toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-1">
                <span className="text-gray-500">Battery:</span>
                {(["CSB1", "CSB2"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCsbModel(m)}
                    className={`px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                      csbModel === m
                        ? "border-amber-500 bg-amber-500/15 text-amber-400 font-bold"
                        : "border-[#222] text-gray-400 hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <span className="text-gray-500">Falcon CFG:</span>
                {(["CFG-1", "CFG-3"] as const).map((cfg) => (
                  <button
                    key={cfg}
                    type="button"
                    onClick={() => setCsd2Cfg(cfg)}
                    className={`px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                      csd2Cfg === cfg
                        ? "border-amber-500 bg-amber-500/15 text-amber-400 font-bold"
                        : "border-[#222] text-gray-400 hover:text-white"
                    }`}
                  >
                    {cfg}
                  </button>
                ))}
              </div>
            </div>

            {/* Dual Hardware Faceplates Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
              {/* CSB 16x2 LCD Enclosure */}
              <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-3.5 flex flex-col justify-between space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-white uppercase tracking-wider">
                    {csbModel} Battery
                  </span>
                  <span className="text-gray-500 tabular-nums">
                    {csbModel === "CSB2" ? "960Wh · 25.6V" : "444Wh · 24V"}
                  </span>
                </div>

                <div className="my-auto py-1">
                  <BatteryLcdDisplay preset={csbPreset} />
                </div>

                <p className="text-[11px] text-gray-400 leading-snug">
                  {csbPreset.caption}
                </p>
              </div>

              {/* CSD2 Falcon Faceplate */}
              <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-3.5 flex flex-col items-center justify-between space-y-2">
                <div className="w-full flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-white uppercase tracking-wider">
                    CSD2 Falcon
                  </span>
                  <span className="text-gray-500 tabular-nums">{effectiveCfg}</span>
                </div>

                <FalconUnitFace
                  screenText={falconState.screenText}
                  ledColor={falconState.ledColor}
                  ledBlinking={falconState.ledBlinking}
                  onButtonPress={() => setPumpButtonActive((p) => !p)}
                  compact
                />

                <p className="text-[11px] text-gray-400 leading-snug text-center">
                  {falconState.statusNote}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW B: STANDARD PACKAGING KIT RIG ==================== */}
        {simMode === "packaging" && (
          <div className="space-y-3">
            {/* Standard Packaging Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                <span>Specs Sheet &middot; Standard Packaging Bundle</span>
                <span className="tabular-nums text-amber-400">
                  {activeKitEntry?.kit?.items?.length || 0} BOM Items
                </span>
              </div>
              <select
                value={activeKitEntry?.idx ?? 0}
                onChange={(e) => {
                  setSelectedKitIdx(Number(e.target.value));
                  handleReplayBoot();
                }}
                id="sim-packaging-kit-select"
                className="w-full px-3 py-2.5 rounded-xl bg-[#111] border border-[#262626] text-xs font-semibold text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {simulatableKits.map(({ kit, idx }) => (
                  <option key={kit.name} value={idx} className="bg-[#0d0d0d] text-white">
                    {kit.name} ({kit.items.length} parts)
                  </option>
                ))}
              </select>
            </div>

            {/* Hardware Chain Visualization: Solar -> Controller/Battery -> Pump */}
            <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-3 space-y-3">
              <div className="grid grid-cols-3 gap-2 items-center text-center">
                <div className="p-2 rounded-lg bg-[#151515] border border-[#222]">
                  <span className="text-[9px] font-mono uppercase text-gray-500 block">Solar</span>
                  <span className="text-[11px] font-semibold text-white block truncate mt-0.5">
                    {kitProfile.panelLabel}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#151515] border border-amber-500/30">
                  <span className="text-[9px] font-mono uppercase text-amber-400 block">
                    {kitProfile.controllerType}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-white block truncate mt-0.5">
                    {kitProfile.powerLabel}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#151515] border border-[#222]">
                  <span className="text-[9px] font-mono uppercase text-gray-500 block">Pump</span>
                  <span className="text-[11px] font-semibold text-white block truncate mt-0.5">
                    {kitProfile.pumpLabel}
                  </span>
                </div>
              </div>

              {/* Matching Hardware Screen/LED Depiction for Selected Kit */}
              {kitProfile.controllerType === "CSD2" && (
                <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                  <FalconUnitFace
                    screenText={falconState.screenText}
                    ledColor={falconState.ledColor}
                    ledBlinking={falconState.ledBlinking}
                    onButtonPress={() => setPumpButtonActive((p) => !p)}
                    compact
                  />
                  <div className="flex-1 space-y-2 text-left">
                    <div className="text-xs font-mono font-bold text-white">
                      {activeKitEntry?.kit?.name}
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {falconState.statusNote}
                    </p>
                    <div className="text-[11px] font-mono text-gray-400 tabular-nums">
                      Rated Sellable Head: <span className="text-white font-bold">{kitProfile.nominalSellableHead} m</span> &middot;{" "}
                      <span className="text-emerald-400 font-bold">{kitProfile.nominalFlowLph.toLocaleString()} L/h</span>
                    </div>
                  </div>
                </div>
              )}

              {(kitProfile.controllerType === "CSB1" || kitProfile.controllerType === "CSB2") && (
                <div className="space-y-2.5 pt-1">
                  <BatteryLcdDisplay preset={csbPreset} />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400">
                    <span>{csbPreset.caption}</span>
                    <span className="font-mono tabular-nums text-white font-semibold">
                      {kitProfile.nominalSellableHead}m &middot; {kitProfile.nominalFlowLph.toLocaleString()} L/h
                    </span>
                  </div>
                </div>
              )}

              {kitProfile.controllerType === "CSD1" && (
                <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                  {/* Compact CSD1 3-LED Hardware Bar (Blue / Red / Green) */}
                  <div className="bg-[#070a0e] border border-[#2c333d] rounded-xl px-4 py-3 flex items-center gap-3 shrink-0">
                    <div className="flex flex-col gap-2 items-center">
                      <span
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          csd1LedState.blue
                            ? `bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.9)] ${
                                csd1LedState.blinking ? "animate-pulse" : ""
                              }`
                            : "bg-[#1e293b]"
                        }`}
                        title="Top LED: Blue"
                      />
                      <span
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          csd1LedState.red
                            ? `bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.9)] ${
                                csd1LedState.blinking ? "animate-pulse" : ""
                              }`
                            : "bg-[#1e293b]"
                        }`}
                        title="Middle LED: Red"
                      />
                      <span
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          csd1LedState.green
                            ? `bg-emerald-500 shadow-[0_0_10px_rgba(34,197,94,0.9)] ${
                                csd1LedState.blinking ? "animate-pulse" : ""
                              }`
                            : "bg-[#1e293b]"
                        }`}
                        title="Bottom LED: Green"
                      />
                    </div>
                    <div className="text-left">
                      <span className="text-[10px] font-mono uppercase text-gray-400 block">
                        CSD1 36V LEDs
                      </span>
                      <span className="text-xs font-mono font-bold text-white block mt-0.5">
                        {csd1LedState.ledCode}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1 text-left">
                    <p className="text-[11px] text-gray-300 font-medium leading-relaxed">
                      {csd1LedState.note}
                    </p>
                    <div className="text-[11px] font-mono text-gray-400 tabular-nums">
                      Rated: {kitProfile.nominalSellableHead} m &middot; {kitProfile.nominalFlowLph.toLocaleString()} L/h
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TELEMETRY METRICS STRIP (TABULAR-NUMS) ==================== */}
        <div className="grid grid-cols-3 gap-2.5 bg-[#111] border border-[#1f1f1f] rounded-xl p-3">
          <div>
            <span className="text-[10px] font-mono uppercase text-gray-500 block">PV Array</span>
            <span className="text-sm font-mono font-bold text-amber-400 tabular-nums">
              {telemetry.pvVolts.toFixed(1)} V
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-gray-500 block">Est. Flow</span>
            <span
              className={`text-sm font-mono font-bold tabular-nums ${
                telemetry.isPumping ? "text-emerald-400" : "text-gray-400"
              }`}
            >
              {telemetry.flowLph.toLocaleString()} L/h
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-gray-500 block">Head Target</span>
            <span className="text-sm font-mono font-bold text-white tabular-nums flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              {telemetry.headM} m
            </span>
          </div>
        </div>

        {/* ==================== LIVE FIELD CONDITION CONTROLS ==================== */}
        <div className="space-y-2.5 bg-[#111] border border-[#1f1f1f] rounded-xl p-3.5">
          {/* Sunlight */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Sunlight
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "full", label: "Full Sun" },
                  { id: "cloudy", label: "Cloudy" },
                  { id: "shaded", label: "Shaded" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSolarLevel(opt.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border cursor-pointer transition-colors ${
                    solarLevel === opt.id
                      ? "border-amber-500 bg-amber-500/15 text-amber-400"
                      : "border-[#222] text-gray-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Borehole Well */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              Well Probe
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "submerged", label: "Submerged" },
                  { id: "dry", label: "Dry Well" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWellState(opt.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border cursor-pointer transition-colors ${
                    wellState === opt.id
                      ? opt.id === "dry"
                        ? "border-rose-500/60 bg-rose-500/15 text-rose-400"
                        : "border-emerald-500/60 bg-emerald-500/15 text-emerald-400"
                      : "border-[#222] text-gray-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Account / GSM */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              PAYG / GSM
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "payg", label: "014 DAYS" },
                  { id: "cash", label: "SUNCULTR" },
                  { id: "locked", label: "LOCKED" },
                  { id: "offline", label: "OFFLINE" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccountState(opt.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border cursor-pointer transition-colors ${
                    accountState === opt.id
                      ? opt.id === "locked"
                        ? "border-rose-500/60 bg-rose-500/15 text-rose-400"
                        : "border-amber-500 bg-amber-500/15 text-amber-400"
                      : "border-[#222] text-gray-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer Links */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1a1a1a]">
        <button
          type="button"
          onClick={handleJumpToWizard}
          id="sim-jump-wizard-btn"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-500 transition-colors cursor-pointer"
        >
          <Wrench className="w-3.5 h-3.5" />
          Open Matching Wizard
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        {simMode === "packaging" && (
          <button
            type="button"
            onClick={() => onOpenKitSpecs(activeKitEntry?.idx ?? 0)}
            id="sim-jump-kit-specs-btn"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#151515] border border-[#262626] text-gray-200 hover:text-amber-400 hover:border-amber-500/40 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            Inspect Kit BOM
          </button>
        )}
      </div>
    </div>
  );
}
