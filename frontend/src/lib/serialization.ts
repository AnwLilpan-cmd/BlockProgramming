import { Node, Edge } from "reactflow";

const FORMAT_VERSION = "1.0";

export type ProjectFile = {
  version: string;
  name: string;
  savedAt: string;
  nodes: Node[];
  edges: Edge[];
};

/**
 * Serialize current canvas state into a downloadable JSON blob.
 */
export function exportProject(nodes: Node[], edges: Edge[]): void {
  const project: ProjectFile = {
    version: FORMAT_VERSION,
    name: "blockprogramming-project",
    savedAt: new Date().toISOString(),
    nodes,
    edges,
  };

  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);

  // Buat filename dengan timestamp
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const filename = `blockprogramming-${date.getFullYear()}-${pad(
    date.getMonth() + 1
  )}-${pad(date.getDate())}-${pad(date.getHours())}${pad(
    date.getMinutes()
  )}.json`;

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Parse a JSON file and validate the format.
 * Throws an error with a user-friendly message if invalid.
 */
export async function importProject(file: File): Promise<ProjectFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text);

        // Validasi minimal
        if (!data || typeof data !== "object") {
          throw new Error("File bukan JSON object yang valid");
        }
        if (!Array.isArray(data.nodes)) {
          throw new Error("File tidak punya field 'nodes' yang valid");
        }
        if (!Array.isArray(data.edges)) {
          throw new Error("File tidak punya field 'edges' yang valid");
        }

        resolve(data as ProjectFile);
      } catch (err: any) {
        reject(new Error(err.message || "Gagal membaca file"));
      }
    };

    reader.onerror = () => reject(new Error("Gagal membaca file dari disk"));
    reader.readAsText(file);
  });
}