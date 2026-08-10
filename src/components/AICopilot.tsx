import { useState, useEffect } from "react";
import { Terminal, HardHat, Wrench, Hammer, AlertTriangle, RefreshCw, Cpu, Zap, Activity, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface AICopilotProps {
  pumpData?: any;
  batteryData?: any;
  controllerData?: any;
  kitsData?: any;
  slaData?: any;
}

export default function AICopilot({ }: AICopilotProps) {
  const [progress, setProgress] = useState(78);
  const [pinged, setPinged] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    "[SYSTEM] Initiating Awesome Ray >_ core upgrade sequence...",
    "[NEURAL] Loading SunCulture CSD & FalconPay telematics rules...",
    "[ENGINE] Optimizing point-form troubleshooting generator...",
    "[HARDWARE] Calibrating motor winding & dry-run diagnostic models...",
    "[STATUS] Construction team actively welding new diagnostic modules...",
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 98 ? 78 : prev + 1));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const handlePingCrew = () => {
    setPinged(true);
    setLogs((prev) => [
      `[PRIORITY PING ${new Date().toLocaleTimeString()}] Field Engineer dispatched speed-up signal! +5% upgrade boost applied.`,
      ...prev.slice(0, 4),
    ]);
    setProgress((prev) => Math.min(prev + 5, 99));
    setTimeout(() => setPinged(false), 3000);
  };

  return (
    <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-2xl overflow-hidden min-h-[620px] flex flex-col justify-between relative" id="ai-copilot-construction">
      
      {/* Animated Top Caution Banner */}
      <div className="h-3.5 bg-[repeating-linear-gradient(45deg,#eab308,#eab308_15px,#000_15px,#000_30px)] w-full opacity-90 shadow-md"></div>

      {/* Main Construction Container */}
      <div className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center relative z-10 space-y-8">
        
        {/* Animated Crane & Construction Graphic Area */}
        <div className="relative flex items-center justify-center">
          
          {/* Glowing Ambient Radial Backdrop */}
          <div className="absolute w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
          
          {/* Outer Rotating Gear Mechanism */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="w-40 h-40 border-2 border-dashed border-amber-500/30 rounded-full flex items-center justify-center relative"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-4 h-4 bg-amber-500 rounded-sm rotate-45"></div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-2 w-4 h-4 bg-amber-500 rounded-sm rotate-45"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 w-4 h-4 bg-amber-500 rounded-sm rotate-45"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 w-4 h-4 bg-amber-500 rounded-sm rotate-45"></div>
          </motion.div>

          {/* Inner Counter-Rotating Mechanical Ring */}
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
            className="absolute w-28 h-28 border border-emerald-500/40 rounded-full"
          ></motion.div>

          {/* Centered Animated Crane & Hard Hat Icon Suite */}
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
            <motion.div
              animate={{ y: [-4, 4, -4], rotate: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="w-16 h-16 bg-[#141414] border-2 border-amber-500 rounded-2xl flex items-center justify-center text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.35)] relative"
            >
              <HardHat className="w-9 h-9" />
              
              {/* Flashing Beacon */}
              <motion.span 
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_10px_#f59e0b]"
              />
            </motion.div>

            {/* Bouncing Tools */}
            <div className="flex items-center gap-2 pt-1 text-amber-500/80">
              <motion.div
                animate={{ rotate: [0, 20, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Wrench className="w-4 h-4" />
              </motion.div>
              <motion.div
                animate={{ rotate: [0, -25, 0] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
              >
                <Hammer className="w-4 h-4" />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Title & Under Construction Heading */}
        <div className="max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">
            <AlertTriangle className="w-3.5 h-3.5 animate-bounce text-amber-400" />
            UNDER CONSTRUCTION &gt;_
          </div>

          <h2 className="text-3xl font-serif font-medium text-white tracking-tight">
            Awesome Ray AI is Building!
          </h2>

          <p className="text-sm text-gray-400 leading-relaxed font-sans">
            Our next-generation <span className="text-amber-400 font-semibold font-serif">Awesome Ray</span> diagnostic co-pilot is currently under heavy active construction. We are fine-tuning neural diagnostic models to deliver lightning-fast, direct point-form field procedures.
          </p>
        </div>

        {/* Animated Construction Progress Bar */}
        <div className="w-full max-w-md space-y-2.5 bg-[#121212] p-4 rounded-xl border border-[#222]">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
              Awesome Ray v3.4 Upgrade Progress
            </span>
            <span className="text-amber-400 font-bold">{progress}%</span>
          </div>

          <div className="w-full bg-[#1e1e1e] h-3 rounded-full overflow-hidden p-0.5 border border-[#2a2a2a] relative">
            <motion.div 
              className="bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 h-full rounded-full relative"
              style={{ width: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.5 }}
            >
              {/* Shimmer Light passing across bar */}
              <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono pt-1">
            <span>Status: Assembly Active</span>
            <span className="text-emerald-400 font-semibold">ETA: Ready Soon</span>
          </div>
        </div>

        {/* Terminal Log Console Depiction */}
        <div className="w-full max-w-xl bg-[#050505] border border-[#222] rounded-xl p-3.5 text-left font-mono text-[11px] text-gray-400 space-y-1.5 shadow-inner">
          <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-1.5 mb-2 text-gray-500 text-[10px]">
            <span className="flex items-center gap-1.5 text-amber-500">
              <Terminal className="w-3 h-3" />
              BUILD_LOG // AWESOME_RAY_ v3.4
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              LIVE PIPELINE
            </span>
          </div>

          {logs.map((log, index) => (
            <p key={index} className={`truncate ${index === 0 ? "text-amber-300 font-semibold" : "text-gray-500"}`}>
              {log}
            </p>
          ))}
        </div>

        {/* Interactive Action Button */}
        <div className="pt-2">
          <button
            onClick={handlePingCrew}
            disabled={pinged}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 border border-amber-500 text-white text-xs font-bold font-mono tracking-wide flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-50"
          >
            {pinged ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white animate-bounce" />
                Priority Speed Boost Applied!
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-yellow-200 fill-yellow-200" />
                Nudge Construction Crew
              </>
            )}
          </button>
        </div>

      </div>

      {/* Animated Bottom Caution Banner */}
      <div className="h-3.5 bg-[repeating-linear-gradient(-45deg,#eab308,#eab308_15px,#000_15px,#000_30px)] w-full opacity-90 shadow-md"></div>
    </div>
  );
}


