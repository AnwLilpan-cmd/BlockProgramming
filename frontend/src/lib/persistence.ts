import { Node, Edge } from "reactflow";

const STORAGE_KEY = "blockprogramming:canvas:v1";
const SAVE_DEBOUNCE_MS = 500;

export type PersistedCanvas = {
  nodes: Node[];
  edges: Edge[];
  savedAt: string;
};

/**
 * Save canvas to localStorage (debounced).
 * Return a cleanup function untuk dipakai di useEffect.
 */
export function createAutoSaver(
  getState: () => { nodes: Node[]; edges: Edge[] },
  onSaved: (savedAt: string) => void
): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const save = () => {
    try {
      const { nodes, edges } = getState();
      const payload: PersistedCanvas = {
        nodes,
        edges,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      onSaved(payload.savedAt);
    } catch (e) {
      console.warn("Auto-save failed:", e);
    }
  };

  const scheduleSave = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(save, SAVE_DEBOUNCE_MS);
  };

  return scheduleSave;
}

/**
 * Load canvas dari localStorage. Return null kalau tidak ada / corrupt.
 */
export function loadFromStorage(): PersistedCanvas | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.nodes) || !Array.isArray(data.edges)) return null;
    return data as PersistedCanvas;
  } catch (e) {
    console.warn("Load from storage failed:", e);
    return null;
  }
}

/**
 * Hapus data dari localStorage.
 */
export function clearStorage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn("Clear storage failed:", e);
  }
}