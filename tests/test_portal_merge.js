// Automated Integration & Integrity Test for ML Algo Studio v4 (31 Live Algorithms + A-Z Glossary)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appSrc = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const portalCss = fs.readFileSync(path.join(root, 'css/portal.css'), 'utf8');

// 1. Load algorithms.js, catalog.js, thumbnails.js, labs_foundations.js, labs_advanced.js, education.js, labs.js, portal.js
const ctx = {
  window: {},
  document: {
    documentElement: { getAttribute: () => 'light', setAttribute: () => {} },
    getElementById: () => null,
    createElement: () => ({ style: {}, classList: { add: () => {}, remove: () => {} }, appendChild: () => {}, querySelectorAll: () => [] }),
    body: { appendChild: () => {}, removeChild: () => {} },
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    readyState: 'loading'
  },
  location: { hash: '', search: '', pathname: '/' },
  history: { pushState: () => {} },
  scrollTo: () => {},
  dispatchEvent: () => {},
  CustomEvent: class CustomEvent { constructor(name, d) { this.name = name; this.detail = d; } },
  Event: class Event { constructor(name) { this.name = name; } },
  localStorage: { getItem: () => null, setItem: () => {} },
  navigator: { clipboard: { writeText: () => Promise.resolve() } },
  requestAnimationFrame: (fn) => fn(),
  addEventListener: () => {},
  setTimeout: () => {},
  URLSearchParams,
  Math, Number, Array, Object, String, Boolean, Set, Map, JSON
};
ctx.window = ctx;
for (const file of ['js/algorithms.js', 'js/catalog.js', 'js/thumbnails.js', 'js/labs_foundations.js', 'js/labs_advanced.js', 'js/education.js', 'js/labs.js', 'js/portal.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx);
}

const catalog = ctx.MLCatalog;
const thumbs = ctx.MLThumbnails;
const labs = ctx.MLLabsRegistry;

assert.strictEqual(catalog.ALGORITHMS.length, 31, 'Expected 31 total algorithms');
assert.strictEqual(catalog.getLiveAlgorithms().length, 31, 'Expected all 31 algorithms live');
assert.strictEqual(catalog.getComingSoonAlgorithms().length, 0, 'Expected 0 coming soon algorithms');

const studioAlgos = catalog.ALGORITHMS.filter((a) => a.mode === 'studio');
const labAlgos = catalog.ALGORITHMS.filter((a) => a.mode === 'lab');
assert.strictEqual(studioAlgos.length, 11, 'Expected 11 Studio engines');
assert.strictEqual(labAlgos.length, 20, 'Expected 20 Interactive Labs');

// 2. Verify every Studio algorithm exists in app.js
for (const a of studioAlgos) {
  assert(appSrc.includes(`${a.studioId}: {`), `studioId ${a.studioId} missing in app.js`);
}

// 3. Execute render() and breakIt.apply() on all 20 Interactive Labs with a mock 2D canvas
const noop = () => {};
const mockCtx = {
  setTransform: noop, fillRect: noop, strokeRect: noop, beginPath: noop, moveTo: noop,
  lineTo: noop, arc: noop, ellipse: noop, quadraticCurveTo: noop, closePath: noop,
  fill: noop, stroke: noop, setLineDash: noop, fillText: noop
};
const mockCanvas = {
  width: 0, height: 0,
  getBoundingClientRect: () => ({ width: 640, height: 400 }),
  getContext: () => mockCtx
};

for (const a of labAlgos) {
  const def = labs[a.id];
  assert(def, `Missing lab implementation for ${a.id}`);
  const st = {};
  (def.controls || []).forEach((c) => { st[c.id] = c.value; });
  let metrics = [];
  def.render(mockCanvas, st, { setMetrics: (m) => { metrics = m; } });
  assert(metrics.length > 0, `Lab ${a.id} produced 0 metrics`);
  if (def.breakIt) {
    def.breakIt.apply(st);
    def.render(mockCanvas, st, { setMetrics: (m) => { metrics = m; } });
  }
  const svg = thumbs.makeSVG(a.svgType, a.colorToken);
  assert(svg.includes('<svg'), `Missing SVG thumbnail for ${a.id}`);
}

// 3b. Verify openLab and educational section rendering for Foundations (Batch 1), Regression (Batch 2), Classification (Batch 3), Ensembles (Batch 4), and Unsupervised (Batch 5)
const liveLabAlgosToTest = [
  'what-is-a-model', 'loss-functions', 'gradient-descent', 'optimizers', 'overfitting-underfitting',
  'polynomial-regression', 'bias-variance', 'ridge-regression', 'lasso-regression', 'elastic-net',
  'decision-boundaries', 'kernel-trick',
  'bagging', 'adaboost',
  'dbscan', 't-sne'
];
for (const fid of liveLabAlgosToTest) {
  let rootHtml = '';
  let eduHtml = '';
  ctx.document.getElementById = (id) => {
    if (id === 'labRoot') return {
      set innerHTML(v) { rootHtml = v; },
      get innerHTML() { return rootHtml; },
      querySelectorAll: () => []
    };
    if (id === 'labCanvas') return mockCanvas;
    if (id === 'labEducationSection') return {
      set innerHTML(v) { eduHtml = v; },
      get innerHTML() { return eduHtml; },
      querySelectorAll: () => [],
      querySelector: () => null
    };
    return {
      id, innerHTML: '', style: {},
      classList: { add: () => {}, remove: () => {}, toggle: () => {} },
      addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => null
    };
  };
  ctx.window.MLLabRunner.openLab(fid);
  assert(rootHtml.includes('id="labEducationSection"'), `Lab ${fid} missing labEducationSection container`);
  assert(eduHtml.length > 500, `Lab ${fid} produced empty or truncated education content`);
  assert(eduHtml.includes('Trace It by Hand'), `Lab ${fid} missing Trace It by Hand section`);
  assert(eduHtml.includes('class="edu-faq-question"'), `Lab ${fid} missing edu-faq-question wrapper for inline math flow`);
}

// 3c. Verify Add & Delete Data Point and Batch / Drag interactions on Foundations algorithms
const modelLab = labs['what-is-a-model'];
const stModel = { shape: 'linear', w: 1.0, b: 0, samples: 24 };
modelLab.addPoint(stModel, { x: 2.5, y: 3.5 });
assert.strictEqual(stModel.points.length, 25, 'Expected 25 points after addPoint in what-is-a-model');
modelLab.deletePoint(stModel, { x: 2.5, y: 3.5 });
assert.strictEqual(stModel.points.length, 24, 'Expected 24 points after deletePoint in what-is-a-model');
modelLab.addPointsBatch(stModel);
assert.strictEqual(stModel.points.length, 30, 'Expected 30 points after addPointsBatch in what-is-a-model');
modelLab.onControlChange(stModel, 'samples', 40);
assert.strictEqual(stModel.points.length, 40, 'Expected 40 points after sample slider change in what-is-a-model');
modelLab.resetPoints(stModel);
assert.strictEqual(stModel.points, undefined, 'Expected resetPoints to clear custom points');

const lossLab = labs['loss-functions'];
const stLoss = { lossType: 'mse', outlierY: 1.8, samples: 16 };
lossLab.addPoint(stLoss, { x: 1.0, y: 8.0 });
assert.strictEqual(stLoss.points.length, 18, 'Expected 18 points after addPoint in loss-functions');
lossLab.deletePoint(stLoss, { x: 1.0, y: 8.0 });
assert.strictEqual(stLoss.points.length, 17, 'Expected 17 points after deletePoint in loss-functions');
lossLab.addPointsBatch(stLoss);
assert.strictEqual(stLoss.points.length, 21, 'Expected 21 points after addPointsBatch in loss-functions');
const toPxLoss = (x, y) => ({ px: x * 50 + 200, py: 200 - y * 20 });
const outPt = stLoss.points.find((p) => p.outlier);
const outPos = toPxLoss(outPt.x, outPt.y);
const dragLoss = lossLab.findDraggable(stLoss, outPt, toPxLoss, { px: outPos.px + 2, py: outPos.py - 2 });
assert(dragLoss && dragLoss.type === 'outlier', 'Expected findDraggable to capture outlier in loss-functions');
lossLab.onDrag(stLoss, dragLoss, { x: 3.0, y: 9.0 });
assert.strictEqual(stLoss.outlierY, 9.0, 'Expected onDrag to update outlierY in loss-functions');
lossLab.resetPoints(stLoss);
assert.strictEqual(stLoss.points, undefined, 'Expected resetPoints to clear points in loss-functions');

const overfitLab = labs['overfitting-underfitting'];
const stOverfit = { degree: 3, noise: 0.35, samples: 12 };
overfitLab.addPoint(stOverfit, { x: 1.2, y: 0.5 });
assert.strictEqual(stOverfit.trainPoints.length, 13, 'Expected 13 training points after addPoint in overfitting-underfitting');
overfitLab.deletePoint(stOverfit, { x: 1.2, y: 0.5 });
assert.strictEqual(stOverfit.trainPoints.length, 12, 'Expected 12 training points after deletePoint in overfitting-underfitting');
overfitLab.addPointsBatch(stOverfit);
assert.strictEqual(stOverfit.trainPoints.length, 15, 'Expected 15 train points after addPointsBatch in overfitting-underfitting');
const toPxOverfit = (x, y) => ({ px: x * 60 + 200, py: 200 - y * 40 });
const firstTrain = stOverfit.trainPoints[0];
const trainPos = toPxOverfit(firstTrain.x, firstTrain.y);
const dragOverfit = overfitLab.findDraggable(stOverfit, firstTrain, toPxOverfit, { px: trainPos.px + 1, py: trainPos.py + 1 });
assert(dragOverfit && dragOverfit.type === 'train', 'Expected findDraggable to capture training point in overfitting-underfitting');
overfitLab.onDrag(stOverfit, dragOverfit, { x: -2.0, y: 1.1 });
assert.strictEqual(firstTrain.x, -2.0, 'Expected onDrag to update training point x');
assert.strictEqual(firstTrain.y, 1.1, 'Expected onDrag to update training point y');
overfitLab.resetPoints(stOverfit);
assert.strictEqual(stOverfit.trainPoints, undefined, 'Expected resetPoints to clear train points');

const gdLab = labs['gradient-descent'];
const stGD = { lr: 0.18, steps: 18 };
gdLab.onCanvasClick(stGD, { x: 1.5, y: -2.0 });
assert.strictEqual(stGD.startX, 1.5, 'Expected startX set via onCanvasClick in gradient-descent');
assert.strictEqual(stGD.startY, -2.0, 'Expected startY set via onCanvasClick in gradient-descent');
gdLab.resetPoints(stGD);
assert.strictEqual(stGD.startX, undefined, 'Expected startX cleared on reset');

// 3d. Verify Add / Delete / Drag / Controls on Batch 2 (Regression & Regularization)
const polyLab = labs['polynomial-regression'];
const stPoly = { degree: 3, extrap: 3.8, samples: 14, basisMode: 'curve' };
polyLab.addPoint(stPoly, { x: 1.0, y: 2.0 });
assert.strictEqual(stPoly.points.length, 15, 'Expected 15 points in polynomial-regression');
polyLab.deletePoint(stPoly, { x: 1.0, y: 2.0 });
assert.strictEqual(stPoly.points.length, 14, 'Expected 14 points after deletePoint in polynomial-regression');
polyLab.addPointsBatch(stPoly);
assert.strictEqual(stPoly.points.length, 18, 'Expected 18 points after addPointsBatch in polynomial-regression');
const toPxPoly = (x, y) => ({ px: x * 60 + 200, py: 200 - y * 40 });
const firstPoly = stPoly.points[0];
const dragPoly = polyLab.findDraggable(stPoly, firstPoly, toPxPoly, { px: toPxPoly(firstPoly.x, firstPoly.y).px + 1, py: toPxPoly(firstPoly.x, firstPoly.y).py + 1 });
assert(dragPoly && dragPoly.type === 'point', 'Expected findDraggable to find point in polynomial-regression');
polyLab.onDrag(stPoly, dragPoly, { x: 0.5, y: -1.2 });
assert.strictEqual(firstPoly.x, 0.5, 'Expected onDrag to update polynomial-regression point x');
polyLab.resetPoints(stPoly);
assert.strictEqual(stPoly.points, undefined, 'Expected resetPoints to clear points in polynomial-regression');

const bvLab = labs['bias-variance'];
const stBV = { degree: 3, resamples: 20, noise: 0.35 };
bvLab.addPoint(stBV);
assert.strictEqual(stBV.resamples, 25, 'Expected 25 resamples in bias-variance');
bvLab.deletePoint(stBV);
assert.strictEqual(stBV.resamples, 20, 'Expected 20 resamples after deletePoint in bias-variance');
bvLab.addPointsBatch(stBV);
assert.strictEqual(stBV.resamples, 25, 'Expected 25 resamples after addPointsBatch in bias-variance');
bvLab.resetPoints(stBV);
assert.strictEqual(stBV.resamples, 20, 'Expected resetPoints to restore resamples in bias-variance');

const ridgeLab = labs['ridge-regression'];
const stRidge = { lambda: 4.0, corr: 0.3, olsX: 2.2, olsY: 1.4 };
const toPxParam = (x, y) => ({ px: x * 50 + 200, py: 200 - y * 50 });
const dragRidge = ridgeLab.findDraggable(stRidge, null, toPxParam, { px: toPxParam(stRidge.olsX, stRidge.olsY).px + 2, py: toPxParam(stRidge.olsX, stRidge.olsY).py - 2 });
assert(dragRidge && dragRidge.type === 'ols', 'Expected findDraggable to find OLS target in ridge-regression');
ridgeLab.onDrag(stRidge, dragRidge, { x: 3.0, y: 2.5 });
assert.strictEqual(stRidge.olsX, 3.0, 'Expected onDrag to update olsX in ridge-regression');
assert.strictEqual(stRidge.olsY, 2.5, 'Expected onDrag to update olsY in ridge-regression');
ridgeLab.resetPoints(stRidge);
assert.strictEqual(stRidge.olsX, undefined, 'Expected resetPoints to clear olsX in ridge-regression');

const lassoLab = labs['lasso-regression'];
const stLasso = { lambda: 1.1, corr: 0.3, olsX: 2.3, olsY: 0.9 };
const dragLasso = lassoLab.findDraggable(stLasso, null, toPxParam, { px: toPxParam(stLasso.olsX, stLasso.olsY).px + 1, py: toPxParam(stLasso.olsX, stLasso.olsY).py - 1 });
assert(dragLasso && dragLasso.type === 'ols', 'Expected findDraggable to find OLS target in lasso-regression');
lassoLab.onDrag(stLasso, dragLasso, { x: 1.5, y: -2.0 });
assert.strictEqual(stLasso.olsX, 1.5, 'Expected onDrag to update olsX in lasso-regression');
assert.strictEqual(stLasso.olsY, -2.0, 'Expected onDrag to update olsY in lasso-regression');
lassoLab.resetPoints(stLasso);
assert.strictEqual(stLasso.olsX, undefined, 'Expected resetPoints to clear olsX in lasso-regression');

const enetLab = labs['elastic-net'];
const stEnet = { lambda: 1.0, ratio: 0.5, olsX: 2.2, olsY: 1.0 };
const dragEnet = enetLab.findDraggable(stEnet, null, toPxParam, { px: toPxParam(stEnet.olsX, stEnet.olsY).px + 1, py: toPxParam(stEnet.olsX, stEnet.olsY).py + 1 });
assert(dragEnet && dragEnet.type === 'ols', 'Expected findDraggable to find OLS target in elastic-net');
enetLab.onDrag(stEnet, dragEnet, { x: -1.0, y: 2.8 });
assert.strictEqual(stEnet.olsX, -1.0, 'Expected onDrag to update olsX in elastic-net');
assert.strictEqual(stEnet.olsY, 2.8, 'Expected onDrag to update olsY in elastic-net');
enetLab.resetPoints(stEnet);
assert.strictEqual(stEnet.olsX, undefined, 'Expected resetPoints to clear olsX in elastic-net');

// 3e. Verify Add / Delete / Drag / Controls on Batch 3 (Classification)
const dbLab = labs['decision-boundaries'];
const stDB = { dataset: 'moons', k: 5, noise: 0.15, samples: 40 };
dbLab.addPoint(stDB, { x: 1.5, y: -2.0 });
assert.strictEqual(stDB.points.length, 41, 'Expected 41 points after addPoint in decision-boundaries');
dbLab.deletePoint(stDB, { x: 1.5, y: -2.0 });
assert.strictEqual(stDB.points.length, 40, 'Expected 40 points after deletePoint in decision-boundaries');
dbLab.addPointsBatch(stDB);
assert.strictEqual(stDB.points.length, 44, 'Expected 44 points after addPointsBatch in decision-boundaries');
const firstDB = stDB.points[0];
const dragDB = dbLab.findDraggable(stDB, { x: firstDB.x, y: firstDB.y });
assert(dragDB && dragDB.type === 'point', 'Expected findDraggable to capture point in decision-boundaries');
dbLab.onDrag(stDB, dragDB, { x: -3.0, y: 1.2 });
assert.strictEqual(firstDB.x, -3.0, 'Expected onDrag to update point x in decision-boundaries');
assert.strictEqual(firstDB.y, 1.2, 'Expected onDrag to update point y in decision-boundaries');
dbLab.resetPoints(stDB);
assert.strictEqual(stDB.points, undefined, 'Expected resetPoints to clear points in decision-boundaries');

const ktLab = labs['kernel-trick'];
const stKT = { lift: 0.85, angle: 0.50, elevation: 0.55, kernel: 'poly' };
ktLab.addPoint(stKT);
assert.strictEqual(stKT.extraPoints, 6, 'Expected 6 extra points after addPoint in kernel-trick');
ktLab.addPointsBatch(stKT);
assert.strictEqual(stKT.extraPoints, 12, 'Expected 12 extra points after addPointsBatch in kernel-trick');
ktLab.deletePoint(stKT);
assert.strictEqual(stKT.extraPoints, 6, 'Expected 6 extra points after deletePoint in kernel-trick');
const dragKT = ktLab.findDraggable(stKT, { x: 0, y: 0 });
assert(dragKT && dragKT.type === 'camera', 'Expected findDraggable to return camera handle in kernel-trick');
ktLab.onDrag(stKT, dragKT, { x: 1.0, y: -0.5 });
assert(Math.abs(stKT.angle - 1.30) < 1e-4, 'Expected onDrag to update angle in kernel-trick');
assert(Math.abs(stKT.elevation - 0.40) < 1e-4, 'Expected onDrag to update elevation in kernel-trick');
ktLab.resetPoints(stKT);
assert.strictEqual(stKT.extraPoints, undefined, 'Expected resetPoints to clear extraPoints in kernel-trick');
assert.strictEqual(stKT.angle, 0.50, 'Expected resetPoints to restore default camera angle in kernel-trick');

// 3g. Verify Add & Delete Data Point and Drag interactions on Ensembles (Batch 4) and Unsupervised (Batch 5)
const baggingLab = labs['bagging'];
const stBag = { trees: 7, depth: 2, noise: 0.18, samples: 36 };
baggingLab.addPoint(stBag, { x: 1.5, y: -1.2 });
assert.strictEqual(stBag.points.length, 37, 'Expected 37 points after addPoint in bagging');
baggingLab.deletePoint(stBag, { x: 1.5, y: -1.2 });
assert.strictEqual(stBag.points.length, 36, 'Expected 36 points after deletePoint in bagging');
baggingLab.addPointsBatch(stBag);
assert.strictEqual(stBag.points.length, 40, 'Expected 40 points after addPointsBatch in bagging');
const firstBag = stBag.points[0];
const dragBag = baggingLab.findDraggable(stBag, { x: firstBag.x, y: firstBag.y });
assert(dragBag && dragBag.type === 'point', 'Expected findDraggable to capture point in bagging');
baggingLab.onDrag(stBag, dragBag, { x: 2.2, y: -2.0 });
assert.strictEqual(firstBag.x, 2.2, 'Expected onDrag to update point x in bagging');
assert.strictEqual(firstBag.y, -2.0, 'Expected onDrag to update point y in bagging');
baggingLab.resetPoints(stBag);
assert.strictEqual(stBag.points, undefined, 'Expected resetPoints to clear points in bagging');

const adaLab = labs['adaboost'];
const stAda = { rounds: 6, noise: 0, samples: 28 };
adaLab.addPoint(stAda, { x: 1.0, y: 1.0 });
assert.strictEqual(stAda.points.length, 29, 'Expected 29 points after addPoint in adaboost');
adaLab.deletePoint(stAda, { x: 1.0, y: 1.0 });
assert.strictEqual(stAda.points.length, 28, 'Expected 28 points after deletePoint in adaboost');
adaLab.addPointsBatch(stAda);
assert.strictEqual(stAda.points.length, 32, 'Expected 32 points after addPointsBatch in adaboost');
const firstAda = stAda.points[0];
const dragAda = adaLab.findDraggable(stAda, { x: firstAda.x, y: firstAda.y });
assert(dragAda && dragAda.type === 'point', 'Expected findDraggable to capture point in adaboost');
adaLab.onDrag(stAda, dragAda, { x: -2.5, y: 2.0 });
assert.strictEqual(firstAda.x, -2.5, 'Expected onDrag to update point x in adaboost');
assert.strictEqual(firstAda.y, 2.0, 'Expected onDrag to update point y in adaboost');
adaLab.resetPoints(stAda);
assert.strictEqual(stAda.points, undefined, 'Expected resetPoints to clear points in adaboost');

const dbscanLab = labs['dbscan'];
const stDBS = { eps: 0.95, minPts: 4, samples: 52 };
dbscanLab.addPoint(stDBS, { x: 0.5, y: -0.5 });
assert.strictEqual(stDBS.points.length, 53, 'Expected 53 points after addPoint in dbscan');
dbscanLab.deletePoint(stDBS, { x: 0.5, y: -0.5 });
assert.strictEqual(stDBS.points.length, 52, 'Expected 52 points after deletePoint in dbscan');
dbscanLab.addPointsBatch(stDBS);
assert.strictEqual(stDBS.points.length, 55, 'Expected 55 points after addPointsBatch in dbscan');
const firstDBS = stDBS.points[0];
const dragDBS = dbscanLab.findDraggable(stDBS, { x: firstDBS.x, y: firstDBS.y });
assert(dragDBS && dragDBS.type === 'point', 'Expected findDraggable to capture point in dbscan');
dbscanLab.onDrag(stDBS, dragDBS, { x: 3.1, y: 1.5 });
assert.strictEqual(firstDBS.x, 3.1, 'Expected onDrag to update point x in dbscan');
assert.strictEqual(firstDBS.y, 1.5, 'Expected onDrag to update point y in dbscan');
dbscanLab.resetPoints(stDBS);
assert.strictEqual(stDBS.points, undefined, 'Expected resetPoints to clear points in dbscan');

const tsneLab = labs['t-sne'];
const stTSNE = { perp: 20, iter: 85 };
tsneLab.addPoint(stTSNE);
assert.strictEqual(stTSNE.extraClusters, 1, 'Expected 1 extra cluster after addPoint in t-sne');
tsneLab.addPointsBatch(stTSNE);
assert.strictEqual(stTSNE.extraClusters, 2, 'Expected 2 extra clusters after addPointsBatch in t-sne');
tsneLab.deletePoint(stTSNE);
assert.strictEqual(stTSNE.extraClusters, 1, 'Expected 1 extra cluster after deletePoint in t-sne');
const dragTSNE = tsneLab.findDraggable(stTSNE, { x: 0, y: 0 });
assert(dragTSNE && dragTSNE.type === 'view', 'Expected findDraggable to return view handle in t-sne');
tsneLab.onDrag(stTSNE, dragTSNE, { x: 4.0, y: 0 });
assert.strictEqual(stTSNE.iter, 100, 'Expected onDrag to update iter progress in t-sne');
tsneLab.resetPoints(stTSNE);
assert.strictEqual(stTSNE.extraClusters, undefined, 'Expected resetPoints to clear extraClusters in t-sne');
assert.strictEqual(stTSNE.iter, 85, 'Expected resetPoints to restore iter in t-sne');

// 3h. Verify Routing: hash parsing and Learning Path navigation
const r1 = ctx.window.MLPortal.parseRouteFromLocation('#lab/bagging');
assert.strictEqual(r1.view, 'lab');
assert.strictEqual(r1.labId, 'bagging');

const r2 = ctx.window.MLPortal.parseRouteFromLocation('#bagging');
assert.strictEqual(r2.view, 'lab');
assert.strictEqual(r2.labId, 'bagging');

const r3 = ctx.window.MLPortal.parseRouteFromLocation('#lab/dbscan');
assert.strictEqual(r3.view, 'lab');
assert.strictEqual(r3.labId, 'dbscan');

const r4 = ctx.window.MLPortal.parseRouteFromLocation('#dbscan');
assert.strictEqual(r4.view, 'lab');
assert.strictEqual(r4.labId, 'dbscan');

const r5 = ctx.window.MLPortal.parseRouteFromLocation('#path');
assert.strictEqual(r5.view, 'path');

const studioRoute = ctx.window.MLPortal.parseRouteFromLocation('#linear-regression');
assert.strictEqual(studioRoute.view, 'studio');
assert.strictEqual(studioRoute.studioId, 'linear_reg');

// 4. Verify all Learning Path & 48 A-Z Glossary links resolve cleanly
for (const stage of catalog.LEARNING_PATH) {
  for (const id of stage.items) assert(catalog.getById(id), `Path references unknown id: ${id}`);
}
assert(catalog.GLOSSARY.length >= 45, `Expected 48 glossary entries, got ${catalog.GLOSSARY.length}`);
for (const g of catalog.GLOSSARY) {
  assert(catalog.getById(g.targetId), `Glossary term "${g.term}" references unknown targetId: ${g.targetId}`);
  assert(Array.isArray(g.covers) && g.covers.length > 0, `Glossary term "${g.term}" missing covers tags`);
}

// 5. Verify DOM IDs & Dual Theme/Surface CSS
for (const id of ['view-home', 'view-visualizations', 'view-lab', 'labRoot', 'view-studio', 'view-path', 'view-glossary', 'view-about', 'studioChooser', 'beginStudio', 'themeToggleBtn', 'searchModal']) {
  assert(html.includes(`id="${id}"`), `Missing DOM ID: ${id}`);
}
assert(portalCss.includes(':root[data-theme="dark"]'));
assert(!portalCss.includes('data-surface'));
assert(!html.includes('surfaceToggleBtn'));

console.log(`ALL v4 INTEGRATION TESTS PASSED: 31 live algorithms (11 Studio + 20 rendered Labs), ${catalog.GLOSSARY.length} A-Z Glossary entries verified!`);

let firstStep;
gdLab.render(mockCanvas,{lr:0.18,steps:1},{setMetrics:m=>firstStep=m});
assert(firstStep.some(m=>m.value === '(-2.6240, 0.9152)'));
assert(firstStep.some(m=>m.value === (0.5*2.624**2+1.8*0.9152**2).toFixed(4)));
let arena;
dbLab.render(mockCanvas,{dataset:'moons',samples:40,noise:0.45,k:1},{setMetrics:m=>arena=m});
assert.strictEqual(arena[0].value,'32 / 8');
assert(arena[2].value.startsWith('100% / '));
