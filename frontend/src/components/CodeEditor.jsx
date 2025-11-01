import { useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function CodeEditor({ code, onChange, filename, language }) {
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  const handleScroll = (e) => {
    if (highlightRef.current) {
      highlightRef.current.scrollTop = e.target.scrollTop;
      highlightRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  return (
    <div className="relative h-96 bg-gray-900 rounded-b-lg overflow-hidden">
      <textarea
        ref={textareaRef}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        className="absolute inset-0 w-full h-full p-4 font-mono text-sm border-0 focus:outline-none resize-none bg-transparent text-transparent caret-white z-10 overflow-auto"
        placeholder="Enter your code here..."
        spellCheck={false}
        style={{
          caretColor: "white",
          lineHeight: "1.5",
        }}
      />
      <div
        ref={highlightRef}
        className="absolute inset-0 p-4 overflow-hidden pointer-events-none"
      >
        {code ? (
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              background: "transparent",
              padding: 0,
              fontSize: "0.875rem",
              lineHeight: "1.5",
            }}
            PreTag="div"
          >
            {code || " "}
          </SyntaxHighlighter>
        ) : (
          <div className="text-gray-500 font-mono text-sm">
            Enter your code here...
          </div>
        )}
      </div>
    </div>
  );
}
