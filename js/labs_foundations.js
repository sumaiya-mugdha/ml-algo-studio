/* ============================================================================
   ML Algo Studio — Interactive Labs Part 1: Foundations & Regression (10 Labs)
   ============================================================================ */

(function () {
  function seeded(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function themeColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      dark,
      bg: dark ? '#0f131a' : '#ffffff',
      grid: dark ? '#1f2633' : '#f1f5f9',
      axis: dark ? '#334155' : '#cbd5e1',
      text: dark ? '#94a3b8' : '#64748b',
      ink: dark ? '#f4f4f5' : '#18181b',
      strokeBg: dark ? '#0f131a' : '#ffffff',
      blue: '#0072b2',
      orange: '#e69f00',
      green: '#009e73',
      red: '#d55e00',
      purple: dark ? '#a78bfa' : '#7c3aed',
      sky: '#56b4e9'
    };
  }

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 640);
    const h = Math.max(240, rect.height || 380);
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawAxes(ctx, w, h, xMin, xMax, yMin, yMax, c) {
    const tx = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const ty = (y) => h - ((y - yMin) / (yMax - yMin)) * h;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      ctx.beginPath(); ctx.moveTo(tx(x), 0); ctx.lineTo(tx(x), h); ctx.stroke();
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      ctx.beginPath(); ctx.moveTo(0, ty(y)); ctx.lineTo(w, ty(y)); ctx.stroke();
    }
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.25;
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(tx(0), 0); ctx.lineTo(tx(0), h); ctx.stroke();
    }
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, ty(0)); ctx.lineTo(w, ty(0)); ctx.stroke();
    }
    return { tx, ty };
  }

  function solvePoly(pts, deg, lambda) {
    const m = deg + 1;
    const A = Array.from({ length: m }, () => new Array(m).fill(0));
    const b = new Array(m).fill(0);
    for (const p of pts) {
      const pows = [1];
      for (let k = 1; k < m; k++) pows.push(pows[k - 1] * p.x);
      for (let i = 0; i < m; i++) {
        b[i] += pows[i] * p.y;
        for (let j = 0; j < m; j++) A[i][j] += pows[i] * pows[j];
      }
    }
    for (let i = 1; i < m; i++) A[i][i] += (lambda || 1e-6);
    A[0][0] += 1e-8;
    // Gaussian elimination with partial pivoting
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < m; col++) {
      let piv = col;
      for (let r = col + 1; r < m; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      [M[col], M[piv]] = [M[piv], M[col]];
      const div = M[col][col] || 1e-10;
      for (let j = col; j <= m; j++) M[col][j] /= div;
      for (let r = 0; r < m; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j <= m; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[m]);
  }

  function evalPoly(w, x) {
    let s = 0, p = 1;
    for (let i = 0; i < w.length; i++) { s += w[i] * p; p *= x; }
    return s;
  }

  const LABS = {
    /* 1. What Is a Model? */
    'what-is-a-model': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Adjust slope & intercept sliders to fit data · Click "+ Add Points" or adjust Sample Size',
      pointControls: { label: 'Data Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset Points' },
      controls: [
        { id: 'w', label: 'Slope (w)', min: -2.5, max: 2.5, step: 0.05, value: 0.9 },
        { id: 'b', label: 'Intercept (b)', min: -3, max: 3, step: 0.1, value: 0.2 },
        { id: 'samples', label: 'Sample Size', min: 6, max: 60, step: 2, value: 24 },
        { id: 'shape', label: 'Dataset', type: 'select', value: 'linear', options: [['linear', 'Linear Trend'], ['circle', 'Circular Pattern']] }
      ],
      breakIt: {
        label: 'Force line onto circular data',
        apply: (s) => {
          s.shape = 'circle';
          s.samples = 24;
          delete s.points;
          delete s._userModified;
          s.w = 0.2;
          s.b = 0;
        },
        note: 'A straight line can only predict one y per x—it cannot represent a closed ring.'
      },
      getDefaultPoints(shape, n) {
        const rng = seeded(42);
        const count = typeof n === 'number' && n > 0 ? n : 24;
        const pts = [];
        for (let i = 0; i < count; i++) {
          if (shape === 'circle') {
            const ang = (i / count) * Math.PI * 2;
            pts.push({ x: Math.cos(ang) * 2.2 + (rng() - 0.5) * 0.3, y: Math.sin(ang) * 2.2 + (rng() - 0.5) * 0.3 });
          } else {
            const x = -3.2 + (6.4 * i) / Math.max(1, count - 1);
            pts.push({ x, y: 0.85 * x + 0.3 + (rng() - 0.5) * 1.1 });
          }
        }
        return pts;
      },
      addPointsBatch(s) {
        s.samples = Math.min(60, (s.samples || 24) + 6);
        s.points = this.getDefaultPoints(s.shape, s.samples);
        s._userModified = true;
      },
      onControlChange(s, cid, val) {
        if (cid === 'samples') s.samples = Number(val);
        if (cid === 'shape') s.shape = val;
        if (cid === 'samples' || cid === 'shape') {
          s.points = this.getDefaultPoints(s.shape, s.samples || 24);
          s._userModified = false;
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.shape, s.samples || 24);
        s.points.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100 });
        s.samples = s.points.length;
        s._userModified = true;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.shape, s.samples || 24);
        let bestIdx = -1, bestDist = 0.6;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.points.splice(bestIdx, 1);
          s.samples = s.points.length;
          s._userModified = true;
        }
      },
      resetPoints(s) {
        delete s.points;
        delete s._userModified;
        s.samples = 24;
        s.shape = 'linear';
        s.w = 0.9;
        s.b = 0.2;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4, 4, -4, 4, c);
        if (s._lastShape !== s.shape && !s._userModified) {
          s.points = this.getDefaultPoints(s.shape, s.samples || 24);
          s._lastShape = s.shape;
        }
        const pts = s.points || this.getDefaultPoints(s.shape, s.samples || 24);
        s.points = pts;
        ctx.strokeStyle = c.orange;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(tx(-4), ty(s.w * -4 + s.b));
        ctx.lineTo(tx(4), ty(s.w * 4 + s.b));
        ctx.stroke();

        let sse = 0;
        let sumY = 0;
        for (const p of pts) {
          sumY += p.y;
          const yhat = s.w * p.x + s.b;
          const err = p.y - yhat;
          sse += err * err;
          ctx.strokeStyle = 'rgba(213,94,0,0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(tx(p.x), ty(p.y)); ctx.lineTo(tx(p.x), ty(yhat)); ctx.stroke();
          ctx.fillStyle = c.blue;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 4.5, 0, Math.PI * 2); ctx.fill();
        }
        const n = pts.length;
        const mse = n ? sse / n : 0;
        const meanY = n ? sumY / n : 0;
        let ssTot = 0;
        for (const p of pts) ssTot += (p.y - meanY) * (p.y - meanY);
        const r2 = ssTot > 1e-6 ? 1 - (sse / ssTot) : 0;

        ui.setMetrics([
          { label: 'Equation', value: `ŷ = ${s.w.toFixed(2)}x + ${s.b.toFixed(2)}` },
          { label: 'SSE Loss', value: sse.toFixed(2) },
          { label: 'MSE Loss', value: mse.toFixed(3) },
          { label: 'R² Score', value: r2.toFixed(3) },
          { label: 'Samples', value: String(pts.length) }
        ]);
      }
    },

    /* 2. Loss Functions (MSE vs MAE) */
    'loss-functions': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 10.5 },
      hint: 'Drag the red outlier point to test sensitivity · Use "+ Add Points" or "+ Add Outlier" to experiment',
      pointControls: { label: 'Observations', addBatchLabel: '+ Add Points', addOutlier: true, resetLabel: 'Reset Points' },
      controls: [
        { id: 'lossType', label: 'Loss Metric', type: 'select', value: 'mse', options: [['mse', 'MSE (L2 Squared)'], ['mae', 'MAE (L1 Absolute)']] },
        { id: 'samples', label: 'Inliers Count', min: 8, max: 40, step: 2, value: 16 },
        { id: 'outlierY', label: 'Outlier Y Position', min: -3, max: 10, step: 0.25, value: 1.8 }
      ],
      breakIt: {
        label: 'Drag outlier to y = 9.5',
        apply: (s) => {
          s.lossType = 'mse';
          s.outlierY = 9.5;
          if (s.points) {
            const outPt = s.points.find((p) => p.outlier);
            if (outPt) outPt.y = 9.5;
          }
        },
        note: 'Squared error penalizes the single outlier quadratically, pulling the L2 line far off the main trend while L1 stays steady.'
      },
      getDefaultPoints(samples, outlierY) {
        const rng = seeded(17);
        const n = typeof samples === 'number' && samples > 0 ? samples : 16;
        const yOut = typeof outlierY === 'number' ? outlierY : 1.8;
        const pts = [];
        for (let i = 0; i < n; i++) {
          const x = -3 + (5.5 * i) / Math.max(1, n - 1);
          pts.push({ x, y: 0.7 * x + 0.4 + (rng() - 0.5) * 0.8 });
        }
        pts.push({ x: 3.2, y: yOut, outlier: true });
        return pts;
      },
      addPointsBatch(s) {
        s.samples = Math.min(40, (s.samples || 16) + 4);
        const currentOutlier = (s.points || []).find((p) => p.outlier);
        const yOut = currentOutlier ? currentOutlier.y : (typeof s.outlierY === 'number' ? s.outlierY : 1.8);
        const xOut = currentOutlier ? currentOutlier.x : 3.2;
        const newPts = this.getDefaultPoints(s.samples, yOut);
        const outPt = newPts.find((p) => p.outlier);
        if (outPt) { outPt.x = xOut; outPt.y = yOut; }
        s.points = newPts;
      },
      addOutlierAction(s) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 16, s.outlierY);
        s.outlierY = 9.5;
        let outPt = s.points.find((p) => p.outlier);
        if (outPt) {
          outPt.x = 3.2;
          outPt.y = 9.5;
        } else {
          s.points.push({ x: 3.2, y: 9.5, outlier: true });
        }
      },
      findDraggable(s, pt, toPx, mouse) {
        if (!s.points) return null;
        const outPt = s.points.find((p) => p.outlier);
        if (!outPt) return null;
        const pos = toPx(outPt.x, outPt.y);
        const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
        if (d <= 22) return { type: 'outlier', point: outPt };
        return null;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'outlier' && handle.point) {
          handle.point.x = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-3.8, Math.min(10.2, Math.round(pt.y * 100) / 100));
          s.outlierY = Math.round(handle.point.y * 100) / 100;
        }
      },
      onControlChange(s, cid, val) {
        if (cid === 'samples') s.samples = Number(val);
        if (cid === 'outlierY') s.outlierY = Number(val);
        if (cid === 'samples') {
          const currentOutlier = (s.points || []).find((p) => p.outlier);
          const yOut = currentOutlier ? currentOutlier.y : s.outlierY;
          const xOut = currentOutlier ? currentOutlier.x : 3.2;
          s.points = this.getDefaultPoints(s.samples, yOut);
          const outPt = s.points.find((p) => p.outlier);
          if (outPt) { outPt.x = xOut; outPt.y = yOut; }
        } else if (cid === 'outlierY') {
          if (s.points) {
            const outPt = s.points.find((p) => p.outlier);
            if (outPt) outPt.y = val;
          }
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 16, s.outlierY);
        const isOutlier = pt.y > 6.0 || pt.y < -2.0;
        s.points.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100, outlier: isOutlier });
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 16, s.outlierY);
        let bestIdx = -1, bestDist = 0.6;
        for (let i = 0; i < s.points.length; i++) {
          const d = Math.hypot(s.points[i].x - pt.x, s.points[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) s.points.splice(bestIdx, 1);
      },
      resetPoints(s) {
        delete s.points;
        s.samples = 16;
        s.outlierY = 1.8;
        s.lossType = 'mse';
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4, 4, -4, 10.5, c);
        if (!s.points) {
          s.points = this.getDefaultPoints(s.samples || 16, s.outlierY);
        } else {
          const outPt = s.points.find((p) => p.outlier);
          if (outPt && Math.abs(outPt.y - s.outlierY) > 0.01 && s._lastOutlierY !== s.outlierY) {
            outPt.y = s.outlierY;
          }
        }
        s._lastOutlierY = s.outlierY;
        const pts = s.points;
        const ptsToFit = pts.length ? pts : [{ x: -1, y: -1 }, { x: 1, y: 1 }];

        // Fit L2 via OLS
        const wL2 = solvePoly(ptsToFit, 1, 1e-6);
        // Fit L1 via simple coordinate descent
        let b1 = wL2[0], m1 = wL2[1];
        for (let step = 0; step < 120; step++) {
          let gm = 0, gb = 0;
          for (const p of ptsToFit) {
            const diff = m1 * p.x + b1 - p.y;
            const sg = diff > 0 ? 1 : diff < 0 ? -1 : 0;
            gm += sg * p.x; gb += sg;
          }
          m1 -= 0.015 * (gm / ptsToFit.length);
          b1 -= 0.03 * (gb / ptsToFit.length);
        }

        // Draw both lines (active bold, comparison dashed)
        const drawLine = (b0, m0, color, active) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = active ? 2.8 : 1.5;
          ctx.setLineDash(active ? [] : [5, 4]);
          ctx.beginPath(); ctx.moveTo(tx(-4), ty(m0 * -4 + b0)); ctx.lineTo(tx(4), ty(m0 * 4 + b0)); ctx.stroke();
          ctx.setLineDash([]);
        };
        drawLine(wL2[0], wL2[1], c.red, s.lossType === 'mse');
        drawLine(b1, m1, c.green, s.lossType === 'mae');

        const activeM = s.lossType === 'mse' ? wL2[1] : m1;
        const activeB = s.lossType === 'mse' ? wL2[0] : b1;
        let mse = 0, mae = 0, maxRes = 0;
        for (const p of pts) {
          const yhat = activeM * p.x + activeB;
          const r = p.y - yhat;
          const absR = Math.abs(r);
          mse += r * r; mae += absR;
          if (absR > maxRes) maxRes = absR;
          ctx.strokeStyle = p.outlier ? c.red : 'rgba(100,116,139,0.45)';
          ctx.lineWidth = p.outlier ? 2 : 1.1;
          ctx.beginPath(); ctx.moveTo(tx(p.x), ty(p.y)); ctx.lineTo(tx(p.x), ty(yhat)); ctx.stroke();

          if (p.outlier) {
            // Draw prominent draggable ring for outlier
            ctx.strokeStyle = c.red;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 9, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = c.red;
            ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 6, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = c.blue;
            ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 4.2, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (pts.length) {
          mse /= pts.length;
          mae /= pts.length;
        }
        ui.setMetrics([
          { label: 'Active Fit', value: s.lossType === 'mse' ? 'MSE (Red Line)' : 'MAE (Green Line)' },
          { label: 'MSE Loss', value: mse.toFixed(2) },
          { label: 'MAE Loss', value: mae.toFixed(2) },
          { label: 'Max Residual', value: maxRes.toFixed(2) },
          { label: 'Samples', value: String(pts.length) }
        ]);
      }
    },

    /* 3. Gradient Descent (2D Contour) */
    'gradient-descent': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Click anywhere on the loss surface to set starting coordinates (w₀, b₀) · Adjust η to test convergence',
      pointControls: { label: 'Start Position', resetLabel: 'Reset Start' },
      controls: [
        { id: 'lr', label: 'Learning Rate (η)', min: 0.02, max: 1.25, step: 0.02, value: 0.18 },
        { id: 'steps', label: 'Iteration', min: 0, max: 40, step: 1, value: 0 }
      ],
      breakIt: {
        label: 'Set η = 1.15 (Diverge)',
        apply: (s) => {
          s.lr = 1.15;
          s.steps = 12;
          delete s.startX;
          delete s.startY;
        },
        note: 'The step size overshoots the valley walls and bounces outward toward infinity.'
      },
      onCanvasClick(s, pt) {
        s.startX = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
        s.startY = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
      },
      addPoint(s, pt) {
        s.startX = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
        s.startY = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
      },
      deletePoint(s) {
        delete s.startX;
        delete s.startY;
      },
      resetPoints(s) {
        delete s.startX;
        delete s.startY;
        s.lr = 0.18;
        s.steps = 0;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4, 4, -4, 4, c);
        // Contours of f(x,y) = 0.5*x^2 + 1.8*y^2
        for (let lv = 1; lv <= 14; lv++) {
          const rx = Math.sqrt(lv * 2);
          const ry = Math.sqrt(lv / 1.8);
          ctx.strokeStyle = c.dark ? 'rgba(96,165,250,0.22)' : 'rgba(37,99,235,0.20)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(tx(0), ty(0), (rx / 8) * w, (ry / 8) * h, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        let x = typeof s.startX === 'number' ? s.startX : -3.2;
        let y = typeof s.startY === 'number' ? s.startY : 2.6;
        const path = [{ x, y }];
        let diverged = false;
        for (let i = 0; i < s.steps; i++) {
          const gx = x, gy = 3.6 * y;
          x -= s.lr * gx;
          y -= s.lr * gy;
          if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 50 || Math.abs(y) > 50) {
            diverged = true;
            break;
          }
          path.push({ x, y });
        }
        ctx.strokeStyle = diverged ? c.red : c.orange;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        path.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(tx(pt.x), ty(pt.y));
          else ctx.lineTo(tx(pt.x), ty(pt.y));
        });
        ctx.stroke();
        path.forEach((pt, idx) => {
          ctx.fillStyle = idx === 0 ? c.blue : (idx === path.length - 1 ? (diverged ? c.red : c.green) : c.orange);
          ctx.beginPath(); ctx.arc(tx(pt.x), ty(pt.y), idx === 0 || idx === path.length - 1 ? 6 : 3, 0, Math.PI * 2); ctx.fill();
        });
        const finalLoss = 0.5 * x * x + 1.8 * y * y;
        ui.setMetrics([
          { label: 'Start (w₀, b₀)', value: `(${path[0].x.toFixed(2)}, ${path[0].y.toFixed(2)})` },
          { label: 'Status', value: diverged ? 'Diverged!' : finalLoss < 0.05 ? 'Converged' : 'Descending' },
          { label: 'Current (w, b)', value: diverged ? 'Out of range' : `(${x.toFixed(4)}, ${y.toFixed(4)})` },
          { label: 'Gradient', value: diverged ? '—' : `(${x.toFixed(4)}, ${(3.6*y).toFixed(4)})` },
          { label: 'Loss', value: diverged ? 'Out of range' : finalLoss.toFixed(4) },
          { label: 'Steps Taken', value: String(path.length - 1) }
        ]);
      }
    },

    /* 4. Optimizers Race (SGD vs Momentum vs RMSProp vs Adam) */
    'optimizers': {
      bounds: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
      hint: 'Click anywhere on the surface to place starting position for the 4 optimizers',
      pointControls: { label: 'Start Position', resetLabel: 'Reset Start' },
      controls: [
        { id: 'surface', label: 'Surface', type: 'select', value: 'ravine', options: [['ravine', 'Narrow Ravine'], ['saddle', 'Saddle Point']] },
        { id: 'lr', label: 'Base LR (η)', min: 0.02, max: 0.35, step: 0.01, value: 0.10 },
        { id: 'steps', label: 'Race Steps', min: 1, max: 60, step: 1, value: 35 }
      ],
      breakIt: {
        label: 'Trap SGD on Saddle Point',
        apply: (s) => {
          s.surface = 'saddle';
          s.lr = 0.06;
          s.steps = 30;
          delete s.startX;
          delete s.startY;
        },
        note: 'Near a flat saddle point, vanilla SGD crawls while Momentum and Adam escape.'
      },
      onCanvasClick(s, pt) {
        s.startX = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
        s.startY = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
      },
      addPoint(s, pt) {
        s.startX = Math.max(-3.8, Math.min(3.8, Math.round(pt.x * 100) / 100));
        s.startY = Math.max(-3.8, Math.min(3.8, Math.round(pt.y * 100) / 100));
      },
      deletePoint(s) {
        delete s.startX;
        delete s.startY;
      },
      resetPoints(s) {
        delete s.startX;
        delete s.startY;
        s.surface = 'ravine';
        s.lr = 0.10;
        s.steps = 35;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -4, 4, -4, 4, c);
        const grad = (x, y) =>
          s.surface === 'saddle'
            ? [0.6 * x, -0.6 * y + 0.12 * y * y * y]
            : [0.35 * x, 4.2 * y];

        // Contour hints
        for (let k = 1; k <= 8; k++) {
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (s.surface === 'ravine') {
            ctx.ellipse(tx(0), ty(0), (k * 0.55 / 8) * w, (k * 0.18 / 8) * h, 0, 0, Math.PI * 2);
          } else {
            ctx.arc(tx(0), ty(0), (k * 0.45 / 8) * w, 0, Math.PI * 2);
          }
          ctx.stroke();
        }

        const defaultStart = s.surface === 'saddle' ? { x: -2.4, y: 0.18 } : { x: -3.4, y: 2.2 };
        const start = {
          x: typeof s.startX === 'number' ? s.startX : defaultStart.x,
          y: typeof s.startY === 'number' ? s.startY : defaultStart.y
        };
        const runners = [
          { name: 'SGD', color: c.red, x: start.x, y: start.y, vx: 0, vy: 0, sx: 0, sy: 0, pts: [{ ...start }] },
          { name: 'Momentum', color: c.orange, x: start.x, y: start.y, vx: 0, vy: 0, sx: 0, sy: 0, pts: [{ ...start }] },
          { name: 'RMSProp', color: c.blue, x: start.x, y: start.y, vx: 0, vy: 0, sx: 0, sy: 0, pts: [{ ...start }] },
          { name: 'Adam', color: c.green, x: start.x, y: start.y, vx: 0, vy: 0, sx: 0, sy: 0, pts: [{ ...start }] }
        ];

        for (let t = 1; t <= s.steps; t++) {
          for (const r of runners) {
            const [gx, gy] = grad(r.x, r.y);
            if (r.name === 'SGD') {
              r.x -= s.lr * gx; r.y -= s.lr * gy;
            } else if (r.name === 'Momentum') {
              r.vx = 0.85 * r.vx - s.lr * gx;
              r.vy = 0.85 * r.vy - s.lr * gy;
              r.x += r.vx; r.y += r.vy;
            } else if (r.name === 'RMSProp') {
              r.sx = 0.9 * r.sx + 0.1 * gx * gx;
              r.sy = 0.9 * r.sy + 0.1 * gy * gy;
              r.x -= (s.lr * gx) / (Math.sqrt(r.sx) + 1e-6);
              r.y -= (s.lr * gy) / (Math.sqrt(r.sy) + 1e-6);
            } else {
              r.vx = 0.9 * r.vx + 0.1 * gx;
              r.vy = 0.9 * r.vy + 0.1 * gy;
              r.sx = 0.99 * r.sx + 0.01 * gx * gx;
              r.sy = 0.99 * r.sy + 0.01 * gy * gy;
              const mx = r.vx / (1 - Math.pow(0.9, t));
              const my = r.vy / (1 - Math.pow(0.9, t));
              const vx = r.sx / (1 - Math.pow(0.99, t));
              const vy = r.sy / (1 - Math.pow(0.99, t));
              r.x -= (s.lr * 1.4 * mx) / (Math.sqrt(vx) + 1e-6);
              r.y -= (s.lr * 1.4 * my) / (Math.sqrt(vy) + 1e-6);
            }
            r.x = Math.max(-4.5, Math.min(4.5, r.x));
            r.y = Math.max(-4.5, Math.min(4.5, r.y));
            r.pts.push({ x: r.x, y: r.y });
          }
        }

        for (const r of runners) {
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          r.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(tx(pt.x), ty(pt.y)) : ctx.lineTo(tx(pt.x), ty(pt.y))));
          ctx.stroke();
          ctx.fillStyle = r.color;
          ctx.beginPath(); ctx.arc(tx(r.x), ty(r.y), 5.5, 0, Math.PI * 2); ctx.fill();
        }
        ui.setMetrics(
          runners.map((r) => ({ label: r.name, value: `(${r.x.toFixed(2)}, ${r.y.toFixed(2)})` }))
        );
      }
    },

    /* 5. Overfitting & Underfitting */
    'overfitting-underfitting': {
      bounds: { xMin: -3.5, xMax: 3.5, yMin: -2.5, yMax: 2.5 },
      hint: 'Drag any training point to bend the polynomial curve · Use "+ Add Points" or Sample Size slider',
      pointControls: { label: 'Training Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset Points' },
      controls: [
        { id: 'degree', label: 'Polynomial Degree', min: 1, max: 11, step: 1, value: 3 },
        { id: 'samples', label: 'Train Samples', min: 6, max: 30, step: 1, value: 12 },
        { id: 'noise', label: 'Noise', min: 0.05, max: 1.0, step: 0.05, value: 0.35 }
      ],
      breakIt: {
        label: 'Degree 11 Memorization',
        apply: (s) => {
          s.degree = 11;
          s.noise = 0.55;
          delete s.trainPoints;
        },
        note: 'Training error drops near zero while validation error explodes between points.'
      },
      getDefaultPoints(samples, noise) {
        const rng = seeded(99);
        const n = typeof samples === 'number' && samples > 0 ? samples : 12;
        const ns = typeof noise === 'number' ? noise : 0.35;
        const train = [], val = [];
        for (let i = 0; i < n; i++) {
          const x = -3 + (6 * i) / Math.max(1, n - 1);
          train.push({ x, y: Math.sin(x) + (rng() - 0.5) * 2 * ns });
        }
        for (let i = 0; i < n; i++) {
          const x = -2.75 + (5.5 * i) / Math.max(1, n - 1);
          val.push({ x, y: Math.sin(x) + (rng() - 0.5) * 2 * ns });
        }
        return { train, val };
      },
      addPointsBatch(s) {
        s.samples = Math.min(30, (s.samples || 12) + 3);
        const defs = this.getDefaultPoints(s.samples, s.noise);
        s.trainPoints = defs.train;
        s.valPoints = defs.val;
      },
      findDraggable(s, pt, toPx, mouse) {
        const pts = s.trainPoints;
        if (!pts || !pts.length) return null;
        let best = null, bestDist = 20;
        for (let i = 0; i < pts.length; i++) {
          const pos = toPx(pts[i].x, pts[i].y);
          const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
          if (d < bestDist) {
            bestDist = d;
            best = { type: 'train', point: pts[i], index: i };
          }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'train' && handle.point) {
          handle.point.x = Math.max(-3.4, Math.min(3.4, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-2.4, Math.min(2.4, Math.round(pt.y * 100) / 100));
        }
      },
      onControlChange(s, cid, val) {
        if (cid === 'samples') s.samples = Number(val);
        if (cid === 'noise') s.noise = Number(val);
        if (cid === 'degree') s.degree = Number(val);
        if (cid === 'samples' || cid === 'noise') {
          const defs = this.getDefaultPoints(s.samples || 12, s.noise || 0.35);
          s.trainPoints = defs.train;
          s.valPoints = defs.val;
        }
      },
      addPoint(s, pt) {
        if (!s.trainPoints) {
          const defs = this.getDefaultPoints(s.samples || 12, s.noise);
          s.trainPoints = defs.train;
          s.valPoints = defs.val;
        }
        s.trainPoints.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100 });
        s.samples = s.trainPoints.length;
      },
      deletePoint(s, pt) {
        if (!s.trainPoints) {
          const defs = this.getDefaultPoints(s.samples || 12, s.noise);
          s.trainPoints = defs.train;
          s.valPoints = defs.val;
        }
        let bestIdx = -1, bestDist = 0.5;
        for (let i = 0; i < s.trainPoints.length; i++) {
          const d = Math.hypot(s.trainPoints[i].x - pt.x, s.trainPoints[i].y - pt.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          s.trainPoints.splice(bestIdx, 1);
          s.samples = s.trainPoints.length;
        }
      },
      resetPoints(s) {
        delete s.trainPoints;
        delete s.valPoints;
        s.samples = 12;
        s.degree = 3;
        s.noise = 0.35;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -3.5, 3.5, -2.5, 2.5, c);
        if (!s.trainPoints) {
          const defs = this.getDefaultPoints(s.samples || 12, s.noise);
          s.trainPoints = defs.train;
          s.valPoints = defs.val;
        }
        const train = s.trainPoints;
        const val = s.valPoints || this.getDefaultPoints(s.samples || 12, s.noise).val;
        const deg = Math.min(s.degree, Math.max(1, train.length - 1));
        const weights = solvePoly(train.length ? train : [{ x: 0, y: 0 }], deg, 1e-7);

        // True sine curve (dashed)
        ctx.strokeStyle = c.axis;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let px = 0; px <= w; px += 4) {
          const x = -3.5 + (7 * px) / w;
          const y = Math.sin(x);
          px === 0 ? ctx.moveTo(px, ty(y)) : ctx.lineTo(px, ty(y));
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Fitted curve
        ctx.strokeStyle = c.purple;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 3) {
          const x = -3.5 + (7 * px) / w;
          const y = Math.max(-5, Math.min(5, evalPoly(weights, x)));
          px === 0 ? ctx.moveTo(px, ty(y)) : ctx.lineTo(px, ty(y));
        }
        ctx.stroke();

        // Draw train points (with interactive grab ring)
        for (const p of train) {
          ctx.strokeStyle = c.dark ? '#60a5fa' : '#2563eb';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 6, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = c.blue;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 4.5, 0, Math.PI * 2); ctx.fill();
        }
        // Draw validation points
        for (const p of val) {
          ctx.fillStyle = c.orange;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 4.2, 0, Math.PI * 2); ctx.fill();
        }

        const mseOf = (arr) => arr.length ? arr.reduce((acc, p) => acc + Math.pow(p.y - evalPoly(weights, p.x), 2), 0) / arr.length : 0;
        const trErr = mseOf(train), vaErr = mseOf(val);
        const regime = s.degree <= 1 ? 'Underfitting' : vaErr > trErr * 3.5 && s.degree >= 6 ? 'Overfitting' : 'Balanced Fit';
        ui.setMetrics([
          { label: 'Diagnosis', value: regime },
          { label: 'Train MSE (Blue)', value: trErr.toFixed(3) },
          { label: 'Val MSE (Orange)', value: vaErr.toFixed(3) },
          { label: 'Train Samples', value: String(train.length) }
        ]);
      }
    },

    /* 6. Polynomial Regression & Extrapolation */
    'polynomial-regression': {
      bounds: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
      hint: 'Adjust polynomial degree and extrapolation window · Switch Basis View to inspect x, x², x³ components',
      pointControls: { label: 'Data Points', addBatchLabel: '+ Add Points', resetLabel: 'Reset Points' },
      controls: [
        { id: 'degree', label: 'Basis Degree', min: 1, max: 9, step: 1, value: 3 },
        { id: 'extrap', label: 'Extrapolation Window', min: 3.0, max: 5.0, step: 0.2, value: 3.8 },
        { id: 'samples', label: 'Sample Count', min: 8, max: 30, step: 2, value: 14 },
        { id: 'basisMode', label: 'Basis View', type: 'select', value: 'curve', options: [['curve', 'Fitted Polynomial Curve'], ['basis', 'Individual Basis Powers (x, x², x³...)']] }
      ],
      breakIt: {
        label: 'Degree 9 Extrapolation Runge Explosion',
        apply: (s) => {
          s.degree = 9;
          s.extrap = 4.8;
          s.basisMode = 'curve';
          delete s.points;
        },
        note: 'At degree 9, the polynomial fits training points cleanly on [-2.4, 2.4] but diverges wildly toward ±∞ outside training support (Runge phenomenon).'
      },
      getDefaultPoints(samples) {
        const rng = seeded(21);
        const n = typeof samples === 'number' && samples > 0 ? samples : 14;
        const pts = [];
        for (let i = 0; i < n; i++) {
          const x = -2.4 + (4.8 * i) / Math.max(1, n - 1);
          pts.push({ x, y: Math.cos(x) + 0.25 * x + (rng() - 0.5) * 0.45 });
        }
        return pts;
      },
      addPointsBatch(s) {
        s.samples = Math.min(30, (s.samples || 14) + 4);
        s.points = this.getDefaultPoints(s.samples);
      },
      findDraggable(s, pt, toPx, mouse) {
        const pts = s.points;
        if (!pts || !pts.length) return null;
        let best = null, bestDist = 20;
        for (let i = 0; i < pts.length; i++) {
          const pos = toPx(pts[i].x, pts[i].y);
          const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
          if (d < bestDist) {
            bestDist = d;
            best = { type: 'point', point: pts[i], index: i };
          }
        }
        return best;
      },
      onDrag(s, handle, pt) {
        if (handle.type === 'point' && handle.point) {
          handle.point.x = Math.max(-2.5, Math.min(2.5, Math.round(pt.x * 100) / 100));
          handle.point.y = Math.max(-4.5, Math.min(4.5, Math.round(pt.y * 100) / 100));
        }
      },
      onControlChange(s, cid, val) {
        if (cid === 'samples') {
          s.samples = Number(val);
          s.points = this.getDefaultPoints(s.samples);
        } else if (cid === 'degree') {
          s.degree = Number(val);
        } else if (cid === 'extrap') {
          s.extrap = Number(val);
        } else if (cid === 'basisMode') {
          s.basisMode = val;
        }
      },
      addPoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 14);
        s.points.push({ x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100 });
        s.samples = s.points.length;
      },
      deletePoint(s, pt) {
        if (!s.points) s.points = this.getDefaultPoints(s.samples || 14);
        let bestIdx = -1, bestDist = 0.5;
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
        s.samples = 14;
        s.degree = 3;
        s.extrap = 3.8;
        s.basisMode = 'curve';
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const win = typeof s.extrap === 'number' ? s.extrap : 3.8;
        const { tx, ty } = drawAxes(ctx, w, h, -win, win, -4.5, 4.5, c);

        // Shade extrapolation zones
        ctx.fillStyle = c.dark ? 'rgba(248,113,113,0.10)' : 'rgba(213,94,0,0.08)';
        ctx.fillRect(0, 0, Math.max(0, tx(-2.5)), h);
        ctx.fillRect(Math.min(w, tx(2.5)), 0, Math.max(0, w - tx(2.5)), h);

        // Extrapolation hazard text labels
        ctx.fillStyle = c.dark ? '#f87171' : '#c2410c';
        ctx.font = '11px sans-serif';
        ctx.fillText('Extrapolation Zone', 12, 20);
        const rightTextX = Math.max(tx(2.5) + 8, w - 120);
        ctx.fillText('Extrapolation Zone', rightTextX, 20);

        if (!s.points) s.points = this.getDefaultPoints(s.samples || 14);
        const pts = s.points;
        const deg = Math.min(s.degree || 3, pts.length - 1);
        const weights = solvePoly(pts, deg, 1e-6);

        if (s.basisMode === 'basis') {
          // Draw individual basis components: w_k * x^k
          const basisColors = [c.text, c.blue, c.orange, c.green, c.purple, c.red, c.sky, '#ec4899', '#8b5cf6', '#14b8a6'];
          for (let k = 1; k <= deg; k++) {
            ctx.strokeStyle = basisColors[k % basisColors.length];
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            for (let px = 0; px <= w; px += 3) {
              const x = -win + (2 * win * px) / w;
              const yk = weights[k] * Math.pow(x, k);
              const clampedY = Math.max(-10, Math.min(10, yk));
              px === 0 ? ctx.moveTo(px, ty(clampedY)) : ctx.lineTo(px, ty(clampedY));
            }
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }

        // Draw overall fitted polynomial curve
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 3) {
          const x = -win + (2 * win * px) / w;
          const y = Math.max(-10, Math.min(10, evalPoly(weights, x)));
          px === 0 ? ctx.moveTo(px, ty(y)) : ctx.lineTo(px, ty(y));
        }
        ctx.stroke();

        // Draw training points (with draggable ring)
        for (const p of pts) {
          ctx.strokeStyle = c.dark ? '#60a5fa' : '#2563eb';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 6, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = c.blue;
          ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 4.5, 0, Math.PI * 2); ctx.fill();
        }

        const edgePred = evalPoly(weights, win);
        const trueEdge = Math.cos(win) + 0.25 * win;
        const gap = Math.abs(edgePred - trueEdge);

        ui.setMetrics([
          { label: 'Basis Degree', value: `Degree ${deg}` },
          { label: `Edge Pred (x=${win.toFixed(1)})`, value: Math.abs(edgePred) > 99 ? '±∞ Diverged' : edgePred.toFixed(2) },
          { label: 'True Value at Edge', value: trueEdge.toFixed(2) },
          { label: 'Extrapolation Gap', value: Math.abs(edgePred) > 99 ? 'Extreme' : gap.toFixed(2) },
          { label: 'Training Points', value: String(pts.length) }
        ]);
      }
    },

    /* 7. Bias-Variance Tradeoff */
    'bias-variance': {
      bounds: { xMin: -3.5, xMax: 3.5, yMin: -3, yMax: 3 },
      hint: 'Adjust model degree to see the bias-variance tradeoff · Watch spread of bootstrapped fits',
      pointControls: { label: 'Resampling Runs', addBatchLabel: '+ 5 Runs', resetLabel: 'Reset Runs' },
      controls: [
        { id: 'degree', label: 'Model Complexity (Degree)', min: 1, max: 8, step: 1, value: 3 },
        { id: 'resamples', label: 'Bootstrapped Runs (R)', min: 5, max: 40, step: 5, value: 20 },
        { id: 'noise', label: 'Noise (σ)', min: 0.1, max: 0.8, step: 0.05, value: 0.35 }
      ],
      breakIt: {
        label: 'Unregularized Degree 8 (Massive Variance)',
        apply: (s) => {
          s.degree = 8;
          s.resamples = 30;
          s.noise = 0.45;
        },
        note: 'Each bootstrapped training batch produces an entirely different, wildly oscillating curve: low bias, massive variance!'
      },
      addPointsBatch(s) {
        s.resamples = Math.min(40, (s.resamples || 20) + 5);
      },
      onControlChange(s, cid, val) {
        if (cid === 'degree') s.degree = Number(val);
        if (cid === 'resamples') s.resamples = Number(val);
        if (cid === 'noise') s.noise = Number(val);
      },
      addPoint(s) {
        s.resamples = Math.min(40, (s.resamples || 20) + 5);
      },
      deletePoint(s) {
        s.resamples = Math.max(5, (s.resamples || 20) - 5);
      },
      resetPoints(s) {
        s.degree = 3;
        s.resamples = 20;
        s.noise = 0.35;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -3.2, 3.2, -2.5, 2.5, c);
        const gridX = [];
        for (let i = 0; i <= 60; i++) gridX.push(-3 + (6 * i) / 60);
        const preds = [];
        const numRuns = s.resamples || 20;
        const deg = s.degree || 3;
        const noise = s.noise || 0.35;

        for (let r = 0; r < numRuns; r++) {
          const rng = seeded(100 + r * 37);
          const pts = [];
          for (let i = 0; i < 11; i++) {
            const x = -2.8 + rng() * 5.6;
            pts.push({ x, y: Math.sin(x) + (rng() - 0.5) * 2 * noise });
          }
          const weights = solvePoly(pts, deg, 1e-4);
          const curve = gridX.map((x) => Math.max(-4, Math.min(4, evalPoly(weights, x))));
          preds.push(curve);
          ctx.strokeStyle = c.dark ? 'rgba(96,165,250,0.20)' : 'rgba(0,114,178,0.16)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          curve.forEach((y, idx) => (idx === 0 ? ctx.moveTo(tx(gridX[idx]), ty(y)) : ctx.lineTo(tx(gridX[idx]), ty(y))));
          ctx.stroke();
        }

        // Mean prediction & True function
        let bias2 = 0, variance = 0;
        ctx.strokeStyle = c.orange;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        gridX.forEach((x, idx) => {
          const mean = preds.reduce((a, p) => a + p[idx], 0) / preds.length;
          const v = preds.reduce((a, p) => a + Math.pow(p[idx] - mean, 2), 0) / preds.length;
          bias2 += Math.pow(mean - Math.sin(x), 2);
          variance += v;
          idx === 0 ? ctx.moveTo(tx(x), ty(mean)) : ctx.lineTo(tx(x), ty(mean));
        });
        ctx.stroke();
        bias2 /= gridX.length; variance /= gridX.length;

        // True target sin(x)
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        gridX.forEach((x, idx) => (idx === 0 ? ctx.moveTo(tx(x), ty(Math.sin(x))) : ctx.lineTo(tx(x), ty(Math.sin(x)))));
        ctx.stroke();
        ctx.setLineDash([]);

        const regime = deg <= 1 ? 'High Bias (Underfit)' : (deg >= 6 ? 'High Variance (Overfit)' : 'Optimal Sweet Spot');
        ui.setMetrics([
          { label: 'Diagnosis', value: regime },
          { label: 'Bias²', value: bias2.toFixed(3) },
          { label: 'Variance', value: variance.toFixed(3) },
          { label: 'Total Error (Bias²+Var)', value: (bias2 + variance).toFixed(3) },
          { label: 'Runs Simulated', value: String(numRuns) }
        ]);
      }
    },

    /* 8. Ridge Regression (L2 Circle Constraint) */
    'ridge-regression': {
      bounds: { xMin: -3.8, xMax: 3.8, yMin: -3.8, yMax: 3.8 },
      hint: 'Drag the red OLS point or adjust λ to watch the green Ridge solution contract inside the L2 ball',
      pointControls: { label: 'Target & Constraint', resetLabel: 'Reset OLS' },
      controls: [
        { id: 'lambda', label: 'L2 Penalty (λ)', min: 0, max: 25, step: 0.5, value: 4.0 },
        { id: 'corr', label: 'Feature Correlation (ρ)', min: -0.8, max: 0.8, step: 0.1, value: 0.3 }
      ],
      breakIt: {
        label: 'Extreme Shrinkage (λ = 25)',
        apply: (s) => {
          s.lambda = 25;
          delete s.olsX;
          delete s.olsY;
        },
        note: 'Massive L2 shrinkage forces all coefficients infinitesimally close to 0, destroying predictive power.'
      },
      findDraggable(s, pt, toPx, mouse) {
        const olsX = typeof s.olsX === 'number' ? s.olsX : 2.2;
        const olsY = typeof s.olsY === 'number' ? s.olsY : 1.4;
        const pos = toPx(olsX, olsY);
        const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
        if (d <= 22) return { type: 'ols', x: olsX, y: olsY };
        return null;
      },
      onDrag(s, handle, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      onControlChange(s, cid, val) {
        if (cid === 'lambda') s.lambda = Number(val);
        if (cid === 'corr') s.corr = Number(val);
      },
      addPoint(s, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      deletePoint(s) {
        delete s.olsX;
        delete s.olsY;
      },
      resetPoints(s) {
        delete s.olsX;
        delete s.olsY;
        s.lambda = 4.0;
        s.corr = 0.3;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -3.8, 3.8, -3.8, 3.8, c);

        const olsW1 = typeof s.olsX === 'number' ? s.olsX : 2.2;
        const olsW2 = typeof s.olsY === 'number' ? s.olsY : 1.4;
        const lam = typeof s.lambda === 'number' ? s.lambda : 4.0;
        const corr = typeof s.corr === 'number' ? s.corr : 0.3;

        // Ridge solution with feature correlation: w = (X^TX + λI)^(-1) X^Ty
        const scale = 1 / (1 + lam * 0.22);
        const w1 = olsW1 * scale;
        const w2 = olsW2 * scale;
        const rad = Math.hypot(w1, w2);
        const rot = 0.5 * Math.atan2(2 * corr, 1);

        // Loss ellipses around OLS
        for (let k = 1; k <= 6; k++) {
          ctx.strokeStyle = c.dark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(tx(olsW1), ty(olsW2), (k * 0.48 / 7) * w, (k * 0.28 / 7) * h, rot, 0, Math.PI * 2);
          ctx.stroke();
        }

        // L2 constraint circle
        ctx.fillStyle = c.dark ? 'rgba(0,158,115,0.16)' : 'rgba(0,158,115,0.12)';
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(tx(0), ty(0), (rad / 7.6) * w, (rad / 7.6) * h, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Shrinkage trajectory line
        ctx.strokeStyle = c.dark ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(tx(olsW1), ty(olsW2)); ctx.lineTo(tx(0), ty(0));
        ctx.stroke();
        ctx.setLineDash([]);

        // OLS dot with draggable ring
        ctx.strokeStyle = c.red;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 9, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.red;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 5.5, 0, Math.PI * 2); ctx.fill();

        // Ridge solution dot
        ctx.fillStyle = c.green;
        ctx.beginPath(); ctx.arc(tx(w1), ty(w2), 6.5, 0, Math.PI * 2); ctx.fill();

        const olsNorm = Math.hypot(olsW1, olsW2);
        const shrinkagePct = olsNorm > 1e-4 ? (1 - rad / olsNorm) * 100 : 0;

        ui.setMetrics([
          { label: 'OLS (w₁, w₂)', value: `(${olsW1.toFixed(2)}, ${olsW2.toFixed(2)})` },
          { label: 'Ridge w₁', value: w1.toFixed(2) },
          { label: 'Ridge w₂', value: w2.toFixed(2) },
          { label: 'L2 Norm ||w||', value: rad.toFixed(2) },
          { label: 'Shrinkage', value: `${shrinkagePct.toFixed(0)}%` }
        ]);
      }
    },

    /* 9. Lasso Regression (L1 Diamond Constraint) */
    'lasso-regression': {
      bounds: { xMin: -3.8, xMax: 3.8, yMin: -3.8, yMax: 3.8 },
      hint: 'Drag the red OLS point or adjust λ to see Lasso snap weak coefficients to exact zero (corner hit)',
      pointControls: { label: 'Target & Constraint', resetLabel: 'Reset OLS' },
      controls: [
        { id: 'lambda', label: 'L1 Penalty (λ)', min: 0, max: 3.0, step: 0.1, value: 1.1 },
        { id: 'corr', label: 'Feature Correlation (ρ)', min: -0.8, max: 0.8, step: 0.1, value: 0.3 }
      ],
      breakIt: {
        label: 'Pin w₂ exactly to 0 (Sparsity)',
        apply: (s) => {
          s.lambda = 1.4;
          delete s.olsX;
          delete s.olsY;
        },
        note: 'The elliptical loss contour hits the sharp vertex of the diamond on the w₁ axis, snapping w₂ exactly to zero (automatic feature selection).'
      },
      findDraggable(s, pt, toPx, mouse) {
        const olsX = typeof s.olsX === 'number' ? s.olsX : 2.3;
        const olsY = typeof s.olsY === 'number' ? s.olsY : 0.9;
        const pos = toPx(olsX, olsY);
        const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
        if (d <= 22) return { type: 'ols', x: olsX, y: olsY };
        return null;
      },
      onDrag(s, handle, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      onControlChange(s, cid, val) {
        if (cid === 'lambda') s.lambda = Number(val);
        if (cid === 'corr') s.corr = Number(val);
      },
      addPoint(s, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      deletePoint(s) {
        delete s.olsX;
        delete s.olsY;
      },
      resetPoints(s) {
        delete s.olsX;
        delete s.olsY;
        s.lambda = 1.1;
        s.corr = 0.3;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -3.8, 3.8, -3.8, 3.8, c);

        const olsW1 = typeof s.olsX === 'number' ? s.olsX : 2.3;
        const olsW2 = typeof s.olsY === 'number' ? s.olsY : 0.9;
        const lam = typeof s.lambda === 'number' ? s.lambda : 1.1;
        const corr = typeof s.corr === 'number' ? s.corr : 0.3;

        // Soft-thresholding operator: S(v, t) = sign(v) * max(0, |v| - t)
        const soft = (v, t) => Math.sign(v) * Math.max(0, Math.abs(v) - t);
        const w1 = soft(olsW1, lam);
        const w2 = soft(olsW2, lam);
        const l1 = Math.abs(w1) + Math.abs(w2);
        const rot = 0.5 * Math.atan2(2 * corr, 1);

        for (let k = 1; k <= 6; k++) {
          ctx.strokeStyle = c.dark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(tx(olsW1), ty(olsW2), (k * 0.45 / 7) * w, (k * 0.30 / 7) * h, rot, 0, Math.PI * 2);
          ctx.stroke();
        }

        // L1 diamond constraint
        ctx.fillStyle = c.dark ? 'rgba(230,159,0,0.16)' : 'rgba(230,159,0,0.12)';
        ctx.strokeStyle = c.orange;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tx(l1), ty(0)); ctx.lineTo(tx(0), ty(l1));
        ctx.lineTo(tx(-l1), ty(0)); ctx.lineTo(tx(0), ty(-l1));
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // OLS dot with draggable ring
        ctx.strokeStyle = c.red;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 9, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.red;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 5.5, 0, Math.PI * 2); ctx.fill();

        // Lasso solution dot
        ctx.fillStyle = c.orange;
        ctx.beginPath(); ctx.arc(tx(w1), ty(w2), 6.5, 0, Math.PI * 2); ctx.fill();

        const activeCount = (w1 !== 0 ? 1 : 0) + (w2 !== 0 ? 1 : 0);

        ui.setMetrics([
          { label: 'OLS (w₁, w₂)', value: `(${olsW1.toFixed(2)}, ${olsW2.toFixed(2)})` },
          { label: 'Lasso w₁', value: w1 === 0 ? '0.00 (Pruned!)' : w1.toFixed(2) },
          { label: 'Lasso w₂', value: w2 === 0 ? '0.00 (Pruned!)' : w2.toFixed(2) },
          { label: 'L1 Norm |w₁|+|w₂|', value: l1.toFixed(2) },
          { label: 'Active Features', value: `${activeCount}/2 (${activeCount < 2 ? 'Sparse' : 'Dense'})` }
        ]);
      }
    },

    /* 10. Elastic Net */
    'elastic-net': {
      bounds: { xMin: -3.8, xMax: 3.8, yMin: -3.8, yMax: 3.8 },
      hint: 'Adjust L1 Ratio to morph between Diamond (Lasso) and Circle (Ridge) · Drag OLS point',
      pointControls: { label: 'Target & Constraint', resetLabel: 'Reset OLS' },
      controls: [
        { id: 'ratio', label: 'L1 Ratio (α: 0=Ridge, 1=Lasso)', min: 0, max: 1, step: 0.05, value: 0.5 },
        { id: 'lambda', label: 'Penalty Strength (λ)', min: 0.1, max: 2.5, step: 0.1, value: 1.0 }
      ],
      breakIt: {
        label: 'Over-penalize both norms',
        apply: (s) => {
          s.ratio = 0.7;
          s.lambda = 2.4;
          delete s.olsX;
          delete s.olsY;
        },
        note: 'Strong combined L1+L2 penalty shrinks all informative features to zero.'
      },
      findDraggable(s, pt, toPx, mouse) {
        const olsX = typeof s.olsX === 'number' ? s.olsX : 2.2;
        const olsY = typeof s.olsY === 'number' ? s.olsY : 1.0;
        const pos = toPx(olsX, olsY);
        const d = Math.hypot(pos.px - mouse.px, pos.py - mouse.py);
        if (d <= 22) return { type: 'ols', x: olsX, y: olsY };
        return null;
      },
      onDrag(s, handle, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      onControlChange(s, cid, val) {
        if (cid === 'ratio') s.ratio = Number(val);
        if (cid === 'lambda') s.lambda = Number(val);
      },
      addPoint(s, pt) {
        s.olsX = Math.max(-3.5, Math.min(3.5, Math.round(pt.x * 100) / 100));
        s.olsY = Math.max(-3.5, Math.min(3.5, Math.round(pt.y * 100) / 100));
      },
      deletePoint(s) {
        delete s.olsX;
        delete s.olsY;
      },
      resetPoints(s) {
        delete s.olsX;
        delete s.olsY;
        s.ratio = 0.5;
        s.lambda = 1.0;
      },
      render(canvas, s, ui) {
        const c = themeColors();
        const { ctx, w, h } = setupCanvas(canvas);
        const { tx, ty } = drawAxes(ctx, w, h, -3.8, 3.8, -3.8, 3.8, c);

        const olsW1 = typeof s.olsX === 'number' ? s.olsX : 2.2;
        const olsW2 = typeof s.olsY === 'number' ? s.olsY : 1.0;
        const ratio = typeof s.ratio === 'number' ? s.ratio : 0.5;
        const lam = typeof s.lambda === 'number' ? s.lambda : 1.0;

        const l1 = lam * ratio;
        const l2 = lam * (1 - ratio);
        const soft = (v, t) => Math.sign(v) * Math.max(0, Math.abs(v) - t);
        const w1 = soft(olsW1, l1) / (1 + l2);
        const w2 = soft(olsW2, l1) / (1 + l2);
        const budget = Math.max(0.08, ratio * (Math.abs(w1) + Math.abs(w2)) + (1 - ratio) * (w1 * w1 + w2 * w2));

        // Draw loss ellipses around OLS
        for (let k = 1; k <= 6; k++) {
          ctx.strokeStyle = c.dark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(tx(olsW1), ty(olsW2), (k * 0.46 / 7) * w, (k * 0.28 / 7) * h, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw hybrid elastic net contour boundary
        ctx.fillStyle = c.dark ? 'rgba(167,139,250,0.16)' : 'rgba(124,58,237,0.12)';
        ctx.strokeStyle = c.purple;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const ang = (i / 120) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          // Solve (1 - ratio)*r^2 + ratio*(|ca|+|sa|)*r - budget = 0
          const A = 1 - ratio;
          const B = ratio * (Math.abs(ca) + Math.abs(sa));
          const r = A < 1e-4 ? budget / B : (-B + Math.sqrt(B * B + 4 * A * budget)) / (2 * A);
          const px = tx(r * ca), py = ty(r * sa);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // OLS dot with draggable ring
        ctx.strokeStyle = c.red;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 9, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.red;
        ctx.beginPath(); ctx.arc(tx(olsW1), ty(olsW2), 5.5, 0, Math.PI * 2); ctx.fill();

        // Elastic Net point
        ctx.fillStyle = c.purple;
        ctx.beginPath(); ctx.arc(tx(w1), ty(w2), 6.5, 0, Math.PI * 2); ctx.fill();

        const activeCount = (w1 !== 0 ? 1 : 0) + (w2 !== 0 ? 1 : 0);

        ui.setMetrics([
          { label: 'Penalty Blend', value: `${Math.round(ratio * 100)}% L1 / ${Math.round((1 - ratio) * 100)}% L2` },
          { label: 'Elastic w₁', value: w1 === 0 ? '0.00 (Pruned)' : w1.toFixed(2) },
          { label: 'Elastic w₂', value: w2 === 0 ? '0.00 (Pruned)' : w2.toFixed(2) },
          { label: 'Active Features', value: `${activeCount}/2 non-zero` },
          { label: 'Behavior', value: ratio > 0.7 ? 'Lasso-like (Sparse)' : (ratio < 0.3 ? 'Ridge-like (Grouping)' : 'Balanced Hybrid') }
        ]);
      }
    }
  };

  window.MLLabsRegistry = Object.assign(window.MLLabsRegistry || {}, LABS);
  window.MLLabUtils = { seeded, themeColors, setupCanvas, drawAxes };
})();
