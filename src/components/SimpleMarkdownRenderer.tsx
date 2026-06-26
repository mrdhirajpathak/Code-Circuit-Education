import React from "react";

interface SimpleMarkdownRendererProps {
  content: string;
}

export default function SimpleMarkdownRenderer({ content }: SimpleMarkdownRendererProps) {
  if (!content) return null;

  // Simple lines parser
  const lines = content.split("\n");

  return (
    <div className="space-y-4 text-slate-700 text-sm leading-relaxed" id="markdown-rendered-body">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Header h1
        if (trimmed.startsWith("# ")) {
          return (
            <h1 key={idx} className="text-2xl font-display font-extrabold text-slate-900 pt-6 pb-2 border-b border-slate-100">
              {trimmed.substring(2)}
            </h1>
          );
        }

        // Header h2
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={idx} className="text-lg font-display font-bold text-slate-900 pt-5 pb-1">
              {trimmed.substring(3)}
            </h2>
          );
        }

        // Header h3
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="text-base font-display font-bold text-slate-800 pt-4">
              {trimmed.substring(4)}
            </h3>
          );
        }

        // Bullet point
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const text = trimmed.substring(2);
          return (
            <ul key={idx} className="list-disc list-inside pl-4 space-y-1">
              <li>{parseInlineFormatting(text)}</li>
            </ul>
          );
        }

        // Ordered point
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)/);
          if (match) {
            return (
              <ol key={idx} className="list-decimal list-inside pl-4 space-y-1">
                <li>{parseInlineFormatting(match[2])}</li>
              </ol>
            );
          }
        }

        // Blockquote
        if (trimmed.startsWith("> ")) {
          return (
            <blockquote key={idx} className="border-l-4 border-indigo-500 bg-indigo-50/50 px-4 py-2 rounded-r-lg italic my-2">
              {parseInlineFormatting(trimmed.substring(2))}
            </blockquote>
          );
        }

        // Empty line
        if (trimmed === "") {
          return <div key={idx} className="h-2" />;
        }

        // Standard paragraph
        return (
          <p key={idx} className="text-slate-600 leading-relaxed font-normal">
            {parseInlineFormatting(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

// Parses inline bold **text** or *text* or links [name](url)
function parseInlineFormatting(text: string): React.ReactNode {
  // Regex to match **bold**
  const boldRegex = /\*\*(.*?)\*\*/g;
  const linkRegex = /\[(.*?)\]\((.*?)\)/g;

  let parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Simplistic double bold/link parse
  const matches: { index: number; length: number; element: React.ReactNode }[] = [];

  // Find all bold
  let match;
  while ((match = boldRegex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
      element: <strong key={`b-${match.index}`} className="font-bold text-slate-950">{match[1]}</strong>
    });
  }

  // Find all links
  while ((match = linkRegex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
      element: (
        <a
          key={`l-${match.index}`}
          href={match[2]}
          target="_blank"
          referrerPolicy="no-referrer"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:text-indigo-800 underline font-semibold"
        >
          {match[1]}
        </a>
      )
    });
  }

  // Sort matches by index
  matches.sort((a, b) => a.index - b.index);

  // Reconstruct text with formatted elements
  let currentPos = 0;
  matches.forEach((m, idx) => {
    if (m.index >= currentPos) {
      // Add plain text before match
      parts.push(text.substring(currentPos, m.index));
      parts.push(m.element);
      currentPos = m.index + m.length;
    }
  });

  if (currentPos < text.length) {
    parts.push(text.substring(currentPos));
  }

  return parts.length > 0 ? <>{parts}</> : text;
}
