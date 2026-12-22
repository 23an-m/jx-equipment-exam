/* 液压回路端口连线评分（纯逻辑，浏览器 / Node 均可加载） */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};

  // allPorts: 字符串数组；wires: [{a,b}]；expectedNets: [{label, ports:[...], pts}]
  // 每个期望油路要求“该组端口恰好连成一个独立网络”（不多不少）
  function gradeWiring(allPorts, wires, expectedNets) {
    const parent = new Map();
    allPorts.forEach(p => parent.set(p, p));
    function find(p) {
      let r = p;
      while (parent.get(r) !== r) r = parent.get(r);
      while (parent.get(p) !== r) { const n = parent.get(p); parent.set(p, r); p = n; }
      return r;
    }
    (wires || []).forEach(w => {
      if (!parent.has(w.a) || !parent.has(w.b)) return;
      const ra = find(w.a), rb = find(w.b);
      if (ra !== rb) parent.set(ra, rb);
    });
    const groups = new Map();
    allPorts.forEach(p => {
      const r = find(p);
      if (!groups.has(r)) groups.set(r, new Set());
      groups.get(r).add(p);
    });
    const items = expectedNets.map(net => {
      const set = groups.get(find(net.ports[0])) || new Set();
      const ok = set.size === net.ports.length && net.ports.every(p => set.has(p));
      return { label: net.label, ok, pts: net.pts || 5 };
    });
    const score = items.reduce((s, it) => s + (it.ok ? it.pts : 0), 0);
    return { items, score };
  }

  JX.hyd = { gradeWiring };
})(typeof window !== 'undefined' ? window : globalThis);
