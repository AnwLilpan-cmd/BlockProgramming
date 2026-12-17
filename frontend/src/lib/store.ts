import { create } from "zustand";
import { temporal } from "zundo";
import {
  Node,
  Edge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from "reactflow";

type Result = {
  status: "ok" | "error";
  code?: string;
  output?: string;
  error?: string;
  stage?: string;
  duration_ms?: number;
};

type EditorState = {
  nodes: Node[];
  edges: Edge[];
  result: Result | null;
  running: boolean;

  // Animation state
  activeNodeId: string | null;
  completedNodeIds: string[];
  executionTrace: string[];
  animatedOutput: string;

  // Auto-save state
  lastSavedAt: string | null;

  // Actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  addNode: (node: Node) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  updateNodeParams: (nodeId: string, key: string, value: any) => void;
  deleteNode: (nodeId: string) => void;
  setResult: (r: Result | null) => void;
  setRunning: (b: boolean) => void;
  loadExample: (nodes: Node[], edges: Edge[]) => void;
  clearAll: () => void;
  setLastSavedAt: (t: string | null) => void;

  // Animation Actions
  setActiveNodeId: (id: string | null) => void;
  setCompletedNodeIds: (ids: string[]) => void;
  setExecutionTrace: (trace: string[]) => void;
  setAnimatedOutput: (text: string) => void;
  resetAnimation: () => void;
};

export const useStore = create<EditorState>()(
  temporal(
    (set) => ({
      nodes: [],
      edges: [],
      result: null,
      running: false,
      
      // Animation initial state
      activeNodeId: null,
      completedNodeIds: [],
      executionTrace: [],
      animatedOutput: "",
      
      // Auto-save initial state
      lastSavedAt: null,

      onNodesChange: (changes) =>
        set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) })),

      onEdgesChange: (changes) =>
        set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

      addNode: (node) => set((s) => ({ nodes: [...s.nodes, node] })),

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      updateNodeParams: (nodeId, key, value) =>
        set((s) => ({
          nodes: s.nodes.map((n) =>
            n.id === nodeId
              ? { ...n, data: { ...n.data, params: { ...n.data.params, [key]: value } } }
              : n
          ),
        })),

      deleteNode: (nodeId) =>
        set((s) => ({
          nodes: s.nodes.filter((n) => n.id !== nodeId),
          edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
        })),

      setResult: (r) => set({ result: r }),
      setRunning: (b) => set({ running: b }),

      loadExample: (nodes, edges) =>
        set({
          nodes,
          edges,
          result: null,
          activeNodeId: null,
          completedNodeIds: [],
          executionTrace: [],
          animatedOutput: "",
        }),

      clearAll: () =>
        set({
          nodes: [],
          edges: [],
          result: null,
          activeNodeId: null,
          completedNodeIds: [],
          executionTrace: [],
          animatedOutput: "",
        }),

      setLastSavedAt: (t) => set({ lastSavedAt: t }),

      // Animation Actions
      setActiveNodeId: (id) => set({ activeNodeId: id }),
      setCompletedNodeIds: (ids) => set({ completedNodeIds: ids }),
      setExecutionTrace: (trace) => set({ executionTrace: trace }),
      setAnimatedOutput: (text) => set({ animatedOutput: text }),
      resetAnimation: () =>
        set({
          activeNodeId: null,
          completedNodeIds: [],
          executionTrace: [],
          animatedOutput: "",
        }),
    }),
    {
      limit: 50,
      // Pastikan hanya nodes & edges yang masuk history (bukan state animasi / result)
      equality: (a, b) => a.nodes === b.nodes && a.edges === b.edges,
      partialize: (state) => ({ nodes: state.nodes, edges: state.edges }),
    }
  )
);