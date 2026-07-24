import { useState } from "react";
import { PUMP_DATA, BATTERY_DATA, CONTROLLER_DATA } from "../data/kbData";
import { Check, AlertCircle } from "lucide-react";
import { renderFormattedText, parseSpanFormatting } from "../utils/textFormatter";

interface TroubleWizardProps {
  pumpData?: typeof PUMP_DATA;
  batteryData?: typeof BATTERY_DATA;
  controllerData?: typeof CONTROLLER_DATA;
}

export default function TroubleWizard({
  pumpData = PUMP_DATA,
  batteryData = BATTERY_DATA,
  controllerData = CONTROLLER_DATA,
}: TroubleWizardProps) {
  const [activeSystem, setActiveSystem] = useState<"pumps" | "batteries" | "controllers">("pumps");
  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Determine current dataset
  const currentCategory =
    activeSystem === "pumps"
      ? pumpData
      : activeSystem === "batteries"
      ? batteryData
      : controllerData;

  // Selected issue details
  const activeIssue = currentCategory.troubles.find((t) => t.id === selectedIssueId);

  // Reset selected issue or checklists on tab switch
  const handleSystemChange = (sys: "pumps" | "batteries" | "controllers") => {
    setActiveSystem(sys);
    setSelectedIssueId("");
    setCheckedSteps({});
  };

  const handleIssueChange = (issueId: string) => {
    setSelectedIssueId(issueId);
    setCheckedSteps({});
  };

  const toggleCheck = (index: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="space-y-6" id="trouble-wizard">
      {/* Wizard diagnostics input */}
      <div className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#1a1a1a] shadow-lg space-y-6">
        <div>
          <h2 className="text-lg font-medium text-white flex items-center gap-2 font-serif">
            <AlertCircle className="w-5.5 h-5.5 text-amber-500" />
            Diagnostic Wizard Engine
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Select technical categories to trigger customized on-site checkpoints and diagnostic step matchers.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex rounded-lg bg-[#111] border border-[#1b1b1b] p-1 max-w-md">
          {(["pumps", "batteries", "controllers"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleSystemChange(tab)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
                activeSystem === tab
                  ? "bg-[#1a1a1a] text-white border border-[#222] shadow-sm"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              {tab === "pumps" ? "Pumps" : tab === "batteries" ? "Batteries" : "Controllers"}
            </button>
          ))}
        </div>

        {/* Issue dropdown selector */}
        <div className="space-y-2 max-w-xl">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block font-mono">
            Active Fault/Symptom
          </label>
          <select
            value={selectedIssueId}
            onChange={(e) => handleIssueChange(e.target.value)}
            className="w-full p-3 border border-[#222] rounded-xl bg-[#111] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 cursor-pointer"
            id="fault-select"
          >
            <option value="">-- Choose observed issue --</option>
            {currentCategory.troubles.map((tr) => (
              <option key={tr.id} value={tr.id}>
                {tr.title}
              </option>
            ))}
          </select>
        </div>

        {activeIssue ? (
          <div className="space-y-6 border-t border-[#151515] pt-6" id="wizard-issue-active">
            {/* Highlight symptoms & causes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#111] p-5 rounded-xl border border-[#1a1a1a] shadow-inner">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-3 font-mono">COMMON SYMPTOMS</span>
                <ul className="space-y-2">
                  {activeIssue.symptoms.map((sym, i) => (
                    <li key={i} className="text-xs text-gray-300 flex items-start gap-2 leading-relaxed">
                      <span className="text-amber-500 font-extrabold select-none">•</span>
                      <span>{sym}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#111] p-5 rounded-xl border border-[#1a1a1a] shadow-inner">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-3 font-mono">PROBABLE FIELD CAUSES</span>
                <ul className="space-y-2">
                  {activeIssue.causes.map((cause, i) => (
                    <li key={i} className="text-xs text-gray-300 flex items-start gap-2 leading-relaxed">
                      <span className="text-rose-500 font-extrabold select-none">•</span>
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Checks grid steps list */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block font-mono">
                On-Site Troubleshooting Steps Matcher
              </span>
              <p className="text-[11px] text-gray-500 leading-normal">
                Field Technicians should physically/electrically perform these checks. Tick off each check you complete successfully.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeIssue.checks.map((check, index) => {
                  const isChecked = !!checkedSteps[index];
                  return (
                    <div
                      key={index}
                      onClick={() => toggleCheck(index)}
                      className={`p-4 rounded-xl border flex items-start gap-3.5 cursor-pointer select-none transition-all ${
                        isChecked
                          ? "border-emerald-950 bg-emerald-950/10"
                          : "border-[#151515] bg-[#111]/40 hover:bg-[#151515]"
                      }`}
                    >
                      <div className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-all ${
                        isChecked ? "bg-emerald-600 border-emerald-600 text-white shadow-[0_0_8px_rgba(16,185,129,0.3)]" : "border-[#222] bg-[#0d0d0d]"
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div className={`text-xs leading-relaxed font-medium ${isChecked ? "text-white" : "text-gray-400"}`}>
                        <strong className="text-amber-500 font-semibold mr-1.5 font-sans inline-block">Check {index + 1}:</strong> {parseSpanFormatting(check)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recommended Action Card */}
            <div className="bg-[#151515] p-6 rounded-xl border border-[#222] space-y-4 shadow-md">
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono">RECOMMENDED RESOLUTION PRACTICE</span>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeIssue.actions.map((act, i) => (
                  <li key={i} className="text-xs text-gray-300 font-medium leading-relaxed flex items-start gap-3">
                    <span className="bg-[#222] border border-[#333] text-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.2)] text-xs w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold mt-0.5">{i + 1}</span>
                    <span className="flex-1 mt-0.5">{renderFormattedText(act)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Escalate support safety info */}
            <div className="bg-rose-950/10 text-rose-300 p-5 rounded-xl border border-rose-950/20 flex gap-3 shadow-inner">
              <AlertCircle className="w-5.5 h-5.5 text-rose-500 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed w-full">
                <strong className="font-semibold block uppercase tracking-wider mb-2 text-rose-400 font-mono">ESCORT SUPPORT THRESHOLD</strong>
                {renderFormattedText(activeIssue.supportThreshold)}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-gray-500 bg-[#111]/40 rounded-xl border border-dashed border-[#222]">
            Please choose a troubleshooting fault/symptom from the picker above to display targeted diagnostics, tests, and checklists.
          </div>
        )}
      </div>
    </div>
  );
}
