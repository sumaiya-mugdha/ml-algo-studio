/* ============================================================================
   ML Algo Studio — Interactive Labs Part 2: Classification, Ensembles,
   Unsupervised & Neural/Deep Learning (10 Labs)
   ============================================================================ */

(function () {
  function utils() {
    return window.MLLabUtils;
  }

  const LABS = {
    /* 11. Decision Boundaries (4-Way Arena) */
    'decision-boundaries': {
      bounds: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
      hint: 'Compare 4 classifiers side-by-side · Drag any data point in any panel to update all boundaries live',
      pointControls: { label: 'Arena Data Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset Dataset' },
      controls: [
        { id: 'dataset', label: 'Dataset', type: 'select', value: 'moons', options: [['moons', 'Two Moons'], ['circles', 'Concentric Circles'], ['xor', 'XOR Quadrants']] },
        { id: 'k', label: 'KNN Neighbors (K)', min: 1, max: 13, step: 2, value: 5 },
        { id: 'noise', label: 'Data Noise', min: 0.05, max: 0.45, step: 0.05, value: 0.15 },
        { id: 'samples', label: 'Point Count', min: 20, max: 60, step: 4, value: 40 }
      ],
      breakIt: {
        label: 'Concentric Circles on Linear Model',
        apply: (s) => {
          s.dataset = 'circles';
          s.k = 1;
          s.noise = 0.05;
          delete s.points;
        },
        note: 'Logistic regression draws a straight cut right through the rings (~50% accuracy), while non-linear RBF SVM, KNN, and Decision Trees wrap or partition the inner ring.'
      },
      getDefaultPoints(dataset, samples, noise) {
        const { seeded } = utils();
        const rng = seeded(42);
        const randn = () => {
          let u = 0, v = 0;
          while (u === 0) u = rng();
          while (v === 0) v = rng();
          return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        };
        const clamp = (v) => Math.max(-4.5, Math.min(4.5, Math.round(v * 100) / 100));
        const n = typeof samples === 'number' && samples > 0 ? samples : 40;
        const sp = typeof noise === 'number' ? noise : 0.15;
        const pts = [];

        if (dataset === 'circles') {
          const half = Math.floor(n / 2);
          for (let i = 0; i < half; i++) {
            const a = (i / half) * Math.PI * 2 + rng() * 0.2;
            const r = 0.65 + randn() * 0.25 * sp * 3;
            pts.push({ x: clamp(Math.cos(a) * r * 2.2), y: clamp(Math.sin(a) * r * 2.2), label: 0 });
          }
          for (let i = 0; i < n - half; i++) {
            const a = (i / (n - half)) * Math.PI * 2 + rng() * 0.2;
            const r = 1.75 + randn() * 0.25 * sp * 3;
            pts.push({ x: clamp(Math.cos(a) * r * 2.1), y: clamp(Math.sin(a) * r * 2.1), label: 1 });
          }
        } else if (dataset === 'xor') {
          const quads = [[-2.2, 2.2, 0], [2.2, -2.2, 0], [2.2, 2.2, 1], [-2.2, -2.2, 1]];
          const perQuad = Math.floor(n / 4);
          for (const [cx, cy, lbl] of quads) {
            for (let i = 0; i < perQuad; i++) {
              pts.push({ x: clamp(cx + randn() * 0.85 * sp * 4), y: clamp(cy + randn() * 0.85 * sp * 4), label: lbl });
            }
          }
        } else {
          // Default: Two Moons
          const half = Math.floor(n / 2);
          for (let i = 0; i < half; i++) {
            const a = (Math.PI * i) / Math.max(1, half - 1);
            pts.push({
              x: clamp(Math.cos(a) * 2.4 - 0.9 + randn() * 0.45 * sp * 3),
              y: clamp(Math.sin(a) * 2.4 - 0.4 + randn() * 0.45 * sp * 3),
              label: 0
            });
            pts.push({
              x: clamp(1.1 - Math.cos(a) * 2.4 + randn() * 0.45 * sp * 3),
              y: clamp(0.5 - Math.sin(a) * 2.4 + randn() * 0.45 * sp * 3),
              label: 1
            });
          }
        }
        return pts.slice(0, n);
      },
      addPointsBatch(s) {
        s.samples = Math.min(60, (s.samples || 40) + 4);
        s.points = this.getDefaultPoints(s.dataset || 'moons', s.samples, s.noise || 0.15);
      },
      onControlChange(s, cid, val) {
        if (cid === 'dataset') {
          s.dataset = val;
          s.points = this.getDefaultPoints(s.dataset, s.samples || 40, s.noise || 0.15);
        } else if (cid === 'samples') {
          s.samples = Number(val);
          s.points = this.getDefaultPoints(s.dataset || 'moons', s.samples, s.noise || 0.15);
        } else if (cid === 'noise') {
          s.noise = Number(val);
          s.points = this.getDefaultPoints(s.dataset || 'moons', s.samples || 40, s.noise);
        } else if (cid === 'k') {
          s.k = Number(val);
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.dataset || 'moons', s.samples || 40, s.noise || 0.15);
        const lbl = s.points.length % 2;
        s.points.push({ x: Math.max(-4.5, Math.min(4.5, Math.round(pt.x * 100) / 100)), y: Math.max(-4.5, Math.min(4.5, Math.round(pt.y * 100) / 100)), label: lbl });
        s.samples = s.points.length;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.dataset || 'moons', s.samples || 40, s.noise || 0.15);
        if (!pt) {
          s.points.pop();
          s.samples = s.points.length;
          return;
        }
        let bestIdx = -1, bestDist = 1.0;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.points.splice(bestIdx, 1);
          s.samples = s.points.length;
        }
      },
      resetPoints(s) {
        delete s.points;
        s.dataset = 'moons';
        s.k = 5;
        s.noise = 0.15;
        s.samples = 40;
      },
      findDraggable(s, pt, toPx, mouse) {
        const pts = s.points || this.getDefaultPoints(s.dataset || 'moons', s.samples || 40, s.noise || 0.15);
        if (!pts || !pts.length) return null;
        // In 4-way arena, check distance in model space
        let best = null, bestDist = 0.65;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(pts[i].x - pt.x, pts[i].y - pt.y);
          if (d < bestDist) {
            bestDist = d;
            best = { type: 'point', point: pts[i], index: i };
          }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'point' && handle.point) {
          handle.point.x = Math.max(-4.5, Math.min(4.5, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-4.5, Math.min(4.5, Math.round(pt.y * 100) / 100));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);

        const pts = s.points || this.getDefaultPoints(s.dataset || 'moons', s.samples || 40, s.noise || 0.15);
        s.points = pts;

        const kVal = typeof s.k === 'number' ? s.k : 5;

        // 1. Fit Model 1: Logistic Regression (Linear)
        let w1 = 0, w2 = 0, b = 0;
        const n = pts.length || 1;
        const lr = 0.18;
        for (let step = 0; step < 50; step++) {
          let dw1 = 0, dw2 = 0, db = 0;
          for (const p of pts) {
            const z = w1 * p.x + w2 * p.y + b;
            const pred = 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
            const err = pred - p.label;
            dw1 += (err * p.x) / n;
            dw2 += (err * p.y) / n;
            db += err / n;
          }
          w1 -= lr * dw1;
          w2 -= lr * dw2;
          b -= lr * db;
        }
        const predLogistic = (x, y) => (w1 * x + w2 * y + b >= 0 ? 1 : 0);

        // 2. Fit Model 2: KNN
        const predKNN = (x, y) => {
          if (!pts.length) return 0;
          const dists = pts.map((p) => ({ dist: (p.x - x) ** 2 + (p.y - y) ** 2, label: p.label }));
          dists.sort((a, b) => a.dist - b.dist);
          const topK = dists.slice(0, Math.min(kVal, dists.length));
          let sum = 0;
          for (const d of topK) sum += d.label;
          return sum >= topK.length / 2 ? 1 : 0;
        };

        // 3. Fit Model 3: Non-Linear RBF SVM (Dual RBF kernel classifier)
        const gamma = 0.38;
        const alphas = new Float32Array(pts.length);
        for (let iter = 0; iter < 30; iter++) {
          for (let i = 0; i < pts.length; i++) {
            const pi = pts[i];
            const yi = pi.label === 1 ? 1 : -1;
            let score = 0;
            for (let j = 0; j < pts.length; j++) {
              if (alphas[j] !== 0) {
                const yj = pts[j].label === 1 ? 1 : -1;
                const d2 = (pi.x - pts[j].x) ** 2 + (pi.y - pts[j].y) ** 2;
                score += alphas[j] * yj * Math.exp(-gamma * d2);
              }
            }
            if (yi * score <= 1.0) {
              alphas[i] = Math.min(2.5, alphas[i] + 0.15);
            }
          }
        }
        const predRBF = (x, y) => {
          let score = 0;
          for (let i = 0; i < pts.length; i++) {
            if (alphas[i] !== 0) {
              const yi = pts[i].label === 1 ? 1 : -1;
              const d2 = (x - pts[i].x) ** 2 + (y - pts[i].y) ** 2;
              score += alphas[i] * yi * Math.exp(-gamma * d2);
            }
          }
          return score >= 0 ? 1 : 0;
        };

        // 4. Fit Model 4: Decision Tree (Orthogonal Gini splits)
        function buildTree(subpts, depth) {
          if (!subpts.length || depth >= 3) {
            const c1 = subpts.filter((p) => p.label === 1).length;
            return { leaf: true, label: c1 >= subpts.length - c1 ? 1 : 0 };
          }
          let bestGini = 1.0, bestFeature = 'x', bestThresh = 0;
          for (const feat of ['x', 'y']) {
            for (let i = 0; i < subpts.length; i++) {
              const th = subpts[i][feat];
              const left = subpts.filter((p) => p[feat] <= th);
              const right = subpts.filter((p) => p[feat] > th);
              if (!left.length || !right.length) continue;
              const giniOf = (arr) => {
                const p1 = arr.filter((p) => p.label === 1).length / arr.length;
                return 1 - p1 * p1 - (1 - p1) * (1 - p1);
              };
              const g = (left.length / subpts.length) * giniOf(left) + (right.length / subpts.length) * giniOf(right);
              if (g < bestGini) {
                bestGini = g;
                bestFeature = feat;
                bestThresh = th;
              }
            }
          }
          if (bestGini >= 0.49) {
            const c1 = subpts.filter((p) => p.label === 1).length;
            return { leaf: true, label: c1 >= subpts.length - c1 ? 1 : 0 };
          }
          return {
            leaf: false,
            feature: bestFeature,
            thresh: bestThresh,
            left: buildTree(subpts.filter((p) => p[bestFeature] <= bestThresh), depth + 1),
            right: buildTree(subpts.filter((p) => p[bestFeature] > bestThresh), depth + 1)
          };
        }
        const treeRoot = buildTree(pts, 0);
        function evalTree(node, x, y) {
          if (node.leaf) return node.label;
          const val = node.feature === 'x' ? x : y;
          return val <= node.thresh ? evalTree(node.left, x, y) : evalTree(node.right, x, y);
        }
        const predTree = (x, y) => evalTree(treeRoot, x, y);

        const models = [
          { title: 'Logistic Regression (Linear)', pred: predLogistic, acc: 0, desc: 'Straight hyperlane cut' },
          { title: `KNN (K=${kVal})`, pred: predKNN, acc: 0, desc: 'Localized Voronoi islands' },
          { title: 'SVM (RBF Kernel)', pred: predRBF, acc: 0, desc: 'Smooth curved non-linear contour' },
          { title: 'Decision Tree (Depth 3)', pred: predTree, acc: 0, desc: 'Axis-aligned orthogonal splits' }
        ];

        ctx.fillStyle = c.bg;
        ctx.fillRect(0, 0, w, h);
        const pad = 10;
        const cw = (w - pad * 3) / 2;
        const ch = (h - pad * 3) / 2;

        models.forEach((m, idx) => {
          const ox = pad + (idx % 2) * (cw + pad);
          const oy = pad + Math.floor(idx / 2) * (ch + pad);
          const tx = (x) => ox + ((x + 5) / 10) * cw;
          const ty = (y) => oy + ch - ((y + 5) / 10) * ch;

          // Render decision surface grid
          const step = 6;
          for (let px = 0; px < cw; px += step) {
            for (let py = 0; py < ch; py += step) {
              const wx = ((px + step * 0.5) / cw) * 10 - 5;
              const wy = (1 - (py + step * 0.5) / ch) * 10 - 5;
              const lb = m.pred(wx, wy);
              ctx.fillStyle = lb === 0
                ? (c.dark ? 'rgba(96,165,250,0.18)' : 'rgba(37,99,235,0.15)')
                : (c.dark ? 'rgba(251,191,36,0.20)' : 'rgba(217,119,6,0.16)');
              ctx.fillRect(ox + px, oy + py, step, step);
            }
          }

          // Compute accuracy
          let ok = 0;
          for (const p of pts) {
            if (m.pred(p.x, p.y) === p.label) ok++;
          }
          m.acc = Math.round((ok / Math.max(1, pts.length)) * 100);

          // Sub-panel border
          ctx.strokeStyle = c.axis;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(ox, oy, cw, ch);

          // Sub-panel header pill
          ctx.fillStyle = c.dark ? '#1e293b' : '#f1f5f9';
          ctx.fillRect(ox + 6, oy + 6, Math.min(cw - 12, 230), 22);
          ctx.strokeStyle = c.axis;
          ctx.lineWidth = 1;
          ctx.strokeRect(ox + 6, oy + 6, Math.min(cw - 12, 230), 22);

          ctx.fillStyle = c.ink;
          ctx.font = '600 11px system-ui, sans-serif';
          ctx.fillText(`${m.title} · ${m.acc}%`, ox + 12, oy + 21);

          // Plot points in this quadrant
          for (const p of pts) {
            ctx.fillStyle = p.label === 0 ? c.blue : c.orange;
            ctx.strokeStyle = c.dark ? '#ffffff' : '#000000';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(tx(p.x), ty(p.y), 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        });

        ui.setMetrics([
          { label: 'Dataset', value: s.dataset === 'circles' ? 'Concentric Rings' : s.dataset === 'xor' ? 'XOR Quadrants' : 'Two Moons' },
          { label: 'Logistic Acc', value: `${models[0].acc}%` },
          { label: 'KNN Acc', value: `${models[1].acc}%` },
          { label: 'RBF SVM Acc', value: `${models[2].acc}%` },
          { label: 'Tree Acc', value: `${models[3].acc}%` }
        ]);
      }
    },

    /* 12. The Kernel Trick (3D Lift) */
    'kernel-trick': {
      bounds: { xMin: -3.5, xMax: 3.5, yMin: -3.5, yMax: 3.5 },
      hint: 'Slide 3D Lift to elevate points into 3D · Drag canvas to orbit camera in 3D',
      pointControls: { label: '3D Lift & Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset View' },
      controls: [
        { id: 'lift', label: '3D Lift (z = φ(x,y))', min: 0, max: 1.0, step: 0.05, value: 0.85 },
        { id: 'angle', label: 'Camera Azimuth (θ)', min: -3.14, max: 3.14, step: 0.05, value: 0.50 },
        { id: 'elevation', label: 'Camera Pitch (φ)', min: 0.15, max: 0.95, step: 0.05, value: 0.55 },
        { id: 'kernel', label: 'Feature Map', type: 'select', value: 'poly', options: [['poly', 'Polynomial Lift: z = x² + y²'], ['rbf', 'RBF Lift: z = 1 - exp(-γ r²)']] }
      ],
      breakIt: {
        label: 'Collapse to 2D (Lift = 0)',
        apply: (s) => {
          s.lift = 0;
          s.angle = 0;
          s.elevation = 0.55;
          s.kernel = 'poly';
        },
        note: 'In flat 2D space, no straight hyperplane can separate concentric circles (linear classification fails completely). Lift into 3D to slice cleanly with a flat plane!'
      },
      addPointsBatch(s) {
        s.extraPoints = Math.min(24, (s.extraPoints || 0) + 6);
      },
      onControlChange(s, cid, val) {
        if (cid === 'lift') s.lift = Number(val);
        else if (cid === 'angle') s.angle = Number(val);
        else if (cid === 'elevation') s.elevation = Number(val);
        else if (cid === 'kernel') s.kernel = val;
      },
      addPoint(s) {
        s.extraPoints = Math.min(24, (s.extraPoints || 0) + 6);
      },
      deletePoint(s) {
        s.extraPoints = Math.max(0, (s.extraPoints || 0) - 6);
      },
      resetPoints(s) {
        s.lift = 0.85;
        s.angle = 0.50;
        s.elevation = 0.55;
        s.kernel = 'poly';
        delete s.extraPoints;
      },
      findDraggable(s, pt) {
        return { type: 'camera', startX: pt.x, startY: pt.y, origAngle: s.angle ?? 0.50, origElev: s.elevation ?? 0.55 };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'camera') {
          const dx = pt.x - handle.startX;
          const dy = pt.y - handle.startY;
          s.angle = Math.max(-3.14, Math.min(3.14, handle.origAngle + dx * 0.8));
          s.elevation = Math.max(0.15, Math.min(0.95, handle.origElev + dy * 0.3));
        }
      },
      render(canvas, s, ui) {
        const { seeded, themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        ctx.fillStyle = c.bg;
        ctx.fillRect(0, 0, w, h);

        const lift = typeof s.lift === 'number' ? s.lift : 0.85;
        const angle = typeof s.angle === 'number' ? s.angle : 0.50;
        const elev = typeof s.elevation === 'number' ? s.elevation : 0.55;
        const kernelType = s.kernel || 'poly';

        const totalPoints = 36 + (s.extraPoints || 0);
        const half = Math.floor(totalPoints / 2);
        const rng = seeded(88);

        const pts = [];
        // Inner circle: Class 0 (blue)
        for (let i = 0; i < half; i++) {
          const r = 0.45 + (i / half) * 0.45 + (rng() - 0.5) * 0.15;
          const a = (i / half) * Math.PI * 2 + (rng() - 0.5) * 0.25;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          const r2 = x * x + y * y;
          const z = kernelType === 'poly'
            ? r2 * 0.5 * lift
            : (1 - Math.exp(-0.75 * r2)) * 1.8 * lift;
          pts.push({ x, y, z, r, label: 0 });
        }
        // Outer ring: Class 1 (orange)
        for (let i = 0; i < totalPoints - half; i++) {
          const r = 1.70 + (i / (totalPoints - half)) * 0.60 + (rng() - 0.5) * 0.20;
          const a = (i / (totalPoints - half)) * Math.PI * 2 + (rng() - 0.5) * 0.25;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          const r2 = x * x + y * y;
          const z = kernelType === 'poly'
            ? r2 * 0.5 * lift
            : (1 - Math.exp(-0.75 * r2)) * 1.8 * lift;
          pts.push({ x, y, z, r, label: 1 });
        }

        const cosA = Math.cos(angle), sinA = Math.sin(angle);
        const tilt = elev;

        const project = (x, y, z) => {
          const rx = x * cosA - y * sinA;
          const ry = x * sinA + y * cosA;
          return {
            px: w * 0.50 + rx * (w * 0.16),
            py: h * 0.65 + ry * (h * 0.10) * (1 - elev * 0.35) - z * (h * 0.22) * tilt,
            depth: ry
          };
        };

        // Draw 3D Ground Grid (z = 0)
        ctx.strokeStyle = c.dark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.18)';
        ctx.lineWidth = 1;
        for (let g = -2.6; g <= 2.6; g += 0.65) {
          const p1 = project(g, -2.6, 0);
          const p2 = project(g, 2.6, 0);
          ctx.beginPath(); ctx.moveTo(p1.px, p1.py); ctx.lineTo(p2.px, p2.py); ctx.stroke();
          const q1 = project(-2.6, g, 0);
          const q2 = project(2.6, g, 0);
          ctx.beginPath(); ctx.moveTo(q1.px, q1.py); ctx.lineTo(q2.px, q2.py); ctx.stroke();
        }

        // Draw vertical drop stalks (altitude lines from 3D point down to z=0)
        if (lift > 0.05) {
          ctx.lineWidth = 1.1;
          for (const p of pts) {
            const pBase = project(p.x, p.y, 0);
            const pTop = project(p.x, p.y, p.z);
            ctx.strokeStyle = p.label === 0
              ? (c.dark ? 'rgba(96,165,250,0.35)' : 'rgba(37,99,235,0.30)')
              : (c.dark ? 'rgba(251,191,36,0.35)' : 'rgba(217,119,6,0.30)');
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.moveTo(pBase.px, pBase.py);
            ctx.lineTo(pTop.px, pTop.py);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Slicing Hyperplane at z_cut
        const zCut = kernelType === 'poly' ? 0.75 * lift : 0.95 * lift;
        if (lift > 0.18) {
          const corners = [
            project(-2.7, -2.7, zCut),
            project(2.7, -2.7, zCut),
            project(2.7, 2.7, zCut),
            project(-2.7, 2.7, zCut)
          ];
          ctx.fillStyle = c.dark ? 'rgba(167,139,250,0.18)' : 'rgba(124,58,237,0.14)';
          ctx.strokeStyle = c.purple;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          corners.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Plane center label
          const pCenter = project(0, 0, zCut);
          ctx.fillStyle = c.purple;
          ctx.font = '600 11px system-ui, sans-serif';
          ctx.fillText(`Separating Plane: z = ${zCut.toFixed(2)}`, pCenter.px - 75, pCenter.py - 6);
        }

        // Sort 3D points back-to-front (painter's algorithm)
        const projected = pts.map((p) => ({ ...p, ...project(p.x, p.y, p.z) })).sort((a, b) => a.depth - b.depth);
        for (const p of projected) {
          ctx.fillStyle = p.label === 0 ? c.blue : c.orange;
          ctx.beginPath();
          ctx.arc(p.px, p.py, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = c.dark ? '#ffffff' : '#000000';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        const isSeparable = lift >= 0.35;
        ui.setMetrics([
          { label: 'Feature Space', value: lift < 0.1 ? '2D Flat Space (x, y)' : '3D Lifted Space (x, y, z)' },
          { label: 'Linearly Separable?', value: isSeparable ? '100% Separable' : 'Non-Separable (Nested in 2D)' },
          { label: 'Feature Map', value: kernelType === 'poly' ? 'φ(x) = (x, y, x²+y²)' : 'φ(x) = (x, y, e^(-γr²))' },
          { label: '3D Lift', value: `${(lift * 100).toFixed(0)}%` },
          { label: 'Sample Count', value: `${pts.length} points` }
        ]);
      }
    },

    /* 13. Bagging */
    'bagging': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Adjust number of bootstrap trees to see variance reduction · Drag points to test ensemble stability',
      pointControls: { label: 'Ensemble Data Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset Dataset' },
      controls: [
        { id: 'trees', label: 'Bootstrap Trees (M)', min: 1, max: 21, step: 2, value: 7 },
        { id: 'depth', label: 'Tree Depth', min: 1, max: 4, step: 1, value: 2 },
        { id: 'noise', label: 'Data Noise', min: 0.05, max: 0.45, step: 0.05, value: 0.18 },
        { id: 'samples', label: 'Sample Count', min: 20, max: 60, step: 4, value: 36 }
      ],
      breakIt: {
        label: 'Single Unstable Tree (M=1)',
        apply: (s) => {
          s.trees = 1;
          s.depth = 4;
          s.noise = 0.25;
          delete s.points;
        },
        note: 'With only 1 tree, the decision boundary is boxy, fragile, and hyper-sensitive to individual noisy points. Increase M to smooth into a robust ensemble!'
      },
      getDefaultPoints(samples, noise) {
        const { seeded } = utils();
        const rng = seeded(42);
        const randn = () => {
          let u = 0, v = 0;
          while (u === 0) u = rng();
          while (v === 0) v = rng();
          return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        };
        const n = typeof samples === 'number' && samples > 0 ? samples : 36;
        const sp = typeof noise === 'number' ? noise : 0.18;
        const pts = [];
        const half = Math.floor(n / 2);
        for (let i = 0; i < half; i++) {
          const a = (Math.PI * i) / Math.max(1, half - 1);
          pts.push({
            x: Math.max(-3.5, Math.min(3.5, Math.cos(a) * 2.2 - 0.8 + randn() * 0.4 * sp * 3)),
            y: Math.max(-3.5, Math.min(3.5, Math.sin(a) * 2.2 - 0.3 + randn() * 0.4 * sp * 3)),
            label: 0
          });
          pts.push({
            x: Math.max(-3.5, Math.min(3.5, 1.0 - Math.cos(a) * 2.2 + randn() * 0.4 * sp * 3)),
            y: Math.max(-3.5, Math.min(3.5, 0.4 - Math.sin(a) * 2.2 + randn() * 0.4 * sp * 3)),
            label: 1
          });
        }
        return pts.slice(0, n);
      },
      addPointsBatch(s) {
        s.samples = Math.min(60, (s.samples || 36) + 4);
        s.points = this.getDefaultPoints(s.samples, s.noise || 0.18);
      },
      onControlChange(s, cid, val) {
        if (cid === 'trees') s.trees = Number(val);
        else if (cid === 'depth') s.depth = Number(val);
        else if (cid === 'noise') {
          s.noise = Number(val);
          s.points = this.getDefaultPoints(s.samples || 36, s.noise);
        } else if (cid === 'samples') {
          s.samples = Number(val);
          s.points = this.getDefaultPoints(s.samples, s.noise || 0.18);
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 36, s.noise || 0.18);
        const lbl = s.points.length % 2;
        s.points.push({ x: Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100)), y: Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100)), label: lbl });
        s.samples = s.points.length;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 36, s.noise || 0.18);
        if (!pt) {
          s.points.pop();
          s.samples = s.points.length;
          return;
        }
        let bestIdx = -1, bestDist = 1.0;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.points.splice(bestIdx, 1);
          s.samples = s.points.length;
        }
      },
      resetPoints(s) {
        delete s.points;
        s.trees = 7;
        s.depth = 2;
        s.noise = 0.18;
        s.samples = 36;
      },
      findDraggable(s, pt) {
        const pts = s.points || this.getDefaultPoints(s.samples || 36, s.noise || 0.18);
        if (!pts || !pts.length) return null;
        let best = null, bestDist = 0.6;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(pts[i].x - pt.x, pts[i].y - pt.y);
          if (d < bestDist) { bestDist = d; best = { type: 'point', point: pts[i], index: i }; }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'point' && handle.point) {
          handle.point.x = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
        }
      },
      render(canvas, s, ui) {
        const { seeded, themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);

        const pts = s.points || this.getDefaultPoints(s.samples || 36, s.noise || 0.18);
        s.points = pts;

        const numTrees = typeof s.trees === 'number' ? s.trees : 7;
        const maxDepth = typeof s.depth === 'number' ? s.depth : 2;

        // Build M bootstrap decision trees
        const trees = [];
        for (let t = 0; t < numTrees; t++) {
          const rng = seeded(101 + t * 43);
          // Draw N samples with replacement (Bootstrap)
          const boot = [];
          for (let i = 0; i < pts.length; i++) {
            const idx = Math.floor(rng() * pts.length);
            boot.push(pts[idx]);
          }

          function fitTree(sub, depth) {
            if (!sub.length || depth >= maxDepth) {
              const c1 = sub.filter((p) => p.label === 1).length;
              return { leaf: true, prob: sub.length ? c1 / sub.length : 0.5 };
            }
            let bestG = 1.0, bestFeat = 'x', bestTh = 0;
            for (const feat of ['x', 'y']) {
              for (let i = 0; i < sub.length; i++) {
                const th = sub[i][feat];
                const left = sub.filter((p) => p[feat] <= th);
                const right = sub.filter((p) => p[feat] > th);
                if (!left.length || !right.length) continue;
                const giniOf = (arr) => {
                  const p1 = arr.filter((p) => p.label === 1).length / arr.length;
                  return 1 - p1 * p1 - (1 - p1) * (1 - p1);
                };
                const g = (left.length / sub.length) * giniOf(left) + (right.length / sub.length) * giniOf(right);
                if (g < bestG) { bestG = g; bestFeat = feat; bestTh = th; }
              }
            }
            if (bestG >= 0.49) {
              const c1 = sub.filter((p) => p.label === 1).length;
              return { leaf: true, prob: c1 / sub.length };
            }
            return {
              leaf: false,
              feat: bestFeat,
              th: bestTh,
              left: fitTree(sub.filter((p) => p[bestFeat] <= bestTh), depth + 1),
              right: fitTree(sub.filter((p) => p[bestFeat] > bestTh), depth + 1)
            };
          }
          trees.push(fitTree(boot, 0));
        }

        function evalNode(node, x, y) {
          if (node.leaf) return node.prob;
          const val = node.feat === 'x' ? x : y;
          return val <= node.th ? evalNode(node.left, x, y) : evalNode(node.right, x, y);
        }

        const predictProb = (x, y) => {
          let sum = 0;
          for (let i = 0; i < trees.length; i++) sum += evalNode(trees[i], x, y);
          return sum / trees.length;
        };

        // Render decision boundary surface
        const step = 8;
        for (let px = 0; px < w; px += step) {
          for (let py = 0; py < h; py += step) {
            const wx = ((px + step * 0.5) / w) * 8 - 4;
            const wy = (1 - (py + step * 0.5) / h) * 8 - 4;
            const prob = predictProb(wx, wy);
            ctx.fillStyle = prob >= 0.5
              ? (c.dark ? `rgba(251,191,36,${0.10 + (prob - 0.5) * 0.40})` : `rgba(217,119,6,${0.08 + (prob - 0.5) * 0.35})`)
              : (c.dark ? `rgba(96,165,250,${0.10 + (0.5 - prob) * 0.40})` : `rgba(37,99,235,${0.08 + (0.5 - prob) * 0.35})`);
            ctx.fillRect(px, py, step, step);
          }
        }

        let ok = 0;
        for (const p of pts) {
          const pr = predictProb(p.x, p.y);
          const predLbl = pr >= 0.5 ? 1 : 0;
          if (predLbl === p.label) ok++;
          ctx.fillStyle = p.label === 0 ? c.blue : c.orange;
          ctx.beginPath();
          ctx.arc(((p.x + 4) / 8) * w, h - ((p.y + 4) / 8) * h, 4.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = c.dark ? '#ffffff' : '#000000';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        const acc = Math.round((ok / Math.max(1, pts.length)) * 100);
        ui.setMetrics([
          { label: 'Bagged Trees', value: `${numTrees} trees` },
          { label: 'Tree Depth', value: `Depth ${maxDepth}` },
          { label: 'Ensemble Accuracy', value: `${acc}%` },
          { label: 'Variance Effect', value: numTrees === 1 ? 'High Variance (Boxy)' : 'Smoothed (Averaged)' },
          { label: 'Dataset Size', value: `${pts.length} points` }
        ]);
      }
    },

    /* 14. AdaBoost */
    'adaboost': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Watch point sizes inflate when misclassified · Stumps chain sequentially to correct mistakes',
      pointControls: { label: 'Boosting Dataset', addBatchLabel: '+ Add Points', resetLabel: 'Reset Stumps' },
      controls: [
        { id: 'rounds', label: 'Boosting Rounds (T)', min: 1, max: 15, step: 1, value: 6 },
        { id: 'noise', label: 'Injected Outliers', min: 0, max: 8, step: 1, value: 0 },
        { id: 'samples', label: 'Points Count', min: 20, max: 50, step: 4, value: 28 }
      ],
      breakIt: {
        label: 'Inject 5 Flipped Outliers',
        apply: (s) => {
          s.rounds = 10;
          s.noise = 5;
          delete s.points;
        },
        note: 'Exponential loss heavily inflates sample weights on corrupted outlier labels, pulling subsequent stumps toward noise!'
      },
      getDefaultPoints(samples, noiseCount) {
        const { seeded } = utils();
        const rng = seeded(55);
        const n = typeof samples === 'number' && samples > 0 ? samples : 28;
        const pts = [];
        const half = Math.floor(n / 2);
        for (let i = 0; i < n; i++) {
          const cls = i < half ? -1 : 1;
          const x = cls === -1 ? -1.6 + (rng() - 0.5) * 3.4 : 1.6 + (rng() - 0.5) * 3.4;
          const y = (rng() - 0.5) * 5.6;
          pts.push({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, yTrue: cls, noisy: false });
        }
        const nc = typeof noiseCount === 'number' ? noiseCount : 0;
        for (let i = 0; i < nc; i++) {
          const idx = (i * 5 + 2) % pts.length;
          pts[idx].yTrue *= -1;
          pts[idx].noisy = true;
        }
        return pts;
      },
      addPointsBatch(s) {
        s.samples = Math.min(50, (s.samples || 28) + 4);
        s.points = this.getDefaultPoints(s.samples, s.noise || 0);
      },
      onControlChange(s, cid, val) {
        if (cid === 'rounds') s.rounds = Number(val);
        else if (cid === 'noise') {
          s.noise = Number(val);
          s.points = this.getDefaultPoints(s.samples || 28, s.noise);
        } else if (cid === 'samples') {
          s.samples = Number(val);
          s.points = this.getDefaultPoints(s.samples, s.noise || 0);
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 28, s.noise || 0);
        const cls = s.points.length % 2 === 0 ? -1 : 1;
        s.points.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100, yTrue: cls, noisy: false });
        s.samples = s.points.length;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 28, s.noise || 0);
        if (!pt) {
          s.points.pop();
          s.samples = s.points.length;
          return;
        }
        let bestIdx = -1, bestDist = 1.0;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.points.splice(bestIdx, 1);
          s.samples = s.points.length;
        }
      },
      resetPoints(s) {
        delete s.points;
        s.rounds = 6;
        s.noise = 0;
        s.samples = 28;
      },
      findDraggable(s, pt) {
        const pts = s.points || this.getDefaultPoints(s.samples || 28, s.noise || 0);
        if (!pts || !pts.length) return null;
        let best = null, bestDist = 0.6;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(pts[i].x - pt.x, pts[i].y - pt.y);
          if (d < bestDist) { bestDist = d; best = { type: 'point', point: pts[i], index: i }; }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'point' && handle.point) {
          handle.point.x = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas, drawAxes } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4, 4, -4, 4, c);

        const pts = s.points || this.getDefaultPoints(s.samples || 28, s.noise || 0);
        s.points = pts;

        const numRounds = typeof s.rounds === 'number' ? s.rounds : 6;

        // Train AdaBoost decision stumps
        let weights = new Array(pts.length).fill(1 / Math.max(1, pts.length));
        const stumps = [];
        for (let r = 0; r < numRounds; r++) {
          let best = { err: Infinity, axis: 'x', thr: 0, pol: 1 };
          for (const axis of ['x', 'y']) {
            for (let thr = -3.4; thr <= 3.4; thr += 0.35) {
              for (const pol of [1, -1]) {
                let err = 0;
                for (let i = 0; i < pts.length; i++) {
                  const p = (pts[i][axis] >= thr ? 1 : -1) * pol;
                  if (p !== pts[i].yTrue) err += weights[i];
                }
                if (err < best.err) best = { err, axis, thr, pol };
              }
            }
          }
          const e = Math.max(1e-4, Math.min(0.499, best.err));
          const alpha = 0.5 * Math.log((1 - e) / e);
          stumps.push({ ...best, alpha });
          let sum = 0;
          for (let i = 0; i < pts.length; i++) {
            const p = (pts[i][best.axis] >= best.thr ? 1 : -1) * best.pol;
            weights[i] *= Math.exp(-alpha * pts[i].yTrue * p);
            sum += weights[i];
          }
          weights = weights.map((v) => v / (sum || 1));
        }

        const pred = (x, y) => {
          let sc = 0;
          for (const st of stumps) {
            sc += st.alpha * (((st.axis === 'x' ? x : y) >= st.thr ? 1 : -1) * st.pol);
          }
          return sc >= 0 ? 1 : -1;
        };

        const step = 8;
        for (let px = 0; px < w; px += step) {
          for (let py = 0; py < h; py += step) {
            const wx = -4 + ((px + step * 0.5) / w) * 8;
            const wy = 4 - ((py + step * 0.5) / h) * 8;
            const p = pred(wx, wy);
            ctx.fillStyle = p === 1
              ? (c.dark ? 'rgba(251,191,36,0.18)' : 'rgba(217,119,6,0.14)')
              : (c.dark ? 'rgba(96,165,250,0.18)' : 'rgba(37,99,235,0.14)');
            ctx.fillRect(px, py, step, step);
          }
        }

        let ok = 0;
        const maxW = Math.max(...weights, 1e-4);
        pts.forEach((p, i) => {
          if (pred(p.x, p.y) === p.yTrue) ok++;
          const rad = 3.5 + (weights[i] / maxW) * 9.5;
          ctx.fillStyle = p.yTrue === 1 ? c.orange : c.blue;
          ctx.beginPath();
          ctx.arc(tx(p.x), ty(p.y), rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = p.noisy ? c.red : (c.dark ? '#ffffff' : '#000000');
          ctx.lineWidth = p.noisy ? 2.4 : 1.2;
          ctx.stroke();
        });

        const acc = Math.round((ok / Math.max(1, pts.length)) * 100);
        ui.setMetrics([
          { label: 'Stumps Chained', value: `${stumps.length} rounds` },
          { label: 'Ensemble Accuracy', value: `${acc}%` },
          { label: 'Max Point Weight', value: `${(maxW * 100).toFixed(1)}%` },
          { label: 'Injected Outliers', value: `${s.noise || 0}` }
        ]);
      }
    },

    /* 15. DBSCAN */
    'dbscan': {
      bounds: { xMin: -4.5, xMax: 4.5, yMin: -4.5, yMax: 4.5 },
      hint: 'Adjust Epsilon and MinPts · Drag any point to see its status flip between Noise, Border, and Core live',
      pointControls: { label: 'Density Points', addBatchLabel: '+ Add Noise', resetLabel: 'Reset Clusters' },
      controls: [
        { id: 'eps', label: 'Epsilon Radius (ε)', min: 0.4, max: 2.2, step: 0.1, value: 0.95 },
        { id: 'minPts', label: 'MinPts Threshold', min: 2, max: 8, step: 1, value: 4 },
        { id: 'samples', label: 'Point Count', min: 30, max: 80, step: 6, value: 52 }
      ],
      breakIt: {
        label: 'Tiny ε = 0.35 (All Noise)',
        apply: (s) => {
          s.eps = 0.35;
          s.minPts = 5;
          delete s.points;
        },
        note: 'When epsilon is smaller than inter-point distance, no point reaches MinPts density. Every point is flagged as isolated noise!'
      },
      getDefaultPoints(samples) {
        const { seeded } = utils();
        const rng = seeded(88);
        const n = typeof samples === 'number' && samples > 0 ? samples : 52;
        const pts = [];
        const half = Math.floor((n - 4) / 2);
        for (let i = 0; i < half; i++) {
          const a = (i / Math.max(1, half - 1)) * Math.PI;
          pts.push({ x: Math.cos(a) * 2.2 - 0.8 + (rng() - 0.5) * 0.35, y: Math.sin(a) * 2.0 - 0.2 + (rng() - 0.5) * 0.35 });
          pts.push({ x: Math.cos(a) * 2.2 + 1.0 + (rng() - 0.5) * 0.35, y: -Math.sin(a) * 2.0 + 0.6 + (rng() - 0.5) * 0.35 });
        }
        // Add 4 isolated noise points
        pts.push({ x: -3.6, y: -3.2 }, { x: 3.7, y: 3.4 }, { x: -3.4, y: 3.5 }, { x: 3.5, y: -3.4 });
        return pts.slice(0, n);
      },
      addPointsBatch(s) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 52);
        // Add 3 random scattered noise points
        const { seeded } = utils();
        const rng = seeded(Date.now() % 1000);
        for (let i = 0; i < 3; i++) {
          s.points.push({ x: -3.8 + rng() * 7.6, y: -3.8 + rng() * 7.6 });
        }
        s.samples = s.points.length;
      },
      onControlChange(s, cid, val) {
        if (cid === 'eps') s.eps = Number(val);
        else if (cid === 'minPts') s.minPts = Number(val);
        else if (cid === 'samples') {
          s.samples = Number(val);
          s.points = this.getDefaultPoints(s.samples);
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 52);
        s.points.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100 });
        s.samples = s.points.length;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 52);
        if (!pt) {
          s.points.pop();
          s.samples = s.points.length;
          return;
        }
        let bestIdx = -1, bestDist = 1.0;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.points.splice(bestIdx, 1);
          s.samples = s.points.length;
        }
      },
      resetPoints(s) {
        delete s.points;
        s.eps = 0.95;
        s.minPts = 4;
        s.samples = 52;
      },
      findDraggable(s, pt) {
        const pts = s.points || this.getDefaultPoints(s.samples || 52);
        if (!pts || !pts.length) return null;
        let best = null, bestDist = 0.65;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(pts[i].x - pt.x, pts[i].y - pt.y);
          if (d < bestDist) { bestDist = d; best = { type: 'point', point: pts[i], index: i }; }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'point' && handle.point) {
          handle.point.x = Math.max(-4.2, Math.min(4.2, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-4.2, Math.min(4.2, Math.round(pt.y * 100) / 100));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas, drawAxes } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4.5, 4.5, -4.5, 4.5, c);

        const pts = s.points || this.getDefaultPoints(s.samples || 52);
        s.points = pts;

        const eps = typeof s.eps === 'number' ? s.eps : 0.95;
        const minPts = typeof s.minPts === 'number' ? s.minPts : 4;

        const labels = new Array(pts.length).fill(-2); // -2 unvisited, -1 noise
        const neighbors = (idx) => {
          const out = [];
          for (let j = 0; j < pts.length; j++) {
            if (Math.hypot(pts[idx].x - pts[j].x, pts[idx].y - pts[j].y) <= eps) out.push(j);
          }
          return out;
        };

        let cid = 0;
        const isCore = new Array(pts.length).fill(false);
        for (let i = 0; i < pts.length; i++) {
          if (labels[i] !== -2) continue;
          const nb = neighbors(i);
          if (nb.length < minPts) {
            labels[i] = -1;
            continue;
          }
          isCore[i] = true;
          labels[i] = cid;
          const q = [...nb];
          while (q.length) {
            const j = q.shift();
            if (labels[j] === -1) labels[j] = cid;
            if (labels[j] !== -2) continue;
            labels[j] = cid;
            const nb2 = neighbors(j);
            if (nb2.length >= minPts) {
              isCore[j] = true;
              q.push(...nb2);
            }
          }
          cid++;
        }

        const palette = [c.blue, c.orange, c.green, c.purple, c.sky, c.red];
        let noiseCount = 0;
        let coreCount = 0;
        pts.forEach((p, i) => {
          const lb = labels[i];
          if (lb === -1) {
            noiseCount++;
            ctx.strokeStyle = c.red;
            ctx.lineWidth = 2.2;
            const px = tx(p.x), py = ty(p.y);
            ctx.beginPath(); ctx.moveTo(px - 5, py - 5); ctx.lineTo(px + 5, py + 5); ctx.moveTo(px + 5, py - 5); ctx.lineTo(px - 5, py + 5); ctx.stroke();
          } else {
            if (isCore[i]) coreCount++;
            ctx.fillStyle = palette[lb % palette.length];
            ctx.beginPath();
            ctx.arc(tx(p.x), ty(p.y), isCore[i] ? 5.5 : 4.0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = isCore[i] ? (c.dark ? '#ffffff' : '#000000') : 'rgba(0,0,0,0.3)';
            ctx.lineWidth = isCore[i] ? 1.4 : 1.0;
            ctx.stroke();
          }
        });

        // Epsilon radius halo around first core point
        const firstCore = isCore.indexOf(true);
        if (firstCore >= 0) {
          ctx.strokeStyle = c.purple;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.ellipse(tx(pts[firstCore].x), ty(pts[firstCore].y), (eps / 9) * w, (eps / 9) * h, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ui.setMetrics([
          { label: 'Clusters Found', value: `${cid} clusters` },
          { label: 'Core Points (●)', value: String(coreCount) },
          { label: 'Noise Points (×)', value: String(noiseCount) },
          { label: 'Epsilon (ε)', value: eps.toFixed(2) },
          { label: 'MinPts', value: String(minPts) }
        ]);
      }
    },

    /* 16. t-SNE */
    't-sne': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Adjust perplexity to balance local neighbor preservation vs global clustering · Progress slider unwinds embedding',
      pointControls: { label: 'Manifold View', addBatchLabel: '+ Add Cluster', resetLabel: 'Reset View' },
      controls: [
        { id: 'perp', label: 'Perplexity', min: 3, max: 45, step: 2, value: 20 },
        { id: 'iter', label: 'Embedding Progress', min: 0, max: 100, step: 5, value: 85 }
      ],
      breakIt: {
        label: 'Perplexity = 3 (Fragmented)',
        apply: (s) => {
          s.perp = 3;
          s.iter = 100;
        },
        note: 'Very low perplexity forces t-SNE to preserve only immediate nearest neighbors, shattering cohesive clusters into disconnected tiny pairs!'
      },
      addPointsBatch(s) {
        s.extraClusters = Math.min(2, (s.extraClusters || 0) + 1);
      },
      onControlChange(s, cid, val) {
        if (cid === 'perp') s.perp = Number(val);
        else if (cid === 'iter') s.iter = Number(val);
      },
      addPoint(s) {
        s.extraClusters = Math.min(2, (s.extraClusters || 0) + 1);
      },
      deletePoint(s) {
        s.extraClusters = Math.max(0, (s.extraClusters || 0) - 1);
      },
      resetPoints(s) {
        s.perp = 20;
        s.iter = 85;
        delete s.extraClusters;
      },
      findDraggable(s, pt) {
        return { type: 'view', startX: pt.x, startY: pt.y };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'view') {
          s.iter = Math.max(0, Math.min(100, Math.round(((pt.x + 4) / 8) * 100)));
        }
      },
      render(canvas, s, ui) {
        const { seeded, themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        ctx.fillStyle = c.bg;
        ctx.fillRect(0, 0, w, h);

        const rng = seeded(303);
        const centers = [[-2.2, 1.8], [2.2, 1.6], [-1.9, -1.9], [2.1, -1.7], [0.0, 2.5], [0.0, -2.5]];
        const colors = [c.blue, c.orange, c.green, c.purple, c.sky, c.red];
        const numClusters = 4 + (s.extraClusters || 0);

        const t = (s.iter || 85) / 100;
        const perp = typeof s.perp === 'number' ? s.perp : 20;
        const frag = perp < 8 ? (8 - perp) * 0.28 : 0;
        const spread = perp > 35 ? 0.95 : 0.42;

        let totalPts = 0;
        for (let k = 0; k < numClusters; k++) {
          for (let i = 0; i < 16; i++) {
            totalPts++;
            const x0 = (rng() - 0.5) * 4.2;
            const y0 = (rng() - 0.5) * 4.2;
            const subOffsetX = frag ? ((i % 3) - 1) * frag * 1.5 : 0;
            const subOffsetY = frag ? ((i % 2) - 0.5) * frag * 1.5 : 0;
            const x1 = centers[k][0] + subOffsetX + (rng() - 0.5) * spread * 2;
            const y1 = centers[k][1] + subOffsetY + (rng() - 0.5) * spread * 2;
            const x = x0 * (1 - t) + x1 * t;
            const y = y0 * (1 - t) + y1 * t;
            const px = ((x + 4) / 8) * w;
            const py = h - ((y + 4) / 8) * h;
            ctx.fillStyle = colors[k % colors.length];
            ctx.beginPath();
            ctx.arc(px, py, 4.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = c.dark ? '#ffffff' : '#000000';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ui.setMetrics([
          { label: 'Perplexity', value: String(perp) },
          { label: 'Structure Regime', value: perp < 8 ? 'Over-fragmented (Islands)' : perp > 35 ? 'Global / Merged' : 'Balanced Local Manifold' },
          { label: 'Progress', value: `${s.iter || 85}%` },
          { label: 'Embedded Points', value: `${totalPts} points` }
        ]);
      }
    },

    /* 17. The Perceptron */
    'perceptron': {
      bounds: { xMin: -0.5, xMax: 1.5, yMin: -0.5, yMax: 1.5 },
      hint: 'Adjust weights w₁, w₂ and bias b · Add samples or drag points to test the linear decision boundary',
      pointControls: { label: 'Perceptron Points', addBatchLabel: '+ Add Sample', resetLabel: 'Reset Gate' },
      controls: [
        { id: 'gate', label: 'Logic Gate', type: 'select', value: 'and', options: [['and', 'AND Gate'], ['or', 'OR Gate'], ['xor', 'XOR Gate']] },
        { id: 'w1', label: 'Weight w₁', min: -2, max: 2, step: 0.1, value: 1.0 },
        { id: 'w2', label: 'Weight w₂', min: -2, max: 2, step: 0.1, value: 1.0 },
        { id: 'b', label: 'Bias (b)', min: -2.5, max: 2.5, step: 0.1, value: -1.4 }
      ],
      breakIt: {
        label: 'Test XOR Gate',
        apply: (s) => {
          s.gate = 'xor';
          delete s.customPoints;
        },
        note: 'Minsky–Papert barrier: no single straight line can separate (0,1) and (1,0) from (0,0) and (1,1). You need a hidden layer!'
      },
      addPointsBatch(s) {
        if (!s.customPoints) s.customPoints = [];
        const { seeded } = utils();
        const rng = seeded(Date.now() % 1000);
        for (let i = 0; i < 2; i++) {
          const x = Math.round(rng() * 100) / 100;
          const y = Math.round(rng() * 100) / 100;
          const target = (x + y > 1.0) ? 1 : 0;
          s.customPoints.push({ x, y, target });
        }
      },
      addPoint(s, pt) {
        if (!s.customPoints) s.customPoints = [];
        const target = (pt.x + pt.y > 1.0) ? 1 : 0;
        s.customPoints.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100, target });
      },
      deletePoint(s, pt) {
        if (!s.customPoints || !s.customPoints.length) return;
        if (!pt) {
          s.customPoints.pop();
          return;
        }
        let bestIdx = -1, bestDist = 0.5;
        for (let i = 0; i < s.customPoints.length; i++) {
          const d = Math.hypot(s.customPoints[i].x - pt.x, s.customPoints[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) s.customPoints.splice(bestIdx, 1);
      },
      resetPoints(s) {
        delete s.customPoints;
        s.gate = 'and';
        s.w1 = 1.0;
        s.w2 = 1.0;
        s.b = -1.4;
      },
      findDraggable(s, pt) {
        if (s.customPoints && s.customPoints.length) {
          for (let i = 0; i < s.customPoints.length; i++) {
            if (Math.hypot(s.customPoints[i].x - pt.x, s.customPoints[i].y - pt.y) < 0.25) {
              return { type: 'custom', point: s.customPoints[i] };
            }
          }
        }
        return { type: 'weight', startX: pt.x, startY: pt.y, origW1: s.w1, origW2: s.w2 };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'custom' && handle.point) {
          handle.point.x = Math.max(-0.4, Math.min(1.4, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-0.4, Math.min(1.4, Math.round(pt.y * 100) / 100));
        } else if (handle.type === 'weight') {
          const dx = pt.x - handle.startX;
          const dy = pt.y - handle.startY;
          s.w1 = Math.max(-2, Math.min(2, Math.round((handle.origW1 + dx * 1.5) * 10) / 10));
          s.w2 = Math.max(-2, Math.min(2, Math.round((handle.origW2 + dy * 1.5) * 10) / 10));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas, drawAxes } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -0.5, 1.5, -0.5, 1.5, c);
        const gates = {
          and: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]],
          or: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]],
          xor: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]
        };
        const data = [...(gates[s.gate] || gates.and)];
        if (s.customPoints && s.customPoints.length) {
          s.customPoints.forEach((p) => data.push([p.x, p.y, p.target]));
        }

        const step = 10;
        for (let px = 0; px < w; px += step) {
          for (let py = 0; py < h; py += step) {
            const x = -0.5 + ((px + step * 0.5) / w) * 2;
            const y = 1.5 - ((py + step * 0.5) / h) * 2;
            const fire = s.w1 * x + s.w2 * y + s.b >= 0;
            ctx.fillStyle = fire ? 'rgba(230,159,0,0.16)' : 'rgba(0,114,178,0.14)';
            ctx.fillRect(px, py, step, step);
          }
        }
        if (Math.abs(s.w2) > 1e-4) {
          ctx.strokeStyle = c.purple; ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(tx(-0.5), ty((-s.b - s.w1 * -0.5) / s.w2));
          ctx.lineTo(tx(1.5), ty((-s.b - s.w1 * 1.5) / s.w2));
          ctx.stroke();
        }
        let ok = 0;
        for (const [x, y, target] of data) {
          const pred = s.w1 * x + s.w2 * y + s.b >= 0 ? 1 : 0;
          if (pred === target) ok++;
          ctx.fillStyle = target === 1 ? c.orange : c.blue;
          ctx.beginPath(); ctx.arc(tx(x), ty(y), 9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = pred === target ? c.green : c.red;
          ctx.lineWidth = 2.6; ctx.stroke();
        }
        ui.setMetrics([
          { label: 'Gate', value: s.gate.toUpperCase() },
          { label: 'Correct', value: `${ok} / ${data.length}` },
          { label: 'Linearly Separable?', value: s.gate === 'xor' && (!s.customPoints || !s.customPoints.length) ? 'No' : ok === data.length ? 'Yes' : 'Partial' },
          { label: 'Boundary Equation', value: `${s.w1.toFixed(1)}x₁ + ${s.w2.toFixed(1)}x₂ + ${s.b.toFixed(1)} = 0` }
        ]);
      }
    },

    /* 18. Activation Functions */
    'activation-functions': {
      bounds: { xMin: -8, xMax: 8, yMin: -2, yMax: 3 },
      hint: 'Select activation function · Drag probe x along canvas to inspect live derivative magnitudes',
      pointControls: { label: 'Probe & Samples', addBatchLabel: '+ Random Probe', resetLabel: 'Reset Probe' },
      controls: [
        { id: 'fn', label: 'Activation', type: 'select', value: 'sigmoid', options: [['sigmoid', 'Sigmoid'], ['tanh', 'Tanh'], ['relu', 'ReLU'], ['leaky', 'Leaky ReLU'], ['gelu', 'GELU']] },
        { id: 'x', label: 'Input Probe (x)', min: -8, max: 8, step: 0.2, value: 0.8 }
      ],
      breakIt: {
        label: 'Saturate Sigmoid at x = 7.5',
        apply: (s) => { s.fn = 'sigmoid'; s.x = 7.5; },
        note: 'Vanishing gradient! At x = 7.5, the sigmoid derivative drops to ~0.0006, freezing weight updates.'
      },
      addPointsBatch(s) {
        s.x = Math.round((-6 + Math.random() * 12) * 10) / 10;
      },
      addPoint(s, pt) {
        s.x = Math.max(-8, Math.min(8, Math.round(pt.x * 10) / 10));
      },
      deletePoint(s) {
        s.x = 0.0;
      },
      resetPoints(s) {
        s.fn = 'sigmoid';
        s.x = 0.8;
      },
      findDraggable(s, pt) {
        return { type: 'probe', startX: pt.x };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'probe') {
          s.x = Math.max(-8, Math.min(8, Math.round(pt.x * 10) / 10));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas, drawAxes } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -8, 8, -2, 3, c);
        const fns = {
          sigmoid: (x) => 1 / (1 + Math.exp(-x)),
          tanh: (x) => Math.tanh(x),
          relu: (x) => Math.max(0, x),
          leaky: (x) => (x >= 0 ? x : 0.1 * x),
          gelu: (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x * x * x)))
        };
        const f = fns[s.fn] || fns.sigmoid;
        const df = (x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;

        // Draw f(x)
        ctx.strokeStyle = c.blue; ctx.lineWidth = 2.6; ctx.beginPath();
        for (let px = 0; px <= w; px += 3) {
          const x = -8 + (16 * px) / w;
          const y = Math.max(-3, Math.min(4, f(x)));
          px === 0 ? ctx.moveTo(px, ty(y)) : ctx.lineTo(px, ty(y));
        }
        ctx.stroke();

        // Draw f'(x)
        ctx.strokeStyle = c.orange; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.beginPath();
        for (let px = 0; px <= w; px += 3) {
          const x = -8 + (16 * px) / w;
          const y = df(x);
          px === 0 ? ctx.moveTo(px, ty(y)) : ctx.lineTo(px, ty(y));
        }
        ctx.stroke(); ctx.setLineDash([]);

        // Probe line
        const fx = f(s.x), gx = df(s.x);
        ctx.strokeStyle = c.purple; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(tx(s.x), 0); ctx.lineTo(tx(s.x), h); ctx.stroke();
        ctx.fillStyle = c.blue; ctx.beginPath(); ctx.arc(tx(s.x), ty(fx), 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.orange; ctx.beginPath(); ctx.arc(tx(s.x), ty(gx), 5.5, 0, Math.PI * 2); ctx.fill();

        ui.setMetrics([
          { label: 'Input x', value: s.x.toFixed(1) },
          { label: 'Output f(x) (Blue)', value: fx.toFixed(4) },
          { label: "Derivative f'(x) (Orange)", value: gx.toFixed(4) },
          { label: 'Saturation Status', value: Math.abs(gx) < 0.05 ? 'Vanishing Gradient (Frozen)' : 'Active Gradient' }
        ]);
      }
    },

    /* 19. Backpropagation */
    'backpropagation': {
      bounds: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
      hint: 'Adjust input and weights · Drag nodes to perturb signals · Stack sigmoid layers to observe vanishing gradients',
      pointControls: { label: 'Layer Parameters', addBatchLabel: '+ Perturb Weights', resetLabel: 'Reset Network' },
      controls: [
        { id: 'x', label: 'Input x', min: -3, max: 3, step: 0.2, value: 1.2 },
        { id: 'w1', label: 'Weight w₁', min: -3, max: 3, step: 0.2, value: 0.8 },
        { id: 'w2', label: 'Weight w₂', min: -3, max: 3, step: 0.2, value: 1.0 },
        { id: 'layers', label: 'Sigmoid Depth', min: 1, max: 6, step: 1, value: 2 }
      ],
      breakIt: {
        label: 'Stack 6 Sigmoid Layers',
        apply: (s) => { s.layers = 6; s.x = 2.4; s.w1 = 2.0; },
        note: 'Multiplying 6 sigmoid derivatives (< 0.25 each) shrinks the early-layer gradient to near zero.'
      },
      addPointsBatch(s) {
        s.w1 = Math.round((s.w1 + 0.3) * 10) / 10;
        s.w2 = Math.round((s.w2 - 0.2) * 10) / 10;
      },
      addPoint(s, pt) {
        if (pt && typeof pt.x === 'number') {
          s.x = Math.max(-3, Math.min(3, Math.round(pt.x * 10) / 10));
        } else {
          s.x = Math.round((s.x + 0.4) * 10) / 10;
        }
      },
      deletePoint(s) {
        s.x = 0.5;
      },
      resetPoints(s) {
        s.x = 1.2;
        s.w1 = 0.8;
        s.w2 = 1.0;
        s.layers = 2;
      },
      findDraggable(s, pt) {
        return { type: 'param', startX: pt.x, startY: pt.y, origX: s.x, origW1: s.w1 };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'param') {
          const dx = pt.x - handle.startX;
          s.x = Math.max(-3, Math.min(3, Math.round((handle.origX + dx * 0.8) * 10) / 10));
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);

        const sig = (v) => 1 / (1 + Math.exp(-v));
        const acts = [s.x];
        for (let l = 0; l < s.layers; l++) {
          const wt = l === 0 ? s.w1 : s.w2;
          acts.push(sig(acts[acts.length - 1] * wt));
        }
        const target = 0.9;
        const yhat = acts[acts.length - 1];
        const loss = 0.5 * Math.pow(yhat - target, 2);
        const grads = new Array(acts.length).fill(0);
        grads[grads.length - 1] = yhat - target;
        for (let l = s.layers - 1; l >= 0; l--) {
          const aOut = acts[l + 1];
          const wt = l === 0 ? s.w1 : s.w2;
          grads[l] = grads[l + 1] * aOut * (1 - aOut) * wt;
        }

        const nNodes = acts.length;
        const padX = 56;
        const xs = acts.map((_, i) => padX + (i / Math.max(1, nNodes - 1)) * (w - padX * 2));
        const cy = h * 0.5;

        for (let i = 0; i < nNodes - 1; i++) {
          const gMag = Math.min(1, Math.abs(grads[i + 1]) * 4);
          ctx.strokeStyle = c.blue; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(xs[i], cy - 10); ctx.lineTo(xs[i + 1], cy - 10); ctx.stroke();
          ctx.strokeStyle = c.red; ctx.lineWidth = 1.2 + gMag * 3.5;
          ctx.beginPath(); ctx.moveTo(xs[i + 1], cy + 12); ctx.lineTo(xs[i], cy + 12); ctx.stroke();
        }
        acts.forEach((a, i) => {
          ctx.fillStyle = i === 0 ? c.blue : i === nNodes - 1 ? c.green : c.purple;
          ctx.beginPath(); ctx.arc(xs[i], cy, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = '700 11px monospace'; ctx.textAlign = 'center';
          ctx.fillText(a.toFixed(2), xs[i], cy + 4);
          ctx.fillStyle = c.text; ctx.font = '600 11px system-ui, sans-serif';
          ctx.fillText(i === 0 ? 'Input' : i === nNodes - 1 ? 'Output' : `Layer ${i}`, xs[i], cy - 34);
          ctx.fillStyle = c.red; ctx.font = '600 10.5px monospace';
          ctx.fillText(`∇=${grads[i].toFixed(4)}`, xs[i], cy + 40);
        });
        ctx.textAlign = 'left';

        ui.setMetrics([
          { label: 'Prediction ŷ', value: yhat.toFixed(3) },
          { label: 'Loss (target 0.9)', value: loss.toFixed(4) },
          { label: 'First-Layer Grad |∇|', value: Math.abs(grads[0]).toFixed(5) },
          { label: 'Gradient Status', value: Math.abs(grads[0]) < 1e-4 ? 'Vanished (Frozen Updates)' : 'Healthy Gradient Flow' }
        ]);
      }
    },

    /* 20. Attention Mechanism */
    'attention': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Select or drag over query tokens · Adjust softmax temperature to see attention distribution sharpen or disperse',
      pointControls: { label: 'Attention Tokens', addBatchLabel: '+ Shift Query', resetLabel: 'Reset Attention' },
      controls: [
        { id: 'queryIdx', label: 'Query Token', type: 'select', value: '5', options: [['0', 'The'], ['1', 'animal'], ['2', 'crossed'], ['3', 'the'], ['4', 'street'], ['5', 'it'], ['6', 'was'], ['7', 'tired']] },
        { id: 'temp', label: 'Temperature (T)', min: 0.2, max: 15, step: 0.2, value: 1.0 }
      ],
      breakIt: {
        label: 'Extreme Temperature (T = 15)',
        apply: (s) => { s.temp = 15; },
        note: 'High temperature flattens softmax into a uniform 12.5% distribution—the token loses all contextual focus.'
      },
      addPointsBatch(s) {
        s.queryIdx = String((Number(s.queryIdx || 0) + 1) % 8);
      },
      addPoint(s, pt) {
        if (pt && typeof pt.x === 'number') {
          const idx = Math.max(0, Math.min(7, Math.round(((pt.x + 4) / 8) * 7)));
          s.queryIdx = String(idx);
        } else {
          s.queryIdx = String((Number(s.queryIdx || 0) + 1) % 8);
        }
      },
      deletePoint(s) {
        s.queryIdx = '0';
      },
      resetPoints(s) {
        s.queryIdx = '5';
        s.temp = 1.0;
      },
      findDraggable(s, pt) {
        return { type: 'token', startX: pt.x };
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'token') {
          const idx = Math.max(0, Math.min(7, Math.round(((pt.x + 4) / 8) * 7)));
          s.queryIdx = String(idx);
        }
      },
      render(canvas, s, ui) {
        const { themeColors, setupCanvas } = utils();
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);

        const tokens = ['The', 'animal', 'crossed', 'the', 'street', 'it', 'was', 'tired'];
        // Simple semantic Q·K affinity scores
        const affinities = [
          [1.2, 1.5, 0.3, 0.4, 0.4, 0.2, 0.1, 0.2],
          [0.8, 2.0, 1.3, 0.2, 0.5, 2.2, 0.4, 1.6],
          [0.2, 1.6, 1.5, 0.3, 1.8, 0.6, 0.3, 0.4],
          [0.4, 0.2, 0.3, 1.1, 1.7, 0.2, 0.1, 0.1],
          [0.2, 0.5, 1.5, 0.9, 2.0, 0.8, 0.2, 0.2],
          [0.2, 3.1, 0.9, 0.1, 1.0, 1.4, 0.8, 2.4],
          [0.1, 0.7, 0.5, 0.1, 0.3, 1.4, 1.2, 1.9],
          [0.1, 2.4, 0.4, 0.1, 0.2, 2.6, 1.1, 1.8]
        ];
        const qi = Number(s.queryIdx) || 0;
        const raw = affinities[qi];
        const exps = raw.map((v) => Math.exp(v / s.temp));
        const sum = exps.reduce((a, b) => a + b, 0);
        const probs = exps.map((v) => v / sum);

        const padX = 40;
        const xs = tokens.map((_, i) => padX + (i / (tokens.length - 1)) * (w - padX * 2));
        const baseY = h * 0.72;

        // Draw attention arcs
        probs.forEach((p, i) => {
          const midX = (xs[qi] + xs[i]) / 2;
          const arcH = Math.abs(xs[qi] - xs[i]) * 0.42 + 28;
          ctx.strokeStyle = c.dark ? `rgba(167,139,250,${0.12 + p * 0.88})` : `rgba(124,58,237,${0.12 + p * 0.88})`;
          ctx.lineWidth = 1 + p * 7;
          ctx.beginPath();
          ctx.moveTo(xs[qi], baseY - 16);
          ctx.quadraticCurveTo(midX, Math.max(24, baseY - arcH), xs[i], baseY - 16);
          ctx.stroke();
        });

        // Draw tokens + probability bars
        tokens.forEach((tok, i) => {
          const isQ = i === qi;
          ctx.fillStyle = isQ ? c.purple : c.blue;
          ctx.fillRect(xs[i] - 18, baseY + 18, 36, Math.max(3, probs[i] * 58));
          ctx.fillStyle = isQ ? c.purple : c.ink;
          ctx.font = `${isQ ? '700' : '600'} 12px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(tok, xs[i], baseY);
          ctx.fillStyle = c.text; ctx.font = '600 10px monospace';
          ctx.fillText(`${Math.round(probs[i] * 100)}%`, xs[i], baseY + 13);
        });
        ctx.textAlign = 'left';

        const topIdx = probs.indexOf(Math.max(...probs));
        ui.setMetrics([
          { label: 'Query Token', value: `"${tokens[qi]}"` },
          { label: 'Top Attended Key', value: `"${tokens[topIdx]}" (${Math.round(probs[topIdx] * 100)}%)` },
          { label: 'Temperature', value: s.temp.toFixed(1) },
          { label: 'Entropy Regime', value: s.temp > 5 ? 'High Entropy (Dispersed)' : s.temp < 0.5 ? 'Low Entropy (Argmax Peak)' : 'Calibrated Focus' }
        ]);
      }
    }
  };

  // Lab Aliases
  LABS['tsne'] = LABS['t-sne'];
  LABS['decision_boundaries'] = LABS['decision-boundaries'];
  LABS['kernel_trick'] = LABS['kernel-trick'];
  LABS['attention-mechanism'] = LABS['attention'];
  LABS['attention_mechanism'] = LABS['attention'];
  LABS['activation_functions'] = LABS['activation-functions'];

  window.MLLabsRegistry = Object.assign(window.MLLabsRegistry || {}, LABS);
})();
