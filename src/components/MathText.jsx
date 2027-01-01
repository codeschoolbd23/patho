import React from "react";
import { InlineMath, BlockMath } from "react-katex";
import InlinePythonRunner from "./InlinePythonRunner";

// সাধারণ টেক্সটের ভেতরের LaTeX সমীকরণ রেন্ডারার
function renderMathParts(textSegment, baseKey) {
  const mathParts = textSegment.split(/(\$\$[\s\(\S\)]*?\$\$|\$[^\$\n]+?\$)/g);

  return mathParts.map((part, idx) => {
    const key = `${baseKey}-${idx}`;
    if (part.startsWith("\[") && part.endsWith("\]")) {
      return (
        <div key={key} className="my-2 overflow-x-auto">
          <BlockMath math={part.slice(2, -2).trim()} />
        </div>
      );
    }
    if (part.startsWith("\(") && part.endsWith("\)")) {
      return <InlineMath key={key} math={part.slice(1, -1).trim()} />;
    }
    return <span key={key}>{part}</span>;
  });
}

export default function MathText({ text = "" }) {
  if (!text) return null;

  // ```python ... ``` বা ```py ... ``` কোড ব্লক আলাদা করা
  const blocks = String(text).split(
    /(```(?:python|py)?\s*\n[\s\(\S\)]*?```)/gi,
  );

  return (
    <div className="leading-relaxed">
      {blocks.map((block, index) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const codeContent = block
            .replace(/^```(?:python|py)?\s*\n?/i, "")
            .replace(/```$/, "");
          return <InlinePythonRunner key={index} initialCode={codeContent} />;
        }
        return (
          <React.Fragment key={index}>
            {renderMathParts(block, index)}
          </React.Fragment>
        );
      })}
    </div>
  );
}
