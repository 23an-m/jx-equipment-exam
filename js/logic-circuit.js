/* 直流电路求解纯逻辑：并查集求网表 + 改进节点法(MNA)；浏览器 / Node 均可加载 */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};

  function UF() {
    this.p = new Map();
  }
  UF.prototype.add = function (k) { if (!this.p.has(k)) this.p.set(k, k); };
  UF.prototype.find = function (k) {
    let r = k;
    while (this.p.get(r) !== r) r = this.p.get(r);
    while (this.p.get(k) !== r) { const n = this.p.get(k); this.p.set(k, r); k = n; }
    return r;
  };
  UF.prototype.union = function (a, b) {
    const ra = this.find(a), rb = this.find(b);
    if (ra !== rb) this.p.set(ra, rb);
  };
  UF.prototype.keys = function () { return Array.from(this.p.keys()); };

  function buildNets(comps, wires) {
    const uf = new UF();
    const key = (id, t) => id + ':' + t;
    comps.forEach(c => { uf.add(key(c.id, 'a')); uf.add(key(c.id, 'b')); });
    (wires || []).forEach(w => { if (uf.p.has(w.a) && uf.p.has(w.b)) uf.union(w.a, w.b); });
    return { uf, key };
  }

  // 端口 net 映射（供串/并联拓扑判断）
  function netMap(comps, wires) {
    const { uf, key } = buildNets(comps, wires);
    const roots = new Map();
    let n = 0;
    uf.keys().forEach(k => { const r = uf.find(k); if (!roots.has(r)) roots.set(r, n++); });
    return { netOf: (id, t) => roots.get(uf.find(key(id, t))) };
  }

  function gauss(A, z) {
    const n = z.length;
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
      if (Math.abs(A[piv][col]) < 1e-12) return null; // 奇异：电路未形成闭合回路
      if (piv !== col) { const t = A[piv]; A[piv] = A[col]; A[col] = t; const tz = z[piv]; z[piv] = z[col]; z[col] = tz; }
      const d = A[col][col];
      for (let c = col; c < n; c++) A[col][c] /= d;
      z[col] /= d;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = A[r][col];
        if (!f) continue;
        for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
        z[r] -= f * z[col];
      }
    }
    return z;
  }

  // 元件：{id, type:'source'|'switch'|'resistor'|'ammeter'|'lamp', r?, closed?}；端子 a、b
  // source 的 a 为正极、b 为负极，电动势 12V
  function solveCircuit(comps, wires) {
    const source = comps.find(c => c.type === 'source');
    if (!source) return { status: 'no-source' };
    const { uf, key } = buildNets(comps, wires);
    const netIds = new Map();
    let nNets = 0;
    uf.keys().forEach(k => { const r = uf.find(k); if (!netIds.has(r)) netIds.set(r, nNets++); });
    const netOf = (id, t) => netIds.get(uf.find(key(id, t)));

    const elems = [];
    comps.forEach(c => {
      const na = netOf(c.id, 'a'), nb = netOf(c.id, 'b');
      if (c.type === 'resistor') elems.push({ kind: 'R', id: c.id, na, nb, value: Math.max(1e-6, c.r || 100) });
      else if (c.type === 'lamp') elems.push({ kind: 'R', id: c.id, na, nb, value: Math.max(1e-6, c.r || 60) });
      else if (c.type === 'ammeter') elems.push({ kind: 'R', id: c.id, na, nb, value: 1e-3 });
      else if (c.type === 'switch') { if (c.closed) elems.push({ kind: 'R', id: c.id, na, nb, value: 1e-3 }); }
      else if (c.type === 'source') elems.push({ kind: 'V', id: c.id, na, nb, value: 12 });
    });

    const vSrcs = elems.filter(e => e.kind === 'V');
    for (const e of vSrcs) if (e.na === e.nb) return { status: 'short', shorted: e.id };

    const gNet = netOf(source.id, 'b');
    const varOf = new Array(nNets).fill(-1);
    let nv = 0;
    for (let i = 0; i < nNets; i++) if (i !== gNet) varOf[i] = nv++;
    const N = nv + vSrcs.length;
    if (N === 0) return { status: 'short' };
    const A = Array.from({ length: N }, () => new Array(N).fill(0));
    const z = new Array(N).fill(0);

    elems.forEach(e => {
      if (e.kind === 'R') {
        const g = 1 / e.value;
        const i = varOf[e.na], j = varOf[e.nb];
        if (i >= 0) A[i][i] += g;
        if (j >= 0) A[j][j] += g;
        if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; }
      } else {
        const k = vSrcs.indexOf(e);
        const col = nv + k;
        const p = varOf[e.na], n = varOf[e.nb];
        // KCL：电流变量 I_k 为从正极节点流入电源的电流
        if (p >= 0) { A[p][col] += 1; A[col][p] += 1; }
        if (n >= 0) { A[n][col] -= 1; A[col][n] -= 1; }
        z[col] = e.value;
      }
    });

    const sol = gauss(A, z);
    if (!sol) return { status: 'open' };

    const volts = new Array(nNets).fill(0);
    for (let i = 0; i < nNets; i++) if (varOf[i] >= 0) volts[i] = sol[varOf[i]];

    const currents = {};
    let overCurrent = false;
    elems.forEach(e => {
      if (e.kind === 'R') {
        const I = (volts[e.na] - volts[e.nb]) / e.value;
        currents[e.id] = I;
        if (Math.abs(I) > 20) overCurrent = true;
      } else {
        const I = sol[nv + vSrcs.indexOf(e)];
        currents[e.id] = I;
        if (Math.abs(I) > 20) overCurrent = true;
      }
    });
    if (overCurrent) return { status: 'short', currents };

    const ammeter = comps.find(c => c.type === 'ammeter');
    const openSwitches = comps.filter(c => c.type === 'switch' && !c.closed);
    return {
      status: 'ok',
      currents,
      voltages: volts,
      ammeterReading: ammeter ? Math.abs(currents[ammeter.id] || 0) : null,
      hasOpenSwitch: openSwitches.length > 0
    };
  }

  JX.circuit = { solveCircuit, netMap, buildNets };
})(typeof window !== 'undefined' ? window : globalThis);
