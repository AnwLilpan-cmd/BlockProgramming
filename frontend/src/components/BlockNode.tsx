"use client";
import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { X } from "lucide-react";
import { getBlockDef, CATEGORY_COLORS } from "@/lib/blocks";
import { useStore } from "@/lib/store";

function BlockNode({ id, data, selected }: NodeProps) {
  const def = getBlockDef(data.kind);
  const deleteNode = useStore((s) => s.deleteNode);
  const updateNodeParams = useStore((s) => s.updateNodeParams);

  const activeNodeId = useStore((s) => s.activeNodeId);
  const completedNodeIds = useStore((s) => s.completedNodeIds);
  const isActive = activeNodeId === id;
  const isCompleted = completedNodeIds.includes(id);

  if (!def) return null;

  const colorClass = CATEGORY_COLORS[def.category];

  return (
        <div
      className={`group min-w-[200px] rounded-xl bg-white dark:bg-d-panel overflow-visible transition-all duration-300 ${
        isActive
          ? "shadow-2xl border-2 border-blue-500 ring-4 ring-blue-400/40 scale-105"
          : isCompleted
          ? "shadow-lg border-2 border-emerald-500"
          : selected
          ? "shadow-lg border-2 border-blue-500"
          : "shadow-md border border-slate-200 dark:border-d-border hover:shadow-lg"
      }`}
    >
      {/* Header */}
      <div
        className={`${colorClass} text-white text-xs font-semibold px-3 py-1.5 rounded-t-xl flex items-center justify-between`}
      >
        <span>{def.label}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(id);
          }}
          className="opacity-0 group-hover:opacity-100 hover:bg-white/20 rounded p-0.5 transition"
          title="Delete block"
        >
          <X size={12} />
        </button>
      </div>

      {/* Body */}
      <div className="px-3 py-2.5 space-y-2">
        {/* Input Handles */}
        {isCompleted && (
          <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shadow-md z-10">
            ✓
          </div>
        )}
        {def.inputs.map((inp) => (
          <div key={inp.handle} className="relative flex items-center h-6">
            <Handle
              type="target"
              position={Position.Left}
              id={inp.handle}
              style={{ left: -20, width: 12, height: 12 }}
            />
            <span className="text-[11px] text-slate-500 dark:text-d-muted uppercase tracking-wide">
              {inp.label}
            </span>
          </div>
        ))}

        {/* Parameter Editors */}
        {def.params.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {def.params.map((p) => (
              <div key={p.key}>
                <label className="block text-[10px] font-medium text-slate-400 dark:text-d-muted uppercase tracking-wide mb-0.5">
                  {p.label}
                </label>
                
                {p.type === "select" ? (
                  <select
                    value={data.params?.[p.key] ?? p.default}
                    onChange={(e) => updateNodeParams(id, p.key, e.target.value)}
                    className="w-full text-xs rounded-md border border-slate-200 dark:border-d-border bg-white dark:bg-d-bg text-slate-800 dark:text-d-text px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  >
                    {p.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={p.type === "number" ? "number" : "text"}
                    value={data.params?.[p.key] ?? p.default ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (p.type === "number") {
                        // Simpan sebagai string kosong jika user menekan backspace
                        updateNodeParams(id, p.key, raw === "" ? "" : parseFloat(raw));
                      } else {
                        // Teks dibiarkan apa adanya
                        updateNodeParams(id, p.key, raw);
                      }
                    }}
                    onBlur={(e) => {
                      // Kembalikan ke default jika angka dibiarkan kosong
                      if (p.type === "number" && e.target.value === "") {
                        updateNodeParams(id, p.key, p.default);
                      }
                    }}
                    className="w-full text-xs rounded-md border border-slate-200 dark:border-d-border bg-white dark:bg-d-bg text-slate-800 dark:text-d-text px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent nodrag"
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Output Handles */}
        {def.outputs.map((out) => (
          <div key={out.handle} className="relative flex items-center justify-end h-6">
            <span className="text-[11px] text-slate-500 dark:text-d-muted uppercase tracking-wide">
              {out.label}
            </span>
            <Handle
              type="source"
              position={Position.Right}
              id={out.handle}
              style={{ right: -20, width: 12, height: 12 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(BlockNode);