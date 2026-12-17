"use client";
import { BLOCKS, CATEGORY_COLORS, CATEGORY_LABELS, Category } from "@/lib/blocks";
import { useState } from "react";
import { Search } from "lucide-react";

export default function Palette({ onAdd }: { onAdd: (kind: string) => void }) {
  const [q, setQ] = useState("");
  const cats: Category[] = ["basic", "ops", "control", "collect", "io"];

  return (
    <aside className="w-64 bg-white dark:bg-d-panel border-r border-slate-200 dark:border-d-border flex flex-col">
      <div className="p-3 border-b border-slate-100 dark:border-d-border">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search blocks…"
            className="w-full rounded-lg border border-slate-200 dark:border-d-border bg-white dark:bg-d-bg text-slate-800 dark:text-d-text pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-collect"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {cats.map((cat) => {
          const items = BLOCKS.filter(
            (b) => b.category === cat && b.label.toLowerCase().includes(q.toLowerCase())
          );
          if (!items.length) return null;
          return (
            <div key={cat}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-d-muted mb-2">
                {CATEGORY_LABELS[cat]}
              </h3>
              <div className="space-y-1.5">
                {items.map((b) => (
                  <button
                    key={b.kind}
                    onClick={() => onAdd(b.kind)}
                    className="w-full text-left rounded-lg border border-slate-200 dark:border-d-border hover:border-slate-400 dark:hover:border-slate-500 hover:shadow-sm px-3 py-2 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[b.category]}`} />
                      <span className="text-sm font-medium text-slate-800 dark:text-d-text">{b.label}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-d-muted mt-0.5">{b.description}</p>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}