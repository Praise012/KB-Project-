import { useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Eye, Edit3 } from "lucide-react";
import { renderFormattedText } from "../utils/textFormatter";

interface FormattingInputProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  rows?: number;
  id?: string;
  placeholder?: string;
}

export default function FormattingInput({
  label,
  value,
  onChange,
  rows = 3,
  id,
  placeholder = "Write procedures here..."
}: FormattingInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isPreview, setIsPreview] = useState(false);

  const insertFormatting = (type: "bold" | "italic" | "bullet" | "number") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Force edit mode if we were in preview mode
    setIsPreview(false);

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const textStr = value || "";
    
    let formattedText = "";
    let newCursorPosition = start;

    if (type === "bold") {
      const selected = textStr.substring(start, end);
      formattedText = `**${selected || "bold text"}**`;
      newCursorPosition = start + 2 + (selected ? selected.length : 9);
    } else if (type === "italic") {
      const selected = textStr.substring(start, end);
      formattedText = `*${selected || "italic text"}*`;
      newCursorPosition = start + 1 + (selected ? selected.length : 11);
    } else if (type === "bullet") {
      const needsLeadingNewline = start > 0 && textStr.charAt(start - 1) !== "\n";
      formattedText = `${needsLeadingNewline ? "\n" : ""}- `;
      newCursorPosition = start + formattedText.length;
    } else if (type === "number") {
      const needsLeadingNewline = start > 0 && textStr.charAt(start - 1) !== "\n";
      formattedText = `${needsLeadingNewline ? "\n" : ""}1. `;
      newCursorPosition = start + formattedText.length;
    }

    const updatedValue = textStr.substring(0, start) + formattedText + textStr.substring(end);
    onChange(updatedValue);

    // Reinstate focus and adjust selection ranges
    setTimeout(() => {
      textarea.focus();
      if (type === "bold" && !textStr.substring(start, end)) {
        textarea.setSelectionRange(start + 2, start + 11);
      } else if (type === "italic" && !textStr.substring(start, end)) {
        textarea.setSelectionRange(start + 1, start + 12);
      } else {
        textarea.setSelectionRange(newCursorPosition, newCursorPosition);
      }
    }, 0);
  };

  return (
    <div className="space-y-1.5" id={id ? `formatting-input-wrapper-${id}` : undefined}>
      {/* Label and Mode Toggler */}
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
          {label}
        </label>
        
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPreview(false)}
            className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${
              !isPreview
                ? "bg-[#1f1f1f] text-amber-500 border border-[#2a2a2a]"
                : "text-gray-500 hover:text-gray-300"
            }`}
            title="Switch to Editing mode"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          
          <button
            type="button"
            onClick={() => setIsPreview(true)}
            className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${
              isPreview
                ? "bg-[#1f1f1f] text-emerald-400 border border-emerald-900/30"
                : "text-gray-500 hover:text-gray-300"
            }`}
            title="Preview formatted render"
          >
            <Eye className="w-3 h-3" /> Preview
          </button>
        </div>
      </div>

      {/* Editor Main Container */}
      <div className="bg-[#0c0c0c] border border-[#222] rounded-xl overflow-hidden shadow-inner focus-within:border-amber-500/80 transition-all">
        {/* Style keys and guides */}
        {!isPreview && (
          <div className="flex items-center justify-between px-3.5 py-2 bg-[#121212] border-b border-[#1b1b1b]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertFormatting("bold")}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded transition-colors cursor-pointer"
                title="Add bold tags (**text**)"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              
              <button
                type="button"
                onClick={() => insertFormatting("italic")}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded transition-colors cursor-pointer"
                title="Add italic tags (*text*)"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>

              <div className="w-px h-3.5 bg-[#222] mx-1"></div>

              <button
                type="button"
                onClick={() => insertFormatting("bullet")}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded transition-colors cursor-pointer"
                title="Add bullet points list item (- )"
              >
                <List className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("number")}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded transition-colors cursor-pointer"
                title="Add numbered list item (1. )"
              >
                <ListOrdered className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[9px] font-mono text-gray-600">
              Markdown mode actived
            </span>
          </div>
        )}

        {/* Editing Screen or Preview Screen */}
        {isPreview ? (
          <div className="p-3.5 min-h-[76px] text-xs text-gray-300 bg-[#080808]/40 border-l-2 border-emerald-500/30 font-sans leading-relaxed">
            {value.trim() ? (
              renderFormattedText(value)
            ) : (
              <span className="text-gray-550 italic">Nothing to compile. Type under Edit mode first.</span>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={rows}
            placeholder={placeholder}
            className="w-full px-3.5 py-2.5 bg-transparent text-xs text-gray-300 leading-relaxed font-sans focus:outline-hidden border-none resize-y"
          />
        )}
      </div>
    </div>
  );
}
