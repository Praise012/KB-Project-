import { useState, useEffect } from "react";
import { CONTROLLER_DATA } from "../data/kbData";
import { AlertTriangle, Play, RefreshCw, Layers } from "lucide-react";
import { motion } from "motion/react";
import { renderFormattedText } from "../utils/textFormatter";

interface LEDDecoderProps {
  controllerData?: typeof CONTROLLER_DATA;
}

export default function LEDDecoder({ controllerData = CONTROLLER_DATA }: LEDDecoderProps) {
  const [selectedLed, setSelectedLed] = useState<any>(null);

  const ledList = controllerData.ledCodes || [];

  // Automatically select the first LED code by default if none selected or the previous is not in list
  useEffect(() => {
    if (ledList.length > 0) {
      const exists = ledList.find((l) => l.code === selectedLed?.code);
      if (!exists) {
        setSelectedLed(ledList[0]);
      } else {
        // Keeps it synced with any parent state edits
        setSelectedLed(exists);
      }
    } else {
      setSelectedLed(null);
    }
  }, [ledList]);

  const renderLedSpheres = (codeName: string) => {
    const isBlinking = codeName.toLowerCase().includes("blinking");
    const isAnimate = isBlinking;

    // Find active colors in the code naming
    const activeColors: { name: string; bg: string }[] = [];
    const codeLower = codeName.toLowerCase();
    
    if (codeLower.includes("green")) {
      activeColors.push({ name: "green", bg: "bg-emerald-500 shadow-lg shadow-emerald-500/40" });
    }
    if (codeLower.includes("red") || codeLower.includes("dry")) {
      activeColors.push({ name: "red", bg: "bg-rose-500 shadow-lg shadow-rose-500/40" });
    }
    if (codeLower.includes("blue")) {
      activeColors.push({ name: "blue", bg: "bg-blue-500 shadow-lg shadow-blue-500/40" });
    }

    if (activeColors.length === 0) {
      // Unlit/Off LED state
      activeColors.push({ name: "off", bg: "bg-gray-700 opacity-60" });
    }

    return (
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0d0d0d]/90 border border-[#1a1a1a]">
        {activeColors.map((color, idx) => (
          <div key={idx} className="relative w-4.5 h-4.5 rounded-full flex items-center justify-center">
            {isAnimate && color.name !== "off" && (
              <div
                className={`absolute inset-0 rounded-full ${color.bg} opacity-60 animate-ping`}
                style={{ animationDuration: "1.4s" }}
              ></div>
            )}
            {isAnimate && color.name !== "off" && (
              <div
                className={`absolute inset-0 rounded-full ${color.bg} opacity-80 animate-pulse`}
                style={{ animationDuration: "1s" }}
              ></div>
            )}
            <div className={`relative w-2.5 h-2.5 rounded-full ${color.bg} border border-[#222]/30`}></div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg overflow-hidden" id="led-decoder">
      <div className="p-6 border-b border-[#1a1a1a] bg-[#111]">
        <h2 className="text-lg font-serif font-medium text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-500" />
          Falcon CSD Controller LED Signal Decoder
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Observe the active status LED indicator on the physical front cover of the CSD unit. Tap any pattern below to diagnose hardware and system signals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1a1a1a]">
        {/* LED Options Panel */}
        <div className="lg:col-span-5 p-5 space-y-3 bg-[#0d0d0d]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
            CONTROLLER INDICATOR FEEDBACK
          </span>

          <div className="space-y-2">
            {ledList.map((led, index) => {
              const isSelected = selectedLed?.code === led.code;

              return (
                <button
                  key={index}
                  onClick={() => setSelectedLed(led)}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? "border-amber-500 bg-[#151515] text-white shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                      : "border-[#1a1a1a] text-gray-300 hover:border-[#222] hover:bg-[#111]"
                  }`}
                  id={`led-btn-${index}`}
                >
                  <div className="flex items-center gap-3">
                    {/* Visual representative LED glow bulb */}
                    {renderLedSpheres(led.code)}
                    <div>
                      <p className="text-xs font-semibold text-gray-200 leading-none">{led.code}</p>
                      <p className="text-[11px] text-gray-500 mt-1.5 truncate max-w-44 lg:max-w-32">{led.meaning}</p>
                    </div>
                  </div>
                  <Play className={`w-3.5 h-3.5 text-gray-600 transition-transform ${isSelected ? "rotate-90 text-amber-500" : ""}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Diagnostic Output Panel */}
        <div className="lg:col-span-7 p-6 bg-[#111]/40 flex flex-col justify-between">
          {selectedLed ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
              id="led-diagnosis"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#151515] border border-[#222] text-amber-550 shadow-[0_0_8px_rgba(245,158,11,0.25)]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  DIAGNOSTIC DECODER STATUS ACTIVE
                </span>
                <div className="flex items-center gap-3 mt-4">
                  {renderLedSpheres(selectedLed.code)}
                  <h3 className="text-lg font-serif font-medium text-white">{selectedLed.code} Signal Detect</h3>
                </div>
                <p className="text-xs text-gray-300 mt-2">
                  Calculated Diagnostic: <span className="text-amber-500 font-semibold underline decoration-wavy decoration-amber-500/40">{selectedLed.meaning}</span>
                </p>
              </div>

              <div className="bg-[#0d0d0d] p-5 rounded-xl border border-[#1a1a1a] shadow-md space-y-3">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">TROUBLESHOOTING PROCEDURE</span>
                <div className="text-xs text-gray-300 leading-relaxed">
                  {renderFormattedText(selectedLed.action)}
                </div>
              </div>

              <div className="bg-[#151515] p-4 rounded-xl border border-[#222] flex gap-2.5">
                <RefreshCw className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-gray-400 leading-normal">
                  <strong>Safe power cycle procedure:</strong> Turn controller toggle to 'OFF', wait 15 seconds for power cells to fully drain, then switch back to 'ON'. If error recurs immediately, proceed with physical electrical cables insulation and winding resistance tests.
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-48 flex flex-col items-center justify-center text-center p-6 bg-[#0d0d0d]/30" id="led-placeholder">
              <div className="w-12 h-12 rounded-full bg-[#151515] border border-[#222] text-gray-600 flex items-center justify-center mb-4 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-gray-500" />
              </div>
              <h4 className="text-sm font-medium text-white">No LED Selected</h4>
              <p className="text-xs text-gray-500 max-w-sm mt-1">
                Select an LED indicator light pattern from the auxiliary left grid to retrieve deep diagnostics and targeted on-site resolving actions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
