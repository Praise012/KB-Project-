import React from "react";

/**
 * Parses and renders basic Markdown constructs:
 * - Bold: **text**
 * - Italics: *text*
 * - Line-by-line Bullet lists: lines starting with "- ", "* " or "• "
 * - Line-by-line Numbered lists: lines starting with "1. ", "2. ", etc.
 * - Double newline breaks to separate distinct blocks/paragraphs.
 */
export function renderFormattedText(text: string | null | undefined): React.ReactNode {
  if (!text) return null;

  // Split content by paragraph boundaries (double newline)
  const paragraphBlocks = text.split(/\n{2,}/);

  return (
    <div className="space-y-3.5 font-sans text-gray-300 leading-relaxed text-xs">
      {paragraphBlocks.map((block, bIdx) => {
        const lines = block.split("\n");

        // Pre-analyse: check if all lines in this block are bullets
        const isBulletBlock = lines.every(line => /^\s*[-*•]\s+/.test(line));
        const isNumBlock = lines.every(line => /^\s*\d+\.\s+/.test(line));

        if (isBulletBlock) {
          return (
            <ul key={bIdx} className="list-disc pl-5 my-2 space-y-1.5 text-gray-300">
              {lines.map((line, lIdx) => {
                const cleanLine = line.replace(/^\s*[-*•]\s+/, "");
                return <li key={lIdx}>{parseSpanFormatting(cleanLine)}</li>;
              })}
            </ul>
          );
        }

        if (isNumBlock) {
          return (
            <ol key={bIdx} className="list-decimal pl-5 my-2 space-y-1.5 text-gray-300">
              {lines.map((line, lIdx) => {
                const cleanLine = line.replace(/^\s*\d+\.\s+/, "");
                const numMatch = line.match(/^\s*(\d+)\.\s+/);
                return (
                  <li key={lIdx} value={numMatch ? parseInt(numMatch[1], 10) : undefined}>
                    {parseSpanFormatting(cleanLine)}
                  </li>
                );
              })}
            </ol>
          );
        }

        // Catch individual mixed lines inside a paragraph
        const linesRendered = lines.map((line, lIdx) => {
          if (/^\s*[-*•]\s+/.test(line)) {
            const cleanLine = line.replace(/^\s*[-*•]\s+/, "");
            return (
              <li key={lIdx} className="list-disc ml-5 pl-1 my-1 text-gray-300">
                {parseSpanFormatting(cleanLine)}
              </li>
            );
          }
          if (/^\s*\d+\.\s+/.test(line)) {
            const cleanLine = line.replace(/^\s*\d+\.\s+/, "");
            const numMatch = line.match(/^\s*(\d+)\.\s+/);
            return (
              <li key={lIdx} className="list-decimal ml-5 pl-1 my-1 text-gray-300" value={numMatch ? parseInt(numMatch[1], 10) : undefined}>
                {parseSpanFormatting(cleanLine)}
              </li>
            );
          }
          return (
            <span key={lIdx} className="block">
              {parseSpanFormatting(line)}
            </span>
          );
        });

        return (
          <p key={bIdx} className="leading-relaxed text-gray-350">
            {linesRendered}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Handles inline formatting parser for Bold (**text**) and Italics (*text*)
 */
export function parseSpanFormatting(line: string) {
  const parts: React.ReactNode[] = [];
  
  // Regex matches: **bold text** or *italic text*
  const pattern = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)/g;
  let match;
  let lastIdx = 0;

  while ((match = pattern.exec(line)) !== null) {
    const matchIdx = match.index;

    // Add normal text preceding this match
    if (matchIdx > lastIdx) {
      parts.push(line.substring(lastIdx, matchIdx));
    }

    if (match[1]) {
      // Bold match: **text**
      parts.push(
        <strong key={matchIdx} className="font-bold text-white tracking-wide font-sans">
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      // Italic match: *text*
      parts.push(
        <em key={matchIdx} className="italic text-gray-150">
          {match[4]}
        </em>
      );
    }

    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < line.length) {
    parts.push(line.substring(lastIdx));
  }

  return parts.length > 0 ? parts : line;
}
