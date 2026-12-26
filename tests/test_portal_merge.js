// Automated Integration & Integrity Test for ML Algo Studio (28 Live Algorithms + A-Z Glossary)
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
  clearInterval,
  URLSearchParams,
  Math, Number, Array, Object, String, Boolean, Set, Map, JSON
};
ctx.window = ctx;
for (const file of ['js/algorithms.js', 'js/catalog.js', 'js/thumbnails.js', 'js/labs_foundations.js', 'js/labs_advanced.js', 'js/education.js', 'js/experiments.js', 'js/labs.js', 'js/portal.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx);
}

const catalog = ctx.MLCatalog;
const thumbs = ctx.MLThumbnails;
const labs = ctx.MLLabsRegistry;

assert.strictEqual(catalog.ALGORITHMS.length, 28, 'Expected 28 total algorithms');
assert.strictEqual(catalog.getLiveAlgorithms().length, 28, 'Expected all 28 algorithms live');
assert.strictEqual(catalog.getComingSoonAlgorithms().length, 0, 'Expected 0 coming soon algorithms');

const studioAlgos = catalog.ALGORITHMS.filter((a) => a.mode === 'studio');
const labAlgos = catalog.ALGORITHMS.filter((a) => a.mode === 'lab');
assert.strictEqual(studioAlgos.length, 11, 'Expected 11 Studio engines');
assert.strictEqual(labAlgos.length, 17, 'Expected 17 Interactive Labs');

// 2. Verify every Studio algorithm exists in app.js
for (const a of studioAlgos) {
  assert(appSrc.includes(`${a.studioId}: {`), `studioId ${a.studioId} missing in app.js`);
}

// 3. Execute render() and breakIt.apply() on all 17 Interactive Labs with a mock 2D canvas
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
  if (def.liveLesson) {
    assert(['loss-functions','gradient-descent'].includes(a.id));
    assert(thumbs.makeSVG(a.svgType,a.colorToken).includes('<svg'));
    continue;
  }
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
  'what-is-a-model', 'loss-functions', 'gradient-descent', 'overfitting-underfitting',
  'polynomial-regression', 'bias-variance', 'ridge-regression', 'lasso-regression',
  'decision-boundaries', 'kernel-trick',
  'adaboost',
  'dbscan', 't-sne', 'activation-functions', 'backpropagation', 'perceptron', 'attention'
];
for (const fid of liveLabAlgosToTest) {
  const elements=new Map();
  const host={innerHTML:'', querySelector(sel){
    if(!elements.has(sel)) elements.set(sel,{
      value:'0.18',selectedIndex:0,textContent:'',style:{},dataset:{},
      setAttribute(){},checkValidity(){return true},closest(){return this},
      getBoundingClientRect(){return {top:0}},querySelector:q=>host.querySelector(q),
      get children(){return Array(81).fill(this)}
    });
    return elements.get(sel);
  }};
  let rootHtml = '';
  let eduHtml = '';
  ctx.document.getElementById = (id) => {
    if (id === 'labRoot') return {
      querySelector: sel => sel==="#experiment" ? host : host.querySelector(sel),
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
  assert(rootHtml.includes('id="labResults"'), fid);
  assert(eduHtml.includes('edu-code-container') && eduHtml.includes('edu-faq-question'), fid);
  if(labs[fid].liveLesson){
    assert(rootHtml.includes('id="experiment"') && !rootHtml.includes('Break It'));
    const el=id=>host.querySelector('#xl'+id);
    if(fid==='loss-functions'){
      assert.strictEqual(el('Count').textContent,'8 points');
      el('Add').onclick();
      assert.strictEqual(el('Count').textContent,'9 points');
      el('Delete').onclick();
      assert.strictEqual(el('Count').textContent,'8 points');
      el('Reset').onclick();
    }else{
      el('Next').onclick();
      assert(el('Details').textContent.includes('-2.624'));
      assert(el('Details').textContent.includes('0.9152'));
      el('Prev').onclick();
      assert(el('Details').textContent.includes('-3.2'));
    }
    continue;
  }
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
const r1 = ctx.window.MLPortal.parseRouteFromLocation('#lab/adaboost');
assert.strictEqual(r1.view, 'lab');
assert.strictEqual(r1.labId, 'adaboost');

const r2 = ctx.window.MLPortal.parseRouteFromLocation('#adaboost');
assert.strictEqual(r2.view, 'lab');
assert.strictEqual(r2.labId, 'adaboost');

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

// 4. Verify all Learning Path & 45 A-Z Glossary links resolve cleanly
assert.deepStrictEqual(Array.from(catalog.LEARNING_PATH,stage=>stage.items.length),[4,5,7,3,4,5]);
assert.strictEqual(catalog.ALGORITHMS[0].title,'Equation of a Line');
assert.strictEqual(catalog.ALGORITHMS.map(a=>a.id).join(' '),catalog.LEARNING_PATH.flatMap(stage=>stage.items).join(' '));
assert.strictEqual(catalog.CATEGORIES.slice(1).join('|'),catalog.LEARNING_PATH.map(s=>s.name).join('|'));
for(const removed of ['bagging','optimizers','elastic-net']){
  assert(!catalog.getById(removed) && !labs[removed]);
  assert.strictEqual(ctx.MLPortal.parseRouteFromLocation('#lab/'+removed).view,'visualizations');
}
for(const topic of catalog.ALGORITHMS){
  for(const link of [...topic.prerequisites,...topic.next])assert(catalog.getById(link));
}
for (const stage of catalog.LEARNING_PATH) {
  for(const id of stage.items)assert.strictEqual(catalog.getById(id).category,stage.name);
  for (const id of stage.items) assert(catalog.getById(id), `Path references unknown id: ${id}`);
}
assert(catalog.GLOSSARY.length >= 45, `Expected 45 glossary entries, got ${catalog.GLOSSARY.length}`);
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

console.log(`PORTAL INTEGRATION TESTS PASSED: 28 live algorithms (11 Studio + 17 rendered Labs), ${catalog.GLOSSARY.length} A-Z Glossary entries verified!`);

let arena;
dbLab.render(mockCanvas,{dataset:'moons',samples:40,noise:0.45,k:1},{setMetrics:m=>arena=m});
assert.strictEqual(arena[0].value,'32 / 8');
assert(arena[2].value.startsWith('100% / '));

// Values in the two worked examples, including threshold and constant data.
const lesson = require('../js/experiments');
const analyzeY = ys => lesson.analyze(ys.map((y,i)=>({id:i,x:i,y})),0,0);
const five = analyzeY([0,0,0,0,10]);
assert.deepStrictEqual([five.mae,five.mse,five.mu,five.sd,five.rows[4].z,five.rows[4].flag],[2,20,2,4,2,'IQR only']);
const ten = analyzeY([...Array(9).fill(0),10]);
assert.deepStrictEqual([ten.mae,ten.mse,ten.rows[9].z,ten.rows[9].flag],[1,10,3,'Both']);
const flat = analyzeY(Array(9).fill(0));
assert.deepStrictEqual([flat.mae,flat.mse,flat.rows[0].z],[0,0,null]);
const first = lesson.descent(-3.2,2.6);
const second = lesson.advance(first,.18);
assert(Math.abs(first.j-17.288)<1e-10);
assert(Math.abs(second.j-(.5*2.624**2+1.8*.9152**2))<1e-10);
const trend = rate => {
  const steps=[first];
  for(let i=0;i<5;i++) steps.push(lesson.advance(steps.at(-1),rate));
  return lesson.status(steps);
};
assert.strictEqual(trend(.18),'Converging');
assert.strictEqual(trend(.6),'Diverging');
assert.strictEqual(trend(0),'No movement');
assert.strictEqual(lesson.status([lesson.descent(0,0)]),'Converged');

// Exercise the actual picker against the application's compatibility rules.
const picker={...ctx,document:{...ctx.document}};
picker.window=picker;
const list={children:[],append(b){this.children.push(b)},replaceChildren(){this.children=[]}};
const nodes={studioChoices:list,beginStudio:{},pairNote:{}};
picker.document.getElementById=id=>nodes[id];
picker.document.createElement=()=>({setAttribute(name,value){this[name]=value}});
vm.runInNewContext(appSrc,picker);
vm.runInNewContext(fs.readFileSync(path.join(root,'js/portal.js'),'utf8')
  .replace('function chooseModels()', 'window.testPicker=chooseModels; function chooseModels()'),picker);
picker.testPicker();
assert.strictEqual(new Set(list.children.map(b=>b.value)).size,28);
assert(nodes.beginStudio.disabled);
const classifiers=['knn','logistic_reg','svm','decision_tree','neural_net','random_forest','gradient_boosting','naive_bayes'];
for(const button of list.children){
  button.onclick();
  assert(!nodes.beginStudio.disabled);
  for(const other of list.children){
    if(other===button)continue;
    const allowed=classifiers.includes(button.value)&&classifiers.includes(other.value);
    assert.strictEqual(other.disabled,!allowed,button.value+' vs '+other.value);
  }
  button.onclick();
  assert(nodes.beginStudio.disabled);
}
console.log('Loss, descent and 28 Studio choices passed');

const fitted=lesson.fits([-2,-1,0,1,2].map(x=>({x,y:2*x+1+(x===0?10:0)})));
assert.deepStrictEqual(fitted,[{w:2,b:1,mae:2},{w:2,b:3,mse:16}]);
assert.strictEqual(lesson.fits([{x:0,y:1},{x:0,y:3}]),null);
const home={...ctx,document:{...ctx.document}};
home.window=home;
const homeButton=()=>({setAttribute(k,v){this[k]=v},classList:{toggle:noop}});
const cards=catalog.LEARNING_PATH.map(stage=>({dataset:{stage:String(stage.num)},focus:noop}));
const dialog={...homeButton(),querySelectorAll:()=>[],showModal:noop};
const homeNodes={
  homeRoot:{append:noop,querySelectorAll:q=>q==='[data-stage]'?cards:[]},
  heroAccBadge:{},heroClassABtn:homeButton(),heroClassBBtn:homeButton(),heroResetBtn:{},
  heroCanvas:{...mockCanvas,getBoundingClientRect:()=>({width:640,height:400,left:0,top:0}),
    getContext:()=>({...mockCtx,rect:noop,clearRect:noop,scale:noop}),
    addEventListener(k,fn){this[k]=fn}}
};
home.document.getElementById=id=>homeNodes[id];
home.document.createElement=()=>dialog;
vm.runInNewContext(fs.readFileSync(path.join(root,'js/home.js'),'utf8'),home);
home.MLHome.renderHome();
const initialBadge=homeNodes.heroAccBadge.textContent;
assert(initialBadge.endsWith('16 pts'));
homeNodes.heroClassBBtn.onclick();
for(let i=0;i<3;i++)homeNodes.heroCanvas.click({clientX:60+i,clientY:75});
assert(homeNodes.heroAccBadge.textContent.endsWith('19 pts'));
homeNodes.heroResetBtn.onclick();
assert.strictEqual(homeNodes.heroAccBadge.textContent,initialBadge);
assert.strictEqual(homeNodes.heroClassABtn['aria-pressed'],'true');
cards[0].onclick({preventDefault:noop});
assert.strictEqual(dialog.innerHTML.match(/data-topic=/g).length,4);
cards[1].onclick({preventDefault:noop});
assert(!dialog.innerHTML.includes('data-topic="gradient-descent"'));
console.log('Fitted lines, Home reset and stage topics passed');

vm.runInNewContext(fs.readFileSync(path.join(root,'js/logisticFigures.js'),'utf8'),ctx);
const {binaryLogLoss,sigmoid,evalLogisticRegression}=ctx.MLAlgorithms;
assert.strictEqual(sigmoid(0),.5);
assert.strictEqual(binaryLogLoss(0,1),Math.log(2));
assert.strictEqual(binaryLogLoss(1000,0),1000);
assert.strictEqual(binaryLogLoss(-1000,1),1000);
assert.strictEqual(evalLogisticRegression([{x:1,y:0,label:0}],1000,0,0).loss,1000);
for(const score of [-1000,-1,0,2,1000]){
  for(const label of [0,1,undefined]){
    const output=ctx.LogisticFigures.figures({w1:1,w2:1,b:-2},{x:score,y:2,label});
    assert.strictEqual(output.match(/<figure>/g).length,3);
    assert(!/NaN|Infinity|undefined/.test(output));
    assert(output.includes(label==null?'If class 1':'True class '+label));
  }
}
console.log('Logistic score, sigmoid and binary log loss passed');
const stagesExpected=[
  'what-is-a-model loss-functions gradient-descent overfitting-underfitting',
  'linear-regression polynomial-regression ridge-regression lasso-regression bias-variance',
  'logistic-regression k-nearest-neighbors naive-bayes decision-trees decision-boundaries support-vector-machines kernel-trick',
  'random-forests adaboost gradient-boosting',
  'k-means dbscan pca t-sne',
  'activation-functions perceptron backpropagation neural-network attention'
];
cards.forEach((card,i)=>{
  card.onclick({preventDefault:noop});
  assert.strictEqual(Array.from(dialog.innerHTML.matchAll(/data-topic="([^"]+)"/g),m=>m[1]).join(' '),stagesExpected[i]);
});
assert.strictEqual(catalog.getById('equation-of-a-line'),catalog.ALGORITHMS[0]);
ctx.Option=class {constructor(text,value){this.value=String(value);this.text=text}};
const rowSelect={options:[],replaceChildren(){this.options=[];this.value=''},add(option){
  if(!this.options.length)this.value=option.value;
  this.options.push(option);
}};
const charts={};
const panel={querySelector:q=>q==='#logisticExample'?rowSelect:charts};
const rows=[{x:1,y:2,label:0},{x:3,y:4,label:1}];
const plotExamples=()=>ctx.LogisticFigures.render(panel,rows,{w1:1,w2:0,b:0},{x:0,y:0});
plotExamples();
assert(charts.innerHTML.includes('True class 0'));
rowSelect.value='1';rowSelect.onchange();
assert(charts.innerHTML.includes('True class 1'));
rows.shift();plotExamples();
assert.strictEqual(rowSelect.value,'0');
rowSelect.value='probe';rowSelect.onchange();
assert(charts.innerHTML.includes('If class 1') && charts.innerHTML.includes('If class 0'));
