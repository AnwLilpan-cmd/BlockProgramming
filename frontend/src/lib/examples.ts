import { Node, Edge } from "reactflow";

type Example = {
  id: string;
  name: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
};

export const EXAMPLES: Example[] = [
  {
    id: "hello",
    name: "Hello World",
    description: "Text → Print",
    nodes: [
      {
        id: "hello-text",
        type: "blockNode",
        position: { x: 100, y: 150 },
        data: { kind: "literal_text", params: { value: "Hello, World!" } },
      },
      {
        id: "hello-print",
        type: "blockNode",
        position: { x: 450, y: 180 },
        data: { kind: "print", params: {} },
      },
    ],
    edges: [
      { id: "e-hello", source: "hello-text", sourceHandle: "value", target: "hello-print", targetHandle: "value" },
    ],
  },
  {
    id: "genap",
    name: "Genap Filter",
    description: "Range(1..11) → Filter(even) → Print",
    nodes: [
      {
        id: "genap-range",
        type: "blockNode",
        position: { x: 80, y: 150 },
        data: { kind: "range", params: { start: 1, stop: 11, step: 1 } },
      },
      {
        id: "genap-filter",
        type: "blockNode",
        position: { x: 380, y: 150 },
        data: { kind: "list_filter", params: { op: "even" } },
      },
      {
        id: "genap-print",
        type: "blockNode",
        position: { x: 680, y: 180 },
        data: { kind: "print", params: {} },
      },
    ],
    edges: [
      { id: "e-g1", source: "genap-range", sourceHandle: "list", target: "genap-filter", targetHandle: "list" },
      { id: "e-g2", source: "genap-filter", sourceHandle: "list", target: "genap-print", targetHandle: "value" },
    ],
  },
  {
    id: "lulus",
    name: "Nilai Lulus",
    description: "Number(75) → Compare(>=60) → If/Else → Print",
    nodes: [
      {
        id: "lulus-num",
        type: "blockNode",
        position: { x: 80, y: 180 },
        data: { kind: "literal_number", params: { value: 75 } },
      },
      {
        id: "lulus-cmp",
        type: "blockNode",
        position: { x: 380, y: 150 },
        data: { kind: "compare", params: { op: ">=", b_value: 60 } },
      },
      {
        id: "lulus-then",
        type: "blockNode",
        position: { x: 380, y: 380 },
        data: { kind: "literal_text", params: { value: "Lulus" } },
      },
      {
        id: "lulus-else",
        type: "blockNode",
        position: { x: 380, y: 520 },
        data: { kind: "literal_text", params: { value: "Gagal" } },
      },
      {
        id: "lulus-if",
        type: "blockNode",
        position: { x: 680, y: 350 },
        data: { kind: "if_else", params: {} },
      },
      {
        id: "lulus-print",
        type: "blockNode",
        position: { x: 980, y: 380 },
        data: { kind: "print", params: {} },
      },
    ],
    edges: [
      { id: "e-l1", source: "lulus-num", sourceHandle: "value", target: "lulus-cmp", targetHandle: "a" },
      { id: "e-l2", source: "lulus-cmp", sourceHandle: "result", target: "lulus-if", targetHandle: "condition" },
      { id: "e-l3", source: "lulus-then", sourceHandle: "value", target: "lulus-if", targetHandle: "then_val" },
      { id: "e-l4", source: "lulus-else", sourceHandle: "value", target: "lulus-if", targetHandle: "else_val" },
      { id: "e-l5", source: "lulus-if", sourceHandle: "result", target: "lulus-print", targetHandle: "value" },
    ],
  },
];