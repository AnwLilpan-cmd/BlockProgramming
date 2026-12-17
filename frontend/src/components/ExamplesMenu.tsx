"use client";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { EXAMPLES } from "@/lib/examples";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export default function ExamplesMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const loadExample = useStore((s) => s.loadExample);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLoad = (ex: (typeof EXAMPLES)[0]) => {
    loadExample(ex.nodes, ex.edges);
    toast.success(`Loaded: ${ex.name}`);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-d-border px-3 py-1.5 text-sm text-slate-700 dark:text-d-text hover:bg-slate-50 dark:hover:bg-d-bg"
      >
        <Sparkles size={14} />
        Examples
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-64 rounded-lg border border-slate-200 dark:border-d-border bg-white dark:bg-d-panel shadow-lg z-50 overflow-hidden animate-fade-in">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              onClick={() => handleLoad(ex)}
              className="w-full text-left px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-d-bg border-b border-slate-100 dark:border-d-border last:border-0"
            >
              <div className="text-sm font-medium text-slate-800 dark:text-d-text">{ex.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-d-muted mt-0.5">{ex.description}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}