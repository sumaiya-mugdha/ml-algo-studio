"""Optional local runner. No Docker calls during startup, browsing or Pyodide runs."""
import asyncio
import hmac
import os
import secrets
import shutil
import subprocess
import threading
import time

from fastapi import APIRouter, HTTPException, Request

router = APIRouter()
slot = threading.BoundedSemaphore(1)
MAX_CODE = 128 * 1024
MAX_OUTPUT = 256 * 1024


def command(docker, name):
    return [docker, "run", "--rm", "--pull=never", "--runtime=runsc",
            "--name", name, "--network=none", "--read-only", "--cap-drop=ALL",
            "--security-opt=no-new-privileges", "--user=65534:65534",
            "--memory=512m", "--memory-swap=512m", "--cpus=1", "--pids-limit=32",
            "--ulimit=cpu=5:6", "--ulimit=nofile=128:128", "--log-driver=none",
            "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=32m", "-i", "ml-studio-runner:1"]


def isolated(docker, code, cancelled):
    name = "ml-lab-" + secrets.token_hex(16)
    output = bytearray()
    with subprocess.Popen(command(docker, name), stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT, bufsize=0) as proc:
        def write():
            try:
                with proc.stdin:
                    view = memoryview(code)
                    while view:
                        view = view[proc.stdin.write(view):]
            except (OSError, ValueError):
                pass

        def read():
            while len(output) <= MAX_OUTPUT:
                chunk = proc.stdout.read(8192)
                if not chunk:
                    break
                output.extend(chunk)

        reader = threading.Thread(target=read, daemon=True)
        try:
            reader.start()
            threading.Thread(target=write, daemon=True).start()
            deadline = time.monotonic() + 10
            while proc.poll() is None:
                if cancelled.wait(.05) or time.monotonic() >= deadline:
                    raise HTTPException(408, "Run cancelled or exceeded 10 seconds.")
                if len(output) > MAX_OUTPUT:
                    raise HTTPException(413, "Too much output. Print fewer rows.")
            reader.join(timeout=1)
            if len(output) > MAX_OUTPUT:
                raise HTTPException(413, "Too much output. Print fewer rows.")
            if proc.returncode in (125, 126, 127):
                raise HTTPException(503, "Check the sandbox image and Docker runsc runtime.")
            return {"output": output.decode("utf-8", "replace"), "ok": proc.returncode == 0}
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
                # Terminating a Docker client alone does not stop its container.
                subprocess.run([docker, "rm", "-f", name], timeout=5,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


@router.post("/playground/run")
async def run(request: Request):
    token = os.environ.get("ML_STUDIO_RUN_KEY", "")
    if len(token) < 32 or not token.isascii():
        raise HTTPException(503, "Server execution is disabled. Choose Browser or configure the isolated runner.")
    if not hmac.compare_digest(request.headers.get("authorization", "").encode(),
                               ("Bearer " + token).encode()):
        raise HTTPException(403, "Enter the server run key supplied by the host.")
    docker = shutil.which("docker")
    if not docker:
        raise HTTPException(503, "Docker with runsc is unavailable. Choose Browser.")
    code = bytearray()
    async for chunk in request.stream():
        if len(code) + len(chunk) > MAX_CODE:
            raise HTTPException(413, "Code exceeds 128 KiB.")
        code.extend(chunk)
    if not slot.acquire(blocking=False):
        raise HTTPException(429, "The host is running another experiment. Try again shortly.")
    cancelled = threading.Event()
    def job():
        try:
            return isolated(docker, code, cancelled)
        finally:
            # A disconnected client may cancel its coroutine before cleanup finishes.
            slot.release()

    try:
        task = asyncio.create_task(asyncio.to_thread(job))
        while not task.done():
            if await request.is_disconnected():
                cancelled.set()
            await asyncio.wait([task], timeout=.15)
        return task.result()
    finally:
        cancelled.set()
