"""Local FastAPI service for interactive lessons, static assets and model evaluation."""
import inspect
import json
import math
from collections import Counter
from pathlib import Path
from typing import Literal

import numpy as np
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier

import lessons
from training import router as training_router
from runner import router as runner_router

app = FastAPI(title="ML Algo Studio", version="1.8.0")
app.include_router(training_router)
app.include_router(runner_router)
root = Path(__file__).parent
for folder in ("js", "css"):
    app.mount("/" + folder, StaticFiles(directory=root / folder))


@app.get("/")
def home():
    return FileResponse(root / "index.html")


class Point(BaseModel):
    x: float = Field(ge=-1e6, le=1e6, allow_inf_nan=False)
    y: float = Field(ge=-1e6, le=1e6, allow_inf_nan=False)
    label: int = Field(ge=0, le=2, strict=True)


class Experiment(BaseModel):
    model: Literal["knn", "decision_tree"]
    points: list[Point] = Field(min_length=4, max_length=500)
    k: int = Field(default=5, ge=1, le=500)
    metric: Literal["euclidean", "manhattan"] = "euclidean"
    depth: int = Field(default=3, ge=1, le=30)
    minimum: int = Field(default=2, ge=2, le=500)


@app.post("/evaluate")
def evaluate(data: Experiment):
    labels = [p.label for p in data.points]
    counts = Counter(labels)
    if len(counts) < 2 or min(counts.values()) < 2:
        raise HTTPException(422, "Provide at least two classes with two points each.")
    size = max(len(counts), round(len(labels) * 0.2))
    train, test = train_test_split(range(len(labels)), test_size=size,
                                   stratify=labels, random_state=42)
    if data.model == "knn":
        if data.k > len(train):
            raise HTTPException(422, f"Reduce K to {len(train)} or less.")
        model = KNeighborsClassifier(n_neighbors=data.k, metric=data.metric, algorithm="kd_tree")
    else:
        model = DecisionTreeClassifier(max_depth=data.depth,
                                       min_samples_split=data.minimum, random_state=42)

    def subset(indices):
        return ([[data.points[i].x, data.points[i].y] for i in indices],
                [labels[i] for i in indices])

    model.fit(*subset(train))
    return {"train": model.score(*subset(train)), "test": model.score(*subset(test)),
            "n_train": len(train), "n_test": len(test)}

# Public lesson names are an allowlist. Requests contain data, never executable code.
class LessonInput(BaseModel):
    points: list[tuple[float, float]] = Field(default_factory=list, max_length=500)
    params: dict = Field(default_factory=dict)
    model: dict = Field(default_factory=dict)


def check_values(v, level=0):
    if level > 30:
        raise ValueError("Input is nested too deeply.")
    if isinstance(v, (float, int)) and (not math.isfinite(v) or abs(v)>1e18):
        raise ValueError("Use finite input values.")
    if isinstance(v,str) and len(v)>100:
        raise ValueError("Unexpected text input.")
    if isinstance(v,(list,tuple,dict)):
        if len(v)>500:
            raise ValueError("Use at most 500 rows.")
        for item in (v.values() if isinstance(v,dict) else v):
            check_values(item,level+1)


def calculate(topic, data):
    fn = lessons.LESSONS[topic]
    p = data.params
    check_values(data.model)
    check_values(data.points)
    check_values(p)
    for key, value in p.items():
        if key in ("validation", "test") or (key == "samples" and fn == lessons.bias_variance):
            matrix = np.asarray(value, dtype=float)
            width = 3 if key == "test" else 2
            dimensions = 3 if key == "samples" else 2
            if matrix.size and (matrix.ndim != dimensions or matrix.shape[-1] != width):
                raise ValueError("Invalid data dimensions.")
        elif key in ("labels", "scores", "tokens", "query", "rates", "ids"):
            if not isinstance(value, list) or any(isinstance(a, (list,dict)) for a in value):
                raise ValueError("Invalid input vector.")
        elif isinstance(value, (list,dict)):
            raise ValueError("Invalid control value.")
    if p.get("perp", 1) < 1 or p.get("k", 1) < 1:
        raise ValueError("Use a positive perplexity and neighbor count.")
    for key in ("w", "b", "w1", "w2", "baseLogOdds", "lr"):
        if key in data.model and type(data.model[key]) not in (int,float):
            raise ValueError("Invalid model coefficient.")
    for key, limit in {"degree":11,"rounds":15,"layers":6,"iter":100,
                       "extraClusters":2,"perp":45,"k":500}.items():
        if key in p and (type(p[key]) is not int or not 0 <= p[key] <= limit):
            raise ValueError(f"Invalid {key}.")
    if "labels" in p and (len(p["labels"]) != len(data.points) or
                          any(type(v) is not int or v not in (-1,0,1,2) for v in p["labels"])):
        raise ValueError("Provide one valid label per row.")
    if fn == lessons.bias_variance and (len(p["samples"])>40 or any(len(a)!=11 for a in p["samples"])):
        raise ValueError("Use up to 40 samples of 11 points.")
    if fn == lessons.clusters:
        for center in data.model["centroids"]:
            if any(type(center[k]) not in (float,int) for k in ("x","y")):
                raise ValueError("Invalid centroid.")
    if fn == lessons.projection and data.model.get("valid"):
        if any(np.shape(data.model[k]) != (2,) for k in ("pc1","pc2")):
            raise ValueError("Invalid principal axes.")
    if fn == lessons.network:
        for key in ["W1","b1","W2","b2"]:
            weights = np.asarray(data.model[key], dtype=float)
            if weights.ndim != (2 if key.startswith("W") else 1) or max(weights.shape)>64:
                raise ValueError("Network too large.")
    if not data.points and fn not in (lessons.descent,lessons.shrink,lessons.bias_variance,
                                      lessons.embedding,lessons.activation,lessons.backward,lessons.attention):
        raise ValueError("Add a point to start calculating.")
    x,y = np.asarray(data.points,dtype=float).reshape(-1,2).T
    with np.errstate(over="raise", invalid="raise", divide="raise"):
        result = fn(x,y,p,data.model)
    # Convert NumPy scalars without rounding the numbers returned to the browser.
    return JSONResponse(json.loads(json.dumps(result,allow_nan=False,default=lambda a:a.item())))


@app.post("/lessons/{topic}")
async def run_lesson(topic: str, request: Request):
    from starlette.concurrency import run_in_threadpool
    if topic not in lessons.LESSONS:
        raise HTTPException(404,"Unknown lesson.")
    body = bytearray()
    async for chunk in request.stream():
        if len(body)+len(chunk) > 2_000_000:
            raise HTTPException(413,"Experiment exceeds the two megabyte limit.")
        body.extend(chunk)
    try:
        data = LessonInput.model_validate_json(body)
        return await run_in_threadpool(calculate,topic,data)
    except (KeyError,IndexError,AttributeError,TypeError,ArithmeticError,ValueError,
            RecursionError,np.linalg.LinAlgError) as exc:
        message = str(exc) if type(exc) is ValueError and str(exc).startswith(
            ("Add ","Use ","Provide ","Invalid ","Network ")) else "Check your data and parameter ranges."
        raise HTTPException(422,message) from exc


def build_source(fn):
    helpers = [lessons.table]
    if fn is lessons.line:
        helpers.append(lessons.residuals)
    if fn in (lessons.polynomial, lessons.bias_variance):
        helpers.append(lessons.fit_curve)
    if fn in (lessons.forest, lessons.arena, lessons.boosting):
        helpers.append(lessons.tree_output)
    imports = "import math\nimport numpy as np\n"
    return {"source":imports+"\n"+"\n".join(inspect.getsource(f) for f in helpers+[fn]),
            "function":fn.__name__}


# Capture each implementation once. While developing, file edits can otherwise
# shift the line numbers used by inspect before the API worker has reloaded.
SOURCES = {topic: build_source(fn) for topic, fn in lessons.LESSONS.items()}


@app.get("/lessons/{topic}/source")
def lesson_source(topic: str):
    if topic not in SOURCES:
        raise HTTPException(404, "Unknown lesson.")
    return SOURCES[topic]
