import { useState, FormEvent, useEffect } from "react";
import { 
  Check, 
  Info, 
  Save, 
  LogOut, 
  Lock, 
  Unlock,
  ExternalLink,
  UserX,
  RefreshCw,
  Settings,
  Wrench,
  HelpCircle,
  Activity,
  FileText,
  Sliders
} from "lucide-react";
import { motion } from "motion/react";
import { UserCredential } from "../types";
import { 
  savePumpsConfig, 
  saveBatteriesConfig, 
  saveControllersConfig, 
  saveSlaConfig, 
  addUserCredential, 
  deleteUserCredential, 
  updateUserCredential 
} from "../lib/dbService";
import FormattingInput from "./FormattingInput";

interface AdminPanelProps {
  currentUser: UserCredential | null;
  setCurrentUser: (user: UserCredential | null) => void;
  usersList: UserCredential[];
  pumpState: any;
  batteryState: any;
  controllerState: any;
  kitsState: any;
  slaState: any;
}

export default function AdminPanel({
  currentUser,
  setCurrentUser,
  usersList,
  pumpState,
  batteryState,
  controllerState,
  kitsState,
  slaState,
}: AdminPanelProps) {
  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Editor specific tab selection
  const [editorTab, setEditorTab] = useState<
    "pumps" | "batteries" | "controllers" | "faqs" | "sla" | "logins"
  >("pumps");

  // Local state copies which correspond to database values
  const [localPumps, setLocalPumps] = useState(() => JSON.parse(JSON.stringify(pumpState)));
  const [localBatteries, setLocalBatteries] = useState(() => JSON.parse(JSON.stringify(batteryState)));
  const [localControllers, setLocalControllers] = useState(() => JSON.parse(JSON.stringify(controllerState)));
  const [localSla, setLocalSla] = useState(() => JSON.parse(JSON.stringify(slaState)));

  // Sync local inputs if the master Firestore state changes in the background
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

  // Login Management forms
  const [newUserName, setNewUserName] = useState("");
  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<"Manager" | "Field Engineer">("Field Engineer");

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserPassword, setEditUserPassword] = useState("");
  const [editUserRole, setEditUserRole] = useState<"Manager" | "Field Engineer">("Field Engineer");

  // Secure PIN for Firebase Console integration
  const [pinValue, setPinValue] = useState("");
  const [pinError, setPinError] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const matchedUser = usersList.find(
      (u) => 
        u.username.toLowerCase() === username.trim().toLowerCase() && 
        u.password === password
    );

    if (matchedUser) {
      setCurrentUser(matchedUser);
      localStorage.setItem("sunculture_active_user", JSON.stringify(matchedUser));
      setUsername("");
      setPassword("");
    } else {
      setLoginError("Invalid credentials. Please verify your registered username and password.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("sunculture_active_user");
  };

  const handleSaveAll = async () => {
    try {
      setSuccessMsg("");
      setErrorMsg("");

      // 1. Write everything back to our Cloud Firestore instance
      await savePumpsConfig(localPumps);
      await saveBatteriesConfig(localBatteries);
      await saveControllersConfig(localControllers);
      await saveSlaConfig(localSla);

      setSuccessMsg("Cloud database synced perfectly! Changes are live for all users instantly.");
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      setErrorMsg(`Failed to sync changes: ${err.message || err}`);
    }
  };

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSuccessMsg("");
      setErrorMsg("");

      if (!newUserName.trim() || !newUserUsername.trim() || !newUserPassword.trim()) {
        setErrorMsg("All user login register fields are required.");
        return;
      }

      await addUserCredential({
        username: newUserUsername.trim(),
        password: newUserPassword,
        name: newUserName.trim(),
        role: newUserRole,
        createdAt: new Date().toISOString()
      });

      setSuccessMsg(`Login account '${newUserUsername.toLowerCase()}' added to database successfully.`);
      setNewUserName("");
      setNewUserUsername("");
      setNewUserPassword("");
      setNewUserRole("Field Engineer");

      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create user account.");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      setSuccessMsg("");
      setErrorMsg("");

      if (currentUser?.id === userId) {
        setErrorMsg("Safety Warning: You cannot delete your own logged-in account.");
        return;
      }

      if (window.confirm(`Are you absolutely sure you want to completely remove login account: '${userId}'?`)) {
        await deleteUserCredential(userId);
        setSuccessMsg(`Deleted login user account '${userId}' from cloud server.`);
        setTimeout(() => setSuccessMsg(""), 5500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to delete user login.");
    }
  };

  const handleStartEditUser = (user: UserCredential) => {
    setEditingUserId(user.id);
    setEditUserName(user.name);
    setEditUserPassword(user.password);
    setEditUserRole(user.role);
  };

  const handleSaveEditUser = async () => {
    if (!editingUserId) return;
    try {
      setSuccessMsg("");
      setErrorMsg("");

      if (!editUserName.trim() || !editUserPassword.trim()) {
        setErrorMsg("Name and Password cannot be blank.");
        return;
      }

      await updateUserCredential(editingUserId, {
        name: editUserName.trim(),
        password: editUserPassword,
        role: editUserRole
      });

      // If we are modifying our own account, keep currentUser synchronized
      if (currentUser?.id === editingUserId) {
        const updatedSelf = {
          ...currentUser,
          name: editUserName.trim(),
          password: editUserPassword,
          role: editUserRole
        };
        setCurrentUser(updatedSelf);
        localStorage.setItem("sunculture_active_user", JSON.stringify(updatedSelf));
      }

      setSuccessMsg(`Modified credentials for: '${editingUserId}' in cloud.`);
      setEditingUserId(null);
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update user login.");
    }
  };

  // Helper to update parameters mapping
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

  // Helper to change troubleshooting procedures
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

  // Helper to change LED codes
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

  // Helper to change SLA parameters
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

  // Helper to update FAQ answer/questions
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

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto py-12" id="admin-login-layout">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-3xl p-8 shadow-2xl space-y-6"
        >
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-[#1a1a1a] rounded-full border border-[#222] text-2xl flex items-center justify-center mx-auto shadow-lg select-none">
              🔒
            </div>
            <h3 className="text-xl font-serif font-medium text-white">Technician Portal Check-In</h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              Verify your registered field-engineer or manager account to customize specifications, LED behaviors, and SLA targets.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">
                USERNAME (e.g. admin)
              </label>
              <input
                type="text"
                placeholder="Enter registered username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3.5 border border-[#222] rounded-xl bg-[#111] text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
                required
                id="admin-username-field"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">
                PASSWORD (e.g. sunculture)
              </label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3.5 border border-[#222] rounded-xl bg-[#111] text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
                required
                id="admin-password-field"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-rose-500 bg-rose-950/20 px-3.5 py-2.5 rounded-lg border border-rose-950/30">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-amber-600 hover:bg-amber-550 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2"
              id="admin-login-btn"
            >
              🔓 Authenticate Login
            </button>
          </form>

          <div className="bg-[#111] border border-[#1b1b1b] p-3.5 rounded-xl text-center">
            <p className="text-[11px] text-gray-500">
              💡 First-time access? Authenticate with the default admin login:<br />
              <strong>Username:</strong> <code className="text-amber-500">admin</code> &nbsp;|&nbsp; <strong>Password:</strong> <code className="text-amber-500">sunculture</code>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const handlePinInput = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, "").slice(0, 6);
    setPinValue(cleaned);
    setPinError("");
    
    // Auto-verifying on reaching 6 digits
    if (cleaned === "006258") {
      setIsUnlocked(true);
      setPinError("");
    } else if (cleaned.length === 6) {
      setPinError("Invalid secure 6-digit PIN. Verification failed.");
    }
  };

  const handleVirtualKeyPress = (key: string) => {
    if (key === "CLEAR") {
      setPinValue("");
      setPinError("");
    } else if (key === "DELETE") {
      setPinValue(prev => prev.slice(0, -1));
      setPinError("");
    } else {
      if (pinValue.length < 6) {
        const newVal = pinValue + key;
        handlePinInput(newVal);
      }
    }
  };

  // Determine authorized tabs
  const isManager = currentUser && (currentUser.role === "Manager" || currentUser.role === "Admin");

  return (
    <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg overflow-hidden space-y-6" id="admin-workspace">
      {/* Header Panel */}
      <div className="p-6 border-b border-[#1a1a1a] bg-[#111] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/20 border border-emerald-900/30 text-emerald-400">
            <Check className="w-3.5 h-3.5" /> SECURE ACCESS AUTHORIZED: {currentUser.name.toUpperCase()} ({currentUser.role})
          </span>
          <h2 className="text-lg font-serif font-medium text-white flex items-center gap-2 mt-3">
            <span>🔒 Systems Parameters & Logins Editor</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Overrule physical ratings, FAQ answers, SLA values, and login credentials stored directly in the Firestore cloud database.
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0">
          <button
            onClick={handleSaveAll}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-555 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5"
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
        <div className="mx-6 p-4 bg-rose-950/20 border border-rose-900/30 rounded-xl text-rose-455 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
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
            // Re-conceptualized logins tab to secure Firebase lock tab
            { id: "logins", label: "Security Console Access", roles: ["Manager", "Admin"] }
          ]
            .filter((tab) => !tab.roles || tab.roles.includes(currentUser.role))
            .map((subTab) => {
              const isLoginsTab = subTab.id === "logins";
              return (
                <button
                  key={subTab.id}
                  onClick={() => setEditorTab(subTab.id as any)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 focus:outline-hidden ${
                    editorTab === subTab.id
                      ? "bg-[#1a1a1a] text-white border border-[#222]"
                      : "text-gray-400 hover:text-gray-200"
                  }`}
                  title={isLoginsTab ? "Manage Access & Credentials Security" : undefined}
                >
                  {isLoginsTab ? (
                    <>
                      <Lock className={`w-3.5 h-3.5 ${editorTab === "logins" ? "text-amber-500" : "text-gray-400"}`} />
                      <span className="sr-only sm:not-sr-only">Access Settings</span>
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
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-edit-pumps">
            {/* Section 1: Parameters */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Settings className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Pump Systems Engineering Parameters
                  </h3>
                  <p className="text-[11px] text-gray-550">
                    Physical ratings, operational voltages, and safety thresholds for active configurations.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(localPumps.parameters).map(([key, val]: any) => (
                  <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] focus-within:border-amber-500/40 transition-colors">
                    <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, ' $1')}</label>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => handleParamChange("pumps", key, e.target.value)}
                      className="w-full px-3 py-2 bg-[#090909] border border-[#222] rounded-lg text-xs font-semibold text-amber-500 focus:outline-hidden focus:border-amber-500/85"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Troubleshooting Procedures */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Wrench className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Major Troubleshooting Guidelines & Safety Protocols
                  </h3>
                  <p className="text-[11px] text-gray-550">
                    Document escalation safety thresholds and fault isolation steps using lists, points, and emphasis tags.
                  </p>
                </div>
              </div>
              
              <div className="space-y-5">
                {localPumps.troubles.map((tr: any) => (
                  <div key={tr.id} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1b1b1b] space-y-4 shadow-sm hover:border-[#222] transition-all">
                    <div className="flex justify-between items-center bg-[#111] px-3.5 py-1.5 rounded-lg border border-[#1b1b1b]">
                      <span className="text-[10px] uppercase font-bold text-amber-500 font-mono">FAULT TRIGGER CODE: {tr.id}</span>
                      <span className="text-[10px] bg-amber-950/20 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-950/40 font-mono">ACTIVE SYSTEM PROCEDURE</span>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 block font-mono">FAULT SYMPTOM OR TITLE</label>
                      <input
                        type="text"
                        value={tr.title}
                        onChange={(e) => handleTroubleChange("pumps", tr.id, "title", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs font-medium text-white focus:outline-hidden"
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
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. Batteries Configuration */}
        {editorTab === "batteries" && (
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-edit-batteries">
            {/* Section 1: Parameters */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Settings className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Battery Systems Technical Specs
                  </h3>
                  <p className="text-[11px] text-gray-555">
                    Storage ratings, operating voltages, amp-hour thresholds and controller specifications.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(localBatteries.parameters).map(([key, val]: any) => (
                  <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] focus-within:border-amber-500/40 transition-colors">
                    <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, ' $1')}</label>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => handleParamChange("batteries", key, e.target.value)}
                      className="w-full px-3 py-2 bg-[#090909] border border-[#222] rounded-lg text-xs font-semibold text-amber-500 focus:outline-hidden focus:border-amber-500/85"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Troubleshooting Procedures */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Wrench className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Battery Major Failures & Diagnostic Steps
                  </h3>
                  <p className="text-[11px] text-gray-555">
                    Structure the recommended resolution guidelines and on-site support parameters.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {localBatteries.troubles.map((tr: any) => (
                  <div key={tr.id} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1b1b1b] space-y-4 shadow-sm hover:border-[#222] transition-all">
                    <div className="flex justify-between items-center bg-[#111] px-3.5 py-1.5 rounded-lg border border-[#1b1b1b]">
                      <span className="text-[10px] uppercase font-bold text-amber-500 font-mono">BATTERY TRIGGER CODE: {tr.id}</span>
                      <span className="text-[10px] bg-amber-950/20 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-950/40 font-mono">ACTIVE DECODER TASK</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 block font-mono">TROUBLE STATEMENT TITLE</label>
                      <input
                        type="text"
                        value={tr.title}
                        onChange={(e) => handleTroubleChange("batteries", tr.id, "title", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs font-medium text-white focus:outline-hidden"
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
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. Controller Configuration & LEDs */}
        {editorTab === "controllers" && (
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-edit-controllers">
            {/* Section 1: Parameters */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Settings className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    ClimateSmart Controller Technical Ratings
                  </h3>
                  <p className="text-[11px] text-gray-555">
                    Diagnostic limits, load thresholds, input currents, and electrical settings.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(localControllers.parameters).map(([key, val]: any) => (
                  <div key={key} className="space-y-1.5 p-4 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] focus-within:border-amber-500/40 transition-colors">
                    <label className="text-[10px] font-bold text-gray-400 font-mono tracking-wider block uppercase">{key.replace(/([A-Z])/g, ' $1')}</label>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => handleParamChange("controllers", key, e.target.value)}
                      className="w-full px-3 py-2 bg-[#090909] border border-[#222] rounded-lg text-xs font-semibold text-amber-550 focus:outline-hidden focus:border-amber-500/85"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Diagnostic LEDs */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
                <Sliders className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Diagnostic LED Indicator Feedback Loop Map
                  </h3>
                  <p className="text-[11px] text-gray-555">
                    Observe the LED pulse sequence logic and details. Format guidelines with lists/bullets for step-by-step procedures.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {localControllers.ledCodes.map((led: any, idx: number) => (
                  <div key={idx} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1b1b1b] space-y-4 shadow-sm hover:border-[#222] transition-all">
                    <div className="flex justify-between items-center bg-[#111] px-3.5 py-1.5 rounded-lg border border-[#1b1b1b]">
                      <span className="text-[10px] uppercase font-bold text-amber-500 font-mono">LED PATTERN SIGNAL: {led.code}</span>
                      <span className="text-[10px] bg-amber-950/20 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-950/40 font-mono">REVISION ACTIVE</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 block font-mono">DIAGNOSIS REASON & FAULT MEANING</label>
                      <input
                        type="text"
                        value={led.meaning}
                        onChange={(e) => handleLedChange(led.code, "meaning", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs text-white focus:outline-hidden"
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
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. FAQ Portals Config */}
        {editorTab === "faqs" && (
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-edit-faqs">
            <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
              <HelpCircle className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Standard Frequently Answered Questions Portal
                </h3>
                <p className="text-[11px] text-gray-555">
                  Update answers for common technical questions across pump systems, battery storages, and ClimateSmart control modules.
                </p>
              </div>
            </div>

            {/* PUMPS FAQS */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/25 border border-amber-900/40 text-amber-400 font-mono">
                📙 PUMP FAQs RECONCILIATION
              </span>
              <div className="space-y-5">
                {localPumps.faqs.map((faq: any, idx: number) => (
                  <div key={idx} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 font-mono">QUESTION {faq.id || idx + 1}</label>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => handleFaqChange("pumps", idx, "question", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs text-white focus:outline-hidden"
                      />
                    </div>

                    <FormattingInput
                      label="Answer Description"
                      value={faq.answer}
                      onChange={(val) => handleFaqChange("pumps", idx, "answer", val)}
                      rows={3}
                      placeholder="Draft a formatted response..."
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* BATTERY FAQS */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/25 border border-emerald-900/40 text-emerald-400 font-mono">
                🔋 BATTERY FAQs RECONCILIATION
              </span>
              <div className="space-y-5">
                {localBatteries.faqs.map((faq: any, idx: number) => (
                  <div key={idx} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 font-mono">QUESTION {faq.id || idx + 1}</label>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => handleFaqChange("batteries", idx, "question", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs text-white focus:outline-hidden"
                      />
                    </div>

                    <FormattingInput
                      label="Answer Description"
                      value={faq.answer}
                      onChange={(val) => handleFaqChange("batteries", idx, "answer", val)}
                      rows={3}
                      placeholder="Draft a formatted response..."
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* CONTROLLER FAQS */}
            <div className="bg-[#111]/40 border border-[#1a1a1a] rounded-2xl p-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1d1d1d] border border-gray-800 text-gray-300 font-mono">
                ⚙️ CONTROLLER FAQs RECONCILIATION
              </span>
              <div className="space-y-5">
                {localControllers.faqs.map((faq: any, idx: number) => (
                  <div key={idx} className="p-5 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 font-mono">QUESTION {idx + 1}</label>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => handleFaqChange("controllers", idx, "question", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#090909] border border-[#222] rounded-lg text-xs text-white focus:outline-hidden"
                      />
                    </div>

                    <FormattingInput
                      label="Answer Description"
                      value={faq.answer}
                      onChange={(val) => handleFaqChange("controllers", idx, "answer", val)}
                      rows={3}
                      placeholder="Draft a formatted response..."
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. SLA Guidelines Config */}
        {editorTab === "sla" && (
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-edit-sla">
            <div className="flex items-center gap-2.5 border-b border-[#1a1a1a] pb-3">
              <FileText className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  SLA Performance Resolution Expectancy (SLA_DATA)
                </h3>
                <p className="text-[11px] text-gray-555">
                  Establish support guidelines, reaction times, diagnostic assignments, and field resolutions SLAs.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {localSla.map((s: any) => (
                <div key={s.id} className="p-5 rounded-xl bg-[#111]/40 border border-[#1a1a1a] space-y-4">
                  <div className="flex justify-between items-center bg-[#0d0d0d] px-3.5 py-1.5 rounded-lg border border-[#151515]">
                    <span className="text-[10px] font-bold text-gray-500 font-mono">SLA LEVEL REQUISITE INDEX #{s.id}</span>
                    <span className="text-xs font-bold text-amber-500">{s.category}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 block font-mono">TARGET ACCOMPLISHMENT RESPONSE TIME</label>
                      <input
                        type="text"
                        value={s.responseTime}
                        onChange={(e) => handleSlaChange(s.id, "responseTime", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0c0c0c] border border-[#222] rounded-lg text-xs font-semibold text-amber-500 focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-gray-400 block font-mono">TARGET RESOLUTION RECTIFICATION TIME</label>
                      <input
                        type="text"
                        value={s.resolutionTime}
                        onChange={(e) => handleSlaChange(s.id, "resolutionTime", e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0c0c0c] border border-[#222] rounded-lg text-xs font-semibold text-emerald-400 focus:outline-hidden"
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
              ))}
            </div>
          </div>
        )}

        {/* 6. Dynamic Logins Database Manager UI */}
        {editorTab === "logins" && isManager && (
          <div className="space-y-8 pb-8 animate-fadeIn" id="admin-manage-logins">
            {!isUnlocked ? (
              <div className="max-w-md mx-auto bg-[#111] border border-[#222] p-8 rounded-2xl shadow-xl space-y-6 text-center animate-fadeIn">
                <div className="w-16 h-16 bg-amber-600/10 border border-amber-500/30 text-amber-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                  <Lock className="w-8 h-8 stroke-[1.5]" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-base font-serif font-semibold text-white">Security Authorization Portal</h3>
                  <p className="text-xs text-gray-400 leading-relaxed max-w-sm mx-auto">
                    Please provide the 6-digit access PIN to unlock Sunculture's direct Firebase authentication console links.
                  </p>
                </div>

                {/* Digital / Keyboard PIN display blocks */}
                <div className="flex justify-center gap-2.5 my-6">
                  {Array.from({ length: 6 }).map((_, i) => {
                    const char = pinValue[i] || "";
                    const isCurrent = i === pinValue.length;
                    return (
                      <div
                        key={i}
                        className={`w-11 h-13 rounded-xl border flex items-center justify-center text-lg font-serif font-bold transition-all ${
                          char
                            ? "bg-amber-600/10 border-amber-500/50 text-amber-400"
                            : isCurrent
                            ? "bg-[#0b0b0b] border-amber-500/35 text-white shadow-[0_0_8px_rgba(245,158,11,0.1)]"
                            : "bg-[#0b0b0b] border-[#1e1e1e] text-gray-600"
                        }`}
                      >
                        {char ? "•" : ""}
                      </div>
                    );
                  })}
                </div>

                {/* Secret physical input to trigger standard keyboard */}
                <div className="relative max-w-xs mx-auto">
                  <input
                    type="password"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinValue}
                    onChange={(e) => handlePinInput(e.target.value)}
                    placeholder="Enter PIN..."
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-center"
                    autoFocus
                  />
                  <p className="text-[10px] text-amber-500/80 font-mono tracking-wide uppercase cursor-pointer hover:text-amber-400 transition-colors">
                    Click here to type using physical keyboard
                  </p>
                </div>

                {pinError && (
                  <p className="text-xs text-rose-400 font-semibold mt-2 bg-rose-950/10 border border-rose-900/30 p-2.5 rounded-lg animate-fadeIn">
                    {pinError}
                  </p>
                )}

                {/* Virtual Keypad */}
                <div className="grid grid-cols-3 gap-3 pt-4 max-w-xs mx-auto sub-keypad">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLEAR", "0", "DELETE"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleVirtualKeyPress(k)}
                      className={`py-3.5 rounded-xl border font-bold text-xs font-mono transition-all cursor-pointer ${
                        k === "CLEAR" || k === "DELETE"
                          ? "bg-[#181818] border-[#252525] text-gray-400 hover:text-white"
                          : "bg-[#0f0f0f] border-[#1b1b1b] text-gray-200 hover:bg-[#151515] hover:border-amber-500/35"
                      }`}
                    >
                      {k === "DELETE" ? "⌫" : k}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#1b1b1b]">
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest font-mono">
                    Protected Sunculture Area
                  </p>
                </div>
              </div>
            ) : (
              <div className="max-w-xl mx-auto bg-[#111]/80 border border-[#222] p-8 rounded-2xl shadow-xl space-y-6 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-[#222] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.15)]">
                      <Unlock className="w-5.5 h-5.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-[#ececec] font-mono">
                        CONSOLE SECURITY LINK AUTHORIZED
                      </h3>
                      <p className="text-[11px] text-emerald-400 font-semibold animate-pulse">
                        ● Direct Management Access Ready
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      setIsUnlocked(false);
                      setPinValue("");
                    }}
                    className="px-3 py-1.5 bg-[#1a1a1a] border border-[#2d2d2d] hover:bg-[#252525] text-[10px] font-bold text-gray-300 hover:text-white rounded-lg transition-all cursor-pointer font-mono"
                  >
                    Lock Portal Session
                  </button>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed">
                  We have successfully moved Sunculture account registrations directly into <strong>Firebase Administration Console</strong>. You can securely create new log-in credentials, update access permissions/passwords, or verify technician identities from the central environment dashboard.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="bg-[#0b0b0b] p-5 rounded-xl border border-[#1e1e1e] space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest font-mono block">
                          Access Roles Setup
                        </span>
                        <h4 className="text-xs font-bold text-white mt-1">
                          Role 1: Admin &nbsp;|&nbsp; Role 2: OA
                        </h4>
                        <p className="text-[11px] text-gray-500 leading-relaxed mt-1">
                          Our active roles configuration has been streamlined. Managers act as <strong>Admin</strong> (Full Specifications control & locks access), and Engineers act as <strong>OA</strong> (Read-only portal parameter editing with restricted operations).
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a
                      href="https://console.firebase.google.com/project/ai-studio-f22182d1-a2ef-4049-b55d-447091ec1558/authentication"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-amber-600/5 hover:bg-amber-600/10 border border-amber-500/20 hover:border-amber-500/40 p-5 rounded-xl transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono">
                            Admin Authentication
                          </span>
                          <ExternalLink className="w-3 h-3 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <h5 className="text-xs font-bold text-white">Manage Firebase Logins</h5>
                        <p className="text-[11px] text-gray-400 leading-relaxed">
                          Add new login credentials, edit details, terminate active user blocks, or safely reset account credentials.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 font-mono group-hover:underline">
                        Open Auth Dashboard &rarr;
                      </span>
                    </a>

                    <a
                      href="https://console.firebase.google.com/project/ai-studio-f22182d1-a2ef-4049-b55d-447091ec1558/firestore"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600/5 hover:bg-emerald-600/10 border border-emerald-500/20 hover:border-emerald-500/40 p-5 rounded-xl transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider font-mono">
                            Cloud Datastore
                          </span>
                          <ExternalLink className="w-3 h-3 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <h5 className="text-xs font-bold text-white">Firestore Database Docs</h5>
                        <p className="text-[11px] text-gray-400 leading-relaxed">
                          Inspect live technician active profiles, system constants, custom FAQs, or log tables instantly.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 font-mono group-hover:underline">
                        Open Database View &rarr;
                      </span>
                    </a>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#222]">
                  <p className="text-[10px] text-gray-550 leading-relaxed text-center font-mono">
                    🔒 Integrated Sunculture Auth Environment Console
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
