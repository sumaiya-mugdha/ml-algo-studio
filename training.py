"""Bounded, deterministic full-batch training for the Studio playback controls."""
from typing import Literal

import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter()


class Training(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False, extra="forbid")
    points: list[tuple[float, float]] = Field(min_length=1, max_length=500)
    labels: list[Literal[0, 1]] = Field(default_factory=list, max_length=500)
    start: list[float] = Field(min_length=2, max_length=3)
    rate: float = Field(gt=0, le=2.5)
    steps: int = Field(default=80, ge=1, le=80)


@router.post("/training/{topic}")
def trajectory(topic: Literal["linear_reg", "logistic_reg"], data: Training):
    logistic = topic == "logistic_reg"
    if len(data.start) != (3 if logistic else 2) or (logistic and len(data.labels) != len(data.points)):
        raise HTTPException(422, "Check the initial weights and labels.")
    x, y = np.asarray(data.points).T
    w = np.array(data.start)
    if np.max(np.abs(data.points)) > 1e6 or np.max(np.abs(w)) > 1e12:
        raise HTTPException(422, "Inputs exceed the training range.")
    features = np.column_stack([x, y, np.ones_like(x)] if logistic else [x, np.ones_like(x)])
    target = np.array(data.labels) if logistic else y
    limit = 200 if logistic else 500
    frames = []
    for _ in range(data.steps):
        score = features @ w
        error = np.exp(-np.logaddexp(0, -score)) - target if logistic else 2 * (score - target)
        gradient = features.T @ error / len(x)
        raw = w - data.rate * gradient
        w = np.clip(raw, -limit, limit)
        frames.append({"weights": w.tolist(), "clipped": bool(np.any(w != raw))})
    return frames
