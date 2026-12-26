# ML Algo Studio

Visualize. Experiment. Understand.

Start FastAPI for the complete lessons, including t-SNE and live calculations. From the project folder with Python 3.11 or newer, run these commands.

```sh
python -m pip install -r requirements.txt
python -m uvicorn api:app --host 127.0.0.1 --port 8000
```

Open [Studio](http://127.0.0.1:8000/#studio) and choose a topic. Select a row or a dot to follow it across both plots. All 28 lessons offer **From scratch**, **NumPy** and **Playground** tabs.

### Playground

1. Open **Playground** to snapshot the lesson inputs. The entire Python program is editable. For some lessons this includes a fitted model, such as a set of tree nodes. To work on training instead, choose a reference implementation under **Edit example**.
2. Choose **Browser** and press **Run** or Ctrl + Enter. A fresh Web Worker inside a sandboxed iframe loads Pyodide 0.27.7 and supported Python packages from jsDelivr. The first run needs internet access and may download several packages. A 10-second execution limit starts after the imports load. Stop discards the worker. Browser mode does not send the editor text to FastAPI.
3. Use **Apply Results to Visualization** to draw the returned table and two linked plots underneath the console. Custom results stay separate from the guided experiment. Printing without a compatible table still works.
4. Change the guided experiment freely. Playback and slider changes leave your draft untouched. **Load Current Experiment** replaces only the marked inputs after confirmation. **Reset code** restores your original snapshot. Drafts stay in memory when switching lessons in the same page. Download a .py file before refreshing or closing the page.

A minimal example that supports Apply is shown below. The plot pairs name numeric columns. The viewer accepts up to 1,000 rows and 24 columns. Keep column names short and use letters, numbers, spaces or underscores.

~~~python
result = {
    "title": "Errors by observation",
    "columns": ["x", "error", "squared_error"],
    "plots": [["x", "error"], ["x", "squared_error"]],
    "rows": [[1, -2, 4], [2, 1, 1], [3, 0, 0]],
}
print(result["title"])
~~~

### FastAPI and playback

The browser renders the canvas, handles controls and plays cached steps. FastAPI accepts current rows and parameters at POST `/lessons/{topic}`. GET `/lessons/{topic}/source` supplies the calculation used by the editable program. Gradient Descent calculates a projected path up to 80 steps, stopping at convergence or the display limit. The selected step moves without refetching that path. A new learning rate keeps earlier steps.

Linear and Logistic Regression use POST `/training/{topic}` to compute up to 80 coefficient updates at a time. The browser calculates per-row values for each frame and keeps the most recent 80 transitions for Previous and Step. If training is unavailable it uses the browser implementation. Other Studio models and comparison models still train in the browser. Python calculates the initial linked results, including a full t-SNE optimization on its small dataset. Run the site through FastAPI for these features.

### Optional server execution

**Disabled by default.** Selecting Server alone starts nothing. A run requires a host key, a prepared Docker image and a Linux Docker daemon configured with [gVisor runsc](https://gvisor.dev/docs/user_guide/quick_start/docker/). If any dependency is missing, server execution fails closed. The Windows virtual environment alone is sufficient for the regular FastAPI + Pyodide workflow.

For a private demonstration, use a dedicated local Linux VM with Docker and runsc configured. Run the following from the repository root in that VM after installing the Python requirements. Use one API worker. Keep Docker access and the key private.

~~~sh
docker build -t ml-studio-runner:1 sandbox
export ML_STUDIO_RUN_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
python -m uvicorn api:app --host 127.0.0.1 --port 8000
~~~

Enter the value of ML_STUDIO_RUN_KEY in the Server field when you want to run code. Use a private terminal in the same shell to retrieve the value before starting Uvicorn. Never commit it. Restart FastAPI without this environment variable to disable execution. Keep Server mode disabled when sharing an unauthenticated public tunnel.

Only an authorized POST to `/playground/run` requests a disposable container. Runs have no host mounts or network, a read-only root, 32 MiB temporary space, 512 MiB memory, one CPU, a 10-second wall timeout and bounded input and output. The host accepts one simultaneous run per API process. Stop aborts the request and the server monitors disconnects. This is designed for trusted demonstrations. A public multi-user service would also need per-user authentication, quotas and operational monitoring.

For a separate evaluation, choose KNN or Decision Tree. Expand Data Points & CSV and click Evaluate with FastAPI. This sends the current points and settings to the same server. No database is used. The API fits a separate scikit-learn model on a reproducible stratified training split. Test accuracy measures predictions on the held-out rows. Small test sets can give unstable scores.

## Experiments

- Add a point on Home to refit immediately. Reset restores the original 16 points and selects Class A.
- In Studio choose any of the 28 topics across six stages. Only compatible classifiers share a two-model view. Other topics open their own labs.
- In Logistic Regression, choose a training row below the chart. The three figures show its weighted score, probability and individual loss. Select Query ring to compare the two possible labels as you drag the ring. Mean log loss uses all labeled rows.
- In Loss Functions, set slope and intercept to zero. Use four zeros and one 10 as the y values. You should see MAE 2, MSE 20 and an IQR-only flag on 10. Adding five zeros brings its population z-score to 3.
- In Gradient Descent, click Next at the default rate of 0.18. The position changes from (−3.2, 2.6) to (−2.624, 0.9152). Rotate the surface and check the step stays fixed. Previous restores the start.
- Try changing learning_rate to 0.6 in the Gradient Descent Playground. Compare its loss curve with the guided run without replacing your original inputs.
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

The lesson tests execute all 56 reference examples and replay the Playground programs with inputs from all 28 JavaScript renderers and check numerical edge cases. The reference tests compare KNN, tree and RBF SVM predictions, linear, Ridge, Lasso and Elastic Net regression coefficients and PCA explained variance with scikit-learn on deterministic inputs.
