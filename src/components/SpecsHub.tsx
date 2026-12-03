import { useState, useEffect, useRef, Fragment } from "react";
import {
  PUMP_DATA,
  BATTERY_DATA,
  CONTROLLER_DATA,
  KITS_DATA,
  BUNDLE_PERFORMANCE_DATA,
  SELLABLE_HEAD_FLOW_DATA,
} from "../data/kbData";
import { Cpu, BatteryCharging, Waves, Info, Search, Layers, Tag, Gauge } from "lucide-react";
import { SPARE_PARTS_EXTRA_ITEMS } from "../data/sparePartsData";

export interface SpecsHubNavigation {
  target?: "kits" | "extra" | "specs" | "performance";
  kitIdx?: number;
  extraSearch?: string;
  specSearch?: string;
  bundleId?: string;
  nonce: number;
}

interface SpecsHubProps {
  pumpData?: typeof PUMP_DATA;
  batteryData?: typeof BATTERY_DATA;
  controllerData?: typeof CONTROLLER_DATA;
  kitsData?: typeof KITS_DATA;
  initialNavigation?: SpecsHubNavigation | null;
}

export default function SpecsHub({
  pumpData = PUMP_DATA,
  batteryData = BATTERY_DATA,
  controllerData = CONTROLLER_DATA,
  kitsData = KITS_DATA,
  initialNavigation = null,
}: SpecsHubProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKitIdx, setSelectedKitIdx] = useState(0);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);
  const [isPerfOpen, setIsPerfOpen] = useState(false);
  const [activePerfTab, setActivePerfTab] = useState<string>("sellable");

  // Extra spare parts & prices states (-1 = All Items preview)
  const extraItems = SPARE_PARTS_EXTRA_ITEMS;
  const [selectedExtraCategoryIdx, setSelectedExtraCategoryIdx] = useState(-1);
  const [extraSearchTerm, setExtraSearchTerm] = useState("");
  const extraSearchInputRef = useRef<HTMLInputElement>(null);

  const totalExtraItemsCount = extraItems.reduce((acc, c) => acc + c.items.length, 0);

  // Handle deep-link navigation from Dashboard Universal Search
  useEffect(() => {
    if (!initialNavigation) return;
    if (initialNavigation.target === "kits" && typeof initialNavigation.kitIdx === "number") {
      setSelectedKitIdx(initialNavigation.kitIdx);
      setTimeout(() => {
        document.getElementById("bom-materials")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (initialNavigation.target === "extra") {
      setExtraSearchTerm(initialNavigation.extraSearch || "");
      setSelectedExtraCategoryIdx(-1);
      setTimeout(() => {
        document.getElementById("extra-items-prices")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (initialNavigation.target === "specs") {
      setIsSpecsOpen(true);
      setSearchTerm(initialNavigation.specSearch || "");
      setTimeout(() => {
        document.getElementById("retractable-specs")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (initialNavigation.target === "performance") {
      setIsPerfOpen(true);
      if (initialNavigation.bundleId) {
        setActivePerfTab(initialNavigation.bundleId);
      }
      setTimeout(() => {
        document.getElementById("bundle-performance-specs")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [initialNavigation?.nonce]);

  // Index protection for dynamically changed datasets
  const safeCategoryIdx = (selectedExtraCategoryIdx >= 0 && selectedExtraCategoryIdx < extraItems.length)
    ? selectedExtraCategoryIdx
    : 0;
  const currentExtraCategory = extraItems[safeCategoryIdx];

  const isAllItemsPreview = !extraSearchTerm.trim() && selectedExtraCategoryIdx === -1;

  // Search filter across category groupings
  const getSearchFilteredExtraItems = () => {
    if (!extraSearchTerm.trim()) {
      if (selectedExtraCategoryIdx === -1) {
        // Under "All Items", show only a small preview sample (1 item per category) and prompt user to search
        return extraItems.map((cat) => ({
          categoryName: cat.name,
          totalInCategory: cat.items.length,
          items: cat.items.slice(0, 1),
        }));
      }
      return [{
        categoryName: currentExtraCategory?.name || "Accessories",
        totalInCategory: currentExtraCategory?.items.length || 0,
        items: currentExtraCategory?.items || []
      }];
    }
    const query = extraSearchTerm.toLowerCase();
    const results: { categoryName: string; totalInCategory: number; items: any[] }[] = [];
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
          totalInCategory: matched.length,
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
              <span className="text-xs font-bold text-white tracking-wide font-sans">
                Class: <span className="font-semibold text-amber-500">{kitsData[selectedKitIdx]?.name || "KIT_NAME"}</span>
              </span>
              <span className="text-[11px] text-gray-400 font-medium font-mono bg-[#161616] px-2.5 py-1 rounded-md border border-[#222]">
                {kitsData[selectedKitIdx]?.items.length || 0} Components
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#1a1a1a] text-[#888] text-[10px] font-mono tracking-wider uppercase bg-[#141414]/50">
                    <th className="py-2.5 px-2 font-bold w-8 text-center">#</th>
                    <th className="py-2.5 px-3 font-bold w-1/4">ITEM</th>
                    <th className="py-2.5 px-3 font-bold">DESCRIPTION</th>
                    <th className="py-2.5 px-2 font-bold w-20 text-center">HS CODE</th>
                    <th className="py-2.5 px-3 font-bold text-right w-20">QUANTITY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151515]/60">
                  {kitsData[selectedKitIdx]?.items.map((item, iIdx) => (
                    <tr key={iIdx} className="hover:bg-[#111]/40 transition-colors">
                      <td className="py-2.5 px-2 font-mono text-[11px] text-gray-500 text-center">{iIdx + 1}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-amber-500/90 break-words font-medium">{item.productCode}</td>
                      <td className="py-2.5 px-3 text-gray-300 leading-normal">{item.description}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-[11px] text-gray-500">{item.hsCode || "—"}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-white font-bold">{item.quantity}</td>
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
              ref={extraSearchInputRef}
              type="text"
              placeholder="Search spare parts..."
              value={extraSearchTerm}
              onChange={(e) => setExtraSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-[#222] rounded-xl bg-[#0d0d0d] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all font-medium"
              id="spare-parts-search-input"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          </div>
        </div>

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
                            <span className="text-gray-400 text-[10px] font-normal lowercase">
                              {isAllItemsPreview
                                ? `(showing 1 of ${catGroup.totalInCategory} items)`
                                : `(${catGroup.items.length} items)`}
                            </span>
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

          {isAllItemsPreview && (
            <div className="p-4 border-t border-[#1a1a1a] bg-[#0e0e0e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-gray-400">
                Showing a preview of <span className="text-white font-semibold font-mono">{extraItems.length}</span> sample items out of <span className="text-amber-400 font-semibold font-mono">{totalExtraItemsCount}</span> total catalog items. Use the search bar to find any item you need.
              </div>
              <button
                type="button"
                onClick={() => {
                  extraSearchInputRef.current?.focus();
                  extraSearchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600/15 hover:bg-amber-600/25 border border-amber-500/35 text-amber-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                id="focus-spare-parts-search-btn"
              >
                <Search className="w-3.5 h-3.5" />
                Search for Item
              </button>
            </div>
          )}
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

      {/* 3. Bundle Performance & Sellable Head / Flow Rate Section */}
      <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg overflow-hidden mb-4" id="bundle-performance-specs">
        <button
          onClick={() => setIsPerfOpen(!isPerfOpen)}
          className="w-full text-left p-6 flex justify-between items-center bg-[#111] hover:bg-[#151515] transition-colors cursor-pointer select-none"
          id="toggle-bundle-performance-btn"
        >
          <div className="flex items-center gap-3">
            <Gauge className="w-5.5 h-5.5 text-amber-500" />
            <div>
              <h3 className="text-base font-serif font-medium text-white flex items-center gap-2">
                Bundle Performance &amp; Sellable Head / Flow Rate
                <span className="text-amber-550 font-sans tracking-wide">
                  {isPerfOpen ? " ▾" : " ▸"}
                </span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Head (m) vs Flow Rate (L/h) curves across ClimateSmartDirect 2 (Falcon), ClimateSmartBattery 2, and ClimateSmartDirect (Legacy).
              </p>
            </div>
          </div>
          <div className="text-xs font-mono font-medium text-amber-550 bg-[#0d0d0d] px-3.5 py-1.5 rounded-full border border-[#222]">
            {isPerfOpen ? "CLOSE TABLES" : "VIEW FLOW TABLES"}
          </div>
        </button>

        {isPerfOpen && (
          <div className="p-6 border-t border-[#1a1a1a] space-y-5 bg-[#0a0a0a] animate-fadeIn">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActivePerfTab("sellable")}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  activePerfTab === "sellable"
                    ? "bg-[#181818] border-amber-500/40 text-amber-400 font-semibold shadow-md"
                    : "bg-transparent border-[#1f1f1f] text-gray-400 hover:text-white hover:bg-[#111]"
                }`}
              >
                Sellable Head &amp; Flow Rate
              </button>
              {BUNDLE_PERFORMANCE_DATA.map((tbl) => (
                <button
                  key={tbl.id}
                  type="button"
                  onClick={() => setActivePerfTab(tbl.id)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    activePerfTab === tbl.id
                      ? "bg-[#181818] border-amber-500/40 text-amber-400 font-semibold shadow-md"
                      : "bg-transparent border-[#1f1f1f] text-gray-400 hover:text-white hover:bg-[#111]"
                  }`}
                >
                  {tbl.bundleName}
                </button>
              ))}
            </div>

            {activePerfTab === "sellable" ? (
              <div className="overflow-x-auto rounded-xl border border-[#1a1a1a] bg-[#0d0d0d]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#1a1a1a] bg-[#111] text-amber-400 font-mono text-[10px] uppercase tracking-wider">
                      <th className="py-3 px-4 font-bold">Product Bundle</th>
                      <th className="py-3 px-4 font-bold">Pump</th>
                      <th className="py-3 px-4 font-bold text-right">Sellable Head (m)</th>
                      <th className="py-3 px-4 font-bold text-right">Flow Rate (L/h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#151515]">
                    {SELLABLE_HEAD_FLOW_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#111]/40 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">{row.bundle}</td>
                        <td className="py-3 px-4 text-gray-300">{row.pump}</td>
                        <td className="py-3 px-4 font-mono text-right text-amber-400 font-bold">{row.sellableHeadM} m</td>
                        <td className="py-3 px-4 font-mono text-right text-emerald-400 font-bold">{row.flowRateLph.toLocaleString()} L/h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              BUNDLE_PERFORMANCE_DATA.filter((t) => t.id === activePerfTab).map((tbl) => (
                <div key={tbl.id} className="space-y-2">
                  <div className="text-xs font-semibold text-gray-300 font-mono">
                    {tbl.bundleName} — Flow Rate (L/h) by Total Head (m)
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-[#1a1a1a] bg-[#0d0d0d]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#1a1a1a] bg-[#111] text-amber-400 font-mono text-[10px] uppercase">
                          <th className="py-3 px-4 font-bold whitespace-nowrap">Head (m) / Pump</th>
                          {tbl.heads.map((h) => (
                            <th key={h} className="py-3 px-3 font-bold text-right whitespace-nowrap">
                              {h}m
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#151515]">
                        {tbl.rows.map((r) => (
                          <tr key={r.pump} className="hover:bg-[#111]/40 transition-colors">
                            <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">
                              {r.pump}
                            </td>
                            {tbl.heads.map((h) => {
                              const val = r.flowsByHead[h];
                              return (
                                <td key={h} className="py-3 px-3 font-mono text-right text-gray-300 whitespace-nowrap">
                                  {val === undefined || val === null ? "-" : val.toLocaleString()}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
