import { useState, useMemo, useEffect } from "react";
import SpecsHub, { SpecsHubNavigation } from "./components/SpecsHub";
import TroubleWizard from "./components/TroubleWizard";
import AdminPanel from "./components/AdminPanel";
import SunCultureLogo from "./components/SunCultureLogo";
import { AdminProfile } from "./types";
import { SPARE_PARTS_EXTRA_ITEMS } from "./data/sparePartsData";
import { auth, onAuthStateChanged } from "./lib/firebase";
import {
  seedInitialDatabaseIfEmpty,
  verifyOrBootstrapAdmin,
  syncPumpConfig,
  syncBatteryConfig,
  syncControllerConfig,
  syncKitsConfig,
  syncSlaConfig
} from "./lib/dbService";
import {
  PUMP_DATA,
  BATTERY_DATA,
  CONTROLLER_DATA,
  KITS_DATA,
  RAW_MARKDOWN_CONTENT,
  SLA_DATA,
  BUNDLE_PERFORMANCE_DATA,
  SELLABLE_HEAD_FLOW_DATA
} from "./data/kbData";
import {
  Moon,
  Activity,
  Layers,
  ShieldCheck,
  Search,
  Download,
  CheckCircle2,
  HardDriveDownload,
  Clock,
  HelpCircle,
  Menu,
  X,
  Zap,
  Wrench,
  Lock,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Safe dynamic loader from local storage
const loadInitialData = <T,>(key: string, defaultValue: T): T => {
  try {
    const val = localStorage.getItem(key);
    if (val) {
      const parsed = JSON.parse(val);
      if (key === "sunculture_custom_kits" && Array.isArray(parsed)) {
        const hasSurfaceMax = parsed.some((k: any) => k.name === "CSD2 + SURFACE PUMP MAX");
        const refurb = parsed.find((k: any) => k.name === "Refurb CSD+RM2");
        if (!hasSurfaceMax || (refurb && refurb.items?.length !== 11)) {
          localStorage.setItem(key, JSON.stringify(defaultValue));
          return defaultValue;
        }
      }
      if (key === "sunculture_custom_pumps" && parsed && Array.isArray(parsed.troubles)) {
        const hasHydroMaxInstall = parsed.troubles.some((t: any) => t.id === "p-hydromax-install");
        if (!hasHydroMaxInstall) {
          localStorage.setItem(key, JSON.stringify(defaultValue));
          return defaultValue;
        }
      }
      if (key === "sunculture_custom_controllers" && parsed && Array.isArray(parsed.troubles)) {
        const hasCsd2 = parsed.troubles.some((t: any) => t.id === "csd2-startup");
        const hasVmp54 = parsed.troubles.some((t: any) =>
          t.checks?.some((c: string) => c.includes("Vmp >= 54 V"))
        );
        const hasMergedCsd1 =
          Array.isArray(parsed.ledCodes) &&
          parsed.ledCodes.some((l: any) => l.meaning?.includes("MPPT On"));
        if (!hasCsd2 || !hasVmp54 || !hasMergedCsd1) {
          localStorage.setItem(key, JSON.stringify(defaultValue));
          return defaultValue;
        }
      }
      if (key === "sunculture_custom_batteries" && parsed && Array.isArray(parsed.troubles)) {
        const hasCsb2 = parsed.troubles.some((t: any) => t.id === "csb2-setup-runtime");
        if (!hasCsb2) {
          localStorage.setItem(key, JSON.stringify(defaultValue));
          return defaultValue;
        }
      }
      return parsed;
    }
  } catch (e) {
    console.error("Credentials database load error for ", key, e);
  }
  return defaultValue;
};

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("sunculture_theme") as "dark" | "light") || "dark";
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    localStorage.setItem("sunculture_theme", theme);
    const root = window.document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  }, [theme]);

  const [activeTab, setActiveTab] = useState<
    "dashboard" | "specs" | "faqs" | "leds" | "wizard" | "maintenance" | "portal"
  >("dashboard");

  const [wizardTarget, setWizardTarget] = useState<{
    system: "leds" | "pumps" | "batteries" | "controllers";
    issueId?: string;
    ledCode?: string;
    nonce: number;
  }>({ system: "controllers", nonce: 0 });

  const [specsNav, setSpecsNav] = useState<SpecsHubNavigation | null>(null);

  const [timeDisplayMode, setTimeDisplayMode] = useState<"date" | "time">("date");
  const [eatFormattedDate, setEatFormattedDate] = useState("");
  const [eatFormattedTime, setEatFormattedTime] = useState("");

  useEffect(() => {
    const updateEatTime = () => {
      const now = new Date();
      // East African Standard Time (GMT +3 Nairobi)
      const dStr = now.toLocaleDateString("en-GB", {
        timeZone: "Africa/Nairobi",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const tStr = now.toLocaleTimeString("en-GB", {
        timeZone: "Africa/Nairobi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setEatFormattedDate(dStr);
      setEatFormattedTime(`${tStr} EAT (GMT+3)`);
    };

    updateEatTime();
    const timer = setInterval(updateEatTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const [globalSearch, setGlobalSearch] = useState("");
  const [offlineMode, setOfflineMode] = useState(false); // Default to false for active cloud integration
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("sunculture_sidebar_collapsed") === "true";
  });

  useEffect(() => {
    localStorage.setItem("sunculture_sidebar_collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  // Dynamic system states (synced in real-time with Firestore)
  const [pumpState, setPumpState] = useState(() => loadInitialData("sunculture_custom_pumps", PUMP_DATA));
  const [batteryState, setBatteryState] = useState(() => loadInitialData("sunculture_custom_batteries", BATTERY_DATA));
  const [controllerState, setControllerState] = useState(() => loadInitialData("sunculture_custom_controllers", CONTROLLER_DATA));
  const [kitsState, setKitsState] = useState(() => loadInitialData("sunculture_custom_kits", KITS_DATA));
  const [slaState, setSlaState] = useState(() => loadInitialData("sunculture_custom_sla", SLA_DATA));

  // Authenticated Admin session held in React memory only (never stored in localStorage)
  const [adminUser, setAdminUser] = useState<AdminProfile | null>(null);

  useEffect(() => {
    if (!auth) {
      setAdminUser(null);
      return;
    }
    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const isAllowed = await verifyOrBootstrapAdmin(firebaseUser);
        if (isAllowed) {
          setAdminUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || "Authorized Admin",
            email: firebaseUser.email,
            role: "Admin",
          });
          await seedInitialDatabaseIfEmpty();
          return;
        }
      }
      setAdminUser(null);
    });
    return () => unsubAuth();
  }, []);

  // Real-time Firestore Cloud Synchronization Effect Hook (read-only for field technicians)
  useEffect(() => {
    const unsubPumps = syncPumpConfig((data) => {
      if (data?.troubles?.some((t: any) => t.id === "p-hydromax-install")) {
        setPumpState(data);
      }
    });

    const unsubBatteries = syncBatteryConfig((data) => {
      if (data?.troubles?.some((t: any) => t.id === "csb2-setup-runtime")) {
        setBatteryState(data);
      }
    });

    const unsubControllers = syncControllerConfig((data) => {
      if (
        data?.troubles?.some((t: any) => t.id === "csd2-startup") &&
        Array.isArray(data?.ledCodes) &&
        data.ledCodes.some((l: any) => l.meaning?.includes("MPPT On"))
      ) {
        setControllerState(data);
      }
    });

    const unsubKits = syncKitsConfig((items) => {
      if (Array.isArray(items) && items.some((k: any) => k.name === "CSD2 + SURFACE PUMP MAX")) {
        setKitsState(items);
      }
    });

    const unsubSla = syncSlaConfig((items) => {
      if (Array.isArray(items) && items.length > 0) {
        setSlaState(items);
      }
    });

    return () => {
      unsubPumps();
      unsubBatteries();
      unsubControllers();
      unsubKits();
      unsubSla();
    };
  }, []);


  // Universal Search across Specs Sheet, Spare Parts, Kits, LED Signals, Diagnostic Wizard, and SLAs
  interface UniversalSearchMatch {
    id: string;
    section: string;
    title: string;
    subtitle: string;
    onSelect: () => void;
  }

  const searchResults = useMemo<UniversalSearchMatch[]>(() => {
    const raw = globalSearch.trim();
    if (!raw) return [];
    const query = raw.toLowerCase();
    const matches: UniversalSearchMatch[] = [];

    // 1. Diagnostic Wizard: CSDs (CSD1 LED Signals)
    (controllerState?.ledCodes || []).forEach((led: any, idx: number) => {
      if (
        led.code?.toLowerCase().includes(query) ||
        led.meaning?.toLowerCase().includes(query) ||
        led.action?.toLowerCase().includes(query)
      ) {
        matches.push({
          id: `led-${idx}-${led.code}`,
          section: "Wizard • CSDs (CSD1 LED Signals)",
          title: led.code,
          subtitle: led.meaning,
          onSelect: () => {
            setWizardTarget({ system: "leds", ledCode: led.code, nonce: Date.now() });
            setActiveTab("wizard");
          },
        });
      }
    });

    // 2. Diagnostic Wizard: Troubles (Pumps, Batteries, Falcon CSD)
    [pumpState, batteryState, controllerState].forEach((cat) => {
      (cat?.troubles || []).forEach((tr: any) => {
        const matchedText =
          tr.title?.toLowerCase().includes(query) ||
          tr.symptoms?.some((s: string) => s.toLowerCase().includes(query)) ||
          tr.causes?.some((c: string) => c.toLowerCase().includes(query)) ||
          tr.checks?.some((c: string) => c.toLowerCase().includes(query)) ||
          tr.actions?.some((a: string) => a.toLowerCase().includes(query)) ||
          tr.cxProcedures?.some((cx: string) => cx.toLowerCase().includes(query)) ||
          tr.falconScreens?.some(
            (sc: any) =>
              sc.label?.toLowerCase().includes(query) ||
              sc.screenText?.toLowerCase().includes(query) ||
              sc.caption?.toLowerCase().includes(query)
          );

        if (matchedText) {
          matches.push({
            id: `trouble-${cat.id}-${tr.id}`,
            section: `Wizard • ${cat.name}`,
            title: tr.title,
            subtitle: tr.symptoms?.[0] || cat.name,
            onSelect: () => {
              setWizardTarget({
                system: cat.id as "pumps" | "batteries" | "controllers",
                issueId: tr.id,
                nonce: Date.now(),
              });
              setActiveTab("wizard");
            },
          });
        }
      });
    });

    // 3. Specs Sheet: Engineering Parameters
    [pumpState, batteryState, controllerState].forEach((cat) => {
      const catMatches =
        cat?.name?.toLowerCase().includes(query) ||
        cat?.modelDetails?.toLowerCase().includes(query) ||
        cat?.description?.toLowerCase().includes(query);

      const paramEntries = Object.entries(cat?.parameters || {});
      const matchedParams = paramEntries.filter(
        ([k, v]) =>
          k.toLowerCase().includes(query) ||
          String(v).toLowerCase().includes(query)
      );

      if (matchedParams.length > 0) {
        matchedParams.slice(0, 3).forEach(([k, v]) => {
          matches.push({
            id: `spec-${cat.id}-${k}`,
            section: `Specs • ${cat.name}`,
            title: `${k}: ${String(v)}`,
            subtitle: cat.modelDetails || cat.name,
            onSelect: () => {
              setSpecsNav({ target: "specs", specSearch: raw, nonce: Date.now() });
              setActiveTab("specs");
            },
          });
        });
      } else if (catMatches) {
        matches.push({
          id: `spec-cat-${cat.id}`,
          section: "Specs • Engineering Parameters",
          title: cat.name,
          subtitle: cat.modelDetails || cat.description,
          onSelect: () => {
            setSpecsNav({ target: "specs", specSearch: raw, nonce: Date.now() });
            setActiveTab("specs");
          },
        });
      }
    });

    // 3b. Specs Sheet: Bundle Performance & Sellable Head/Flow Rate
    BUNDLE_PERFORMANCE_DATA.forEach((tbl) => {
      const matchedRows = tbl.rows.filter((r) => r.pump.toLowerCase().includes(query));
      if (tbl.bundleName.toLowerCase().includes(query) || matchedRows.length > 0) {
        matches.push({
          id: `perf-${tbl.id}`,
          section: "Specs • Bundle Performance",
          title: tbl.bundleName,
          subtitle: matchedRows.length > 0
            ? `Flow curves for ${matchedRows.map((r) => r.pump).join(", ")}`
            : `Head vs Flow Rate table (${tbl.heads[0]}m – ${tbl.heads[tbl.heads.length - 1]}m)`,
          onSelect: () => {
            setSpecsNav({ target: "performance", bundleId: tbl.id, nonce: Date.now() });
            setActiveTab("specs");
          },
        });
      }
    });

    SELLABLE_HEAD_FLOW_DATA.forEach((row, idx) => {
      if (
        row.bundle.toLowerCase().includes(query) ||
        row.pump.toLowerCase().includes(query) ||
        "sellable head".includes(query) ||
        "flow rate".includes(query)
      ) {
        matches.push({
          id: `sellable-${idx}-${row.bundle}-${row.pump}`,
          section: "Specs • Sellable Head & Flow",
          title: `${row.bundle} — ${row.pump}`,
          subtitle: `Sellable Head: ${row.sellableHeadM} m • Flow Rate: ${row.flowRateLph.toLocaleString()} L/h`,
          onSelect: () => {
            setSpecsNav({ target: "performance", bundleId: "sellable", nonce: Date.now() });
            setActiveTab("specs");
          },
        });
      }
    });

    // 4. Specs Sheet: Packaging Kits & BOM
    (kitsState || []).forEach((kit: any, kIdx: number) => {
      const matchedItem = (kit.items || []).find(
        (item: any) =>
          item.productCode?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.hsCode?.toLowerCase().includes(query)
      );
      if (kit.name?.toLowerCase().includes(query) || matchedItem) {
        matches.push({
          id: `kit-${kIdx}-${kit.name}`,
          section: "Specs • Kit BOM",
          title: kit.name,
          subtitle: matchedItem
            ? `Includes ${matchedItem.productCode} — ${matchedItem.description}`
            : `${kit.items?.length || 0} components`,
          onSelect: () => {
            setSpecsNav({ target: "kits", kitIdx: kIdx, nonce: Date.now() });
            setActiveTab("specs");
          },
        });
      }
    });

    // 5. Specs Sheet: Spare Parts & Extra Irrigation Items
    SPARE_PARTS_EXTRA_ITEMS.forEach((cat) => {
      cat.items.forEach((item, idx) => {
        if (
          item.productCode?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.price?.toLowerCase().includes(query) ||
          item.category?.toLowerCase().includes(query)
        ) {
          matches.push({
            id: `spare-${cat.name}-${idx}-${item.productCode}`,
            section: `Specs • ${cat.name}`,
            title: item.description,
            subtitle: `${item.productCode} • ${item.price}`,
            onSelect: () => {
              setSpecsNav({ target: "extra", extraSearch: item.productCode, nonce: Date.now() });
              setActiveTab("specs");
            },
          });
        }
      });
    });

    // 6. Resolution Expectations: SLAs
    (slaState || []).forEach((sla: any) => {
      if (
        sla.category?.toLowerCase().includes(query) ||
        sla.task?.toLowerCase().includes(query) ||
        sla.responseTime?.toLowerCase().includes(query) ||
        sla.resolutionTime?.toLowerCase().includes(query)
      ) {
        matches.push({
          id: `sla-${sla.id}`,
          section: "Resolution Expectations • SLA",
          title: sla.category,
          subtitle: `${sla.task} (${sla.responseTime} / ${sla.resolutionTime})`,
          onSelect: () => {
            setActiveTab("maintenance");
          },
        });
      }
    });

    return matches.slice(0, 40);
  }, [globalSearch, pumpState, batteryState, controllerState, kitsState, slaState]);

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
    { id: "wizard", label: "Diagnostic Wizard", icon: Wrench },
    { id: "maintenance", label: "Resolution Expectations", icon: ShieldCheck },
  ] as const;

  return (
    <div className={`min-h-screen bg-[#050505] font-sans flex flex-col md:flex-row text-gray-300 antialiased selection:bg-amber-950/40 selection:text-amber-200 ${theme === "light" ? "light" : "dark"}`} id="sunculture-app">
      {/* Mobile floating bottom-left padlock without clarifications */}
      <button
        onClick={() => {
          setActiveTab("portal");
          setMobileMenuOpen(false);
        }}
        className={`md:hidden fixed bottom-4 left-4 z-40 p-2.5 rounded-xl border transition-all cursor-pointer shadow-xl ${
          activeTab === "portal"
            ? "bg-[#181818] border-amber-500/50 text-amber-400"
            : "bg-[#0d0d0d]/90 backdrop-blur-md border-[#222] text-[#555] hover:text-amber-400"
        }`}
        id="padlock-mobile-portal-btn"
        aria-label="Padlock"
      >
        <Lock className="w-4 h-4" />
      </button>

      {/* Sidebar Navigation */}
      <aside
        className={`sticky top-0 bg-[#0a0a0a] text-gray-450 w-full ${
          sidebarCollapsed ? "md:w-20" : "md:w-64"
        } max-h-screen md:h-screen flex flex-col justify-between shrink-0 border-r border-[#1a1a1a] shadow-2xl z-30 transition-all duration-200`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Header Branding */}
          <div
            className={`p-5 border-b border-[#1a1a1a] flex items-center ${
              sidebarCollapsed ? "md:flex-col md:gap-3 md:px-3 justify-between" : "justify-between"
            } bg-[#050505]/30`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[#151515] border border-[#222] shadow-[0_0_8px_rgba(242,101,34,0.35)] rounded-xl flex items-center justify-center font-bold overflow-hidden shrink-0">
                <SunCultureLogo className="w-7 h-7 animate-spin-slow" size={28} />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <h1 className="font-serif text-[18px] font-medium tracking-tight text-white leading-none">SunCulture</h1>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-mono">Made by Praise</p>
                </div>
              )}
            </div>

            {/* Desktop collapse toggle */}
            <button
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#151515] border border-transparent hover:border-[#222] transition-all cursor-pointer shrink-0"
              title={sidebarCollapsed ? "Expand side panel" : "Collapse side panel"}
              aria-label={sidebarCollapsed ? "Expand side panel" : "Collapse side panel"}
              id="sidebar-collapse-btn"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-400 hover:text-white p-1 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`p-3 space-y-1.5 ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
            {!sidebarCollapsed && (
              <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-[#444] font-bold mb-1 font-mono">
                Command Suite
              </div>
            )}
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
                  title={sidebarCollapsed ? tab.label : undefined}
                  className={`w-full flex items-center ${
                    sidebarCollapsed ? "md:justify-center md:px-2" : "gap-3 px-3.5"
                  } py-2.5 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                    isActive
                      ? "bg-[#151515] text-white border-[#222] shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                      : "text-gray-400 border-transparent hover:text-white hover:bg-[#121212]"
                  }`}
                  id={`side-tab-${tab.id}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-500" : "text-gray-500"}`} />
                  <span className={sidebarCollapsed ? "md:hidden" : ""}>{tab.label}</span>
                </button>
              );
            })}

            {/* Mobile menu bottom padlock without clarifications */}
            <div className="pt-2 border-t border-[#1a1a1a] flex items-center justify-start md:hidden">
              <button
                onClick={() => {
                  setActiveTab("portal");
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  activeTab === "portal"
                    ? "bg-[#181818] border border-amber-500/50 text-amber-400"
                    : "text-[#555] hover:text-amber-500"
                }`}
                id="padlock-mobile-menu-btn"
                aria-label="Padlock"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          </nav>
        </div>

        {/* Sidebar Footer Info */}
        <div className={`hidden md:block ${sidebarCollapsed ? "p-3" : "p-5"} border-t border-[#1a1a1a] space-y-3.5 bg-[#050505]/60`}>
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={() => setOfflineMode(!offlineMode)}
                title={offlineMode ? "Offline Mode: Locally Cached" : "Online Mode: Active Cloud Sync"}
                className="p-2 rounded-lg hover:bg-[#121212] transition-colors cursor-pointer"
              >
                <CheckCircle2 className={`w-4 h-4 ${offlineMode ? "text-emerald-500" : "text-amber-500"}`} />
              </button>
              <button
                onClick={() => {
                  setActiveTab("portal");
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  activeTab === "portal"
                    ? "bg-[#181818] border-amber-500/50 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                    : "bg-transparent border-transparent text-[#444] hover:text-amber-500 hover:bg-[#121212] hover:border-[#222]"
                }`}
                id="padlock-portal-btn"
                aria-label="Padlock"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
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

              {/* Bottom left padlock without clarifications */}
              <div className="pt-2 border-t border-[#141414] flex items-center justify-start">
                <button
                  onClick={() => {
                    setActiveTab("portal");
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    activeTab === "portal"
                      ? "bg-[#181818] border-amber-500/50 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                      : "bg-transparent border-transparent text-[#444] hover:text-amber-500 hover:bg-[#121212] hover:border-[#222]"
                  }`}
                  id="padlock-portal-btn"
                  aria-label="Padlock"
                >
                  <Lock className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Main Content Space */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar */}
        <header className="bg-[#050505] border-b border-[#1a1a1a] sticky top-0 md:relative z-20 px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-medium text-white tracking-tight font-serif">
              {activeTab === "dashboard" && "Knowledge-base Center"}
              {activeTab === "specs" && "Engineering Parameters"}
              {activeTab === "wizard" && "Interactive Trouble Shooter & LED Decoder"}
              {activeTab === "maintenance" && "Aftersales Response & Expectations"}
              {activeTab === "portal" && "Portal Check-in"}
            </h2>
          </div>

          <div className="flex items-center gap-3 font-sans">
            {/* Day / Night Mode Switcher with SunCulture Kenya corporate branding */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer bg-[#0d0d0d] border-[#222] text-amber-500 hover:bg-[#121212] hover:border-amber-500/30 select-none font-mono"
              title={theme === "light" ? "Switch to Night Mode" : "Switch to Day Mode"}
              id="theme-toggle-btn"
            >
              {theme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Night Mode</span>
                </>
              ) : (
                <>
                  <SunCultureLogo className="w-4 h-4 animate-spin-slow" size={16} />
                  <span className="hidden sm:inline">Day Mode</span>
                </>
              )}
            </button>

            {/* Interactive East African Standard Time (GMT +3 Nairobi) Clock */}
            <button
              onClick={() => setTimeDisplayMode((prev) => (prev === "date" ? "time" : "date"))}
              className="flex items-center gap-2 text-xs text-amber-400 bg-[#0d0d0d] px-3.5 py-1.5 rounded-xl border border-[#1a1a1a] hover:border-amber-500/40 font-mono cursor-pointer transition-all select-none shadow-xs"
              title="Click to toggle between EAT Date and EAT Time"
              id="eat-clock-btn"
            >
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                {timeDisplayMode === "date" ? `Date: ${eatFormattedDate}` : `Time: ${eatFormattedTime}`}
              </span>
            </button>
          </div>
        </header>

        {/* Content View Container */}
        <section className="p-6 flex-1 max-w-[1600px] w-full mx-auto space-y-6">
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
                      Equipping field engineers and installers with real-time specs, reactive LED codes, and safety sheets. Works completely off-grid.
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                      <div className="hidden sm:block min-w-32" aria-hidden="true" />
                      <div className="bg-[#050505] border border-[#1a1a1a] p-4.5 rounded-2xl flex flex-col justify-between min-w-32 shadow-inner">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Flashing Codes</span>
                        <h4 className="text-lg font-bold text-amber-500 font-mono mt-1">6 Decoders</h4>
                      </div>
                    </div>
                  </div>

                  {/* Decorative background aura pattern */}
                  <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-500/5 blur-3xl -z-0"></div>
                </div>

                {/* Dashboard grid: Field Simulation Panel on Left, Universal Search occupying full right side */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: Field Simulation Panel */}
                  <div className="lg:col-span-5 bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] shadow-md flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-serif text-base text-white font-medium flex items-center gap-1.5">
                          <Activity className="w-4.5 h-4.5 text-amber-500" />
                          Field Simulation Panel
                        </h4>
                        <p className="text-xs text-gray-400 leading-normal mt-1">
                          Simulate actual SunCulture on-site setups (RainMaker2 connected with ClimateSmart Battery). Tap checkboxes or adjust the selector variables to see how the local controller reflects the scenario.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 animate-fadeIn">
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
                    </div>

                    <div className="p-4 bg-[#151515] rounded-xl border border-[#222] text-xs leading-relaxed text-gray-300 flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>Ready to resolve this?</strong> Load the <button onClick={() => setActiveTab("wizard")} className="text-amber-500 font-bold hover:underline cursor-pointer">Diagnostic Wizard</button> to find immediate actions, decode LED codes, or trace fault symptoms step-by-step.
                      </div>
                    </div>
                  </div>

                  {/* Right: Universal Search Panel (Full assigned column occupancy + high-contrast readability) */}
                  <div className="lg:col-span-7 bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] shadow-md flex flex-col justify-between space-y-5 min-h-[540px] h-full">
                    <div className="space-y-4 flex-1 flex flex-col">
                      <div>
                        <h4 className="font-serif text-lg text-white font-medium flex items-center gap-2">
                          <Search className="w-5 h-5 text-amber-500" />
                          Universal Search
                        </h4>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                          Search across everything in the app — specs, spare parts, kits, LED codes, fault wizards, and SLAs.
                        </p>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search specs, parts, kits, LEDs, faults..."
                          value={globalSearch}
                          onChange={(e) => setGlobalSearch(e.target.value)}
                          className="w-full pl-11 pr-20 py-3 border border-[#2a2a2a] rounded-xl bg-[#111] text-white placeholder-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all"
                          id="univeral-search-input"
                        />
                        <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-amber-500/80" />
                        {globalSearch.trim() && (
                          <button
                            type="button"
                            onClick={() => setGlobalSearch("")}
                            className="absolute right-3 top-2.5 px-2.5 py-1 rounded-lg bg-[#151515] border border-[#222] hover:border-amber-500/50 text-gray-300 text-xs font-medium cursor-pointer transition-colors"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {/* Results lists occupying full remaining vertical space */}
                      {globalSearch.trim() ? (
                        <div className="flex-1 flex flex-col min-h-0 space-y-2.5" id="search-results">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                            MATCHING RESULTS ({searchResults.length})
                          </span>
                          <div className="flex-1 min-h-[280px] max-h-[65vh] overflow-y-auto space-y-2.5 pr-1">
                            {searchResults.length > 0 ? (
                              searchResults.map((res) => (
                                <button
                                  key={res.id}
                                  onClick={res.onSelect}
                                  className="w-full text-left p-4 rounded-xl border border-[#222] bg-[#111]/60 hover:border-amber-500 hover:bg-[#171717] transition-all cursor-pointer group"
                                  id={`search-match-${res.id}`}
                                >
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="text-[11px] font-bold text-amber-400 font-mono uppercase tracking-wider">
                                      {res.section}
                                    </span>
                                    <span className="text-xs text-gray-500 group-hover:text-amber-400 font-mono transition-colors">
                                      Open &rarr;
                                    </span>
                                  </div>
                                  <p className="text-[15px] font-semibold text-white mt-1.5 leading-snug">{res.title}</p>
                                  {res.subtitle && (
                                    <p className="text-[13px] text-gray-300 mt-1.5 leading-relaxed">{res.subtitle}</p>
                                  )}
                                </button>
                              ))
                            ) : (
                              <div className="py-12 text-center border border-dashed border-[#222] rounded-xl">
                                <p className="text-gray-400 text-sm font-mono">No active database matches for "{globalSearch}".</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-center items-center text-center border border-dashed border-[#1f1f1f] rounded-xl p-6 bg-[#0a0a0a]/60">
                          <Search className="w-8 h-8 text-amber-500/50 mb-3" />
                          <p className="text-sm font-medium text-gray-200">
                            Start typing above or pick a quick jump keyword below
                          </p>
                          <p className="text-xs text-gray-400 mt-1 max-w-md leading-relaxed">
                            Instant results appear here with large, clear cards that jump directly to the matching Spec, Kit, LED Signal, Fault Wizard, or SLA.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#111]/50 p-4 rounded-xl border border-[#1a1a1a]">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">QUICK JUMP EXAMPLES:</span>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {["Dry Run", "HDPE", "Blinking Red", "Voltage"].map((term) => (
                          <button
                            key={term}
                            onClick={() => setGlobalSearch(term)}
                            className="bg-[#0d0d0d] border border-[#222] text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium hover:border-amber-500 hover:text-white transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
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
                  initialNavigation={specsNav}
                />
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
                  initialSystem={wizardTarget.system}
                  initialIssueId={wizardTarget.issueId}
                  initialLedCode={wizardTarget.ledCode}
                  navNonce={wizardTarget.nonce}
                />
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

            {/* Portal Check-in View */}
            {activeTab === "portal" && (
              <motion.div
                key="portal"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="view-portal"
              >
                {/* Download .md manual button */}
                <div className="flex justify-end">
                  <button
                    onClick={downloadManualMd}
                    className="px-4 py-2 bg-[#151515] border border-[#222] text-amber-500 font-bold rounded-xl text-xs hover:bg-[#1a1a1a] flex items-center gap-1.5 cursor-pointer transition-colors"
                    id="btn-download-manual"
                  >
                    <Download className="w-4 h-4" />
                    Download .md File
                  </button>
                </div>

                {/* Centerpiece: Portal Check-In & Administration */}
                <div className="max-w-4xl mx-auto" id="centered-portal">
                  <AdminPanel
                    adminUser={adminUser}
                    setAdminUser={setAdminUser}
                    pumpState={pumpState}
                    batteryState={batteryState}
                    controllerState={controllerState}
                    slaState={slaState}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
