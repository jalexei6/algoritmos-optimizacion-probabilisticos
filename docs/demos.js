/* ==========================================================================
   Motores Interactivos — Presentación Reveal.js ("Papel y Tinta")
   Algoritmos: #38 Branch & Bound, #42 Las Vegas, #45 Miller-Rabin, #44 Karger
   ========================================================================== */

(function () {
  'use strict';

  function blurOnClick(el) {
    if (el && typeof el.blur === 'function') {
      el.blur();
    }
  }

  function protectInputsFromReveal() {
    document.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('keydown', (e) => {
        e.stopPropagation();
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. NAVEGACIÓN SUPERIOR Y TARJETAS DE PORTADA
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navButtons = Array.from(document.querySelectorAll('.top-nav-btn'));
    const coverCards = Array.from(document.querySelectorAll('.topic-card-nav'));

    function goToHorizontal(h) {
      if (window.Reveal && typeof window.Reveal.slide === 'function') {
        window.Reveal.slide(h, 0);
      }
    }

    navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = parseInt(btn.getAttribute('data-h'), 10);
        goToHorizontal(h);
        blurOnClick(btn);
      });
    });

    coverCards.forEach((card) => {
      card.addEventListener('click', () => {
        const h = parseInt(card.getAttribute('data-h'), 10);
        goToHorizontal(h);
        blurOnClick(card);
      });
    });

    function syncActiveNav(indexh) {
      let target = String(indexh);
      if (indexh <= 1) target = '0';
      if (indexh >= 7) target = '6';

      navButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-h') === target);
      });
    }

    function syncSlideTheme(slideEl) {
      const isDark = Boolean(slideEl && slideEl.classList.contains('theme-cover'));
      document.body.classList.toggle('is-dark-slide', isDark);
    }

    if (window.Reveal && typeof window.Reveal.on === 'function') {
      window.Reveal.on('slidechanged', (event) => {
        syncActiveNav(event.indexh);
        syncSlideTheme(event.currentSlide);
      });
      const current = window.Reveal.getIndices();
      syncActiveNav(current ? current.h : 0);
      syncSlideTheme(window.Reveal.getCurrentSlide ? window.Reveal.getCurrentSlide() : null);
    }
  }

  /* ------------------------------------------------------------------------
     2. SIMULADOR #38: RAMIFICACIÓN Y PODA (MOCHILA 0/1, W = 10)
        Ítems ordenados por v/w: (40,4)=10, (42,7)=6, (25,5)=5, (12,3)=4
     ------------------------------------------------------------------------ */
  function initBranchBound() {
    const svg = document.getElementById('bb-svg');
    const btnStep = document.getElementById('bb-step');
    const btnAuto = document.getElementById('bb-auto');
    const btnReset = document.getElementById('bb-reset');
    const elZ = document.getElementById('bb-zstar');
    const elVis = document.getElementById('bb-visited');
    const elPrune = document.getElementById('bb-pruned');
    const elLog = document.getElementById('bb-log');

    if (!svg || !btnStep) return;

    const nodes = [
      { id: 0, parent: null, edge: '', x: 430, y: 46, title: 'Raíz', sub: 'v=0, w=0 · UB=76' },
      { id: 1, parent: 0, edge: '+Obj1 (40,4)', x: 235, y: 138, title: 'N1 (+1)', sub: 'v=40, w=4 · UB=76' },
      { id: 2, parent: 0, edge: '−Obj1', x: 650, y: 138, title: 'N2 (−1)', sub: 'v=0, w=0 · UB=57' },
      { id: 3, parent: 1, edge: '+Obj2 (42,7)', x: 105, y: 234, title: 'N3 (+2)', sub: 'w=11 > 10' },
      { id: 4, parent: 1, edge: '−Obj2', x: 375, y: 234, title: 'N4 (−2)', sub: 'v=40, w=4 · UB=69' },
      { id: 5, parent: 4, edge: '+Obj3 (25,5)', x: 245, y: 326, title: 'N5 (+3)', sub: 'v=65, w=9 · UB=69' },
      { id: 6, parent: 4, edge: '−Obj3', x: 520, y: 326, title: 'N6 (−3)', sub: 'v=40, w=4 · UB=52' },
      { id: 7, parent: 5, edge: '+Obj4 (12,3)', x: 135, y: 400, title: 'N7 (+4)', sub: 'w=12 > 10' },
      { id: 8, parent: 5, edge: '−Obj4', x: 365, y: 400, title: 'N8 (−4)', sub: 'v=65, w=9 · ÓPTIMO' }
    ];

    const steps = [
      {
        states: { 0: 'active' },
        zStar: 0,
        visited: 1,
        prunedTree: 0,
        msg: 'Paso 1: Evaluamos la <strong>Raíz</strong>. La relajación fraccionaria da <code>UB = 76</code>. Se inserta en la cola de prioridad.'
      },
      {
        states: { 0: 'done', 1: 'active', 2: 'queued' },
        zStar: 40,
        visited: 3,
        prunedTree: 0,
        msg: 'Paso 2: Ramificamos Obj 1 (40,4). <strong>N1 (+1)</strong> es factible y actualiza <code>Z* = 40</code> (<code>UB = 76</code>). <strong>N2 (−1)</strong> queda en cola con <code>UB = 57</code>.'
      },
      {
        states: { 0: 'done', 1: 'done', 2: 'queued', 3: 'infeasible', 4: 'active' },
        zStar: 40,
        visited: 5,
        prunedTree: 7,
        msg: 'Paso 3: Expandimos <strong>N1</strong> (mayor cota). <strong>N3 (+2)</strong> excede peso (<code>w = 11 &gt; 10</code>) ⇒ <strong>Podado por infactibilidad</strong>. <strong>N4 (−2)</strong> entra con <code>UB = 69</code>.'
      },
      {
        states: { 0: 'done', 1: 'done', 2: 'queued', 3: 'infeasible', 4: 'done', 5: 'active', 6: 'pruned' },
        zStar: 65,
        visited: 7,
        prunedTree: 10,
        msg: 'Paso 4: Expandimos <strong>N4</strong> (<code>UB=69</code>). <strong>N5 (+3)</strong> logra <code>v = 65, w = 9</code> ⇒ nuevo récord <code>Z* = 65</code>! <strong>N6 (−3)</strong> tiene <code>UB = 52 ≤ 65</code> ⇒ <strong>Podado por cota</strong>.'
      },
      {
        states: { 0: 'done', 1: 'done', 2: 'pruned', 3: 'infeasible', 4: 'done', 5: 'active', 6: 'pruned' },
        zStar: 65,
        visited: 7,
        prunedTree: 22,
        msg: 'Paso 5 (Poda Masiva): Con <code>Z* = 65</code>, revisamos <strong>N2 (−1)</strong> en cola: su cota <code>UB = 57 ≤ 65</code>. Se poda todo su subárbol derecho (<strong>15 nodos</strong> eliminados de golpe).'
      },
      {
        states: { 0: 'done', 1: 'done', 2: 'pruned', 3: 'infeasible', 4: 'done', 5: 'done', 6: 'pruned', 7: 'infeasible', 8: 'optimal' },
        zStar: 65,
        visited: 9,
        prunedTree: 22,
        msg: 'Paso 6 (Certificación): Expandimos <strong>N5</strong>. <strong>N7 (+4)</strong> excede capacidad (<code>w = 12</code>). <strong>N8 (−4)</strong> certifica la solución óptima exacta: <code>{Obj 1, Obj 3}</code> con <strong>Z* = 65</strong> usando solo 9 de 31 nodos.'
      }
    ];

    let stepIdx = -1;
    let autoTimer = null;

    function colorByState(state) {
      switch (state) {
        case 'active': return { fill: '#E6F4F1', stroke: '#0F766E', text: '#0F172A' };
        case 'queued': return { fill: '#EFF6FF', stroke: '#1D4ED8', text: '#0F172A' };
        case 'done': return { fill: '#F8FAFC', stroke: '#94A3B8', text: '#0F172A' };
        case 'infeasible': return { fill: '#FEE2E2', stroke: '#DC2626', text: '#0F172A' };
        case 'pruned': return { fill: '#FEF3C7', stroke: '#B45309', text: '#0F172A' };
        case 'optimal': return { fill: '#CCFBF1', stroke: '#0F766E', text: '#0F172A' };
        default: return { fill: '#F4F7FA', stroke: '#DCE3EC', text: '#64748B' };
      }
    }

    function render() {
      const curr = stepIdx >= 0 ? steps[stepIdx] : {
        states: {},
        zStar: 0,
        visited: 0,
        prunedTree: 0,
        msg: 'Presiona <strong>Paso siguiente</strong> para iniciar la exploración Best-First desde la raíz (<code>UB = 76</code>).'
      };

      const ns = 'http://www.w3.org/2000/svg';
      svg.innerHTML = '';

      // Dibujar aristas primero
      nodes.forEach((n) => {
        if (n.parent === null) return;
        const p = nodes[n.parent];
        const st = curr.states[n.id];
        const visible = Boolean(st);

        const x1 = p.x;
        const y1 = p.y + 22;
        const x2 = n.x;
        const y2 = n.y - 22;

        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', !visible ? '#DCE3EC' : (st === 'optimal' ? '#0F766E' : st === 'infeasible' ? '#DC2626' : st === 'pruned' ? '#B45309' : '#0F766E'));
        line.setAttribute('stroke-width', visible ? '2' : '1.2');
        if (st === 'pruned' || st === 'infeasible') {
          line.setAttribute('stroke-dasharray', '5,4');
        }
        svg.appendChild(line);

        // Etiqueta de arista con fondo blanco para evitar cruce de líneas sobre el texto
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const pillW = Math.max(46, n.edge.length * 6.8 + 14);
        const pillH = 18;

        const pill = document.createElementNS(ns, 'rect');
        pill.setAttribute('x', mx - pillW / 2);
        pill.setAttribute('y', my - pillH / 2);
        pill.setAttribute('width', pillW);
        pill.setAttribute('height', pillH);
        pill.setAttribute('rx', '4');
        pill.setAttribute('fill', '#FFFFFF');
        pill.setAttribute('stroke', '#DCE3EC');
        pill.setAttribute('stroke-width', '1');
        svg.appendChild(pill);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', mx);
        lbl.setAttribute('y', my + 3.5);
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('font-size', '10');
        lbl.setAttribute('font-weight', '600');
        lbl.setAttribute('font-family', 'JetBrains Mono, monospace');
        lbl.setAttribute('fill', visible ? '#0F172A' : '#94A3B8');
        lbl.textContent = n.edge;
        svg.appendChild(lbl);
      });

      // Dibujar nodos
      nodes.forEach((n) => {
        const st = curr.states[n.id];
        const pal = colorByState(st);
        const g = document.createElementNS(ns, 'g');

        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', n.x - 70);
        rect.setAttribute('y', n.y - 22);
        rect.setAttribute('width', 140);
        rect.setAttribute('height', 44);
        rect.setAttribute('rx', 8);
        rect.setAttribute('fill', pal.fill);
        rect.setAttribute('stroke', pal.stroke);
        rect.setAttribute('stroke-width', st === 'active' || st === 'optimal' ? '2' : '1.5');
        g.appendChild(rect);

        const t1 = document.createElementNS(ns, 'text');
        t1.setAttribute('x', n.x);
        t1.setAttribute('y', n.y - 4);
        t1.setAttribute('text-anchor', 'middle');
        t1.setAttribute('font-size', '11');
        t1.setAttribute('font-weight', '700');
        t1.setAttribute('font-family', 'Plus Jakarta Sans, sans-serif');
        t1.setAttribute('fill', pal.text);
        t1.textContent = st === 'pruned' ? `${n.title} [PODADO]` : st === 'infeasible' ? `${n.title} [INFACT.]` : n.title;
        g.appendChild(t1);

        const t2 = document.createElementNS(ns, 'text');
        t2.setAttribute('x', n.x);
        t2.setAttribute('y', n.y + 12);
        t2.setAttribute('text-anchor', 'middle');
        t2.setAttribute('font-size', '10');
        t2.setAttribute('font-family', 'JetBrains Mono, monospace');
        t2.setAttribute('fill', pal.text);
        t2.textContent = n.sub;
        g.appendChild(t2);

        svg.appendChild(g);
      });

      // Anotación de subárbol podado en N2
      if (curr.states[2] === 'pruned') {
        const bg = document.createElementNS(ns, 'rect');
        bg.setAttribute('x', 525);
        bg.setAttribute('y', 173);
        bg.setAttribute('width', 250);
        bg.setAttribute('height', 22);
        bg.setAttribute('rx', '5');
        bg.setAttribute('fill', '#FEF3C7');
        bg.setAttribute('stroke', '#F59E0B');
        bg.setAttribute('stroke-width', '1');
        svg.appendChild(bg);

        const badge = document.createElementNS(ns, 'text');
        badge.setAttribute('x', 650);
        badge.setAttribute('y', 188);
        badge.setAttribute('text-anchor', 'middle');
        badge.setAttribute('font-size', '10.5');
        badge.setAttribute('font-weight', '700');
        badge.setAttribute('font-family', 'JetBrains Mono, monospace');
        badge.setAttribute('fill', '#B45309');
        badge.textContent = '✂ 15 nodos descartados (UB 57 ≤ Z* 65)';
        svg.appendChild(badge);
      }

      elZ.textContent = String(curr.zStar);
      elVis.textContent = `${curr.visited} / 31`;
      elPrune.textContent = `${Math.round((curr.prunedTree / 31) * 100)}%`;
      elLog.innerHTML = curr.msg;

      btnStep.disabled = stepIdx >= steps.length - 1;
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
        btnAuto.textContent = 'Auto-ejecutar';
      }
    }

    btnStep.addEventListener('click', () => {
      stopAuto();
      if (stepIdx < steps.length - 1) {
        stepIdx += 1;
        render();
      }
      blurOnClick(btnStep);
    });

    btnAuto.addEventListener('click', () => {
      if (autoTimer) {
        stopAuto();
        blurOnClick(btnAuto);
        return;
      }
      if (stepIdx >= steps.length - 1) {
        stepIdx = -1;
        render();
      }
      btnAuto.textContent = 'Pausar';
      autoTimer = setInterval(() => {
        if (stepIdx < steps.length - 1) {
          stepIdx += 1;
          render();
        } else {
          stopAuto();
        }
      }, 1350);
      blurOnClick(btnAuto);
    });

    btnReset.addEventListener('click', () => {
      stopAuto();
      stepIdx = -1;
      render();
      blurOnClick(btnReset);
    });

    render();
  }

  /* ------------------------------------------------------------------------
     3. SIMULADOR #42: ALGORITMO DE LAS VEGAS (CARRERA QUICKSORT)
     ------------------------------------------------------------------------ */
  function generateInputArray(type, n) {
    const arr = Array.from({ length: n }, (_, i) => i + 1);
    if (type === 'sorted') return arr;
    if (type === 'reverse') return arr.slice().reverse();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildQuickSortTrace(initialArr, isLasVegas) {
    const a = initialArr.slice();
    const frames = [];
    const sortedIndices = new Set();
    let comparisons = 0;

    function pushFrame(pivotIdx, compareIdx) {
      frames.push({
        arr: a.slice(),
        pivot: pivotIdx,
        compare: compareIdx,
        sorted: new Set(sortedIndices),
        comps: comparisons
      });
    }

    function partition(lo, hi) {
      if (isLasVegas) {
        const r = lo + Math.floor(Math.random() * (hi - lo + 1));
        const t = a[r];
        a[r] = a[hi];
        a[hi] = t;
      }
      const pivotVal = a[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons += 1;
        pushFrame(hi, j);
        if (a[j] <= pivotVal) {
          const tmp = a[i];
          a[i] = a[j];
          a[j] = tmp;
          i += 1;
        }
      }
      const tmp = a[i];
      a[i] = a[hi];
      a[hi] = tmp;
      sortedIndices.add(i);
      pushFrame(i, -1);
      return i;
    }

    function qs(lo, hi) {
      if (lo === hi) {
        sortedIndices.add(lo);
        pushFrame(-1, -1);
        return;
      }
      if (lo < hi) {
        const p = partition(lo, hi);
        qs(lo, p - 1);
        qs(p + 1, hi);
      }
    }

    pushFrame(-1, -1);
    qs(0, a.length - 1);
    for (let k = 0; k < a.length; k++) sortedIndices.add(k);
    pushFrame(-1, -1);
    return { frames, totalComps: comparisons, finalArr: a };
  }

  function initLasVegas() {
    const selInput = document.getElementById('lv-input-type');
    const btnStart = document.getElementById('lv-start');
    const btnReroll = document.getElementById('lv-reroll');
    const btnReset = document.getElementById('lv-reset');
    const elStatus = document.getElementById('lv-status');
    const elDetBars = document.getElementById('lv-det-bars');
    const elRndBars = document.getElementById('lv-rnd-bars');
    const elDetOps = document.getElementById('lv-det-ops');
    const elRndOps = document.getElementById('lv-rnd-ops');
    const elHistory = document.getElementById('lv-history');

    if (!selInput || !btnStart) return;

    const N = 24;
    let baseArray = generateInputArray(selInput.value, N);
    let raceTimer = null;
    const lvHistory = [];

    function renderBars(container, frame) {
      container.innerHTML = '';
      frame.arr.forEach((val, idx) => {
        const bar = document.createElement('div');
        bar.className = 'race-bar';
        if (frame.sorted.has(idx)) bar.classList.add('sorted');
        else if (idx === frame.pivot) bar.classList.add('pivot');
        else if (idx === frame.compare) bar.classList.add('compare');
        bar.style.height = `${Math.round((val / N) * 100)}%`;
        container.appendChild(bar);
      });
    }

    function renderHistory() {
      elHistory.innerHTML = '';
      if (lvHistory.length === 0) {
        elHistory.innerHTML = '<span style="font-size:0.45em; color:#6b7280; align-self:center; margin:auto;">Inicia una carrera para registrar las variaciones de T</span>';
        return;
      }
      const maxV = Math.max(...lvHistory, 120);
      lvHistory.forEach((val, i) => {
        const col = document.createElement('div');
        col.className = 'lv-hist-col';
        const bar = document.createElement('div');
        bar.className = 'lv-hist-bar';
        bar.style.height = `${Math.max(16, Math.round((val / maxV) * 30))}px`;
        const lbl = document.createElement('span');
        lbl.className = 'lv-hist-lbl';
        lbl.textContent = `${val}`;
        lbl.title = `Corrida ${i + 1}: ${val} comparaciones`;
        col.appendChild(bar);
        col.appendChild(lbl);
        elHistory.appendChild(col);
      });
    }

    function stopRace() {
      if (raceTimer) {
        clearInterval(raceTimer);
        raceTimer = null;
      }
    }

    function resetVisual() {
      stopRace();
      baseArray = generateInputArray(selInput.value, N);
      const emptyFrame = { arr: baseArray, pivot: -1, compare: -1, sorted: new Set(), comps: 0 };
      renderBars(elDetBars, emptyFrame);
      renderBars(elRndBars, emptyFrame);
      elDetOps.textContent = '0 comp.';
      elRndOps.textContent = '0 comp.';
      elStatus.className = 'badge badge-info';
      elStatus.textContent = 'Listo para competir';
    }

    function runRace() {
      stopRace();
      const detTrace = buildQuickSortTrace(baseArray, false);
      const rndTrace = buildQuickSortTrace(baseArray, true);

      let iDet = 0;
      let iRnd = 0;
      let lvRecorded = false;

      elStatus.className = 'badge badge-warn';
      elStatus.textContent = 'Carrera en curso...';

      raceTimer = setInterval(() => {
        const fDet = detTrace.frames[Math.min(iDet, detTrace.frames.length - 1)];
        const fRnd = rndTrace.frames[Math.min(iRnd, rndTrace.frames.length - 1)];

        renderBars(elDetBars, fDet);
        renderBars(elRndBars, fRnd);
        elDetOps.textContent = `${fDet.comps} comp.`;
        elRndOps.textContent = `${fRnd.comps} comp.`;

        if (!lvRecorded && iRnd >= rndTrace.frames.length - 1) {
          lvRecorded = true;
          lvHistory.push(rndTrace.totalComps);
          if (lvHistory.length > 8) lvHistory.shift();
          renderHistory();
          elStatus.className = 'badge badge-ok';
          elStatus.textContent = `¡Las Vegas terminó primero (${rndTrace.totalComps} comp.)!`;
        }

        if (iDet >= detTrace.frames.length - 1 && iRnd >= rndTrace.frames.length - 1) {
          stopRace();
          elStatus.className = 'badge badge-ok';
          elStatus.textContent = `Ambos exactos · Det: ${detTrace.totalComps} vs Las Vegas: ${rndTrace.totalComps}`;
        }

        iDet += 1;
        iRnd += 1;
      }, 36);
    }

    selInput.addEventListener('change', resetVisual);
    btnStart.addEventListener('click', () => {
      runRace();
      blurOnClick(btnStart);
    });
    btnReroll.addEventListener('click', () => {
      runRace();
      blurOnClick(btnReroll);
    });
    btnReset.addEventListener('click', () => {
      resetVisual();
      blurOnClick(btnReset);
    });

    resetVisual();
    renderHistory();
  }

  /* ------------------------------------------------------------------------
     4. SIMULADOR #45: TEST DE PRIMALIDAD DE MILLER-RABIN (BigInt)
     ------------------------------------------------------------------------ */
  function modPow(base, exp, mod) {
    let result = 1n;
    let b = ((base % mod) + mod) % mod;
    let e = exp;
    while (e > 0n) {
      if ((e & 1n) === 1n) result = (result * b) % mod;
      b = (b * b) % mod;
      e >>= 1n;
    }
    return result;
  }

  function decomposeNMinusOne(n) {
    let d = n - 1n;
    let r = 0;
    while ((d & 1n) === 0n) {
      d >>= 1n;
      r += 1;
    }
    return { r, d };
  }

  function randomBigIntBetween(min, max) {
    const span = max - min + 1n;
    if (span <= BigInt(Number.MAX_SAFE_INTEGER)) {
      return min + BigInt(Math.floor(Math.random() * Number(span)));
    }
    const bits = span.toString(2).length;
    while (true) {
      let val = 0n;
      for (let i = 0; i < bits; i += 30) {
        const chunk = BigInt(Math.floor(Math.random() * (1 << 30)));
        val = (val << 30n) | chunk;
      }
      val = val % span;
      return min + val;
    }
  }

  function testSingleWitness(n, a) {
    const { r, d } = decomposeNMinusOne(n);
    let x = modPow(a, d, n);
    const initial = x;
    const squarings = [];

    if (x === 1n || x === n - 1n) {
      return {
        a,
        initial,
        squarings,
        isComposite: false,
        reason: x === 1n ? 'a^d ≡ 1 (mod n)' : 'a^d ≡ n−1 (mod n)'
      };
    }

    for (let i = 1; i < r; i++) {
      const prev = x;
      x = (x * x) % n;
      squarings.push(x.toString());
      if (x === n - 1n) {
        return {
          a,
          initial,
          squarings,
          isComposite: false,
          reason: `Alcanzó n−1 en paso ${i}`
        };
      }
      if (x === 1n) {
        return {
          a,
          initial,
          squarings,
          isComposite: true,
          reason: `Raíz no trivial: ${prev}² ≡ 1 (mod n)`
        };
      }
    }

    return {
      a,
      initial,
      squarings,
      isComposite: true,
      reason: 'No alcanzó n−1 (falló Fermat)'
    };
  }

  function initMillerRabin() {
    const inputN = document.getElementById('mr-n');
    const sliderK = document.getElementById('mr-k');
    const elKVal = document.getElementById('mr-k-val');
    const elErrBound = document.getElementById('mr-err-bound');
    const elDecomp = document.getElementById('mr-decomp');
    const elRoundsDone = document.getElementById('mr-rounds-done');
    const elVerdict = document.getElementById('mr-verdict');
    const elTbody = document.getElementById('mr-tbody');
    const btnRun = document.getElementById('mr-run');
    const btnStep = document.getElementById('mr-step');
    const btnCarmichael = document.getElementById('mr-carmichael');
    const presets = Array.from(document.querySelectorAll('.mr-preset'));

    if (!inputN || !btnRun) return;

    let rounds = [];
    let foundComposite = false;

    function formatErrBound(k) {
      const p = Math.pow(4, -k) * 100;
      if (p >= 0.001) return `${p.toFixed(3)}%`;
      return `${p.toExponential(1)}%`;
    }

    function parseTargetN() {
      const clean = inputN.value.trim();
      if (!/^\d+$/.test(clean)) return { error: 'Ingresa un entero positivo válido.' };
      const n = BigInt(clean);
      if (n < 4n) {
        if (n === 2n || n === 3n) return { specialPrime: n };
        return { error: 'Ingresa un entero n ≥ 4.' };
      }
      if ((n & 1n) === 0n) return { specialEven: n };
      return { n };
    }

    function updateHeaderStats() {
      const k = parseInt(sliderK.value, 10);
      elKVal.textContent = String(k);
      elErrBound.textContent = formatErrBound(k);

      const parsed = parseTargetN();
      if (parsed.n) {
        const { r, d } = decomposeNMinusOne(parsed.n);
        elDecomp.textContent = `${parsed.n - 1n} = 2^${r} × ${d}`;
      } else if (parsed.specialEven) {
        elDecomp.textContent = 'n es par';
      } else if (parsed.specialPrime) {
        elDecomp.textContent = `n = ${parsed.specialPrime}`;
      } else {
        elDecomp.textContent = '—';
      }
    }

    function renderTable() {
      elTbody.innerHTML = '';
      rounds.forEach((row, idx) => {
        const tr = document.createElement('tr');
        const seq = row.squarings.length ? row.squarings.join(' → ') : '—';
        const badge = row.isComposite
          ? `<span class="badge badge-err">Testigo (${row.reason})</span>`
          : `<span class="badge badge-ok">Pasa (${row.reason})</span>`;
        tr.innerHTML = `
          <td>#${idx + 1}</td>
          <td>${row.a}</td>
          <td>${row.initial}</td>
          <td>${seq}</td>
          <td>${badge}</td>
        `;
        elTbody.appendChild(tr);
      });

      elRoundsDone.textContent = String(rounds.length);
      if (rounds.length === 0) {
        elVerdict.style.color = '#0F766E';
        elVerdict.textContent = 'Listo';
      } else if (foundComposite) {
        elVerdict.style.color = '#DC2626';
        elVerdict.textContent = 'COMPUESTO (100% seguro)';
      } else {
        elVerdict.style.color = '#0F766E';
        elVerdict.textContent = `PROBABLE PRIMO (err ≤ 4^-${rounds.length})`;
      }
    }

    function resetRounds() {
      rounds = [];
      foundComposite = false;
      updateHeaderStats();
      renderTable();
    }

    function executeRounds(count, fixedFirstBase) {
      const parsed = parseTargetN();
      updateHeaderStats();

      if (parsed.error) {
        elVerdict.style.color = '#DC2626';
        elVerdict.textContent = parsed.error;
        return;
      }
      if (parsed.specialPrime) {
        elVerdict.style.color = '#0F766E';
        elVerdict.textContent = 'PRIMO (caso base)';
        return;
      }
      if (parsed.specialEven) {
        elVerdict.style.color = '#DC2626';
        elVerdict.textContent = 'COMPUESTO (divisible por 2)';
        return;
      }

      const n = parsed.n;
      for (let i = 0; i < count; i++) {
        const a = (i === 0 && fixedFirstBase !== undefined)
          ? fixedFirstBase
          : randomBigIntBetween(2n, n - 2n);
        const res = testSingleWitness(n, a);
        rounds.push(res);
        if (res.isComposite) {
          foundComposite = true;
          break;
        }
      }
      renderTable();
    }

    sliderK.addEventListener('input', updateHeaderStats);
    inputN.addEventListener('input', () => {
      presets.forEach((p) => p.classList.toggle('active', p.getAttribute('data-n') === inputN.value.trim()));
      resetRounds();
    });

    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        inputN.value = btn.getAttribute('data-n');
        presets.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        resetRounds();
        executeRounds(parseInt(sliderK.value, 10));
        blurOnClick(btn);
      });
    });

    btnRun.addEventListener('click', () => {
      resetRounds();
      executeRounds(parseInt(sliderK.value, 10));
      blurOnClick(btnRun);
    });

    btnStep.addEventListener('click', () => {
      if (foundComposite) resetRounds();
      executeRounds(1);
      blurOnClick(btnStep);
    });

    btnCarmichael.addEventListener('click', () => {
      inputN.value = '561';
      presets.forEach((p) => p.classList.toggle('active', p.getAttribute('data-n') === '561'));
      resetRounds();
      executeRounds(1, 2n);
      elVerdict.style.color = '#DC2626';
      elVerdict.textContent = 'COMPUESTO (Fermat 2⁵⁶⁰≡1 falló, MR lo atrapó)';
      blurOnClick(btnCarmichael);
    });

    resetRounds();
    executeRounds(3);
  }

  /* ------------------------------------------------------------------------
     5. SIMULADOR #44: ALGORITMO DE KARGER (MIN-CUT EN MULTIGRAFO)
     ------------------------------------------------------------------------ */
  const KARGER_GRAPHS = {
    k4k4: {
      minCut: 2,
      nodes: [
        { id: 0, label: 'A', x: 110, y: 90 },
        { id: 1, label: 'B', x: 245, y: 90 },
        { id: 2, label: 'C', x: 245, y: 260 },
        { id: 3, label: 'D', x: 110, y: 260 },
        { id: 4, label: 'E', x: 435, y: 90 },
        { id: 5, label: 'F', x: 570, y: 90 },
        { id: 6, label: 'G', x: 435, y: 260 },
        { id: 7, label: 'H', x: 570, y: 260 }
      ],
      edges: [
        [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3],
        [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7],
        [1, 4], [2, 6]
      ]
    },
    bridge: {
      minCut: 1,
      nodes: [
        { id: 0, label: 'A', x: 115, y: 95 },
        { id: 1, label: 'B', x: 255, y: 175 },
        { id: 2, label: 'C', x: 115, y: 255 },
        { id: 3, label: 'D', x: 425, y: 175 },
        { id: 4, label: 'E', x: 565, y: 95 },
        { id: 5, label: 'F', x: 565, y: 255 }
      ],
      edges: [
        [0, 1], [1, 2], [0, 2],
        [3, 4], [4, 5], [3, 5],
        [1, 3]
      ]
    }
  };

  function cloneGraphState(key) {
    const spec = KARGER_GRAPHS[key];
    return {
      minCut: spec.minCut,
      nodes: spec.nodes.map((n) => ({ ...n, size: 1 })),
      edges: spec.edges.map(([u, v]) => ({ u, v }))
    };
  }

  function contractOnce(state) {
    if (state.nodes.length <= 2 || state.edges.length === 0) return null;
    const edgeIdx = Math.floor(Math.random() * state.edges.length);
    const chosen = state.edges[edgeIdx];
    const keepId = chosen.u;
    const dropId = chosen.v;

    const keepNode = state.nodes.find((n) => n.id === keepId);
    const dropNode = state.nodes.find((n) => n.id === dropId);
    if (!keepNode || !dropNode) return null;

    const totalSize = keepNode.size + dropNode.size;
    keepNode.x = (keepNode.x * keepNode.size + dropNode.x * dropNode.size) / totalSize;
    keepNode.y = (keepNode.y * keepNode.size + dropNode.y * dropNode.size) / totalSize;
    keepNode.label = `${keepNode.label},${dropNode.label}`;
    keepNode.size = totalSize;

    state.nodes = state.nodes.filter((n) => n.id !== dropId);
    state.edges = state.edges
      .map((e) => ({
        u: e.u === dropId ? keepId : e.u,
        v: e.v === dropId ? keepId : e.v
      }))
      .filter((e) => e.u !== e.v);

    return { label: keepNode.label, remainingNodes: state.nodes.length, remainingEdges: state.edges.length };
  }

  function runSingleKargerSilent(key) {
    const g = cloneGraphState(key);
    while (g.nodes.length > 2 && g.edges.length > 0) {
      contractOnce(g);
    }
    return g.edges.length;
  }

  function initKarger() {
    const svg = document.getElementById('kg-svg');
    const selGraph = document.getElementById('kg-graph-select');
    const btnStep = document.getElementById('kg-step');
    const btnFinish = document.getElementById('kg-finish');
    const btnReset = document.getElementById('kg-reset');
    const btnMc50 = document.getElementById('kg-mc50');
    const elNodesLeft = document.getElementById('kg-nodes-left');
    const elCurrCut = document.getElementById('kg-curr-cut');
    const elBestCut = document.getElementById('kg-best-cut');
    const elLog = document.getElementById('kg-log');
    const elHist = document.getElementById('kg-hist');
    const elHistTitle = document.getElementById('kg-hist-title');

    if (!svg || !btnStep) return;

    let state = cloneGraphState(selGraph.value);
    let bestCut = null;
    let histogram = {};

    function renderGraph() {
      const ns = 'http://www.w3.org/2000/svg';
      svg.innerHTML = '';

      // Agrupar aristas paralelas por par ordenado de IDs
      const groups = new Map();
      state.edges.forEach((e) => {
        const a = Math.min(e.u, e.v);
        const b = Math.max(e.u, e.v);
        const key = `${a}-${b}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push({ a, b });
      });

      groups.forEach((list) => {
        const { a, b } = list[0];
        const na = state.nodes.find((n) => n.id === a);
        const nb = state.nodes.find((n) => n.id === b);
        if (!na || !nb) return;

        const dx = nb.x - na.x;
        const dy = nb.y - na.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const count = list.length;
        list.forEach((_, idx) => {
          const offset = (idx - (count - 1) / 2) * 22;
          const cx = (na.x + nb.x) / 2 + nx * offset;
          const cy = (na.y + nb.y) / 2 + ny * offset;

          const path = document.createElementNS(ns, 'path');
          path.setAttribute('d', `M ${na.x} ${na.y} Q ${cx} ${cy} ${nb.x} ${nb.y}`);
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', state.nodes.length === 2 ? '#B45309' : '#94A3B8');
          path.setAttribute('stroke-width', state.nodes.length === 2 ? '2.8' : '1.8');
          path.setAttribute('opacity', '0.92');
          svg.appendChild(path);
        });
      });

      // Dibujar supernodos
      state.nodes.forEach((n) => {
        const g = document.createElementNS(ns, 'g');
        const radius = 20 + Math.min(n.size - 1, 5) * 4.5;

        const circle = document.createElementNS(ns, 'circle');
        circle.setAttribute('cx', n.x);
        circle.setAttribute('cy', n.y);
        circle.setAttribute('r', radius);
        circle.setAttribute('fill', n.size > 1 ? '#FEF3C7' : '#FFFFFF');
        circle.setAttribute('stroke', n.size > 1 ? '#B45309' : '#0F766E');
        circle.setAttribute('stroke-width', n.size > 1 ? '2.2' : '1.8');
        g.appendChild(circle);

        const text = document.createElementNS(ns, 'text');
        text.setAttribute('x', n.x);
        text.setAttribute('y', n.y + 4);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', n.label.length > 5 ? '10' : '12.5');
        text.setAttribute('font-weight', '700');
        text.setAttribute('font-family', 'JetBrains Mono, monospace');
        text.setAttribute('fill', '#0F172A');
        text.textContent = n.label;
        g.appendChild(text);

        svg.appendChild(g);
      });

      elNodesLeft.textContent = String(state.nodes.length);
      if (state.nodes.length === 2) {
        const cut = state.edges.length;
        elCurrCut.textContent = String(cut);
        if (bestCut === null || cut < bestCut) bestCut = cut;
      } else {
        elCurrCut.textContent = '—';
      }
      elBestCut.textContent = bestCut === null ? '—' : String(bestCut);

      const done = state.nodes.length <= 2;
      btnStep.disabled = done;
      btnFinish.disabled = done;
    }

    function renderHistogram(totalRuns) {
      elHist.innerHTML = '';
      const keys = Object.keys(histogram).map(Number).sort((a, b) => a - b);
      if (keys.length === 0) {
        elHist.innerHTML = '<span style="font-size:0.44em; color:#6b7280; margin:auto;">Sin repeticiones acumuladas</span>';
        return;
      }
      const maxCount = Math.max(...keys.map((k) => histogram[k]));
      const minOpt = KARGER_GRAPHS[selGraph.value].minCut;
      const optCount = histogram[minOpt] || 0;
      const pct = Math.round((optCount / totalRuns) * 100);
      elHistTitle.textContent = `50 repeticiones: Corte óptimo (${minOpt}) hallado ${optCount}/50 veces (${pct}% éxito).`;

      keys.forEach((cutSize) => {
        const count = histogram[cutSize];
        const col = document.createElement('div');
        col.className = 'kg-hist-col';

        const num = document.createElement('span');
        num.className = 'kg-hist-num';
        num.textContent = `${count}×`;

        const bar = document.createElement('div');
        bar.className = 'kg-hist-bar' + (cutSize === minOpt ? ' min-cut' : '');
        bar.style.height = `${Math.max(10, Math.round((count / maxCount) * 48))}px`;

        const lbl = document.createElement('span');
        lbl.className = 'lv-hist-lbl';
        lbl.textContent = `c=${cutSize}`;

        col.appendChild(num);
        col.appendChild(bar);
        col.appendChild(lbl);
        elHist.appendChild(col);
      });
    }

    function resetAll(clearBest) {
      state = cloneGraphState(selGraph.value);
      if (clearBest) {
        bestCut = null;
        histogram = {};
        elHistTitle.textContent = 'Distribución de cortes (Monte Carlo): ejecuta 50 repeticiones para ver la tasa de acierto.';
        renderHistogram(0);
      }
      elLog.innerHTML = 'Haz clic en <strong>Contraer 1 arista</strong> para fusionar extremos aleatorios hasta dejar 2 supernodos.';
      renderGraph();
    }

    btnStep.addEventListener('click', () => {
      const info = contractOnce(state);
      if (info) {
        if (info.remainingNodes === 2) {
          elLog.innerHTML = `Supernodo <code>{${info.label}}</code> creado. Quedan <strong>2 supernodos</strong> con <strong>${info.remainingEdges}</strong> aristas paralelas entre sí (corte estimado = ${info.remainingEdges}).`;
        } else {
          elLog.innerHTML = `Contracción aleatoria ⇒ supernodo <code>{${info.label}}</code>. Quedan <strong>${info.remainingNodes}</strong> supernodos y ${info.remainingEdges} aristas.`;
        }
      }
      renderGraph();
      blurOnClick(btnStep);
    });

    btnFinish.addEventListener('click', () => {
      while (state.nodes.length > 2 && state.edges.length > 0) {
        contractOnce(state);
      }
      elLog.innerHTML = `Corrida completada: quedaron 2 supernodos unidos por <strong>${state.edges.length}</strong> aristas.`;
      renderGraph();
      blurOnClick(btnFinish);
    });

    btnReset.addEventListener('click', () => {
      resetAll(false);
      blurOnClick(btnReset);
    });

    btnMc50.addEventListener('click', () => {
      histogram = {};
      bestCut = null;
      const gKey = selGraph.value;
      for (let i = 0; i < 50; i++) {
        const c = runSingleKargerSilent(gKey);
        histogram[c] = (histogram[c] || 0) + 1;
        if (bestCut === null || c < bestCut) bestCut = c;
      }
      renderHistogram(50);
      renderGraph();
      elLog.innerHTML = `50 corridas completadas. Mejor corte encontrado: <strong>${bestCut}</strong> (óptimo real = ${KARGER_GRAPHS[gKey].minCut}).`;
      blurOnClick(btnMc50);
    });

    selGraph.addEventListener('change', () => {
      resetAll(true);
    });

    resetAll(true);
  }

  /* ------------------------------------------------------------------------
     6. MINI-QUIZ INTERACTIVO
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const grid = document.getElementById('quiz-grid');
    const scoreEl = document.getElementById('quiz-score');
    const btnReset = document.getElementById('quiz-reset');
    if (!grid || !scoreEl) return;

    const questions = [
      {
        q: '1. En una empresa logística necesitas la ruta mínima garantizada (100% óptima) para 18 entregas usando cotas inferiores para descartar ramas:',
        opts: ['Branch & Bound (#38)', 'Las Vegas (#42)', 'Miller-Rabin (#45)', 'Karger (#44)'],
        ans: 0,
        exp: 'Correcto: Ramificación y Poda (#38) certifica el óptimo exacto en problemas NP-difíciles como el ruteo.'
      },
      {
        q: '2. Necesitas ordenar registros con respuesta siempre exacta, evitando que un atacante envíe datos ya ordenados para provocar tiempo O(n²):',
        opts: ['Monte Carlo', 'Las Vegas (#42)', 'Fuerza bruta', 'Karger (#44)'],
        ans: 1,
        exp: 'Correcto: Las Vegas (#42) mantiene exactitud 100% y acota el tiempo esperado E[T] frente a entradas adversarias.'
      },
      {
        q: '3. Al generar una clave RSA de 2048 bits, necesitas verificar si un entero gigante es primo con error menor a 4⁻⁴⁰:',
        opts: ['División hasta √n', 'Karger (#44)', 'Miller-Rabin (#45)', 'Branch & Bound (#38)'],
        ans: 2,
        exp: 'Correcto: Miller-Rabin (#45) logra error ≤ 4⁻ᵏ en O(k log³ n) sin caer en números de Carmichael.'
      },
      {
        q: '4. Quieres detectar los enlaces mínimos cuya caída desconectaría una red de fibra óptica repitiendo contracciones aleatorias:',
        opts: ['Las Vegas (#42)', 'Miller-Rabin (#45)', 'Branch & Bound (#38)', 'Karger (#44)'],
        ans: 3,
        exp: 'Correcto: Karger (#44) estima el corte mínimo global contrayendo aristas hasta 2 supernodos y amplificando O(n² log n) veces.'
      }
    ];

    let score = 0;

    function renderQuiz() {
      score = 0;
      scoreEl.textContent = `Puntaje: 0 / ${questions.length}`;
      grid.innerHTML = '';

      questions.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'quiz-card';

        const qEl = document.createElement('div');
        qEl.className = 'quiz-q';
        qEl.textContent = item.q;
        card.appendChild(qEl);

        const optsEl = document.createElement('div');
        optsEl.className = 'quiz-opts';

        const fbEl = document.createElement('div');
        fbEl.className = 'quiz-feedback';
        fbEl.textContent = 'Selecciona una opción...';

        const buttons = item.opts.map((label, idx) => {
          const b = document.createElement('button');
          b.className = 'quiz-opt';
          b.textContent = label;
          b.addEventListener('click', () => {
            buttons.forEach((other) => { other.disabled = true; });
            if (idx === item.ans) {
              b.classList.add('correct');
              score += 1;
              scoreEl.textContent = `Puntaje: ${score} / ${questions.length}`;
              fbEl.style.color = '#0F766E';
              fbEl.textContent = item.exp;
            } else {
              b.classList.add('wrong');
              buttons[item.ans].classList.add('correct');
              fbEl.style.color = '#DC2626';
              fbEl.textContent = `Respuesta correcta: ${item.opts[item.ans]}.`;
            }
            blurOnClick(b);
          });
          optsEl.appendChild(b);
          return b;
        });

        card.appendChild(optsEl);
        card.appendChild(fbEl);
        grid.appendChild(card);
      });
    }

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        renderQuiz();
        blurOnClick(btnReset);
      });
    }

    renderQuiz();
  }

  /* ------------------------------------------------------------------------
     API PÚBLICA
     ------------------------------------------------------------------------ */
  window.AlgoDemos = {
    init: function () {
      protectInputsFromReveal();
      initNavigation();
      initBranchBound();
      initLasVegas();
      initMillerRabin();
      initKarger();
      initQuiz();
    },
    _testHelpers: {
      modPow,
      decomposeNMinusOne,
      testSingleWitness,
      buildQuickSortTrace,
      runSingleKargerSilent
    }
  };
})();
