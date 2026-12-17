"use client";

export default function CodePreview({ code }: { code: string }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-d-border bg-slate-50 dark:bg-d-bg text-xs font-semibold text-slate-600 dark:text-d-muted flex items-center justify-between">
        <span>Python Code</span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-d-text"
          title="Copy"
        >
          copy
        </button>
      </div>
      <pre className="flex-1 overflow-auto p-3 text-xs font-mono text-slate-800 dark:text-d-text bg-white dark:bg-d-panel whitespace-pre">
        {code || "# Drag blocks to see generated code…"}
      </pre>
    </div>
  );
}