// Keep the math visible. Each alternative runs independently.
(function(){
  const sample = `import numpy as np
X = np.array([[-2., 0.], [-1., 1.], [0., -1.], [1., 1.], [2., 2.], [3., 1.]])
y = np.array([0, 0, 0, 1, 1, 1])
`;
  const line = `import numpy as np
x = np.arange(1., 6.)
y = np.array([2., 5., 5., 9., 11.])
`;
  const vector = {
    linear_reg:line+`slope = (x - x.mean()) @ (y - y.mean()) / np.sum((x - x.mean())**2)
intercept = y.mean() - slope * x.mean()
print(slope, intercept, slope * x + intercept)`,
    'ridge-regression':line+`X = np.column_stack([np.ones_like(x), x])
penalty = np.diag([0., 1.])  # Leave the intercept unpenalized
weights = np.linalg.solve(X.T @ X + penalty, X.T @ y)
print(X @ weights)`,
    logistic_reg:sample+`w = np.zeros(2)
b = 0.
for step in range(100):
    scores = X @ w + b
    probability = np.exp(-np.logaddexp(0, -scores))
    error = probability - y
    w -= 0.1 * X.T @ error / len(X)
    b -= 0.1 * error.mean()
print(w, b)`,
    knn:sample+`query = [0.5, 1.]
distances = np.linalg.norm(X - query, axis=1)
nearest = np.argsort(distances, kind="stable")[:3]
print(nearest, np.bincount(y[nearest]).argmax())`,
    naive_bayes:sample+`query = np.array([1., 0.])
scores = []
for label in np.unique(y):
    group = X[y == label]
    variance = np.maximum(group.var(axis=0), 0.08)
    distance = (query - group.mean(axis=0))**2 / variance
    prior = len(group) / len(X)
    scores.append(np.log(prior) - 0.5 * np.sum(np.log(2*np.pi*variance) + distance))
print(np.unique(y)[np.argmax(scores)])`,
    decision_tree:sample+`# Evaluate every midpoint on the first feature for a binary split.
thresholds = (X[1:, 0] + X[:-1, 0]) / 2  # X is sorted here
left = X[:, 0, None] <= thresholds
def weighted_gini(mask):
    p = y @ mask / mask.sum(axis=0)
    return mask.mean(axis=0) * 2 * p * (1 - p)
impurity = weighted_gini(left) + weighted_gini(~left)
print(thresholds[impurity.argmin()], impurity)`,
    'decision-boundaries':sample+`# Linear and circular decision regions on the same grid
a, b = np.meshgrid(np.arange(-3, 4), np.arange(-3, 4))
linear = a + b >= 0
circular = a**2 + b**2 <= 4
print(linear.astype(int), circular.astype(int), sep="\\n")`,
    svm:sample+`labels = 2 * y - 1
w = np.zeros(2)
for step in range(100):
    margin = labels * (X @ w)
    active = margin < 1
    gradient = 0.1 * w - X[active].T @ labels[active] / len(y)
    w -= 0.05 * gradient
print(w, np.maximum(0, 1 - labels * (X @ w)))`,
    'kernel-trick':sample+`delta = X[:, None, :] - X[None, :, :]
squared = np.sum(delta**2, axis=2)
gamma = 0.4
print(np.exp(-gamma * squared))`,
    random_forest:sample+`# Aggregate three fitted binary decision stumps.
votes = np.column_stack([X[:, 0] > 0, X[:, 1] > 0, X[:, 0] > 1])
print(votes.mean(axis=1), (votes.sum(axis=1) >= 2).astype(int))`,
    adaboost:sample+`# One boosting round
weights = np.full(len(y), 1 / len(y))
prediction = (X[:, 0] > 1).astype(int)
wrong = prediction != y
error = weights @ wrong
alpha = 0.5 * np.log((1 - error) / error)
weights *= np.exp(np.where(wrong, alpha, -alpha))
print(alpha, weights / weights.sum())`,
    gradient_boosting:sample+`# Fit one stump to the negative gradient of binary log loss
score = np.zeros(len(y))
residual = y - 1 / (1 + np.exp(-score))
left = X[:, 0] <= 0
update = np.where(left, residual[left].mean(), residual[~left].mean())
score += 0.3 * update
print(1 / (1 + np.exp(-score)))`,
    kmeans:sample+`centers = X[[0, -1]]
for step in range(10):
    distance = np.linalg.norm(X[:, None, :] - centers, axis=2)
    labels = distance.argmin(axis=1)
    groups = labels[:, None] == np.arange(len(centers))
    counts = groups.sum(axis=0)[:, None]
    centers = np.divide(groups.T @ X, counts, out=centers, where=counts > 0)
print(centers, labels)`,
    dbscan:sample+`# Determine core, border and noise before expanding clusters.
distance = np.linalg.norm(X[:, None, :] - X, axis=2)
near = distance <= 1.6
core = near.sum(axis=1) >= 3
border = near[:, core].any(axis=1) & ~core
print(np.where(core, "core", np.where(border, "border", "noise")))`,
    pca:sample+`centered = X - X.mean(axis=0)
_, singular, axes = np.linalg.svd(centered, full_matrices=False)
print(centered @ axes[0])
print(singular**2 / np.sum(singular**2))`,
    't-sne':sample+`# Student-t similarities in a candidate 2D embedding
distance = np.sum((X[:, None, :] - X)**2, axis=2)
similarity = 1 / (1 + distance)
np.fill_diagonal(similarity, 0)
Q = similarity / similarity.sum()
print(Q)`,
    neural_net:sample+`rng = np.random.default_rng(7)
W1 = rng.normal(size=(2, 4))
W2 = rng.normal(size=4)
hidden = np.tanh(X @ W1)
probability = 1 / (1 + np.exp(-(hidden @ W2)))
print(probability)`
  };
  const library = {
    'what-is-a-model':line+`from sklearn.linear_model import LinearRegression
model = LinearRegression().fit(x[:, None], y)
print(model.predict([[6.]]))`,
    'loss-functions':line+`from sklearn.metrics import mean_absolute_error, mean_squared_error
prediction = 2 * x
print(mean_absolute_error(y, prediction), mean_squared_error(y, prediction))`,
    'gradient-descent':line+`from sklearn.linear_model import SGDRegressor
# Stochastic updates on a regression objective
model = SGDRegressor(learning_rate="constant", eta0=0.01, random_state=7)
for epoch in range(10):
    model.partial_fit(x[:, None], y)
    print(epoch, np.mean((model.predict(x[:, None]) - y)**2))`,
    'lasso-regression':line+`from sklearn.linear_model import Lasso
X = np.column_stack([x, x**2])
print(Lasso(alpha=0.2).fit(X, y).coef_)`,
    'bias-variance':line+`from sklearn.linear_model import LinearRegression
from sklearn.utils import resample
predictions = []
for seed in range(50):
    X_train, y_train = resample(x[:, None], y, random_state=seed)
    predictions.append(LinearRegression().fit(X_train, y_train).predict([[3.]])[0])
print("Variance", np.var(predictions))
print("Squared bias assuming f(3) = 6", (np.mean(predictions) - 6)**2)`,
    'activation-functions':sample+`from sklearn.neural_network import MLPClassifier
for activation in ["relu", "logistic", "tanh"]:
    model = MLPClassifier((4,), activation=activation, solver="lbfgs", random_state=7)
    print(activation, model.fit(X, y).predict_proba(X)[:, 1])`,
    perceptron:sample+`from sklearn.linear_model import Perceptron
model = Perceptron(random_state=7).fit(X, y)
print(model.coef_, model.intercept_, model.predict(X))`,
    backpropagation:sample+`from sklearn.neural_network import MLPClassifier
model = MLPClassifier((4,), solver="sgd", random_state=7)
for epoch in range(10):
    model.partial_fit(X, y, classes=[0, 1])
    print(epoch, model.loss_)`,
    attention:`import numpy as np
from sklearn.utils.extmath import softmax
# Use the library for normalization in one attention head.
keys = np.array([[1., 0.], [0., 1.], [1., 1.]])
query = np.array([[1., 0.]])
weights = softmax(query @ keys.T / np.sqrt(keys.shape[1]))
print(weights, weights @ keys)`
  };
  for(const topic of ['polynomial-regression','overfitting-underfitting']){
    library[topic] = line+`from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
for degree in [1, 2, 3]:
    model = make_pipeline(PolynomialFeatures(degree), LinearRegression())
    model.fit(x[:-1, None], y[:-1])
    print(degree, "Held-out error", y[-1] - model.predict(x[-1:, None])[0])`;
  }
  // Use the same labeled points for comparable classification examples.
  const classifiers = {
    logistic_reg:['linear_model','LogisticRegression',''],
    knn:['neighbors','KNeighborsClassifier','n_neighbors=3'],
    decision_tree:['tree','DecisionTreeClassifier','max_depth=2, random_state=7'],
    naive_bayes:['naive_bayes','GaussianNB',''],
    svm:['svm','SVC','kernel="linear", C=1.0'],
    random_forest:['ensemble','RandomForestClassifier','n_estimators=20, random_state=7'],
    adaboost:['ensemble','AdaBoostClassifier','n_estimators=10, random_state=7'],
    gradient_boosting:['ensemble','GradientBoostingClassifier','n_estimators=10, learning_rate=0.3, random_state=7'],
    neural_net:['neural_network','MLPClassifier','hidden_layer_sizes=(4,), solver="lbfgs", random_state=7']
  };
  for(const [topic,[module,name,options]] of Object.entries(classifiers)){
    library[topic]=sample+'from sklearn.'+module+' import '+name+'\n\n'+
      'model = '+name+'('+options+')\nmodel.fit(X, y)\n'+
      'queries = np.array([[0.5, 1.], [-1., -1.]])\nprint(model.predict(queries))';
  }
  library.linear_reg=library['what-is-a-model']+'\nprint(model.coef_, model.intercept_)';
  library['ridge-regression']=line+`from sklearn.linear_model import Ridge
model = Ridge(alpha=1).fit(x[:, None], y)
print(model.intercept_, model.coef_, model.predict(x[:, None]))`;
  library.kmeans=sample+`from sklearn.cluster import KMeans
model = KMeans(n_clusters=2, n_init=10, random_state=7).fit(X)
print(model.cluster_centers_, model.labels_, model.inertia_)`;
  library.pca=sample+`from sklearn.decomposition import PCA
model = PCA(n_components=1)
print(model.fit_transform(X))
print(model.explained_variance_ratio_)`;
  library.dbscan=sample+`from sklearn.cluster import DBSCAN
model = DBSCAN(eps=1.6, min_samples=3).fit(X)
print(model.labels_, model.core_sample_indices_)`;

  window.lessonExample = (topic,code,version)=>{
    if(version==='sklearn')return library[topic] || code.numpy;
    if(version==='numpy')return vector[topic] || code.numpy;
    return code[version];
  };
})();
