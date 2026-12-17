from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any
from engine.executor import execute_graph
from engine.codegen import generate_python

app = FastAPI(title="BlockProgramming API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Graph(BaseModel):
    nodes: list[dict[str, Any]]
    edges: list[dict[str, Any]]

@app.get("/")
def health():
    return {"status": "ok", "service": "BlockProgramming"}

@app.post("/execute")
def execute(graph: Graph):
    return execute_graph(graph.nodes, graph.edges)

@app.post("/tocode")
def to_code(graph: Graph):
    return {"code": generate_python(graph.nodes, graph.edges)}