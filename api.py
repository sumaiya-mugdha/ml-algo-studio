"""Local evaluation service. Only the public assets and evaluation route are served."""
from collections import Counter
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier

app = FastAPI(title="ML Algo Studio", version="1.6.0")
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
