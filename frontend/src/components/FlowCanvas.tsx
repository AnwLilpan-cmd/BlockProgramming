"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  Connection,
  Node,
} from "reactflow";
import "reactflow/dist/style.css";
import { Undo2, Redo2, Play, Trash2, Download, Upload, Save } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { getBlockDef } from "@/lib/blocks";
import { generatePreview } from "@/lib/codegen";
import { exportProject, importProject } from "@/lib/serialization";
import { createAutoSaver, loadFromStorage, clearStorage } from "@/lib/persistence";

import BlockNode from "./BlockNode";
import Palette from "./Palette";
import CodePreview from "./CodePreview";
import OutputConsole from "./OutputConsole";
import ExamplesMenu from "./ExamplesMenu";
import StatusBar from "./StatusBar";
import ThemeToggle from "./ThemeToggle";

const nodeTypes = { blockNode: BlockNode };
const API = process.env.NEXT_PUBLIC_API ?? "http://localhost:8000";

export default function FlowCanvas() {
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const result = useStore((s) => s.result);
  const running = useStore((s) => s.running);
  const onNodesChange = useStore((s) => s.onNodesChange);
  const onEdgesChange = useStore((s) => s.onEdgesChange);
  const addNode = useStore((s) => s.addNode);
  const setEdges = useStore((s) => s.setEdges);
  const setResult = useStore((s) => s.setResult);
  const setRunning = useStore((s) => s.setRunning);
  const clearAll = useStore((s) => s.clearAll);
  const setLastSavedAt = useStore((s) => s.setLastSavedAt);

  // Animation State
  const setActiveNodeId = useStore((s) => s.setActiveNodeId);
  const setCompletedNodeIds = useStore((s) => s.setCompletedNodeIds);
  const setExecutionTrace = useStore((s) => s.setExecutionTrace);
  const setAnimatedOutput = useStore((s) => s.setAnimatedOutput);
  const resetAnimation = useStore((s) => s.resetAnimation);
  const animatedOutput = useStore((s) => s.animatedOutput);

  const [counter, setCounter] = useState(1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [animating, setAnimating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Undo / Redo
  const undo = () => useStore.temporal.getState().undo();
  const redo = () => useStore.temporal.getState().redo();

  useEffect(() => {
    const unsub = useStore.temporal.subscribe((state) => {
      setCanUndo(state.pastStates.length > 0);
      setCanRedo(state.futureStates.length > 0);
    });
    return unsub;
  }, []);

  // Auto-load from localStorage on mount
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved && saved.nodes.length > 0) {
      useStore.getState().loadExample(saved.nodes, saved.edges);
      setLastSavedAt(saved.savedAt);
    }
  }, [setLastSavedAt]);

  // Auto-save on changes (debounced)
  useEffect(() => {
    const saver = createAutoSaver(
      () => ({ nodes: useStore.getState().nodes, edges: useStore.getState().edges }),
      (savedAt) => setLastSavedAt(savedAt)
    );
    let mounted = false;
    const handler = () => {
      if (mounted) saver();
    };
    mounted = true;
    const unsub = useStore.subscribe(handler);
    return unsub;
  }, [setLastSavedAt]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "y" || (e.key === "z" && e.shiftKey))
      ) {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runGraph();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        const savedAt = new Date().toISOString();
        localStorage.setItem(
          "blockprogramming:canvas:v1",
          JSON.stringify({ nodes: useStore.getState().nodes, edges: useStore.getState().edges, savedAt })
        );
        setLastSavedAt(savedAt);
        toast.success("Saved to local storage!");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges]);

  const onConnect = useCallback(
    (c: Connection) => {
      setEdges(addEdge({ ...c, animated: true }, edges));
    },
    [edges, setEdges]
  );

  const addBlock = useCallback(
    (kind: string) => {
      const def = getBlockDef(kind);
      if (!def) return;
      const params: Record<string, any> = {};
      def.params.forEach((p) => (params[p.key] = p.default));
      const node: Node = {
        id: `${kind}-${Date.now()}-${counter}`,
        type: "blockNode",
        position: { x: 200 + Math.random() * 200, y: 100 + Math.random() * 200 },
        data: { kind, params },
      };
      addNode(node);
      setCounter((c) => c + 1);
    },
    [counter, addNode]
  );

  const previewCode = useMemo(() => {
    return generatePreview(
      nodes.map((n) => ({ id: n.id, kind: n.data.kind, params: n.data.params })),
      edges
    );
  }, [nodes, edges]);

  const runGraph = useCallback(async () => {
    if (nodes.length === 0) {
      toast.error("Canvas is empty. Add some blocks first.");
      return;
    }

    resetAnimation();
    setRunning(true);
    setResult(null);

    try {
      const res = await fetch(`${API}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: nodes.map((n) => ({ id: n.id, kind: n.data.kind, params: n.data.params })),
          edges: edges.map((e) => ({
            source: e.source, target: e.target,
            sourceHandle: e.sourceHandle, targetHandle: e.targetHandle,
          })),
        }),
      });
      const data = await res.json();

      setResult(data);
      const trace: string[] = data.trace || [];
      setExecutionTrace(trace);

      if (trace.length > 0 && data.status === "ok") {
        setAnimating(true);
        const outputText: string = data.output || "";
        const lines = outputText.split("\n").filter((l: string) => l.length > 0);
        let displayed = "";

        for (let i = 0; i < trace.length; i++) {
          const nodeId = trace[i];
          setActiveNodeId(nodeId);
          await new Promise((r) => setTimeout(r, 400));

          const node = nodes.find((n) => n.id === nodeId);
          if (node?.data.kind === "print" && lines.length > 0) {
            const nextLine = lines.shift();
            if (nextLine) {
              displayed += (displayed ? "\n" : "") + nextLine;
              setAnimatedOutput(displayed);
            }
          }

          setActiveNodeId(null);
          setCompletedNodeIds(trace.slice(0, i + 1));
          await new Promise((r) => setTimeout(r, 100));
        }

        setAnimatedOutput(outputText);
        setAnimating(false);
      } else {
        setAnimatedOutput(data.output || "");
      }

      if (data.status === "ok") {
        toast.success(`Executed in ${data.duration_ms}ms`);
      } else {
        toast.error(data.error || "Execution failed");
      }
    } catch (e: any) {
      const err = { status: "error" as const, error: `Network: ${e.message}` };
      setResult(err);
      setAnimatedOutput("");
      toast.error("Backend not reachable. Is FastAPI running?");
    } finally {
      setRunning(false);
    }
  }, [
    nodes, edges, setResult, setRunning, resetAnimation,
    setExecutionTrace, setActiveNodeId, setCompletedNodeIds, setAnimatedOutput,
  ]);

  const handleClear = () => {
    if (nodes.length === 0) return;
    if (confirm("Clear all blocks? This cannot be undone.")) {
      clearAll();
      resetAnimation();
      clearStorage();
      setLastSavedAt(null);
      toast.info("Canvas cleared");
    }
  };

  const handleExport = () => {
    if (nodes.length === 0) {
      toast.error("Canvas is empty — nothing to export.");
      return;
    }
    try {
      exportProject(nodes, edges);
      toast.success("Project exported!");
    } catch (e: any) {
      toast.error(`Export failed: ${e.message}`);
    }
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const project = await importProject(file);
      useStore.getState().loadExample(project.nodes, project.edges);
      resetAnimation();
      toast.success(`Imported: ${project.name}`);
    } catch (err: any) {
      toast.error(err.message || "Invalid file");
    } finally {
      e.target.value = "";
    }
  };

  const handleManualSave = () => {
    const savedAt = new Date().toISOString();
    localStorage.setItem(
      "blockprogramming:canvas:v1",
      JSON.stringify({ nodes: useStore.getState().nodes, edges: useStore.getState().edges, savedAt })
    );
    setLastSavedAt(savedAt);
    toast.success("Saved to local storage!");
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-d-bg transition-colors">
      {/* Toolbar */}
      <header className="h-14 bg-white dark:bg-d-panel border-b border-slate-200 dark:border-d-border flex items-center px-4 gap-3">
        <h1 className="font-bold text-lg text-slate-900 dark:text-d-text">
          Block<span className="text-collect">Programming</span>
        </h1>
        <span className="text-xs text-slate-400 hidden md:inline">
          zero syntax · drag · connect · run
        </span>

        <div className="ml-auto flex items-center gap-2">
          <ExamplesMenu />

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-d-border px-3 py-1.5 text-sm text-slate-700 dark:text-d-text hover:bg-slate-50 dark:hover:bg-d-bg"
            title="Export project as JSON"
          >
            <Download size={14} />
            Export
          </button>

          <button
            onClick={handleImportClick}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-d-border px-3 py-1.5 text-sm text-slate-700 dark:text-d-text hover:bg-slate-50 dark:hover:bg-d-bg"
            title="Import project from JSON"
          >
            <Upload size={14} />
            Import
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center border border-slate-200 dark:border-d-border rounded-lg overflow-hidden">
            <button
              onClick={undo}
              disabled={!canUndo}
              className="px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-d-bg disabled:opacity-30 disabled:hover:bg-transparent text-slate-700 dark:text-d-text"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={14} />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-d-bg disabled:opacity-30 disabled:hover:bg-transparent border-l border-slate-200 dark:border-d-border text-slate-700 dark:text-d-text"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 size={14} />
            </button>
          </div>

          <ThemeToggle />

          <button
            onClick={handleManualSave}
            className="flex items-center gap-1 text-sm text-slate-600 dark:text-d-muted hover:text-slate-900 dark:hover:text-d-text px-3 py-1.5"
            title="Save now (Ctrl+S)"
          >
            <Save size={14} />
            Save
          </button>

          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-sm text-slate-600 dark:text-d-muted hover:text-slate-900 dark:hover:text-d-text px-3 py-1.5"
          >
            <Trash2 size={14} />
            Clear
          </button>

          <button
            onClick={runGraph}
            disabled={running}
            className="flex items-center gap-1.5 rounded-lg bg-collect text-white text-sm font-semibold px-5 py-2 hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            <Play size={14} />
            {running ? "Running…" : "Run"}
          </button>
        </div>
      </header>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        <Palette onAdd={addBlock} />

        <div className="flex-1 bg-slate-50 dark:bg-d-bg">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode={["Backspace", "Delete"]}
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>

        {/* Right panel */}
        <div className="w-96 border-l border-slate-200 dark:border-d-border flex flex-col bg-white dark:bg-d-panel">
          <div className="flex-1 border-b border-slate-200 dark:border-d-border overflow-hidden">
            <CodePreview code={result?.code ?? previewCode} />
          </div>
          <div className="flex-1 overflow-hidden">
            <OutputConsole
              output={result?.output}
              error={result?.error}
              running={running}
              duration={result?.duration_ms}
              animatedOutput={animatedOutput}
              animating={animating}
            />
          </div>
        </div>
      </div>

      <StatusBar />
    </div>
  );
}