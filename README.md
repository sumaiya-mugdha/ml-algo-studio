# ML Algo Studio

Visualize. Experiment. Understand.

Start FastAPI for the complete lessons, including t-SNE and live calculations. From the project folder with Python 3.11 or newer, run these commands.

```sh
python -m pip install -r requirements.txt
python -m uvicorn api:app --host 127.0.0.1 --port 8000
```

Open [Studio](http://127.0.0.1:8000/#studio) and choose a topic. Each of the 28 lessons links two plots to a table. Select a point or row to follow it across both plots. Below the results, read the theory, try the questions and experiments, then compare the example code with **Live Python**. Copying the live version includes the current inputs, so a large dataset can produce a long script.

### What runs where

The browser draws the canvas, handles dragging and playback, and trains the existing Studio models. It sends the current rows, controls and any fitted parameters to the local server. Each POST to `/lessons/{topic}` computes the linked plots and table in Python. For example, Logistic Regression evaluates the current coefficients, while t-SNE optimizes a seeded five-dimensional dataset from scratch. GET `/lessons/{topic}/source` returns the Python functions used for that calculation. The server accepts data only. Opening index.html directly leaves browser previews available but disables server calculations and t-SNE.

For a separate evaluation, choose KNN or Decision Tree. Expand Data Points & CSV and click Evaluate with FastAPI. This sends the current points and settings to the same server. No database is used. The API fits a separate scikit-learn model on a reproducible stratified training split. Test accuracy measures predictions on the held-out rows. Small test sets can give unstable scores.

## Experiments

- Add a point on Home to refit immediately. Reset restores the original 16 points and selects Class A.
- In Studio choose any of the 28 topics across six stages. Only compatible classifiers share a two-model view. Other topics open their own labs.
- In Logistic Regression, choose a training row below the chart. The three figures show its weighted score, probability and individual loss. Select Query ring to compare the two possible labels as you drag the ring. Mean log loss uses all labeled rows.
- In Loss Functions, set slope and intercept to zero. Use four zeros and one 10 as the y values. You should see MAE 2, MSE 20 and an IQR-only flag on 10. Adding five zeros brings its population z-score to 3.
- In Gradient Descent, click Next at the default rate of 0.18. The position changes from (−3.2, 2.6) to (−2.624, 0.9152). Rotate the surface and check the step stays fixed. Previous restores the start.
- These two labs have Loops and NumPy code examples. Copy the selected example to run it in Python. All topics use the same code viewer.
- Compare four classifiers in Decision Boundaries. Larger dots represent test points. Each class keeps at least one training example. A dash means there are no test rows.
- Load simple unquoted CSV rows with x,y or x,y,label. An optional header starts with x,y. Use up to 500 rows and coordinates within ±1,000,000. Labels are mapped to class IDs for training and restored on export. The canvas expands to fit the coordinates. Large inputs may require a smaller learning rate.
- The reference score display is the first React and TypeScript component. The compiled JavaScript is included. If the React CDN is unreachable the app displays text scores.

## Verification

Use Node 24 and the Python packages above. Rebuild the score component after changing js/evaluation.ts.

```sh
node build.mjs
npm run check
python -m unittest discover -s tests
```

The lesson tests replay the live Python functions with inputs from all 28 JavaScript renderers and check numerical edge cases. The reference tests compare KNN, tree and RBF SVM predictions, linear, Ridge, Lasso and Elastic Net regression coefficients and PCA explained variance with scikit-learn on deterministic inputs.
