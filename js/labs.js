/* ============================================================================
   ML Algo Studio — Interactive Lab Runner (Powers the 17 Additional Visualizers)
   ============================================================================ */

(function () {
  let activeId = null;
  let activeState = {};
  let activeBreakNote = '';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function defaultsFor(def) {
    const out = {};
    (def.controls || []).forEach((c) => {
      out[c.id] = c.value;
    });
    return out;
  }

  function renderMetrics(items) {
    const el = document.getElementById('labMetrics');
    if (!el) return;
    el.innerHTML = items
      .map(
        (m) => `
          <div class="metric-card">
            <div class="metric-label">${escapeHtml(m.label)}</div>
            <div class="metric-value">${escapeHtml(m.value)}</div>
          </div>
        `
      )
      .join('');
  }

  function redraw() {
    if (!activeId || !window.MLLabsRegistry) return;
    const def = window.MLLabsRegistry[activeId];
    const canvas = document.getElementById('labCanvas');
    if (!def || !canvas) return;
    const previous=document.getElementById('labLiveRows');
    if(previous)previous.innerHTML='';
    def.render(canvas, activeState, { setMetrics: renderMetrics, setRows: (title,columns,rows) => {
      const host = document.getElementById('labLiveRows');
      if (!host) return;
      host.innerHTML = '<h3>'+escapeHtml(title)+'</h3><div class="xl-scroll" tabindex="0"><table><thead><tr>'+
        columns.map(c=>'<th>'+escapeHtml(c)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(row=>'<tr>'+row.map(v=>'<td>'+escapeHtml(v)+'</td>').join('')+'</tr>').join('')+
        '</tbody></table></div>';
    } });
    window.LiveResults?.lab(activeId,activeState,def);
    if (activeId==='backpropagation') {
      const weight = document.getElementById('lab-ctrl-w2');
      if (weight?.closest) weight.closest('.control-row').hidden = activeState.layers===1;
    }

    const countBadge = document.getElementById('labPointCount');
    if (countBadge) {
      if (Array.isArray(activeState.points)) {
        countBadge.textContent = `${activeState.points.length} pts`;
      } else if (Array.isArray(activeState.trainPoints)) {
        countBadge.textContent = `${activeState.trainPoints.length} pts`;
      } else if (typeof activeState.startX === 'number' && typeof activeState.startY === 'number') {
        countBadge.textContent = `(${activeState.startX.toFixed(1)}, ${activeState.startY.toFixed(1)})`;
      } else {
        countBadge.textContent = '';
      }
    }
  }

  function syncControlsUI(def) {
    (def.controls || []).forEach((c) => {
      const input = document.getElementById('lab-ctrl-' + c.id);
      if (input) input.value = activeState[c.id];
      const valEl = document.getElementById('lab-val-' + c.id);
      if (valEl) valEl.textContent = typeof activeState[c.id] === 'number' ? String(activeState[c.id]) : '';
    });
  }

  let cleanup;
  function pause() {
    if (cleanup) cleanup();
  }
  window.addEventListener('mlas:view-change',pause);

  function openLab(id) {
    pause();
    const root = document.getElementById('labRoot');
    const reg = window.MLLabsRegistry || {};
    const def = reg[id];
    const meta = window.MLCatalog ? window.MLCatalog.getById(id) : null;
    if (!root || !def || !meta) return;

    root.querySelector('.pg')?.dispose?.();
    activeId = id;
    activeState = defaultsFor(def);
    activeBreakNote = '';

    const controlsHtml = (def.controls || [])
      .map((c) => {
        if (c.type === 'select') {
          const opts = c.options
            .map(([v, lbl]) => `<option value="${escapeHtml(v)}" ${v === activeState[c.id] ? 'selected' : ''}>${escapeHtml(lbl)}</option>`)
            .join('');
          return `
            <div class="control-row">
              <label class="control-label" for="lab-ctrl-${c.id}"><span>${escapeHtml(c.label)}</span></label>
              <select id="lab-ctrl-${c.id}" data-lab-ctrl="${c.id}">${opts}</select>
            </div>
          `;
        }
        return `
          <div class="control-row">
            <label class="control-label" for="lab-ctrl-${c.id}">
              <span>${escapeHtml(c.label)}</span>
              <span class="control-val" id="lab-val-${c.id}">${activeState[c.id]}</span>
            </label>
            <input type="range" id="lab-ctrl-${c.id}" data-lab-ctrl="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${activeState[c.id]}">
          </div>
        `;
      })
      .join('');

    const navChips = (ids, arrow) =>
      (ids || [])
        .map((nid) => {
          const target = window.MLCatalog.getById(nid);
          if (!target) return '';
          return `<button type="button" class="studio-nav-chip live" data-open-algo="${escapeHtml(target.id)}">${arrow} ${escapeHtml(target.title)}</button>`;
        })
        .filter(Boolean)
        .join('');

    cleanup = null;
    if (id === 'loss-functions' || id === 'gradient-descent') {
      activeId = null;
      cleanup = window.LiveExperiments.mount(root,id,meta,navChips);
      window.renderEducationSection?.(id,document.getElementById('labEducationSection'));
      root.querySelectorAll('[data-open-algo]').forEach(btn => {
        btn.onclick = () => window.MLPortal.openAlgorithm(btn.dataset.openAlgo);
      });
      return;
    }
    root.innerHTML = `
      <div class="lab-shell">
        <div class="studio-breadcrumb" style="margin-bottom:14px;">
          <a href="#studio" data-nav-view="studio">Studio</a>
          <span aria-hidden="true">/</span>
          <a href="#visualizations" data-nav-view="visualizations">Visualizations</a>
          <span aria-hidden="true">/</span>
          <strong>${escapeHtml(meta.title)}</strong>
        </div>

        <div class="lab-grid">
          <div class="lab-stage-col">
            <div class="lab-head">
              <div>
                <div class="viz-card-cat" style="color:${meta.colorToken};margin-bottom:4px;">${escapeHtml(meta.category)} &middot; ${escapeHtml(meta.difficulty)}</div>
                <h1 class="page-title">${escapeHtml(meta.title)}</h1>
                <p class="page-sub">${escapeHtml(meta.hook || meta.description)}</p>
              </div>
            </div>

            <div class="break-banner hidden" id="labBreakBanner" role="alert" style="margin-bottom:14px;"></div>

            <div class="canvas-card lab-canvas-card">
              <div class="lab-canvas-wrap">
                <canvas id="labCanvas" aria-label="${escapeHtml(meta.title)} interactive canvas"></canvas>
              </div>
              <div class="canvas-footer" style="margin-top:10px;">
                <span id="labCanvasHintText">${escapeHtml(def.hint || 'Use interactive controls and drag points on canvas')}</span>
                <span class="coord-readout" id="labCoordReadout">x: 0.00, y: 0.00</span>
              </div>
            </div>
            <div class="metrics-grid" id="labMetrics"></div>
          </div>

          <aside class="lab-controls-col">
            <div class="panel-card">
              <h2 class="section-label">Controls</h2>
              ${controlsHtml}
            </div>

            ${
              def.pointControls
                ? `
              <div class="panel-card" id="labPointControlsCard">
                <div class="card-header-row compact-row">
                  <h2 class="section-label">${escapeHtml(def.pointControls.label || 'Data Points')}</h2>
                  <span class="pill-badge" id="labPointCount"></span>
                </div>
                <div class="btn-group" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
                  ${def.pointControls.addBatchLabel ? `<button type="button" class="btn btn-sm" id="labAddPointsBtn">${escapeHtml(def.pointControls.addBatchLabel)}</button>` : ''}
                  ${def.pointControls.addOutlier || def.addOutlier ? `<button type="button" class="btn btn-sm" id="labAddOutlierBtn">+ Add Outlier</button>` : ''}
                  <button type="button" class="btn btn-sm" id="labResetDataBtn">${escapeHtml(def.pointControls.resetLabel || 'Reset Points')}</button>
                </div>
              </div>
            `
                : ''
            }

            ${
              def.breakIt
                ? `
              <div class="panel-card break-card">
                <div class="card-header-row compact-row">
                  <h2 class="section-label">Break It</h2>
                  <button type="button" class="btn btn-sm" id="labResetBtn">Reset</button>
                </div>
                <button type="button" class="btn btn-sm lab-break-btn" id="labBreakBtn">${escapeHtml(def.breakIt.label)}</button>
              </div>
            `
                : ''
            }

            <div class="panel-card">
              <h2 class="section-label">Covers</h2>
              <div class="lab-covers-tags">
                ${meta.teaches.map((t) => `<span class="pill-badge">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
          </aside>
          <section class="live-results" id="labResults" aria-label="Live Python calculations"></section>
        </div>

        <div id="labLiveRows"></div>
        <section class="education-section" id="labEducationSection" aria-label="Algorithm Theory &amp; Reference Guide" style="margin-top:32px;"></section>
        <div class="studio-path-nav" style="padding:0;margin-top:24px;">
          <div class="studio-path-col">
            <span class="studio-path-label">Prerequisites</span>
            <div class="studio-path-chips">${navChips(meta.prerequisites, '&larr;') || '<span class="studio-path-none">Great starting point</span>'}</div>
          </div>
          <div class="studio-path-col">
            <span class="studio-path-label">Next</span>
            <div class="studio-path-chips">${navChips(meta.next, '&rarr;') || '<span class="studio-path-none">Explore the Gallery</span>'}</div>
          </div>
        </div>


      </div>
    `;

    root.querySelectorAll('[data-nav-view]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        window.MLPortal.setView(a.getAttribute('data-nav-view'));
      });
    });

    root.querySelectorAll('[data-open-algo]').forEach((b) => {
      b.addEventListener('click', () => window.MLPortal.openAlgorithm(b.getAttribute('data-open-algo')));
    });

    root.querySelectorAll('[data-lab-ctrl]').forEach((el) => {
      const cid = el.getAttribute('data-lab-ctrl');
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        activeState[cid] = el.tagName === 'SELECT' ? el.value : Number(el.value);
        const valEl = document.getElementById('lab-val-' + cid);
        if (valEl) valEl.textContent = String(activeState[cid]);
        if (typeof def.onControlChange === 'function') {
          def.onControlChange(activeState, cid, activeState[cid]);
        }
        redraw();
      });
    });

    const breakBtn = document.getElementById('labBreakBtn');
    const resetBtn = document.getElementById('labResetBtn');
    const banner = document.getElementById('labBreakBanner');

    if (breakBtn && def.breakIt) {
      breakBtn.addEventListener('click', () => {
        def.breakIt.apply(activeState);
        syncControlsUI(def);
        activeBreakNote = def.breakIt.note;
        if (banner) {
          banner.innerHTML = `
            <div class="break-banner-text">
              <strong>${escapeHtml(def.breakIt.label)}</strong>
              <span>${escapeHtml(activeBreakNote)}</span>
            </div>
            <button type="button" class="btn btn-sm" id="labDismissBreak">Dismiss</button>
          `;
          banner.classList.remove('hidden');
          const d = document.getElementById('labDismissBreak');
          if (d) d.addEventListener('click', () => banner.classList.add('hidden'));
        }
        redraw();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeState = defaultsFor(def);
        if (typeof def.resetPoints === 'function') def.resetPoints(activeState);
        syncControlsUI(def);
        if (banner) banner.classList.add('hidden');
        redraw();
      });
    }

    // Canvas Point Interactions (Drag Points / Surface Clicks)
    const canvas = document.getElementById('labCanvas');
    const coordEl = document.getElementById('labCoordReadout');
    const bounds = def.bounds || { xMin: -4, xMax: 4, yMin: -4, yMax: 4 };
    let dragTarget = null;

    function canvasToMath(clientX, clientY) {
      if (!canvas || !canvas.getBoundingClientRect) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const rw = rect.width || 640;
      const rh = rect.height || 400;
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      if (activeId === 'decision-boundaries') {
        const cw = (rw-30)/2, ch = (rh-30)/2;
        const u = px - (px < rw/2 ? 10 : 20+cw);
        const v = py - (py < rh/2 ? 10 : 20+ch);
        return {x:10*u/cw-5,y:5-10*v/ch};
      }
      if (activeId==='polynomial-regression') {
        bounds.xMax=activeState.extrap;
        bounds.xMin=-activeState.extrap;
      }
      const clampedPx = Math.max(0, Math.min(rw, px));
      const clampedPy = Math.max(0, Math.min(rh, py));
      const x = bounds.xMin + (clampedPx / rw) * (bounds.xMax - bounds.xMin);
      const y = bounds.yMin + ((rh - clampedPy) / rh) * (bounds.yMax - bounds.yMin);
      return { x, y };
    }

    function mathToCanvasPx(mx, my) {
      if (!canvas || !canvas.getBoundingClientRect) return { px: 0, py: 0 };
      const rect = canvas.getBoundingClientRect();
      const rw = rect.width || 640;
      const rh = rect.height || 400;
      const px = ((mx - bounds.xMin) / (bounds.xMax - bounds.xMin)) * rw;
      const py = rh - ((my - bounds.yMin) / (bounds.yMax - bounds.yMin)) * rh;
      return { px, py };
    }

    if (canvas && canvas.addEventListener) {
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const rect = canvas.getBoundingClientRect();
        const mouse = { px: e.clientX - rect.left, py: e.clientY - rect.top };
        const pt = canvasToMath(e.clientX, e.clientY);
        if (typeof def.findDraggable === 'function') {
          const hit = def.findDraggable(activeState, pt, mathToCanvasPx, mouse);
          if (hit) {
            dragTarget = hit;
            try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
            canvas.style.cursor = 'grabbing';
            e.preventDefault();
            return;
          }
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouse = { px: e.clientX - rect.left, py: e.clientY - rect.top };
        const pt = canvasToMath(e.clientX, e.clientY);
        if (coordEl) coordEl.textContent = `x: ${pt.x.toFixed(2)}, y: ${pt.y.toFixed(2)}`;

        if (dragTarget && typeof def.onDrag === 'function') {
          def.onDrag(activeState, dragTarget, pt);
          syncControlsUI(def);
          redraw();
        } else if (typeof def.findDraggable === 'function') {
          const hover = def.findDraggable(activeState, pt, mathToCanvasPx, mouse);
          canvas.style.cursor = hover ? 'grab' : 'default';
        }
      });

      const endDrag = (e) => {
        if (dragTarget) {
          try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
          dragTarget = null;
          canvas.style.cursor = 'default';
          redraw();
        }
      };

      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      canvas.addEventListener('click', (e) => {
        if (dragTarget) return;
        const pt = canvasToMath(e.clientX, e.clientY);
        if (typeof def.onCanvasClick === 'function') {
          def.onCanvasClick(activeState, pt);
          redraw();
        }
      });

      canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
    }

    const addPointsBtn = document.getElementById('labAddPointsBtn');
    if (addPointsBtn) {
      addPointsBtn.addEventListener('click', () => {
        if (typeof def.addPointsBatch === 'function') {
          def.addPointsBatch(activeState);
          syncControlsUI(def);
          redraw();
        }
      });
    }

    const resetDataBtn = document.getElementById('labResetDataBtn');
    if (resetDataBtn) {
      resetDataBtn.addEventListener('click', () => {
        if (typeof def.resetPoints === 'function') {
          def.resetPoints(activeState);
          syncControlsUI(def);
          redraw();
        }
      });
    }

    const addOutlierBtn = document.getElementById('labAddOutlierBtn');
    if (addOutlierBtn) {
      addOutlierBtn.addEventListener('click', () => {
        if (typeof def.addOutlierAction === 'function') {
          def.addOutlierAction(activeState);
          syncControlsUI(def);
          redraw();
        }
      });
    }

    redraw();

    if (typeof window.renderEducationSection === 'function') {
      const eduSec = document.getElementById('labEducationSection');
      if (eduSec) {
        window.renderEducationSection(id, eduSec);
      }
    }
  }

  window.addEventListener('resize', () => {
    if (activeId) requestAnimationFrame(redraw);
  });
  window.addEventListener('mlas:theme-change', () => {
    if (activeId) requestAnimationFrame(redraw);
  });

  window.MLLabRunner = { openLab, redraw };
})();
