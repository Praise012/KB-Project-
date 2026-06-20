import { useState } from "react";
import { PUMP_DATA, BATTERY_DATA, CONTROLLER_DATA, KITS_DATA } from "../data/kbData";
import { Cpu, BatteryCharging, Waves, Info, Search, Layers } from "lucide-react";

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
