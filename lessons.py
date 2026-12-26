"""Numerical lessons. Each run returns labeled columns and two linked plots."""
import math

import numpy as np


def table(title, plots, **columns):
    """Each plot names two columns. Row order links every mark back to its input."""
    rows = list(zip(*columns.values(), strict=True))
    return dict(title=title, columns=list(columns), rows=rows, plots=plots)


def residuals(x, y, prediction):
    error = y - prediction
    return table(f"MAE {np.abs(error).mean():.5g} · MSE {(error**2).mean():.5g}",
                 [["x", "prediction"], ["x", "error"]],
                 x=x, actual=y, prediction=prediction, error=error,
                 absolute=np.abs(error), squared=error**2)


def line(x, y, p, model):
    """Use the student's line or current fitted coefficients."""
    if model.get("valid") is False:
        raise ValueError("Add at least two points to fit a line.")
    slope, intercept = model["w"], model["b"]
    prediction = slope * x + intercept
    return residuals(x, y, prediction)


def loss(x, y, p, model):
    """Keep the same line for both losses. Use population standard deviation."""
    prediction = p["w"] * x + p["b"]
    error = y - prediction
    values = y if p["raw"] else error
    mean = values.mean()
    sigma = values.std() if np.ptp(values) else 0
    q1, q3 = np.percentile(values, [25, 75])
    width = q3 - q1
    low, high = q1 - 1.5 * width, q3 + 1.5 * width
    z = (values - mean) / sigma if sigma else [None] * len(y)
    outside = (values < low) | (values > high)
    extreme = np.abs(z) >= 3 - 1e-12 if sigma else np.zeros(len(y), dtype=bool)
    flags = np.select([outside & extreme, outside, extreme],
                      ["Both", "IQR only", "Z only"], default="Neither")
    return table(f"MAE {np.abs(error).mean():.5g} · MSE {(error**2).mean():.5g} · μ {mean:.5g} · σ {sigma:.5g}",
                 [["x", "absolute"], ["x", "squared"]],
                 point_id=p.get("ids", range(1,len(x)+1)), x=x, actual=y, prediction=prediction, error=error,
                 absolute=np.abs(error), squared=error**2, z=z, flag=flags)


def descent(x, y, p, model):
    """Replay the actual rate at each step, starting at step zero."""
    w, b = p["w"], p["b"]
    rates = p["rates"]
    if len(rates) > 80 or any(not 0 <= rate <= 2 for rate in rates):
        raise ValueError("Use up to 80 rates in [0, 2].")
    # Both gradients scale their own coordinate. Multiply the step factors.
    rate = np.asarray(rates)
    w = w * np.cumprod(np.r_[1, 1 - rate])
    b = b * np.cumprod(np.r_[1, 1 - 3.6 * rate])
    cost = 0.5 * w**2 + 1.8 * b**2
    dw, db = w, 3.6 * b
    return table("Loss and gradient along the path",
                 [["step", "loss"], ["step", "gradient_norm"]],
                 step=np.arange(len(w)), rate=[None] + rates, w=w, b=b,
                 loss=cost, dw=dw, db=db, gradient_norm=np.hypot(dw, db))


def fit_curve(x, y, degree, penalty):
    design = np.vander(x, degree + 1, increasing=True)
    ridge = np.diag([1e-8] + [penalty] * degree)
    return np.linalg.solve(design.T @ design + ridge, design.T @ y)


def polynomial(x, y, p, model):
    validation = p.get("validation", [])
    degree = min(p["degree"], max(1, len(x)-1) if validation else len(np.unique(x))-1)
    weights = fit_curve(x, y, degree, 1e-7 if validation else 1e-6)
    n = len(x)
    if validation:
        xv, yv = np.asarray(validation).T
        x, y = np.r_[x, xv], np.r_[y, yv]
    prediction = np.polynomial.polynomial.polyval(x, weights)
    error = y - prediction
    title = f"Degree {degree} · Train MSE {(error[:n]**2).mean():.4g}"
    if validation:
        title += f" · Validation MSE {(error[n:]**2).mean():.4g}"
    return table(title, [["x","prediction"], ["x","error"]],
                 split=["Train"]*n + ["Validation"]*len(validation),
                 x=x, actual=y, prediction=prediction, error=error, squared=error**2)


def shrink(x, y, p, model):
    """Two standardized features. The intercept is excluded from the penalty."""
    rho = p["corr"]
    gram = np.array([[1., rho], [rho, 1.]])
    target = gram @ [p["a"], p["b"]]
    path = []
    for penalty in np.linspace(0, p["lambda"], 31):
        if p["lasso"]:
            w = np.zeros(2)
            for _ in range(1000):
                previous = w.copy()
                for j in range(2):
                    partial = target[j] - rho * w[1-j]
                    w[j] = np.sign(partial) * max(0, abs(partial) - penalty)
                if np.max(abs(w-previous)) < 1e-10:
                    break
        else:
            w = np.linalg.solve(gram + penalty * np.eye(2), target)
        path.append((penalty, *w))
    penalty, w1, w2 = zip(*path)
    return table("Coefficient paths up to the selected penalty",
                 [["penalty","w1"], ["penalty","w2"]], penalty=penalty, w1=w1, w2=w2)


def bias_variance(x, y, p, model):
    grid = np.linspace(-3, 3, 61)
    predictions = []
    for sample in p["samples"]:
        xs, ys = np.asarray(sample).T
        w = fit_curve(xs, ys, p["degree"], 1e-4)
        predictions.append(np.polynomial.polynomial.polyval(grid, w))
    average = np.mean(predictions, axis=0)
    bias2 = (average - np.sin(grid))**2
    variance = np.var(predictions, axis=0)
    return table("Different training samples evaluated on one grid",
                 [["x","bias_squared"], ["x","variance"]], x=grid, truth=np.sin(grid),
                 average=average, bias_squared=bias2, variance=variance,
                 expected_error=bias2+variance+p["noise"]**2/3)


def logistic(x, y, p, model):
    """A positive score predicts class 1. Evaluate log loss from z for stability."""
    labels = np.array(p["labels"])
    z = model["w1"] * x + model["w2"] * y + model["b"]
    probability = np.exp(-np.logaddexp(0, -z))
    costs = np.logaddexp(0, np.where(labels == 1, -z, z))
    return table(f"Mean log loss {costs.mean():.6g} · each dot is one training row",
                 [["score", "probability"], ["score", "log_loss"]],
                 x=x, y=y, label=labels, score=z, probability=probability,
                 prediction=(probability >= .5).astype(int), log_loss=costs)


def neighbors(x, y, p, model):
    qx, qy = p["query"]
    distance = (abs(x-qx)+abs(y-qy) if p["metric"] == "manhattan"
                else np.hypot(x-qx, y-qy))
    order = np.argsort(distance, kind="stable")
    labels = np.array(p["labels"])[order]
    k = min(len(x), p["k"])
    votes = np.bincount(labels[:k])
    rank = np.arange(1, len(x)+1)
    return table(f"Query ({qx:.3g}, {qy:.3g}) · {k} votes · class {votes.argmax()}",
                 [["x","y"], ["rank","distance"]], rank=rank, original_row=order+1,
                 x=x[order], y=y[order], label=labels, distance=distance[order],
                 vote=np.where(rank <= k, "Yes", "No"))


def bayes(x, y, p, model):
    features = np.column_stack([x, y])
    labels = np.array(p["labels"])
    scores = []
    for label in np.unique(labels):
        group = features[labels == label]
        mean = group.mean(axis=0)
        variance = np.maximum(group.var(axis=0), .08)
        offset = np.array(p["query"]) - mean
        prior = len(group) / len(labels)
        likelihood = -.5 * np.sum(np.log(2*np.pi*variance) + offset**2/variance)
        scores.append((label, prior, *mean, *variance, likelihood + np.log(prior)))
    label, prior, mx, my, vx, vy, joint = zip(*scores)
    weights = np.exp(joint - np.max(joint))
    return table("Query probabilities · Gaussian features with variance floor 0.08",
                 [["class_id","prior"], ["class_id","posterior"]],
                 class_id=label, prior=prior, mean_x=mx, mean_y=my, var_x=vx, var_y=vy,
                 log_joint=joint, posterior=weights/weights.sum())


def tree_output(tree, x, y):
    depth = 0
    while not tree["leaf"]:
        feature = x if tree["feat"] == "x" else y
        tree = tree["left"] if feature <= tree["thresh"] else tree["right"]
        depth += 1
    return tree.get("label", tree.get("val")), depth


def tree_batch(node, x, y, depth=0):
    """Route the whole batch through each split."""
    if node["leaf"]:
        value = node.get("label", node.get("val"))
        return np.full(len(x), value), np.full(len(x), depth)
    left = (x if node["feat"] == "x" else y) <= node["thresh"]
    a, da = tree_batch(node["left"], x, y, depth + 1)
    b, db = tree_batch(node["right"], x, y, depth + 1)
    return np.where(left, a, b), np.where(left, da, db)


def forest(x, y, p, model):
    trees = model.get("trees", [model])
    votes, depths = zip(*(tree_batch(tree, x, y) for tree in trees))
    votes = np.asarray(votes)
    if votes.dtype.kind not in "iu" or not np.isin(votes, [0, 1, 2]).all():
        raise ValueError("Invalid tree class.")
    counts = np.stack([(votes == label).sum(axis=0) for label in range(3)])
    prediction = counts.argmax(axis=0)
    agreement = counts.max(axis=0) / len(trees)
    depth = np.mean(depths, axis=0)
    return table(f"{len(trees)} tree(s) · fraction of votes for the winning class",
                 [["x","y"], ["mean_depth","agreement" if len(trees)>1 else "error"]], x=x, y=y, label=p["labels"],
                 prediction=prediction, mean_depth=depth, agreement=agreement,
                 error=(np.array(prediction) != p["labels"]).astype(int))


def boosting(x, y, p, model):
    score = np.full(len(x), model["baseLogOdds"], dtype=float)
    for tree in model["stages"]:
        correction, _ = tree_batch(tree, x, y)
        score += model["lr"] * correction
    cost = np.logaddexp(0, np.where(np.array(p["labels"]) == 1, -score, score))
    return table(f"{len(model['stages'])} trees · mean log loss {cost.mean():.5g}",
                 [["score", "probability"], ["score", "log_loss"]],
                 x=x, y=y, label=p["labels"], score=score,
                 probability=np.exp(-np.logaddexp(0,-score)), log_loss=cost)


def margin(x, y, p, model):
    score = x*model["w1"] + y*model["w2"] + model["b"]
    signed = (2*np.array(p["labels"])-1)*score
    hinge = np.maximum(0, 1-signed)
    return table("Points with margin below one contribute hinge loss",
                 [["x","score"],["margin","hinge"]], x=x, y=y, label=p["labels"],
                 score=score, margin=signed, hinge=hinge, weighted=p["svmC"]*hinge)


def lift(x, y, p, model):
    radius2 = x*x+y*y
    height = radius2/2 if p["kernel"] == "poly" else 1.8*(1-np.exp(-.75*radius2))
    return table("Lifted coordinates · radial feature demonstration",
                 [["x","y"],["radius_squared","height"]], x=x, y=y, label=p["labels"],
                 radius_squared=radius2, height=p["lift"]*height)


def arena(x, y, p, model):
    """Check four classifiers on the exact same holdout. Never fit on test rows."""
    from sklearn.svm import SVC
    train = np.column_stack([x, y])
    labels = np.array(p["labels"])
    test = np.asarray(p["test"])
    if not len(test):
        raise ValueError("Add enough rows for a held-out point.")
    features = np.column_stack([train, np.ones(len(x))])
    weights = np.zeros(3)
    for _ in range(50):
        probability = 1 / (1 + np.exp(-np.clip(features @ weights, -20, 20)))
        weights -= .18 * features.T @ (probability-labels) / len(x)
    if len(np.unique(labels)) > 1:
        rbf = SVC(C=2.5, gamma=.38, tol=1e-6).fit(train, labels).predict(test[:,:2])
    else:
        rbf = np.repeat(labels[0], len(test))
    votes, trees = [], []
    for a,b,_ in test:
        nearest = np.argsort((x-a)**2+(y-b)**2, kind="stable")[:p["k"]]
        votes.append(np.bincount(labels[nearest]).argmax())
        trees.append(tree_output(model,a,b)[0])
    linear = (test[:,:2] @ weights[:2]+weights[2] >= 0).astype(int)
    mistakes = (np.array([linear,votes,rbf,trees]) != test[:,2]).sum(axis=0)
    return table("Held-out predictions · RBF column uses scikit-learn",
                 [["x","y"],["row","mistakes"]], row=np.arange(len(test))+1,
                 x=test[:,0], y=test[:,1], label=test[:,2], logistic=linear,
                 knn=votes, rbf=rbf, tree=trees, mistakes=mistakes)


def ada(x, y, p, model):
    """Follow the sample weights after each weighted stump is fitted."""
    labels = np.array(p["labels"])
    weight = np.full(len(x), 1/len(x))
    score = np.zeros(len(x))
    for _ in range(p["rounds"]):
        best_error = 1.
        for axis in [x,y]:
            values = np.unique(axis)
            cuts = np.r_[values[0], (values[1:]+values[:-1])/2]
            for threshold in cuts:
                for sign in (1,-1):
                    guess = sign * np.where(axis >= threshold, 1, -1)
                    error = sum(weight[guess != labels])
                    if error < best_error:
                        best_error, best = error, guess
        if best_error >= .5-1e-12:
            break
        if best_error == 0:
            score = best
            break
        alpha = .5 * np.log((1-best_error)/best_error)
        score += alpha*best
        weight *= np.exp(-alpha*labels*best)
        weight /= weight.sum()
    return table("Higher weights draw more attention in the next round",
                 [["x","y"],["row","weight"]], row=np.arange(len(x))+1, x=x,y=y,
                 target=labels, prediction=np.where(score>=0,1,-1), weight=weight)


def clusters(x, y, p, model):
    centers = np.array([[c["x"],c["y"]] for c in model["centroids"]])
    data = np.column_stack([x,y])
    distances = ((data[:,None,:] - centers)**2).sum(axis=2)
    nearest = np.argmin(distances, axis=1)
    squared = distances.min(axis=1)
    return table(f"Inertia {squared.sum():.5g} · squared distance to the nearest center",
                 [["x","y"],["cluster","squared_distance"]],
                 x=x,y=y,cluster=nearest,center_x=centers[nearest,0],
                 center_y=centers[nearest,1],squared_distance=squared)


def density(x,y,p,model):
    if p["eps"] <= 0 or type(p["minPts"]) is not int or p["minPts"] < 1:
        raise ValueError("Use a positive radius and a positive integer neighbor count.")
    distance = np.hypot(x[:,None]-x, y[:,None]-y)
    nearby = distance <= p["eps"]
    counts = nearby.sum(axis=1)
    core = counts >= p["minPts"]
    labels = np.full(len(x), -1)
    cluster = 0
    for seed in np.flatnonzero(core):
        if labels[seed] >= 0:
            continue
        labels[seed] = cluster
        queue = [seed]
        while queue:
            i = queue.pop()
            # Border points join the first cluster that reaches them.
            # Only core points can extend the neighborhood.
            new = nearby[i] & (labels < 0)
            labels[new] = cluster
            queue.extend(np.flatnonzero(new & core))
        cluster += 1
    role = np.where(counts>=p["minPts"], "Core", np.where(labels<0,"Noise","Border"))
    return table("Each point counts itself · cluster −1 means noise",
                 [["x","y"],["row","neighbors"]], row=np.arange(len(x))+1,
                 x=x, y=y, cluster=labels, neighbors=counts, role=role)


def projection(x,y,p,model):
    if len(x)<2 or not model["valid"]:
        raise ValueError("Use two or more distinct observations.")
    data = np.column_stack([x,y])
    centered = data - data.mean(axis=0)
    axis = np.array(model["pc1"])
    scores = centered @ axis
    residual = centered - scores[:,None]*axis
    return table("Distance lost when the second component is discarded",
                 [["x","y"],["pc1","error"]],x=x,y=y,pc1=scores,
                 pc2=centered @ np.array(model["pc2"]),error=np.linalg.norm(residual,axis=1))


def embedding(x,y,p,model):
    """Exact t-SNE on a fixed small 5D example, without early exaggeration."""
    rng = np.random.default_rng(303)
    groups = np.repeat(np.arange(4+p.get("extraClusters",0)), 16)
    data = np.eye(6,5)[groups] + rng.normal(0,.18,(len(groups),5))
    distance = ((data[:,None,:]-data)**2).sum(axis=2)
    conditional = np.zeros_like(distance)
    for i, row in enumerate(distance):
        lower, upper = 0., 1e4
        for _ in range(40):
            beta = (lower+upper)/2
            weights = np.exp(-beta*(row-row[row>0].min()).clip(min=0))
            weights[i] = 0
            weights /= weights.sum()
            entropy = -weights @ np.log(weights+1e-300)
            if entropy > np.log(p["perp"]):
                lower = beta
            else:
                upper = beta
        conditional[i] = weights
    joint = (conditional+conditional.T)/(2*len(groups))
    coords = rng.normal(0, .001, (len(groups),2))
    for step in range(p["iter"]+1):
        delta = coords[:,None,:]-coords
        kernel = 1/(1+(delta**2).sum(axis=2))
        np.fill_diagonal(kernel,0)
        q = kernel/kernel.sum()
        if step < p["iter"]:
            gradient = 4*np.sum(((joint-q)*kernel)[:,:,None]*delta,axis=1)
            coords -= 40*gradient
            coords -= coords.mean(axis=0)
    kl = (joint*np.log((joint+1e-300)/(q+1e-300))).sum(axis=1)
    return table(f"Step {step} · KL divergence {kl.sum():.5g} · group labels excluded from fitting",
                 [["feature_1","feature_2"],["map_x","map_y"]],group=groups,
                 feature_1=data[:,0],feature_2=data[:,1],feature_3=data[:,2],
                 feature_4=data[:,3],feature_5=data[:,4],
                 map_x=coords[:,0],map_y=coords[:,1],kl_term=kl)


def activation(x,y,p,model):
    def apply(z):
        if p["fn"]=="sigmoid":
            return 1/(1+np.exp(-z))
        if p["fn"]=="tanh":
            return np.tanh(z)
        if p["fn"]=="relu":
            return np.maximum(z,0)
        if p["fn"]=="leaky":
            return np.maximum(z,.1*z)
        return .5*z*(1+np.tanh(np.sqrt(2/np.pi)*(z+.044715*z**3)))
    grid = np.linspace(-8,8,81)
    z = np.r_[p["x"], grid[grid!=p["x"]]]
    slopes = (apply(z+.0001)-apply(z-.0001))/.0002
    derivative = [None if v==0 and p["fn"] in ("relu","leaky") else d
                  for v,d in zip(z,slopes)]
    return table("First row follows the slider · slope estimated by a centered difference",
                 [["input","output"],["input","slope"]],input=z,output=apply(z),slope=derivative)


def perceptron(x,y,p,model):
    score = x*p["w1"]+y*p["w2"]+p["b"]
    predicted = (score>=0).astype(int)
    return table("A score of zero predicts one", [["x","y"],["row","score"]],
                 row=np.arange(len(x))+1,x=x,y=y,target=p["labels"],
                 score=score,prediction=predicted,error=p["labels"]-predicted)


def backward(x,y,p,model):
    weights = [p["w1"]]+[p["w2"]]*(p["layers"]-1)
    values = [p["x"]]
    for weight in weights:
        values.append(1/(1+math.exp(-weight*values[-1])))
    gradient = values[-1]-.9
    cost = .5*gradient**2
    dw = np.zeros(len(weights))
    for i in reversed(range(len(weights))):
        out = values[i+1]
        delta = gradient*out*(1-out)
        dw[i] = delta*values[i]
        gradient = delta*weights[i]
    note = f" · shared w₂ gradient {dw[1:].sum():.5g}" if len(dw)>1 else ""
    return table(f"Target 0.9 · loss {cost:.5g}"+note,
                 [["layer","output"],["layer","contribution"]],
                 layer=np.arange(len(weights))+1,input=values[:-1],weight=weights,
                 output=values[1:],contribution=dw)


def network(x,y,p,model):
    inputs = np.column_stack([x,y])/5
    hidden = inputs @ np.array(model["W1"]).T + model["b1"]
    if model["activation"] == "relu":
        hidden = np.maximum(.01*hidden, hidden)
    elif model["activation"] == "sigmoid":
        hidden = np.exp(-np.logaddexp(0,-hidden))
    else:
        hidden = np.tanh(hidden)
    logits = hidden @ np.array(model["W2"]).T + model["b2"]
    logits -= logits.max(axis=1,keepdims=True)
    prob = np.exp(np.maximum(logits,-50))
    prob /= prob.sum(axis=1,keepdims=True)
    truth = prob[np.arange(len(x)),p["labels"]]
    return table("Forward pass · probability assigned to the true label",
                 [["x","y"],["true_probability","log_loss"]],
                 x=x,y=y,label=p["labels"],prediction=prob.argmax(axis=1),
                 true_probability=truth,log_loss=-np.log(truth))


def attention(x,y,p,model):
    scores = np.array(p["scores"])
    scaled = scores/p["temp"]
    weights = np.exp(scaled-scaled.max())
    weights /= weights.sum()
    return table("Illustrative scores · normalized weights sum to one",
                 [["position","scaled"],["position","weight"]],
                 position=np.arange(len(scores))+1,token=p["tokens"],
                 raw=scores,scaled=scaled,weight=weights)


LESSONS = {
    "what-is-a-model": line, "loss-functions": loss, "gradient-descent": descent,
    "overfitting-underfitting": polynomial, "linear_reg": line,
    "polynomial-regression": polynomial, "ridge-regression": shrink,
    "lasso-regression": shrink, "bias-variance": bias_variance,
    "logistic_reg": logistic, "knn": neighbors, "naive_bayes": bayes,
    "decision_tree": forest, "decision-boundaries": arena, "svm": margin,
    "kernel-trick": lift, "random_forest": forest, "adaboost": ada,
    "gradient_boosting": boosting, "kmeans": clusters, "dbscan": density,
    "pca": projection, "t-sne": embedding, "activation-functions": activation,
    "perceptron": perceptron, "backpropagation": backward,
    "neural_net": network, "attention": attention
}
