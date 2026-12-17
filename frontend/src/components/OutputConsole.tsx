"use client";

export default function OutputConsole({
  output, error, running, duration, animatedOutput, animating,
}: {
  output?: string;
  error?: string;
  running: boolean;
  duration?: number;
  animatedOutput?: string;
  animating?: boolean;
}) {
  const displayOutput = animating && animatedOutput !== undefined ? animatedOutput : output;
  
  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-d-border bg-slate-50 dark:bg-d-bg text-xs font-semibold text-slate-600 dark:text-d-muted flex items-center justify-between">
        <span>Output {animating && <span className="text-blue-500 animate-pulse">●</span>}</span>
        {duration !== undefined && (
          <span className="text-slate-400 dark:text-d-muted font-mono">{duration}ms</span>
        )}
      </div>
      <pre className="flex-1 overflow-auto p-3 text-xs font-mono whitespace-pre bg-slate-900 text-green-300">
        {running && !animating && "⏳ Running…"}
        {!running && error && `❌ ${error}`}
        {!running && !error && (displayOutput || "// Click Run to execute")}
      </pre>
    </div>
  );
}