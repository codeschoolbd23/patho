import React from "react";
import { InlineMath, BlockMath } from "react-katex";

export default function MathText({ text = "" }) {
  if (!text) return null;

  // $$...$$ (Block) এবং $...$ (Inline) আলাদা করার Regex
  const parts = String(text).split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className="leading-relaxed">
      {parts.map((part, index) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          const math = part.slice(2, -2).trim();
          return (
            <div key={index} className="my-2 overflow-x-auto">
              <BlockMath math={math} />
            </div>
          );
        }
        if (part.startsWith("$") && part.endsWith("$")) {
          const math = part.slice(1, -1).trim();
          return <InlineMath key={index} math={math} />;
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
