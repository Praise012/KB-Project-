import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Terminal, Send, RefreshCw } from "lucide-react";

interface AICopilotProps {
  pumpData?: any;
  batteryData?: any;
  controllerData?: any;
  kitsData?: any;
  slaData?: any;
}

export default function AICopilot({ pumpData, batteryData, controllerData, kitsData, slaData }: AICopilotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m0",
      role: "model",
      text: "Hello! I'm Awesome Ray >_. Ask me any technical or electrical question about SunCulture arrays.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const presets = [
    {
      label: "Test Motor Windings",
      prompt: "What are the exact electrical steps to measure RainMaker2 submersible motor winding phase resistances with a multimeter, and what resistance parameters identify a burnt pump motor?",
    },
    {
      label: "Bypass Dry Run Probe",
      prompt: "How can I temporarily bypass the dry run water sensor lockout on the ClimateSmart controller for dynamic testing? Please detail the screw terminals and safety risks.",
    },
    {
      label: "Battery Overheating Check",
      prompt: "The ClimateSmart LiFePO4 battery box is reading warm and entering a high-temperature thermal lockout. What instructions should I follow to stabilize it safely?",
    },
    {
      label: "Cell Balancing Float",
      prompt: "The solar irrigation system is shutting off too early in the evening. How do I perform the slow passive BMS float balancing recharge to re-align cell capacities?",
    },
  ];

  // Scroll viewport down
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "m_user_" + Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          kbData: {
            pumps: pumpData,
            batteries: batteryData,
            controllers: controllerData,
            kits: kitsData,
            sla: slaData,
          }
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to connect with AI Diagnostic server.");
      }

      const data = await response.json();

      const modelMsg: ChatMessage = {
        id: "m_model_" + Date.now().toString(),
        role: "model",
        text: data.text || "I was unable to retrieve a response from the diagnostics database.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: "m_error_" + Date.now().toString(),
        role: "model",
        text: `**Connection Error**: ${err.message || "Failed to make a server call."}\n\n*Check that your dev-server is fully booted and your localized internet signal is stable. In offline deep-field conditions, you can tap other tabs to browse structured specifications without remote AI proxy functions.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: "reset_" + Date.now(),
        role: "model",
        text: "History reset. I'm Awesome Ray >_. Ask me a new technical or electrical question regarding SunCulture arrays.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <div className="bg-[#0d0d0d] rounded-2xl border border-[#1a1a1a] shadow-lg h-[650px] flex flex-col" id="ai-copilot">
      {/* Header */}
      <div className="p-4 border-b border-[#1a1a1a] flex items-center justify-between bg-[#111]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#1a1a1a] border border-[#222] rounded-xl flex items-center justify-center text-amber-500 shadow-sm">
            <Terminal className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-white flex items-center gap-1.5 font-serif">
              Awesome Ray
              <span className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-emerald-950/25 text-emerald-400 border border-emerald-900/40 text-[9px] font-bold uppercase tracking-wider font-mono">
                Active &gt;_
              </span>
            </h2>
            <p className="text-[11px] text-gray-550">Short, direct AI diagnostics & point-form troubleshooting procedures.</p>
          </div>
        </div>
        <button
          onClick={handleClearHistory}
          className="text-gray-500 hover:text-gray-300 p-2 rounded-lg hover:bg-[#1a1a1a] text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
          title="Reset Chat Session"
          id="btn-chat-reset"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      {/* Messages layout pane */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#080808]/40">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-2 max-w-full`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] border border-[#222] text-amber-500 flex items-center justify-center flex-shrink-0 text-xs shadow-sm font-mono font-bold">
                  <Terminal className="w-4 h-4" />
                </div>
              )}
              <div
                className={`p-4 rounded-2xl max-w-[85%] border shadow-sm leading-relaxed space-y-2 whitespace-pre-wrap ${
                  isUser
                    ? "bg-[#151515] border-[#252525] text-[#eee] rounded-tr-xs"
                    : "bg-[#0d0d0d]/80 border-[#1a1a1a] text-gray-300 rounded-tl-xs"
                }`}
              >
                <div className="text-xs">
                  {m.text.split("\n\n").map((chunk, paragraphIdx) => {
                    // Quick check for bullet points or lists to render nice structured padding
                    if (chunk.trim().startsWith("-") || chunk.trim().startsWith("*") || chunk.trim().match(/^\d+\./)) {
                      return (
                        <div key={paragraphIdx} className="mb-2 list-item-chunk text-xs font-mono pl-1 text-[11px] leading-relaxed text-gray-300">
                          {chunk}
                        </div>
                      );
                    }
                    return (
                      <p key={paragraphIdx} className="mb-2.5 last:mb-0 text-xs">
                        {chunk}
                      </p>
                    );
                  })}
                </div>
                <div className={`text-[9px] text-right mt-1 ${isUser ? "text-gray-550" : "text-gray-550"}`}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] border border-[#222] text-amber-550 flex items-center justify-center animate-spin">
              <RefreshCw className="w-3.5 h-3.5" />
            </div>
            <div className="px-4 py-3 border border-[#1a1a1a] bg-[#0d0d0d] rounded-2xl rounded-tl-xs text-xs text-gray-400 font-medium tracking-tight shadow-sm font-mono">
              Awesome Ray &gt;_ drafting direct steps...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick shortcuts presets */}
      <div className="px-4 py-2 border-t border-[#1a1a1a] bg-[#111] flex flex-nowrap items-center gap-2 overflow-x-auto text-[10px] whitespace-nowrap scrollbar-none select-none">
        <span className="text-gray-500 uppercase tracking-wider font-bold shrink-0 font-mono">SHORTCUTS:</span>
        {presets.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(p.prompt)}
            className="px-2.5 py-1 rounded bg-[#151515] hover:bg-[#1a1a1a] border border-[#222] text-gray-300 font-semibold shadow-sm cursor-pointer transition-colors"
            id={`chat-preset-${i}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Inputs box */}
      <div className="p-4 border-t border-[#1a1a1a] flex gap-2">
        <input
          type="text"
          placeholder="Ask Awesome Ray a diagnostic question..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage(inputValue);
          }}
          disabled={loading}
          className="flex-1 px-4 py-2.5 border border-[#222] rounded-xl bg-[#111] text-gray-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500 disabled:bg-[#151515] font-medium"
          id="chat-text-input"
        />
        <button
          onClick={() => handleSendMessage(inputValue)}
          disabled={loading || !inputValue.trim()}
          className="px-4 bg-amber-600 border border-transparent text-white font-semibold rounded-xl text-xs hover:bg-amber-500 flex items-center justify-center cursor-pointer transition-all disabled:bg-[#111] disabled:text-gray-600 disabled:cursor-not-allowed shadow-[0_0_8px_rgba(245,158,11,0.25)]"
          id="send-chat-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

