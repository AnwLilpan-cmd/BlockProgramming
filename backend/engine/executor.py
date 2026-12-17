import io
import time
import traceback
import contextlib
from .codegen import generate_python, get_execution_order


def execute_graph(nodes, edges):
    start = time.time()
    try:
        order = get_execution_order(nodes, edges)
        code = generate_python(nodes, edges)
    except Exception as e:
        return {
            "status": "error",
            "stage": "codegen",
            "error": str(e),
            "output": "",
            "code": "",
            "trace": [],
        }

    stdout_buf = io.StringIO()
    namespace = {}
    try:
        with contextlib.redirect_stdout(stdout_buf):
            exec(code, namespace)
        output = stdout_buf.getvalue()
        return {
            "status": "ok",
            "code": code,
            "output": output,
            "duration_ms": int((time.time() - start) * 1000),
            "trace": order,  # ← list of node IDs in execution order
        }
    except Exception as e:
        return {
            "status": "error",
            "stage": "runtime",
            "error": f"{type(e).__name__}: {e}",
            "traceback": traceback.format_exc(),
            "output": stdout_buf.getvalue(),
            "code": code,
            "duration_ms": int((time.time() - start) * 1000),
            "trace": order,
        }