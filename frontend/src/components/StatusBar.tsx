"use client";
import { useStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { Save } from "lucide-react";

export default function StatusBar() {
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const result = useStore((s) => s.result);
  const lastSavedAt = useStore((s) => s.lastSavedAt);
  const [showSaved, setShowSaved] = useState(false);

  // Show "Auto-saved" briefly when lastSavedAt changes
  useEffect(() => {
    if (!lastSavedAt) return;
    setShowSaved(true);
    const t = setTimeout(() => setShowSaved(false), 1500);
    return () => clearTimeout(t);
  }, [lastSavedAt]);

  let runStatus = "Not run yet";
  if (result?.status === "ok") runStatus = `✅ ok (${result.duration_ms ?? 0}ms)`;
  if (result?.status === "error") runStatus = "❌ error";

  const lastSavedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString()
    : "—";

  return (
    <div className="h-7 bg-white dark:bg-d-panel border-t border-slate-200 dark:border-d-border flex items-center px-4 text-xs text-slate-500 dark:text-d-muted font-mono">
      <span>{nodes.length} nodes</span>
      <span className="mx-2">·</span>
      <span>{edges.length} edges</span>
      <span className="mx-3 text-slate-300 dark:text-slate-600">|</span>
      <span>Last run: {runStatus}</span>
      <span className="mx-3 text-slate-300 dark:text-slate-600">|</span>
      <span className="flex items-center gap-1.5">
        <Save size={10} className={showSaved ? "text-emerald-500" : ""} />
        {showSaved ? (
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold animate-pulse">
            Auto-saved
          </span>
        ) : (
          <span>Saved: {lastSavedLabel}</span>
        )}
      </span>
      <span className="ml-auto text-slate-400 dark:text-d-muted">
        BlockProgramming v0.4
      </span>
    </div>
  );
}