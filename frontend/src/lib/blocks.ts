export type Category = "basic" | "ops" | "control" | "collect" | "io";

export type BlockDef = {
  kind: string;
  label: string;
  category: Category;
  description: string;
  inputs: { handle: string; label: string }[];
  outputs: { handle: string; label: string }[];
  params: { key: string; label: string; type: "number" | "text" | "select"; options?: string[]; default: any }[];
};

export const BLOCKS: BlockDef[] = [
  // ===== BASIC =====
  {
    kind: "literal_number",
    label: "Number",
    category: "basic",
    description: "A constant number",
    inputs: [],
    outputs: [{ handle: "value", label: "value" }],
    params: [{ key: "value", label: "Value", type: "number", default: 5 }],
  },
  {
    kind: "literal_text",
    label: "Text",
    category: "basic",
    description: "A text string",
    inputs: [],
    outputs: [{ handle: "value", label: "value" }],
    params: [{ key: "value", label: "Text", type: "text", default: "Hello" }],
  },
  {
    kind: "variable_set",
    label: "Set Variable",
    category: "basic",
    description: "Assign a value to a variable",
    inputs: [{ handle: "value", label: "value" }],
    outputs: [],
    params: [{ key: "name", label: "Name", type: "text", default: "x" }],
  },
  {
    kind: "variable_get",
    label: "Get Variable",
    category: "basic",
    description: "Read a variable's value",
    inputs: [],
    outputs: [{ handle: "value", label: "value" }],
    params: [{ key: "name", label: "Name", type: "text", default: "x" }],
  },

  // ===== OPS =====
  {
    kind: "math_op",
    label: "Math",
    category: "ops",
    description: "Arithmetic operation",
    inputs: [{ handle: "a", label: "a" }, { handle: "b", label: "b" }],
    outputs: [{ handle: "result", label: "result" }],
    params: [{ key: "op", label: "Operator", type: "select", options: ["+", "-", "*", "/", "%"], default: "+" }],
  },
  {
  kind: "compare",
  label: "Compare",
  category: "ops",
  description: "Compare a with a constant",
  inputs: [{ handle: "a", label: "a" }],
  outputs: [{ handle: "result", label: "result" }],
  params: [
    { key: "op", label: "Operator", type: "select", options: ["==", "!=", "<", ">", "<=", ">="], default: "==" },
    { key: "b_value", label: "Compare with", type: "number", default: 10 },
  ],
  },

  // ===== CONTROL =====
  {
    kind: "if_else",
    label: "If / Else",
    category: "control",
    description: "Conditional expression",
    inputs: [
      { handle: "condition", label: "if" },
      { handle: "then_val", label: "then" },
      { handle: "else_val", label: "else" },
    ],
    outputs: [{ handle: "result", label: "result" }],
    params: [],
  },
  {
    kind: "for_loop",
    label: "For Loop",
    category: "control",
    description: "Repeat N times",
    inputs: [{ handle: "body", label: "do" }],
    outputs: [],
    params: [{ key: "times", label: "Times", type: "number", default: 5 }],
  },

  // ===== COLLECTIONS =====
  {
    kind: "range",
    label: "Range",
    category: "collect",
    description: "Generate list of numbers",
    inputs: [],
    outputs: [{ handle: "list", label: "list" }],
    params: [
      { key: "start", label: "Start", type: "number", default: 0 },
      { key: "stop", label: "Stop", type: "number", default: 10 },
      { key: "step", label: "Step", type: "number", default: 1 },
    ],
  },

  {
  kind: "list_filter",
  label: "Filter List",
  category: "collect",
  description: "Filter a list (even/odd/positive)",
  inputs: [{ handle: "list", label: "list" }],
  outputs: [{ handle: "list", label: "list" }],
  params: [
    { key: "op", label: "Keep", type: "select", options: ["even", "odd", "positive"], default: "even" },
  ],
 },

  // ===== I/O =====
  {
    kind: "print",
    label: "Print",
    category: "io",
    description: "Print to console",
    inputs: [{ handle: "value", label: "value" }],
    outputs: [],
    params: [],
  },
];

export const CATEGORY_COLORS: Record<Category, string> = {
  basic: "bg-basic",
  ops: "bg-ops",
  control: "bg-control",
  collect: "bg-collect",
  io: "bg-io",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  basic: "Basic",
  ops: "Operations",
  control: "Control Flow",
  collect: "Collections",
  io: "I/O",
};

export function getBlockDef(kind: string): BlockDef | undefined {
  return BLOCKS.find((b) => b.kind === kind);
}