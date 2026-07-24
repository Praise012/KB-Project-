import { useState, useMemo, useEffect } from "react";
import SpecsHub from "./components/SpecsHub";
import LEDDecoder from "./components/LEDDecoder";
import TroubleWizard from "./components/TroubleWizard";
import AICopilot from "./components/AICopilot";
import AdminPanel from "./components/AdminPanel";
import { UserCredential } from "./types";
import { renderFormattedText } from "./utils/textFormatter";
import { 
  seedInitialDatabaseIfEmpty, 
  syncPumpConfig, 
  syncBatteryConfig, 
  syncControllerConfig, 
  syncKitsConfig, 
  syncSlaConfig, 
  syncUsersList 
} from "./lib/dbService";
import {
  PUMP_DATA,
  BATTERY_DATA,
  CONTROLLER_DATA,
  KITS_DATA,
  RAW_MARKDOWN_CONTENT,
  SLA_DATA
} from "./data/kbData";
import {
  Sun,
  Activity,
  Layers,
  ShieldCheck,
  FileText,
  Search,
  Radio,
  Download,
  CheckCircle2,
  HardDriveDownload,
  Clock,
  HelpCircle,
  Menu,
  X,
  Zap,
  Wrench
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Safe dynamic loader from local storage
const loadInitialData = <T,>(key: string, defaultValue: T): T => {
  try {
    const val = localStorage.getItem(key);
    if (val) return JSON.parse(val);
  } catch (e) {
    console.error("Credentials database load error for ", key, e);
  }
  return defaultValue;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "specs" | "faqs" | "leds" | "wizard" | "copilot" | "maintenance" | "manual" | "admin"
  >("dashboard");

  const [globalSearch, setGlobalSearch] = useState("");
  const [offlineMode, setOfflineMode] = useState(false); // Default to false for active cloud integration
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dynamic system states (synced in real-time with Firestore)
  const [pumpState, setPumpState] = useState(() => loadInitialData("sunculture_custom_pumps", PUMP_DATA));
  const [batteryState, setBatteryState] = useState(() => loadInitialData("sunculture_custom_batteries", BATTERY_DATA));
  const [controllerState, setControllerState] = useState(() => loadInitialData("sunculture_custom_controllers", CONTROLLER_DATA));
  const [kitsState, setKitsState] = useState(() => loadInitialData("sunculture_custom_kits", KITS_DATA));
  const [slaState, setSlaState] = useState(() => loadInitialData("sunculture_custom_sla", SLA_DATA));

  // Secure local credentials tracking
  const [currentUser, setCurrentUser] = useState<UserCredential | null>(() => {
    try {
      const userStr = localStorage.getItem("sunculture_active_user");
      if (userStr) return JSON.parse(userStr);
    } catch (e) {
      console.error("Local storage auth read failed:", e);
    }
    return null;
  });

  const [usersList, setUsersList] = useState<UserCredential[]>([]);

  // Real-time Firestore Cloud Synchronization Effect Hook
  useEffect(() => {
    // 1. Initial pre-seeding check for Firestore layout rules
    seedInitialDatabaseIfEmpty();

    // 2. Attach real-time onSnapshot listeners from dbService
    const unsubPumps = syncPumpConfig((data) => {
      if (data) setPumpState(data);
    });
    
    const unsubBatteries = syncBatteryConfig((data) => {
      if (data) setBatteryState(data);
    });

    const unsubControllers = syncControllerConfig((data) => {
      if (data) setControllerState(data);
    });

    const unsubKits = syncKitsConfig((items) => {
      if (items) setKitsState(items);
    });

    const unsubSla = syncSlaConfig((items) => {
      if (items) setSlaState(items);
    });

    const unsubUsers = syncUsersList((list) => {
      if (list) setUsersList(list);
    });

    // Unsubscribe listeners on component unmount
    return () => {
      unsubPumps();
      unsubBatteries();
      unsubControllers();
      unsubKits();
      unsubSla();
      unsubUsers();
    };
  }, []);


  // FAQ Search state
  const [faqSearch, setFaqSearch] = useState("");

  // Filter cross-system troubleshoot search matches
  const searchResults = useMemo(() => {
    if (!globalSearch.trim()) return [];
    const query = globalSearch.toLowerCase();
    const matches: { category: string; title: string; triggerId: string; type: "pumps" | "batteries" | "controllers" }[] = [];

    [pumpState, batteryState, controllerState].forEach((cat) => {
      cat.troubles.forEach((tr: any) => {
        if (
          tr.title.toLowerCase().includes(query) ||
          tr.symptoms.some((s: string) => s.toLowerCase().includes(query)) ||
          tr.causes.some((c: string) => c.toLowerCase().includes(query))
        ) {
          matches.push({
            category: cat.name,
            title: tr.title,
            triggerId: tr.id,
            type: cat.id as any,
          });
        }
      });
    });

    return matches;
  }, [globalSearch, pumpState, batteryState, controllerState]);

  // Handle accordion state for FAQs
  const [faqOpenState, setFaqOpenState] = useState<Record<string, boolean>>({});

  const toggleFaq = (idx: string) => {
    setFaqOpenState((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  // Filter FAQs in specified category dynamically
  const getFilteredFaqs = (faqsList: any[]) => {
    if (!faqSearch.trim()) return faqsList;
    const query = faqSearch.toLowerCase();
    return faqsList.filter(
      (f) =>
        f.question.toLowerCase().includes(query) ||
        f.answer.toLowerCase().includes(query)
    );
  };

  // Download complete technical guide
  const downloadManualMd = () => {
    const blob = new Blob([RAW_MARKDOWN_CONTENT], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "SunCulture_Technical_Manual.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Nav definitions
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: Activity },
    { id: "specs", label: "Specs Sheet", icon: Layers },
    { id: "faqs", label: "FAQs Portal", icon: HelpCircle },
    { id: "leds", label: "LED Decoder", icon: Radio },
    { id: "wizard", label: "Diagnostic Wizard", icon: Wrench },
    { id: "copilot", label: "AI Co-Pilot", icon: Sun },
    { id: "maintenance", label: "Resolution Expectations", icon: ShieldCheck },
    { id: "manual", label: "Raw Manual", icon: FileText },
  ] as const;

  return (
    <div className="min-h-screen bg-[#050505] font-sans flex flex-col md:flex-row text-gray-300 antialiased selection:bg-amber-950/40 selection:text-amber-200" id="sunculture-app">
      {/* Sidebar Navigation */}
      <aside className="sticky top-0 bg-[#0a0a0a] text-gray-450 w-full md:w-64 max-h-screen md:h-screen flex flex-col justify-between shrink-0 border-r border-[#1a1a1a] shadow-2xl z-30">
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Header Branding */}
          <div className="p-6 border-b border-[#1a1a1a] flex items-center justify-between bg-[#050505]/30">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[#151515] text-amber-500 border border-[#222] shadow-[0_0_8px_rgba(245,158,11,0.35)] rounded-xl flex items-center justify-center font-bold">
                <Sun className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h1 className="font-serif text-[18px] font-medium tracking-tight text-white leading-none">SunCulture</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-mono">Field Base V3.2</p>
              </div>
            </div>
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-400 hover:text-white p-1 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`p-4 space-y-1.5 ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
            <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-[#444] font-bold mb-1 font-mono">
              Command Suite
            </div>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                    isActive
                      ? "bg-[#151515] text-white border-[#222] shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                      : "text-gray-400 border-transparent hover:text-white hover:bg-[#121212]"
                  }`}
                  id={`side-tab-${tab.id}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-500" : "text-gray-500"}`} />
                  {tab.label}
                </button>
              );
            })}

            <div className="pt-4 border-t border-[#121212]/80 mt-4">
              <button
                onClick={() => {
                  setActiveTab("admin");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
                  activeTab === "admin"
                    ? "bg-amber-600/10 text-amber-400 border-amber-600/30"
                    : "text-amber-500/80 border-dashed border-[#222] hover:text-amber-500 hover:bg-[#121212]"
                }`}
                id="side-tab-admin"
              >
                <span>{currentUser ? "🔑" : "🔒"}</span>
                <span>{currentUser ? `${currentUser.name} (${(currentUser.role === "Manager" || currentUser.role === "Admin") ? "Admin" : "OA"})` : "Technician Portal"}</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Sidebar Footer Info */}
        <div className="hidden md:block p-5 border-t border-[#1a1a1a] space-y-3.5 bg-[#050505]/60">
          <div className="flex items-center justify-between">
            <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider font-mono">OFFLINE STATUS</span>
            <button
              onClick={() => setOfflineMode(!offlineMode)}
              className={`w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                offlineMode ? "bg-emerald-500" : "bg-neutral-800"
              }`}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full bg-white shadow-md transition-transform ${
                  offlineMode ? "translate-x-3.5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${offlineMode ? "text-emerald-500" : "text-amber-500"}`} />
            <p className="text-[10px] text-gray-500 leading-normal font-medium">
              {offlineMode
                ? "Locally Cached. All diagnostics, code charts, and specs operate 100% off-grid."
                : "Active Cloud Sync. Telematics and smart AI advisors sync to central servers."}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Space */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar */}
        <header className="bg-[#050505] border-b border-[#1a1a1a] sticky top-0 md:relative z-20 px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[9px] font-bold tracking-widest text-[#444] uppercase font-mono">OFFICIAL TECHNICAL OPERATIONS</span>
            <h2 className="text-xl font-medium text-white tracking-tight font-serif mt-0.5">
              {activeTab === "dashboard" && "Field Operations Control"}
              {activeTab === "specs" && "Engineering Parameters"}
              {activeTab === "faqs" && "Frequently Answered Questions"}
              {activeTab === "leds" && "Diagnostic LED Signals Decoder"}
              {activeTab === "wizard" && "Interactive Trouble Shooter"}
              {activeTab === "copilot" && "Real-Time AI Diagnostic Adviser"}
              {activeTab === "maintenance" && "Aftersales Response & Expectations"}
              {activeTab === "manual" && "Technical Source Handbook (.md)"}
              {activeTab === "admin" && "Administrative System Editor"}
            </h2>
          </div>

          <div className="flex items-center gap-3 font-sans">
            {/* Padlock button explicitly requested for accessing admin editing */}
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-amber-600/20 text-amber-400 border-amber-600/40"
                  : currentUser 
                    ? "bg-[#0d0d0d] border-emerald-950/40 text-emerald-400 hover:bg-[#121212]"
                    : "bg-[#0d0d0d] border-[#222] text-amber-500 hover:bg-[#121212]"
              }`}
              title="Edit parameters & procedures"
            >
              <span className="text-base leading-none">{currentUser ? "🔑" : "🔒"}</span>
              <span className="hidden sm:inline font-mono">
                {currentUser ? currentUser.name : "Sign In"}
              </span>
            </button>

            <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-[#0d0d0d] px-3.5 py-1.5 rounded-xl border border-[#1a1a1a] font-mono">
              <Clock className="w-3.5 h-3.5 text-[#444]" />
              <span>UTC Time: 2026-06-16</span>
            </div>
          </div>
        </header>

        {/* Content View Container */}
        <section className="p-6 flex-1 max-w-7xl w-full mx-auto space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="view-dashboard"
              >
                {/* Hero section */}
                <div className="bg-gradient-to-br from-[#0d0d0d] to-[#0a0a0a] text-gray-300 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 border border-[#1a1a1a] shadow-2xl relative overflow-hidden">
                  <div className="space-y-4 max-w-lg z-10">
                    <span className="inline-flex items-center gap-1 bg-[#151515] text-amber-500 text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#222] uppercase tracking-wider shadow-[0_0_8px_rgba(245,158,11,0.2)] font-mono">
                      <Zap className="w-3.5 h-3.5" /> Productive Use Solar Tech
                    </span>
                    <h3 className="text-2xl md:text-3xl font-medium tracking-tight text-white font-serif leading-tight">
                      SunCulture Solar Irrigation Knowledge Engine
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Equipping field engineers and installers with real-time specs, reactive LED codes, safety sheets, and an AI-driven diagnostics copilot. Works completely off-grid.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => setActiveTab("wizard")}
                        className="px-4 py-2 bg-amber-600 text-white font-bold rounded-xl text-xs hover:bg-amber-500 transition-all cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.3)]"
                      >
                        Start Trouble Wizard
                      </button>
                      <button
                        onClick={downloadManualMd}
                        className="px-4 py-2 bg-[#151515] text-gray-300 hover:text-white hover:bg-[#1a1a1a] border border-[#222] font-semibold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <HardDriveDownload className="w-4 h-4 text-amber-500" /> Download Manual
                      </button>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-3 z-10 w-full md:w-auto">
                    {/* Visual stat blocks */}
                    <div className="grid grid-cols-2 lg:grid-cols-2 gap-3 w-full">
                      <div className="bg-[#050505] border border-[#1a1a1a] p-4.5 rounded-2xl flex flex-col justify-between min-w-32 shadow-inner">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Database Specs</span>
                        <h4 className="text-lg font-bold text-amber-500 font-mono mt-1">V3.2 Active</h4>
                      </div>
                      <div className="bg-[#050505] border border-[#1a1a1a] p-4.5 rounded-2xl flex flex-col justify-between min-w-32 shadow-inner">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Flashing Codes</span>
                        <h4 className="text-lg font-bold text-amber-500 font-mono mt-1">6 Decoders</h4>
                      </div>
                    </div>
                  </div>

                  {/* Decorative background aura pattern */}
                  <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-500/5 blur-3xl -z-0"></div>
                </div>

                {/* Dashboard grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Global Quick Search Panel */}
                  <div className="lg:col-span-4 bg-[#0d0d0d] p-5 rounded-2xl border border-[#1a1a1a] shadow-md space-y-4">
                    <div>
                      <h4 className="font-serif text-base text-white font-medium flex items-center gap-1.5">
                        <Search className="w-4.5 h-4.5 text-amber-500" />
                        Universal Keyword Router
                      </h4>
                      <p className="text-[11px] text-[#555] mt-1">
                        Identify active faults by matching parts names or mechanical troubles immediately.
                      </p>
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Type short, high-level terms (e.g., dry, short)..."
                        value={globalSearch}
                        onChange={(e) => setGlobalSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-[#222] rounded-xl bg-[#111] text-gray-300 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                        id="univeral-search-input"
                      />
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#444]" />
                    </div>

                    {/* Results lists */}
                    {globalSearch.trim() && (
                      <div className="space-y-2 max-h-56 overflow-y-auto" id="search-results">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">
                          MATCHING TROUBLE TASKS ({searchResults.length})
                        </span>
                        {searchResults.length > 0 ? (
                          searchResults.map((res) => (
                            <button
                              key={res.triggerId}
                              onClick={() => {
                                setActiveTab("wizard");
                              }}
                              className="w-full text-left p-2.5 rounded-lg border border-[#1a1a1a] hover:border-amber-500 hover:bg-[#151515] transition-all text-xs cursor-pointer"
                              id={`search-match-${res.triggerId}`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="text-[9px] font-bold text-amber-500 block font-mono">{res.category}</span>
                              </div>
                              <p className="font-medium text-white mt-1 leading-snug">{res.title}</p>
                            </button>
                          ))
                        ) : (
                          <p className="text-gray-500 italic text-[11px] py-2 font-mono">No active database matches.</p>
                        )}
                      </div>
                    )}

                    <div className="bg-[#111]/50 p-3.5 rounded-xl border border-[#151515]">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">QUICK JUMP EXAMPLES:</span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {["Dry Run", "Over-heating", "Short circuit", "Winding resistance"].map((term) => (
                          <button
                            key={term}
                            onClick={() => setGlobalSearch(term)}
                            className="bg-[#0d0d0d] border border-[#1a1a1a] text-gray-450 px-2 py-1 rounded text-[10px] hover:border-amber-500 hover:text-white transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Operational diagnostics state */}
                  <div className="lg:col-span-8 bg-[#0d0d0d] p-5 rounded-2xl border border-[#1a1a1a] shadow-md space-y-4">
                    <h4 className="font-serif text-base text-white font-medium flex items-center gap-1.5">
                      <Activity className="w-4.5 h-4.5 text-amber-500" />
                      Field Simulation Panel
                    </h4>
                    <p className="text-[11px] text-gray-550 leading-normal">
                      Simulate actual SunCulture on-site setups (RainMaker2 connected with ClimateSmart Battery). Tap checkboxes or adjust the selector variables to see how the local controller reflects the scenario.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
                      {/* Interactive solar tracker simulator */}
                      <div className="bg-[#111] p-4 rounded-xl border border-[#1a1a1a] space-y-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">SOLAR PANEL YIELD</span>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-medium text-gray-400">Sun Conditions</span>
                            <span className="font-bold text-amber-500">Full Cloud Shade</span>
                          </div>
                          <div className="w-full bg-[#1e1e1e] h-2 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full w-2/5 rounded-full transition-all"></div>
                          </div>
                          <p className="text-[11px] text-gray-400 leading-relaxed font-semibold">
                            ⚠️ Lower voltages logged. Yield reads <strong className="font-bold font-mono text-gray-200">19.5V DC</strong>. The battery charge cycle will trickle slowly. Pump runs optimally at <strong>&gt;24V</strong>.
                          </p>
                        </div>
                      </div>

                      {/* Borehole aquifer simulator */}
                      <div className="bg-[#111] p-4 rounded-xl border border-[#1a1a1a] space-y-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">AQUIFER WELL STATUS</span>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-medium text-gray-400">Water Present</span>
                            <span className="font-bold text-rose-500 animate-pulse">Dry Level Triggered</span>
                          </div>
                          <div className="w-full bg-[#1e1e1e] h-2 rounded-full overflow-hidden">
                            <div className="bg-rose-500 h-full w-1/12 rounded-full transition-all"></div>
                          </div>
                          <p className="text-[11px] text-gray-400 leading-relaxed font-semibold">
                            ⚠️ Dynamic sensor water presence probes read <strong className="font-mono text-gray-200">0.0 mS</strong>. The controller activates the 20-min dry lockout wait timer (Slow Yellow Blink).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-[#151515] rounded-xl border border-[#222] text-xs leading-relaxed text-gray-455 flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-amber-505 shrink-0 mt-0.5" />
                      <div>
                        <strong>Ready to resolve this?</strong> Check out the <button onClick={() => setActiveTab("leds")} className="text-amber-500 font-bold hover:underline cursor-pointer">LED Decoders Tab</button> to find immediate actions, or load the <button onClick={() => setActiveTab("wizard")} className="text-amber-500 font-bold hover:underline cursor-pointer">Diagnostic Wizard</button> to trace fault symptoms step-by-step.
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "specs" && (
              <motion.div
                key="specs"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <SpecsHub
                  pumpData={pumpState}
                  batteryData={batteryState}
                  controllerData={controllerState}
                  kitsData={kitsState}
                />
              </motion.div>
            )}

            {activeTab === "faqs" && (
              <motion.div
                key="faqs"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="view-faqs"
              >
                {/* Advanced Search & Filtering Header */}
                <div className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] space-y-4">
                  <div>
                    <h3 className="text-base font-serif font-medium text-white">Expert Field FAQs Portal</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Grounded, SunCulture engineering guidelines structured for quick on-site troubleshooting checks. Click a row to expand its answers.
                    </p>
                  </div>
                  {/* Search Bar Block as explicitly requested */}
                  <div className="relative w-full max-w-2xl bg-[#0d0d0d]">
                    <input
                      type="text"
                      placeholder="Search question keywords (e.g., reset, fault, maintenance)..."
                      value={faqSearch}
                      onChange={(e) => setFaqSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 border border-[#222] rounded-xl bg-[#111] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium font-sans"
                    />
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  </div>
                </div>

                <div className="space-y-6 animate-fadeIn">
                  {[pumpState, batteryState, controllerState].map((cat) => {
                    const matchedFaqs = getFilteredFaqs(cat.faqs);
                    return (
                      <div key={cat.id} className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] p-5 space-y-4" id={`faq-cat-pane-${cat.id}`}>
                        <div className="flex justify-between items-center border-b border-[#151515] pb-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5 font-mono">
                            {cat.name} FAQ Guide
                          </h4>
                          <span className="text-[10px] text-gray-550 font-mono">
                            {matchedFaqs.length} match{matchedFaqs.length !== 1 ? "es" : ""}
                          </span>
                        </div>
                        
                        <div className="space-y-2.5">
                          {matchedFaqs.length > 0 ? (
                            matchedFaqs.map((faq, fIdx) => {
                              const elementKey = `${cat.id}-${fIdx}`;
                              const isOpen = !!faqOpenState[elementKey];
                              return (
                                <div
                                  key={fIdx}
                                  className="border border-[#1a1a1a] rounded-xl overflow-hidden transition-all bg-[#0d0d0d]"
                                  id={`faq-item-${elementKey}`}
                                >
                                  <button
                                    onClick={() => toggleFaq(elementKey)}
                                    className="w-full text-left p-4 flex justify-between items-center gap-4 bg-[#111] hover:bg-[#151515] transition-colors cursor-pointer"
                                  >
                                    <span className="text-xs font-medium text-gray-300 leading-relaxed font-sans">{faq.question}</span>
                                    <span className="text-amber-500 font-bold text-xs select-none">{isOpen ? "▲" : "▼"}</span>
                                  </button>
                                  <AnimatePresence>
                                    {isOpen && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="p-4 border-t border-[#1a1a1a] text-xs text-gray-400 bg-[#080808]/50 leading-relaxed font-sans"
                                      >
                                        {renderFormattedText(faq.answer)}
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })
                          ) : (
                            <div className="p-4 text-center text-xs text-gray-500 italic bg-[#111]/40 border border-dashed border-[#1a1a1a] rounded-xl">
                              No questions in this section match your lookup words.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeTab === "leds" && (
              <motion.div
                key="leds"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <LEDDecoder controllerData={controllerState} />
              </motion.div>
            )}

            {activeTab === "wizard" && (
              <motion.div
                key="wizard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <TroubleWizard
                  pumpData={pumpState}
                  batteryData={batteryState}
                  controllerData={controllerState}
                />
              </motion.div>
            )}

            {activeTab === "copilot" && (
              <motion.div
                key="copilot"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <AICopilot />
              </motion.div>
            )}

            {/* Resolution Expectations view - fully reformatted and stripped of installation & maintenance lists as requested */}
            {activeTab === "maintenance" && (
              <motion.div
                key="maintenance"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 animate-fadeIn"
                id="view-resolution"
              >
                {/* Clean, high-impact SLA Response Guidance */}
                <div className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] space-y-4 shadow-xl" id="sla-guidelines">
                  <div>
                    <h3 className="text-lg font-medium text-white flex items-center gap-2 font-serif">
                      <Clock className="w-5.5 h-5.5 text-amber-500" />
                      Aftersales SLA Response & Resolution Expectations
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Official expected response times and maximum resolution periods per ticketing category based on standard SunCulture field standards.
                    </p>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[#1a1a1a]">
                    <table className="w-full text-left text-xs text-gray-400 border-collapse">
                      <thead>
                        <tr className="bg-[#111] border-b border-[#1a1a1a] text-[#aaa]">
                          <th className="p-4.5 font-semibold font-mono w-12 text-center text-[#444]">#</th>
                          <th className="p-4.5 font-semibold font-sans">Category</th>
                          <th className="p-4.5 font-semibold font-sans">Task Description</th>
                          <th className="p-4.5 font-semibold text-amber-500 font-sans">Target Response</th>
                          <th className="p-4.5 font-semibold text-emerald-500 font-sans">Target Resolution</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#151515] bg-[#0d0d0d]">
                        {slaState.map((sla: any) => (
                          <tr key={sla.id} className="hover:bg-[#111]/30 transition-colors">
                            <td className="p-4 font-mono font-bold text-[#444] text-center">{sla.id}</td>
                            <td className="p-4 font-semibold text-gray-200 font-sans">{sla.category}</td>
                            <td className="p-4 text-gray-400 font-sans">{sla.task}</td>
                            <td className="p-4 font-mono text-amber-500 font-semibold">{sla.responseTime}</td>
                            <td className="p-4 font-mono text-emerald-500 font-semibold">{sla.resolutionTime}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Raw manual source view */}
            {activeTab === "manual" && (
              <motion.div
                key="manual"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="view-manual"
              >
                <div className="bg-[#0d0d0d] p-5 rounded-2xl border border-[#1a1a1a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-serif font-medium text-white">Consolidated System Manual (Markdown)</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Literal structured text matching the exact troubleshooting template rules, perfect for off-grid reading materials.
                    </p>
                  </div>
                  <button
                    onClick={downloadManualMd}
                    className="px-4 py-2 bg-[#151515] border border-[#222] text-amber-500 font-bold rounded-xl text-xs hover:bg-[#1a1a1a] flex items-center gap-1.5 cursor-pointer transition-colors"
                    id="btn-download-manual"
                  >
                    <Download className="w-4 h-4" />
                    Download .md File
                  </button>
                </div>

                <div className="bg-[#080808] text-gray-400 p-6 rounded-2xl font-mono text-xs border border-[#1a1a1a] leading-relaxed overflow-x-auto whitespace-pre">
                  {RAW_MARKDOWN_CONTENT}
                </div>
              </motion.div>
            )}

            {/* Admin Credentials Panel */}
            {activeTab === "admin" && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <AdminPanel
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  usersList={usersList}
                  pumpState={pumpState}
                  batteryState={batteryState}
                  controllerState={controllerState}
                  kitsState={kitsState}
                  slaState={slaState}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
