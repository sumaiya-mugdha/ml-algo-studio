"""Container entry point. Never import this module in the API."""
import json
import sys

# Read exclusively from stdin. The container has no mounted project or secrets.
source = sys.stdin.buffer.read(131073).decode("utf-8")
scope = {"__name__": "__main__"}
exec(compile(source, "playground.py", "exec"), scope)
if "result" in scope:
    try:
        encoded = json.dumps(scope["result"], default=lambda v: v.tolist(), allow_nan=False)
    except (AttributeError, TypeError, ValueError):
        print("Cannot plot result. Use a table with finite numbers.")
    else:
        print("\n__STUDIO_TABLE__" + encoded)
