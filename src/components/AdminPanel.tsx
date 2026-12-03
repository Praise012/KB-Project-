import { useState, FormEvent, useEffect } from "react";
import {
  Check,
  Info,
  Save,
  LogOut,
  Lock,
  UserX,
  Settings,
  Wrench,
  HelpCircle,
  FileText,
  Sliders,
  ShieldCheck,
  UserPlus,
  RefreshCw
} from "lucide-react";
import { motion } from "motion/react";
import { AdminProfile } from "../types";
import {
  signInAdminWithGoogle,
  signOutAdmin,
  verifyOrBootstrapAdmin,
  seedInitialDatabaseIfEmpty,
  addAdminByUid,
  removeAdminByUid,
  savePumpsConfig,
  saveBatteriesConfig,
  saveControllersConfig,
  saveSlaConfig
} from "../lib/dbService";
import FormattingInput from "./FormattingInput";

interface AdminPanelProps {
  adminUser: AdminProfile | null;
  setAdminUser: (user: AdminProfile | null) => void;
  pumpState: any;
  batteryState: any;
  controllerState: any;
  slaState: any;
}

export default function AdminPanel({
  adminUser,
  setAdminUser,
  pumpState,
  batteryState,
  controllerState,
  slaState,
}: AdminPanelProps) {
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [editorTab, setEditorTab] = useState<
    "pumps" | "batteries" | "controllers" | "faqs" | "sla" | "access"
  >("pumps");

  const [localPumps, setLocalPumps] = useState(() => JSON.parse(JSON.stringify(pumpState)));
  const [localBatteries, setLocalBatteries] = useState(() => JSON.parse(JSON.stringify(batteryState)));
  const [localControllers, setLocalControllers] = useState(() => JSON.parse(JSON.stringify(controllerState)));
  const [localSla, setLocalSla] = useState(() => JSON.parse(JSON.stringify(slaState)));

  useEffect(() => {
    setLocalPumps(JSON.parse(JSON.stringify(pumpState)));
  }, [pumpState]);

  useEffect(() => {
    setLocalBatteries(JSON.parse(JSON.stringify(batteryState)));
  }, [batteryState]);

  useEffect(() => {
    setLocalControllers(JSON.parse(JSON.stringify(controllerState)));
  }, [controllerState]);

  useEffect(() => {
    setLocalSla(JSON.parse(JSON.stringify(slaState)));
  }, [slaState]);

  // Admin UID grant/revoke inputs (no passwords or emails stored in DB)
  const [newAdminUid, setNewAdminUid] = useState("");
  const [revokeAdminUid, setRevokeAdminUid] = useState("");

  // Collapsible section and item states
  const [pumpsParamsOpen, setPumpsParamsOpen] = useState(false);
  const [pumpsTroublesOpen, setPumpsTroublesOpen] = useState(true);
  const [batteriesParamsOpen, setBatteriesParamsOpen] = useState(false);
  const [batteriesTroublesOpen, setBatteriesTroublesOpen] = useState(true);
  const [controllersParamsOpen, setControllersParamsOpen] = useState(false);
  const [controllersLedsOpen, setControllersLedsOpen] = useState(true);

  const [expandedTroubles, setExpandedTroubles] = useState<Record<string, boolean>>({});
  const [expandedLeds, setExpandedLeds] = useState<Record<string, boolean>>({});
  const [expandedFaqs, setExpandedFaqs] = useState<Record<string, boolean>>({});
  const [expandedSlas, setExpandedSlas] = useState<Record<number, boolean>>({});

  const toggleTrouble = (id: string) => {
    setExpandedTroubles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleLed = (code: string) => {
    setExpandedLeds((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const toggleFaqItem = (key: string) => {
    setExpandedFaqs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSlaItem = (id: number) => {
    setExpandedSlas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setLoginError("");
    try {
      const firebaseUser = await signInAdminWithGoogle();
      const allowed = await verifyOrBootstrapAdmin(firebaseUser);
      if (!allowed) {
        await signOutAdmin();
        setAdminUser(null);
        setLoginError("Access denied: this Google account is not authorized for administrator access.");
        return;
      }

      setAdminUser({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || "Authorized Admin",
        email: firebaseUser.email,
        role: "Admin",
      });
      await seedInitialDatabaseIfEmpty();
    } catch (err: any) {
      if (err?.code !== "auth/popup-closed-by-user") {
        setLoginError("Google Sign-In could not be completed. Please try again.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setAdminUser(null);
  };

  const handleSaveAll = async () => {
    try {
      setSuccessMsg("");
      setErrorMsg("");

      await savePumpsConfig(localPumps);
      await saveBatteriesConfig(localBatteries);
      await saveControllersConfig(localControllers);
      await saveSlaConfig(localSla);

      setSuccessMsg("Specifications synced cleanly. Changes are now live.");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch {
      setErrorMsg("Failed to sync changes. Ensure your administrator session is active.");
    }
  };

  const handleSyncDefaults = async () => {
    try {
      setSuccessMsg("");
      setErrorMsg("");
      await seedInitialDatabaseIfEmpty();
      setSuccessMsg("Default technical specifications verified and synced.");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch {
      setErrorMsg("Failed to synchronize default specifications.");
    }
  };

  const handleGrantAdmin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSuccessMsg("");
      setErrorMsg("");
      await addAdminByUid(newAdminUid);
      setSuccessMsg("Verified UID granted Admin permissions.");
      setNewAdminUid("");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to grant Admin access.");
    }
  };

  const handleRevokeAdmin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSuccessMsg("");
      setErrorMsg("");
      if (revokeAdminUid.trim() === adminUser?.uid) {
        setErrorMsg("You cannot revoke your own active session.");
        return;
      }
      await removeAdminByUid(revokeAdminUid);
      setSuccessMsg("Admin permissions revoked for specified UID.");
      setRevokeAdminUid("");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to revoke Admin access.");
    }
  };

  const handleParamChange = (section: "pumps" | "batteries" | "controllers", key: string, newValue: string) => {
    if (section === "pumps") {
      setLocalPumps((prev: any) => ({
        ...prev,
        parameters: { ...prev.parameters, [key]: newValue },
      }));
    } else if (section === "batteries") {
      setLocalBatteries((prev: any) => ({
        ...prev,
        parameters: { ...prev.parameters, [key]: newValue },
      }));
    } else if (section === "controllers") {
      setLocalControllers((prev: any) => ({
        ...prev,
        parameters: { ...prev.parameters, [key]: newValue },
      }));
    }
  };

  const handleTroubleChange = (
    section: "pumps" | "batteries" | "controllers",
    troubleId: string,
    field: "title" | "supportThreshold",
    newValue: string
  ) => {
    const updateTroubles = (categoryData: any) => {
      const troubles = categoryData.troubles.map((tr: any) => {
        if (tr.id === troubleId) {
          return { ...tr, [field]: newValue };
        }
        return tr;
      });
      return { ...categoryData, troubles };
    };

    if (section === "pumps") {
      setLocalPumps((prev: any) => updateTroubles(prev));
    } else if (section === "batteries") {
      setLocalBatteries((prev: any) => updateTroubles(prev));
    } else if (section === "controllers") {
      setLocalControllers((prev: any) => updateTroubles(prev));
    }
  };

  const handleLedChange = (codeName: string, field: "meaning" | "action", newValue: string) => {
    setLocalControllers((prev: any) => {
      const ledCodes = prev.ledCodes.map((led: any) => {
        if (led.code === codeName) {
          return { ...led, [field]: newValue };
        }
        return led;
      });
      return { ...prev, ledCodes };
    });
  };

  const handleSlaChange = (id: number, field: "task" | "responseTime" | "resolutionTime", newValue: string) => {
    setLocalSla((prev: any) => {
      return prev.map((s: any) => {
        if (s.id === id) {
          return { ...s, [field]: newValue };
        }
        return s;
      });
    });
  };

  const handleFaqChange = (section: "pumps" | "batteries" | "controllers", faqIdx: number, field: "question" | "answer", newValue: string) => {
    const updateFaqs = (categoryData: any) => {
      const faqs = [...categoryData.faqs];
      faqs[faqIdx] = { ...faqs[faqIdx], [field]: newValue };
      return { ...categoryData, faqs };
    };

    if (section === "pumps") {
      setLocalPumps((prev: any) => updateFaqs(prev));
    } else if (section === "batteries") {
      setLocalBatteries((prev: any) => updateFaqs(prev));
    } else if (section === "controllers") {
      setLocalControllers((prev: any) => updateFaqs(prev));
    }
  };

  if (!adminUser) {
    return (
      <div className="max-w-md mx-auto py-12" id="admin-login-layout">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-3xl p-8 shadow-2xl space-y-6"
        >
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-[#1a1a1a] rounded-full border border-[#222] text-amber-500 flex items-center justify-center mx-auto shadow-lg">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-serif font-medium text-white">Portal Check-in</h3>
            <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
              Sign in with an authorized Google workspace account to manage specifications, diagnostics, and SLAs.
            </p>
          </div>

          {loginError && (
            <p className="text-xs font-semibold text-rose-400 bg-rose-950/20 px-3.5 py-2.5 rounded-lg border border-rose-950/40 text-center">
              {loginError}
            </p>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={authLoading}
            className="w-full py-3.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2"
            id="admin-login-btn"
          >
            <ShieldCheck className="w-4 h-4" />
            {authLoading ? "Verifying Account..." : "Sign in with Google"}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg overflow-hidden space-y-6" id="admin-workspace">
      {/* Header Panel */}
      <div className="p-6 border-b border-[#1a1a1a] bg-[#111] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/20 border border-emerald-900/30 text-emerald-400">
            <Check className="w-3.5 h-3.5" /> VERIFIED ADMIN: {adminUser.name.toUpperCase()}
          </span>
          <h2 className="text-lg font-serif font-medium text-white flex items-center gap-2 mt-3">
            <span>Systems Parameters &amp; Specs Editor</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Update physical ratings, troubleshooting steps, FAQ answers, and SLA values.
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0">
          <button
            onClick={handleSaveAll}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5"
            id="admin-save-all-btn"
          >
            <Save className="w-4 h-4" /> Save Specifications
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2.5 bg-[#1a1a1a] border border-[#222] text-gray-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
            id="admin-logout-btn"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="mx-6 p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-emerald-400 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
          <Info className="w-4.5 h-4.5" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="mx-6 p-4 bg-rose-950/20 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
          <UserX className="w-4.5 h-4.5" />
          {errorMsg}
        </div>
      )}

      {/* Editor Sub Tabs */}
      <div className="px-6 space-y-5">
        <div className="flex flex-wrap p-1 gap-1 bg-[#111] border border-[#1b1b1b] rounded-xl max-w-4xl">
          {[
            { id: "pumps", label: "Pump Specs & Troubles" },
            { id: "batteries", label: "Battery Spec Sheet" },
            { id: "controllers", label: "Controller & LEDs" },
            { id: "faqs", label: "FAQs Portal" },
            { id: "sla", label: "SLA Targets" },
            { id: "access", label: "Access Settings" }
          ].map((subTab) => {
            const isAccessTab = subTab.id === "access";
            return (
              <button
                key={subTab.id}
                onClick={() => setEditorTab(subTab.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 focus:outline-hidden ${
                  editorTab === subTab.id
                    ? "bg-[#1a1a1a] text-white border border-[#222]"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {isAccessTab ? (
                  <>
                    <Lock className={`w-3.5 h-3.5 ${editorTab === "access" ? "text-amber-500" : "text-gray-400"}`} />
                    <span>{subTab.label}</span>
                  </>
                ) : (
                  subTab.label
                )}
              </button>
            );
          })}
        </div>

        {/* 1. Pumps Configuration */}
        {editorTab === "pumps" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-edit-pumps">
            <div className="bg-[#090909] border border-amber-500/10 hover:border-amber-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setPumpsParamsOpen(!pumpsParamsOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-amber-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/25 text-amber-400 rounded-xl flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Pump Systems Engineering Parameters
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Physical ratings, operational voltages, and safety thresholds.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/30 text-amber-400 border border-amber-500/20 font-mono font-semibold">
                    {Object.keys(localPumps.parameters).length} Params
                  </span>
                  <span className={`text-amber-500 text-xs font-bold transition-transform ${pumpsParamsOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {pumpsParamsOpen && (
                <div className="p-6 border-t border-amber-500/10 bg-[#060606]/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(localPumps.parameters).map(([key, val]: any) => (
                    <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0a0a0a] border border-neutral-900 focus-within:border-amber-500/30 transition-all duration-200">
                      <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, " $1")}</label>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleParamChange("pumps", key, e.target.value)}
                        className="w-full px-3 py-2 bg-[#050505] border border-neutral-800 rounded-lg text-xs font-semibold text-amber-400 focus:outline-hidden focus:border-amber-500/40"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#090909] border border-amber-500/10 hover:border-amber-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setPumpsTroublesOpen(!pumpsTroublesOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-amber-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/25 text-amber-400 rounded-xl flex items-center justify-center">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Major Troubleshooting Guidelines &amp; Safety Protocols
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Document escalation safety thresholds and fault isolation steps.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/30 text-amber-400 border border-amber-500/20 font-mono font-semibold">
                    {localPumps.troubles.length} Procedures
                  </span>
                  <span className={`text-amber-500 text-xs font-bold transition-transform ${pumpsTroublesOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {pumpsTroublesOpen && (
                <div className="p-5 border-t border-amber-500/10 bg-[#060606]/40 space-y-3">
                  {localPumps.troubles.map((tr: any) => {
                    const isOpen = !!expandedTroubles[tr.id];
                    return (
                      <div
                        key={tr.id}
                        className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? "bg-[#0f0b05] border-amber-500/25 shadow-[0_4px_20px_rgba(245,158,11,0.06)]"
                            : "bg-[#080808] border-neutral-900 hover:border-neutral-800"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTrouble(tr.id)}
                          className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`px-2 py-1 rounded text-[10px] font-bold font-mono tracking-wide shrink-0 ${
                                isOpen
                                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/35"
                                  : "bg-[#111] text-gray-400 border border-neutral-800"
                              }`}
                            >
                              {tr.id}
                            </span>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-gray-200 font-sans block truncate">{tr.title}</span>
                              {!isOpen && (
                                <span className="text-[10px] text-gray-500 block truncate mt-0.5 font-mono">
                                  {tr.supportThreshold ? tr.supportThreshold.replace(/[#*`_-]/g, "").slice(0, 90) + "..." : "No steps configured"}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[9px] uppercase font-bold text-gray-500 font-mono tracking-wider">
                              {isOpen ? "Collapse" : "Expand"}
                            </span>
                            <span className={`text-amber-500 text-xs font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
                              ▼
                            </span>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="p-4 border-t border-amber-500/10 bg-[#090703]/30 space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-amber-400 block font-mono">FAULT SYMPTOM OR TITLE</label>
                              <input
                                type="text"
                                value={tr.title}
                                onChange={(e) => handleTroubleChange("pumps", tr.id, "title", e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-[#090909] border border-amber-500/15 rounded-lg text-xs font-medium text-white focus:outline-hidden focus:border-amber-500/40"
                              />
                            </div>

                            <FormattingInput
                              label="Support Escalation Threshold Protocol"
                              value={tr.supportThreshold}
                              onChange={(val) => handleTroubleChange("pumps", tr.id, "supportThreshold", val)}
                              rows={3}
                              placeholder="Use **bold**, *italic*, and list rules (- bullets, 1. numbered) to describe escalation tests..."
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Batteries Configuration */}
        {editorTab === "batteries" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-edit-batteries">
            <div className="bg-[#090909] border border-sky-500/10 hover:border-sky-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setBatteriesParamsOpen(!batteriesParamsOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-sky-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/25 text-sky-400 rounded-xl flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Battery Systems Technical Specs
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Storage ratings, operating voltages, and safety parameters.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/30 text-sky-400 border border-sky-500/20 font-mono font-semibold">
                    {Object.keys(localBatteries.parameters).length} Params
                  </span>
                  <span className={`text-sky-500 text-xs font-bold transition-transform ${batteriesParamsOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {batteriesParamsOpen && (
                <div className="p-6 border-t border-sky-500/10 bg-[#060606]/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(localBatteries.parameters).map(([key, val]: any) => (
                    <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0a0a0a] border border-neutral-900 focus-within:border-sky-500/30 transition-all duration-200">
                      <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, " $1")}</label>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleParamChange("batteries", key, e.target.value)}
                        className="w-full px-3 py-2 bg-[#050505] border border-neutral-800 rounded-lg text-xs font-semibold text-sky-400 focus:outline-hidden focus:border-sky-500/40"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#090909] border border-sky-500/10 hover:border-sky-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setBatteriesTroublesOpen(!batteriesTroublesOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-sky-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/25 text-sky-400 rounded-xl flex items-center justify-center">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Battery Major Failures &amp; Diagnostic Steps
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Resolution guidelines and support escalation workflows.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/30 text-sky-400 border border-sky-500/20 font-mono font-semibold">
                    {localBatteries.troubles.length} Procedures
                  </span>
                  <span className={`text-sky-500 text-xs font-bold transition-transform ${batteriesTroublesOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {batteriesTroublesOpen && (
                <div className="p-5 border-t border-sky-500/10 bg-[#060606]/40 space-y-3">
                  {localBatteries.troubles.map((tr: any) => {
                    const isOpen = !!expandedTroubles[tr.id];
                    return (
                      <div
                        key={tr.id}
                        className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? "bg-[#05090f] border-sky-500/25 shadow-[0_4px_20px_rgba(56,189,248,0.06)]"
                            : "bg-[#080808] border-neutral-900 hover:border-neutral-800"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTrouble(tr.id)}
                          className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`px-2 py-1 rounded text-[10px] font-bold font-mono tracking-wide shrink-0 ${
                                isOpen
                                  ? "bg-sky-500/20 text-sky-400 border border-sky-500/35"
                                  : "bg-[#111] text-gray-400 border border-neutral-800"
                              }`}
                            >
                              {tr.id}
                            </span>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-gray-200 font-sans block truncate">{tr.title}</span>
                              {!isOpen && (
                                <span className="text-[10px] text-gray-500 block truncate mt-0.5 font-mono">
                                  {tr.supportThreshold ? tr.supportThreshold.replace(/[#*`_-]/g, "").slice(0, 90) + "..." : "No steps configured"}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[9px] uppercase font-bold text-gray-500 font-mono tracking-wider">
                              {isOpen ? "Collapse" : "Expand"}
                            </span>
                            <span className={`text-sky-500 text-xs font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
                              ▼
                            </span>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="p-4 border-t border-sky-500/10 bg-[#03070d]/30 space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-sky-400 block font-mono">TROUBLE STATEMENT TITLE</label>
                              <input
                                type="text"
                                value={tr.title}
                                onChange={(e) => handleTroubleChange("batteries", tr.id, "title", e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-[#090909] border border-sky-500/15 rounded-lg text-xs font-medium text-white focus:outline-hidden focus:border-sky-500/40"
                              />
                            </div>

                            <FormattingInput
                              label="Support Escalation Threshold Protocol"
                              value={tr.supportThreshold}
                              onChange={(val) => handleTroubleChange("batteries", tr.id, "supportThreshold", val)}
                              rows={3}
                              placeholder="Input formatting guidelines like lists (- ) and bold (**)..."
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Controller Configuration & LEDs */}
        {editorTab === "controllers" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-edit-controllers">
            <div className="bg-[#090909] border border-indigo-500/10 hover:border-indigo-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setControllersParamsOpen(!controllersParamsOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-indigo-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-xl flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      ClimateSmart Controller Technical Ratings
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Diagnostic limits, load thresholds, input currents, and electrical settings.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/30 text-indigo-400 border border-indigo-500/20 font-mono font-semibold">
                    {Object.keys(localControllers.parameters).length} Params
                  </span>
                  <span className={`text-indigo-500 text-xs font-bold transition-transform ${controllersParamsOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {controllersParamsOpen && (
                <div className="p-6 border-t border-indigo-500/10 bg-[#060606]/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(localControllers.parameters).map(([key, val]: any) => (
                    <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0a0a0a] border border-neutral-900 focus-within:border-indigo-500/30 transition-all duration-200">
                      <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, " $1")}</label>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleParamChange("controllers", key, e.target.value)}
                        className="w-full px-3 py-2 bg-[#050505] border border-neutral-800 rounded-lg text-xs font-semibold text-indigo-400 focus:outline-hidden focus:border-indigo-500/40"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#090909] border border-indigo-500/10 hover:border-indigo-500/20 rounded-2xl overflow-hidden transition-all duration-200">
              <button
                onClick={() => setControllersLedsOpen(!controllersLedsOpen)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-indigo-950/10 to-transparent"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-xl flex items-center justify-center">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Diagnostic LED Indicator Feedback Loop Map
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Observe the LED pulse sequence logic and systematic fieldpack troubleshooting instructions.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/30 text-indigo-400 border border-indigo-500/20 font-mono font-semibold">
                    {localControllers.ledCodes.length} LED Signals
                  </span>
                  <span className={`text-indigo-500 text-xs font-bold transition-transform ${controllersLedsOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {controllersLedsOpen && (
                <div className="p-5 border-t border-indigo-500/10 bg-[#060606]/40 space-y-3">
                  {localControllers.ledCodes.map((led: any, idx: number) => {
                    const isOpen = !!expandedLeds[led.code];
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? "bg-[#07050f] border-indigo-500/25 shadow-[0_4px_20px_rgba(129,140,248,0.06)]"
                            : "bg-[#080808] border-neutral-900 hover:border-neutral-800"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleLed(led.code)}
                          className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`px-2 py-1 rounded text-[10px] font-bold font-mono tracking-wide shrink-0 ${
                                isOpen
                                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/35"
                                  : "bg-[#111] text-gray-400 border border-neutral-800"
                              }`}
                            >
                              {led.code}
                            </span>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-gray-200 font-sans block truncate">{led.meaning}</span>
                              {!isOpen && (
                                <span className="text-[10px] text-gray-500 block truncate mt-0.5 font-mono">
                                  {led.action ? led.action.replace(/[#*`_-]/g, "").slice(0, 90) + "..." : "No steps configured"}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[9px] uppercase font-bold text-gray-500 font-mono tracking-wider">
                              {isOpen ? "Collapse" : "Expand"}
                            </span>
                            <span className={`text-indigo-500 text-xs font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
                              ▼
                            </span>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="p-4 border-t border-indigo-500/10 bg-[#04030d]/30 space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-indigo-400 block font-mono">DIAGNOSIS REASON &amp; FAULT MEANING</label>
                              <input
                                type="text"
                                value={led.meaning}
                                onChange={(e) => handleLedChange(led.code, "meaning", e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-[#090909] border border-indigo-500/15 rounded-lg text-xs text-white focus:outline-hidden focus:border-indigo-500/40"
                              />
                            </div>

                            <FormattingInput
                              label="Recommended Resolving Fieldpack Action"
                              value={led.action}
                              onChange={(val) => handleLedChange(led.code, "action", val)}
                              rows={3}
                              placeholder="Design systematic field steps using List forms (- Item)..."
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. FAQ Portals Config */}
        {editorTab === "faqs" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-edit-faqs">
            <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
              <HelpCircle className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Standard Frequently Answered Questions Portal
                </h3>
                <p className="text-[11px] text-gray-400">
                  Update answers for common technical questions across pump systems, battery storages, and ClimateSmart control modules.
                </p>
              </div>
            </div>

            {(
              [
                { key: "pumps", title: "Pump FAQs Reconciliation", desc: "Standard questions regarding water flow, dynamic locks, and pressure.", icon: "📙", list: localPumps.faqs },
                { key: "batteries", title: "Battery FAQs Reconciliation", desc: "Standard questions regarding battery cell capacity, discharge safety, and thermal caps.", icon: "🔋", list: localBatteries.faqs },
                { key: "controllers", title: "Controller FAQs Reconciliation", desc: "Standard questions regarding MPPT settings, PAYG lock codes, and indicator flashing.", icon: "⚙️", list: localControllers.faqs }
              ] as const
            ).map((cat) => (
              <div key={cat.key} className="bg-[#090909] border border-emerald-500/10 hover:border-emerald-500/20 rounded-2xl overflow-hidden transition-all duration-200">
                <button
                  type="button"
                  onClick={() => toggleFaqItem(`${cat.key}-main`)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer select-none bg-gradient-to-r from-emerald-950/10 to-transparent"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{cat.icon}</span>
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">{cat.title}</h3>
                      <p className="text-[11px] text-gray-400">{cat.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 font-mono font-semibold">
                      {cat.list.length} Questions
                    </span>
                    <span className={`text-emerald-500 text-xs font-bold transition-transform ${expandedFaqs[`${cat.key}-main`] ? "rotate-180" : ""}`}>
                      ▼
                    </span>
                  </div>
                </button>

                {expandedFaqs[`${cat.key}-main`] && (
                  <div className="p-5 border-t border-emerald-500/10 bg-[#060606]/40 space-y-3">
                    {cat.list.map((faq: any, idx: number) => {
                      const itemKey = `${cat.key}-${idx}`;
                      const isOpen = !!expandedFaqs[itemKey];
                      return (
                        <div
                          key={idx}
                          className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                            isOpen
                              ? "bg-[#050f09] border-emerald-500/25 shadow-[0_4px_20px_rgba(16,185,129,0.06)]"
                              : "bg-[#080808] border-neutral-900 hover:border-neutral-800"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleFaqItem(itemKey)}
                            className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xs font-semibold text-gray-200 font-sans block truncate">
                                Q: {faq.question}
                              </span>
                            </div>
                            <span className={`text-emerald-500 text-xs font-bold transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`}>
                              ▼
                            </span>
                          </button>

                          {isOpen && (
                            <div className="p-4 border-t border-emerald-500/10 bg-[#030d07]/30 space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-emerald-400 font-mono">FAQ QUESTION TITLE</label>
                                <input
                                  type="text"
                                  value={faq.question}
                                  onChange={(e) => handleFaqChange(cat.key, idx, "question", e.target.value)}
                                  className="w-full px-3.5 py-2.5 bg-[#090909] border border-emerald-500/15 rounded-lg text-xs text-white focus:outline-hidden focus:border-emerald-500/40"
                                />
                              </div>

                              <FormattingInput
                                label="Answer Description"
                                value={faq.answer}
                                onChange={(val) => handleFaqChange(cat.key, idx, "answer", val)}
                                rows={3}
                                placeholder="Draft a formatted response..."
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 5. SLA Guidelines Config */}
        {editorTab === "sla" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-edit-sla">
            <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
              <FileText className="w-5 h-5 text-rose-400" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  SLA Performance Resolution Expectancy
                </h3>
                <p className="text-[11px] text-gray-400">
                  Establish support guidelines, reaction times, diagnostic assignments, and field resolution SLAs.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {localSla.map((s: any) => {
                const isOpen = !!expandedSlas[s.id];
                return (
                  <div
                    key={s.id}
                    className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? "bg-[#0f0507] border-rose-500/25 shadow-[0_4px_20px_rgba(244,63,94,0.06)]"
                        : "bg-[#080808] border-neutral-900 hover:border-neutral-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSlaItem(s.id)}
                      className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`px-2 py-1 rounded text-[10px] font-bold font-mono tracking-wide shrink-0 ${
                            isOpen
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/35"
                              : "bg-[#111] text-gray-400 border border-neutral-800"
                          }`}
                        >
                          SLA {s.id}
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-gray-200 font-sans block truncate">{s.category}</span>
                          {!isOpen && (
                            <span className="text-[10px] text-gray-500 block truncate mt-0.5 font-mono">
                              Response: {s.responseTime} | Resolution: {s.resolutionTime}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[9px] uppercase font-bold text-gray-500 font-mono tracking-wider">
                          {isOpen ? "Collapse" : "Expand"}
                        </span>
                        <span className={`text-rose-500 text-xs font-bold transition-transform ${isOpen ? "rotate-180" : ""}`}>
                          ▼
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-4 border-t border-rose-500/10 bg-[#0d0305]/30 space-y-4 animate-fadeIn">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-bold text-rose-400 block font-mono">TARGET ACCOMPLISHMENT RESPONSE TIME</label>
                            <input
                              type="text"
                              value={s.responseTime}
                              onChange={(e) => handleSlaChange(s.id, "responseTime", e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-[#090909] border border-rose-500/15 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-rose-500/40"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-bold text-emerald-400 block font-mono">TARGET RESOLUTION RECTIFICATION TIME</label>
                            <input
                              type="text"
                              value={s.resolutionTime}
                              onChange={(e) => handleSlaChange(s.id, "resolutionTime", e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-[#090909] border border-emerald-500/15 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-emerald-500/40"
                            />
                          </div>
                        </div>

                        <FormattingInput
                          label="Task Description SLA Parameters"
                          value={s.task}
                          onChange={(val) => handleSlaChange(s.id, "task", val)}
                          rows={2}
                          placeholder="Enter short description of the task..."
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. Access Settings (Token-verified admin session & UID management) */}
        {editorTab === "access" && (
          <div className="space-y-6 pb-8 animate-fadeIn" id="admin-manage-access">
            <div className="max-w-2xl mx-auto bg-[#111]/80 border border-[#222] p-6 rounded-2xl shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222] pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-white font-mono">
                      Verified Google Session Active
                    </h3>
                    <p className="text-[11px] text-emerald-400 font-semibold">
                      Signed in as {adminUser.name} ({adminUser.email || adminUser.uid})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSyncDefaults}
                  className="px-3.5 py-2 bg-amber-600/15 hover:bg-amber-600/25 border border-amber-500/30 text-amber-400 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Sync Default Specs
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <form onSubmit={handleGrantAdmin} className="bg-[#0b0b0b] p-4 rounded-xl border border-[#1e1e1e] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <UserPlus className="w-4 h-4 text-emerald-400" />
                    <span>Authorize Additional Admin UID</span>
                  </div>
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Enter Firebase Auth UID"
                    className="w-full px-3 py-2 bg-[#050505] border border-[#222] rounded-lg text-xs text-white font-mono focus:outline-hidden focus:border-emerald-500/50"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Grant Admin Access
                  </button>
                </form>

                <form onSubmit={handleRevokeAdmin} className="bg-[#0b0b0b] p-4 rounded-xl border border-[#1e1e1e] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <UserX className="w-4 h-4 text-rose-400" />
                    <span>Revoke Admin UID</span>
                  </div>
                  <input
                    type="text"
                    value={revokeAdminUid}
                    onChange={(e) => setRevokeAdminUid(e.target.value)}
                    placeholder="Enter Firebase Auth UID"
                    className="w-full px-3 py-2 bg-[#050505] border border-[#222] rounded-lg text-xs text-white font-mono focus:outline-hidden focus:border-rose-500/50"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-2 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Revoke Admin Access
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
