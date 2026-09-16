import { useState, useEffect, Fragment } from "react";
import { PUMP_DATA, BATTERY_DATA, CONTROLLER_DATA, KITS_DATA } from "../data/kbData";
import { Cpu, BatteryCharging, Waves, Info, Search, Layers, Tag, RefreshCw, LogOut, Sparkles } from "lucide-react";
import { initAuth, googleSignIn, googleSignOut, fetchSpreadsheetData, FALLBACK_EXTRA_ITEMS } from "../lib/googleAuth";

interface SpecsHubProps {
  pumpData?: typeof PUMP_DATA;
  batteryData?: typeof BATTERY_DATA;
  controllerData?: typeof CONTROLLER_DATA;
  kitsData?: typeof KITS_DATA;
}

export default function SpecsHub({
  pumpData = PUMP_DATA,
  batteryData = BATTERY_DATA,
  controllerData = CONTROLLER_DATA,
  kitsData = KITS_DATA,
}: SpecsHubProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKitIdx, setSelectedKitIdx] = useState(0);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);

  // Extra spare parts & prices states
  const [extraItems, setExtraItems] = useState(FALLBACK_EXTRA_ITEMS);
  const [selectedExtraCategoryIdx, setSelectedExtraCategoryIdx] = useState(0);
  const [extraSearchTerm, setExtraSearchTerm] = useState("");
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Pull live values from Google Sheets spreadsheet
  const pullLivePrices = async (token: string) => {
    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccess(false);
    try {
      const data = await fetchSpreadsheetData(token);
      if (data && data.length > 0) {
        setExtraItems(data);
        setSyncSuccess(true);
      } else {
        setSyncError("Spreadsheet retrieved, but no valid category subdivisions were identified.");
      }
    } catch (err: any) {
      console.error("Live sync failure:", err);
      setSyncError(err.message || "Failed to load dynamic prices from SunCulture spreadsheet.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Setup Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (u, token) => {
        setUser(u);
        setAccessToken(token);
        pullLivePrices(token);
      },
      () => {
        setUser(null);
        setAccessToken("");
      }
    );
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Handle Sign-In with Google
  const handleLogin = async () => {
    setSyncError(null);
    setSyncSuccess(false);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        await pullLivePrices(result.accessToken);
      }
    } catch (err: any) {
      console.error("Auth popup error:", err);
      setSyncError("Authentication aborted or failed: " + (err.message || "Please try again."));
    }
  };

  // Handle Disconnect
  const handleSignOut = async () => {
    try {
      await googleSignOut();
      setUser(null);
      setAccessToken("");
      setExtraItems(FALLBACK_EXTRA_ITEMS);
      setSyncSuccess(false);
      setSyncError(null);
    } catch (err) {
      console.error("Sign-out failure:", err);
    }
  };

  // Index protection for dynamically changed datasets
  const safeCategoryIdx = (selectedExtraCategoryIdx >= 0 && selectedExtraCategoryIdx < extraItems.length)
    ? selectedExtraCategoryIdx
    : 0;
  const currentExtraCategory = extraItems[safeCategoryIdx];

  // Search filter across category groupings
  const getSearchFilteredExtraItems = () => {
    if (!extraSearchTerm.trim()) {
      if (selectedExtraCategoryIdx === -1) {
        return extraItems.map((cat) => ({
          categoryName: cat.name,
          items: cat.items,
        }));
      }
      return [{
        categoryName: currentExtraCategory?.name || "Accessories",
        items: currentExtraCategory?.items || []
      }];
    }
    const query = extraSearchTerm.toLowerCase();
    const results: { categoryName: string; items: any[] }[] = [];
    extraItems.forEach((cat) => {
      const matched = cat.items.filter(
        (item: any) =>
          item.productCode?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.price?.toLowerCase().includes(query) ||
          item.unitPrice?.toLowerCase().includes(query) ||
          item.category?.toLowerCase().includes(query)
      );
      if (matched.length > 0) {
        results.push({
          categoryName: cat.name,
          items: matched
        });
      }
    });
    return results;
  };


  const datasets = [pumpData, batteryData, controllerData];

  const filteredSpecs = datasets.map((data) => {
    const matchedParams = Object.entries(data.parameters).filter(
      ([key, val]) =>
        key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        val.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return {
      ...data,
      matchedParams,
    };
  }).filter(
    (data) =>
      data.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      data.modelDetails.toLowerCase().includes(searchTerm.toLowerCase()) ||
      data.matchedParams.length > 0
  );

  return (
    <div className="space-y-6" id="specs-hub">
      {/* 1. Dynamic Materials Kits & BOM Section (NOW FIRST) */}
      <div className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] shadow-lg space-y-4" id="bom-materials">
        <div>
          <h3 className="text-base font-serif font-medium text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-500" />
            Standard Packaging Kits & Bill of Materials (BOM)
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Reference packing lists for standard product kits checking box items, components, and inventory quantity targets on-site.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          {/* Kit selector list */}
          <div className="lg:col-span-4 space-y-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">
              AVAILABLE KITS LIST
            </span>
            <div className="space-y-1.5 plan-list">
              {kitsData.map((kit, kIdx) => (
                <button
                  key={kit.name}
                  onClick={() => setSelectedKitIdx(kIdx)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border mt-1 font-medium text-xs transition-all flex justify-between items-center cursor-pointer ${
                    selectedKitIdx === kIdx
                      ? "bg-[#151515] border-[#222] text-white shadow-md font-semibold"
                      : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-[#111]"
                  }`}
                  id={`kit-selector-${kIdx}`}
                >
                  <span>{kit.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#111] text-amber-500 font-mono border border-[#1a1a1a]">
                    {kit.items.length} items
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Kit items table panel */}
          <div className="lg:col-span-8 bg-[#111]/40 border border-[#1a1a1a] p-4.5 rounded-xl space-y-3">
            <div className="flex justify-between items-center border-b border-[#151515] pb-2.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">
                PACKING LIST: {kitsData[selectedKitIdx]?.name.toUpperCase() || "KIT_NAME"}
              </span>
              <span className="text-xs text-amber-550 font-medium font-mono">BOM Official Ref</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#1a1a1a] text-[#555] text-[10px] font-mono tracking-widest uppercase">
                    <th className="pb-2 font-bold w-1/4">PRODUCT CODE</th>
                    <th className="pb-2 font-bold w-2/3">DESCRIPTION</th>
                    <th className="pb-2 font-bold text-right">QTY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151515]/60">
                  {kitsData[selectedKitIdx]?.items.map((item, iIdx) => (
                    <tr key={iIdx} className="hover:bg-[#111]/20 transition-colors">
                      <td className="py-2.5 font-mono text-[11px] text-amber-500/90 break-all pr-2">{item.productCode}</td>
                      <td className="py-2.5 text-gray-300 leading-normal">{item.description}</td>
                      <td className="py-2.5 text-right font-mono text-white font-bold">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* NEW SECTION: Extra Items Prices Catalog (Subdivided by categories) */}
      <div className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] shadow-lg space-y-4" id="extra-items-prices">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-serif font-medium text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-amber-500" />
              Spare Parts & Extra Irrigation Items
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Live price catalog for drip parts, sprinklers, piping fittings, and electrical diagnostic accessories.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search spare parts..."
              value={extraSearchTerm}
              onChange={(e) => setExtraSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-[#222] rounded-xl bg-[#0d0d0d] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all font-medium"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          </div>
        </div>

        {/* Google Sync Control Banner */}
        <div id="google-sync-banner">
          {!user ? (
            <div className="bg-[#111]/40 border border-[#1a1a1a] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Google Sheets Price Sync Available
                </h4>
                <p className="text-[11px] text-gray-400">
                  Connect your Google account to automatically sync and pull dynamic prices from Sunculture Google Sheets.
                </p>
              </div>
              <button
                onClick={handleLogin}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-gray-100 text-gray-900 rounded-xl font-semibold text-xs border border-gray-300 transition-colors cursor-pointer shrink-0 font-sans shadow-sm"
                id="google-signin-btn"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : (
            <div className="bg-[#111]/40 border border-emerald-950/40 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Connected to SunCulture Sheets
                </h4>
                <p className="text-[11px] text-gray-400">
                  Syncing live prices. Active account: <span className="text-emerald-300 font-medium font-mono">{user.email}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => pullLivePrices(accessToken)}
                  disabled={isSyncing}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-[#151515] hover:bg-[#202020] border border-[#222] text-gray-300 hover:text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
                  id="google-sync-btn"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-amber-500" : ""}`} />
                  {isSyncing ? "Syncing..." : "Sync Prices"}
                </button>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 px-2 py-2 text-gray-500 hover:text-red-400 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  title="Disconnect account"
                  id="google-signout-btn"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notification Statuses */}
        {syncError && (
          <div className="p-3 rounded-xl bg-red-950/20 border border-red-900/30 text-red-400 text-xs flex items-center gap-2 font-sans" id="sync-error">
            <span className="font-mono font-bold uppercase text-[9px] px-1.5 py-0.5 rounded bg-red-950 border border-red-900 shrink-0">Error</span>
            <span>{syncError}</span>
          </div>
        )}
        {syncSuccess && (
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 text-xs flex items-center gap-2 font-sans" id="sync-success">
            <span className="font-mono font-bold uppercase text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-900 shrink-0">Success</span>
            <span>Active accessory categories and item prices successfully loaded from SunCulture Google Sheet!</span>
          </div>
        )}

        {/* Category Tabs / Subdivisions (visible only if not searching) */}
        {!extraSearchTerm && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-neutral-800" id="extra-categories-tabs">
            <button
              onClick={() => setSelectedExtraCategoryIdx(-1)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedExtraCategoryIdx === -1
                  ? "bg-[#181818] border-amber-500/40 text-amber-400 font-semibold shadow-md"
                  : "bg-transparent border-[#1f1f1f] text-gray-400 hover:text-white hover:bg-[#111]"
              }`}
            >
              <span>All Items</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#111] text-gray-400 font-mono border border-[#222]">
                {extraItems.reduce((acc, c) => acc + c.items.length, 0)}
              </span>
            </button>
            {extraItems.map((cat, cIdx) => (
              <button
                key={cat.name}
                onClick={() => setSelectedExtraCategoryIdx(cIdx)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedExtraCategoryIdx === cIdx
                    ? "bg-[#181818] border-amber-500/40 text-amber-400 font-semibold shadow-md"
                    : "bg-transparent border-[#1f1f1f] text-gray-400 hover:text-white hover:bg-[#111]"
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#111] text-amber-500/80 font-mono border border-[#222]">
                  {cat.items.length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Spare parts Price catalog table */}
        <div className="border border-[#1a1a1a] rounded-xl overflow-hidden bg-[#111]/20" id="extra-items-table">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#1a1a1a] bg-[#111]/60 text-[#666] text-[10px] font-mono tracking-widest uppercase">
                  <th className="py-3 px-4 font-bold w-[22%]">PRODUCT CODE</th>
                  <th className="py-3 px-4 font-bold w-[38%]">DESCRIPTION</th>
                  <th className="py-3 px-3 font-bold text-right w-[12%]">UNIT PRICE</th>
                  <th className="py-3 px-3 font-bold text-right w-[10%]">VAT AMT</th>
                  <th className="py-3 px-4 font-bold text-right w-[12%]">TOTAL (KES)</th>
                  <th className="py-3 px-3 font-bold text-center w-[6%]">TRANS.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151515]/70">
                {getSearchFilteredExtraItems().map((catGroup) => (
                  <Fragment key={catGroup.categoryName}>
                    {(extraSearchTerm || selectedExtraCategoryIdx === -1) && (
                      <tr className="bg-[#141414] border-y border-[#222]">
                        <td colSpan={6} className="px-4 py-2 text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">
                          <div className="flex items-center justify-between">
                            <span>{catGroup.categoryName}</span>
                            <span className="text-gray-400 text-[10px] font-normal lowercase">({catGroup.items.length} items)</span>
                          </div>
                        </td>
                      </tr>
                    )}
                    {catGroup.items.length > 0 ? (
                      catGroup.items.map((item: any, itemIdx: number) => (
                        <tr key={itemIdx} className="hover:bg-[#161616] transition-colors">
                          <td className="py-3 px-4 font-mono text-[11px] text-amber-500/90 break-all select-all font-medium">
                            {item.productCode}
                          </td>
                          <td className="py-3 px-4 text-gray-200 leading-normal">
                            {item.description}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-gray-400 whitespace-nowrap">
                            {item.unitPrice ? item.unitPrice : "-"}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-gray-500 whitespace-nowrap">
                            {item.vatAmt ? item.vatAmt : "-"}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-white font-bold whitespace-nowrap">
                            <span className="text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              {item.price}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {item.transportCost === "YES" ? (
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-950/40 text-amber-400 border border-amber-900/40" title="Transport cost charged">
                                YES
                              </span>
                            ) : item.transportCost === "NO" ? (
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-neutral-900 text-gray-500 border border-[#222]" title="No transport charge">
                                NO
                              </span>
                            ) : (
                              <span className="text-gray-600">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-xs text-gray-500 italic">
                          No accessories match your filters in this category.
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 2. Retractable Specifications Section (NOW SECOND + COLLAPSIBLE) */}
      <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg overflow-hidden mb-4" id="retractable-specs">
        {/* Toggle Trigger Header */}
        <button
          onClick={() => setIsSpecsOpen(!isSpecsOpen)}
          className="w-full text-left p-6 flex justify-between items-center bg-[#111] hover:bg-[#151515] transition-colors cursor-pointer select-none"
        >
          <div className="flex items-center gap-3">
            <Info className="w-5.5 h-5.5 text-amber-500" />
            <div>
              <h3 className="text-base font-serif font-medium text-white flex items-center gap-2">
                Engineering Parameters & Technical Specifications
                <span className="text-amber-550 font-sans tracking-wide">
                  {isSpecsOpen ? " ▾" : " ▸"}
                </span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Tap to expand or hide official physical, electrical, dynamic, and thermal rating tables.
              </p>
            </div>
          </div>
          <div className="text-xs font-mono font-medium text-amber-550 bg-[#0d0d0d] px-3.5 py-1.5 rounded-full border border-[#222]">
            {isSpecsOpen ? "CLOSE SHEET" : "VIEW SPEC TABLES"}
          </div>
        </button>

        {isSpecsOpen && (
          <div className="p-6 border-t border-[#1a1a1a] space-y-6 bg-[#0a0a0a] animate-fadeIn">
            {/* Search filter panel */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111] p-4 rounded-xl border border-[#1a1a1a]">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">SPECIFICATION FILTER SEARCH</h4>
                <p className="text-[11px] text-gray-400">Instantly query active ratings across pumps, batteries and controller units.</p>
              </div>
              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  placeholder="Type keyword (e.g. Voltage, Head, Weight)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-[#222] rounded-xl bg-[#0d0d0d] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all font-medium"
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              </div>
            </div>

            {/* Grid of parameters */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
              {filteredSpecs.map((category) => {
                const isPump = category.id === "pumps";
                const isBattery = category.id === "batteries";

                const IconComp = isPump ? Waves : isBattery ? BatteryCharging : Cpu;
                const themeColor = isPump
                  ? "bg-blue-950/20 border-blue-900/30 text-blue-400"
                  : isBattery
                  ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400"
                  : "bg-purple-950/20 border-purple-900/30 text-purple-400";

                return (
                  <div
                    key={category.id}
                    className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-md flex flex-col hover:shadow-lg transition-all group"
                    id={`specs-category-${category.id}`}
                  >
                    {/* Category Header */}
                    <div className="p-5 border-b border-[#151515]">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border ${themeColor}`}>
                           <IconComp className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white group-hover:text-amber-500 transition-colors">
                            {category.name}
                          </h3>
                          <p className="text-[11px] text-gray-500 mt-0.5">{category.modelDetails}</p>
                        </div>
                      </div>
                      <p className="text-xs mt-3 text-gray-400 leading-relaxed">
                        {category.description}
                      </p>
                    </div>

                    {/* Specs Rows */}
                    <div className="p-5 flex-1 space-y-3 bg-[#111]/40 rounded-b-2xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                        SYSTEM RATINGS
                      </span>
                      <div className="divide-y divide-[#151515]">
                        {category.matchedParams && category.matchedParams.length > 0 ? (
                          category.matchedParams.map(([key, val]) => (
                            <div key={key} className="py-2.5 flex justify-between items-start gap-3">
                              <span className="text-xs text-gray-400 leading-normal w-1/2">
                                {key}
                              </span>
                              <span className="text-xs text-gray-200 font-mono text-right font-medium leading-normal w-1/2 break-words">
                                {val}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="py-4 text-center text-xs text-gray-500 italic">No parameters matched search</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredSpecs.length === 0 && (
              <div className="text-center py-12 bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a]">
                <p className="text-gray-400 text-sm">No engineering specifications match your search term.</p>
                <button
                  onClick={() => setSearchTerm("")}
                  className="mt-3 px-4 py-2 bg-[#151515] text-gray-300 text-xs font-semibold border border-[#222] rounded-xl hover:bg-[#1a1a1a] transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
