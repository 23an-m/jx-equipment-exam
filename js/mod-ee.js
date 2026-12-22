/* 模块三：电工电子技术与技能（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  /* ================= E1 色环电阻识别（12 分） ================= */
  const RES_COLORS = {
    '黑': '#111827', '棕': '#7c3f1d', '红': '#dc2626', '橙': '#f97316', '黄': '#facc15',
    '绿': '#16a34a', '蓝': '#2563eb', '紫': '#7c3aed', '灰': '#6b7280', '白': '#f8fafc',
    '金': '#d4a017', '银': '#c0c0c0'
  };
  function resistorSVG(bands) {
    const xs = [62, 84, 106, 142];
    let s = '<svg class="resistor-svg" width="230" height="70" viewBox="0 0 230 70">';
    s += '<line x1="8" y1="35" x2="45" y2="35" stroke="#94a3b8" stroke-width="3"/><line x1="185" y1="35" x2="222" y2="35" stroke="#94a3b8" stroke-width="3"/>';
    s += '<rect x="45" y="12" width="140" height="46" rx="10" fill="#ecd9b0" stroke="#b08948" stroke-width="2"/>';
    bands.forEach((b, i) => {
      s += '<rect x="' + (xs[i] - 5) + '" y="13" width="10" height="44" fill="' + RES_COLORS[b] + '" stroke="#00000022" stroke-width="1"/>';
    });
    return s + '</svg>';
  }
  const e1Items = [
    { id: 'e1-1', bands: ['棕', '黑', '红', '金'], ohms: 1000, tol: '±5%' },
    { id: 'e1-2', bands: ['黄', '紫', '橙', '金'], ohms: 47000, tol: '±5%' },
    { id: 'e1-3', bands: ['红', '红', '棕', '金'], ohms: 220, tol: '±5%' }
  ];
  const unitFactor = { 'Ω': 1, 'kΩ': 1000, 'MΩ': 1000000 };
  const e1 = {
    id: 'ee-1',
    title: '色环电阻识别',
    pts: 12,
    time: '约 3 分钟',
    brief: '四色环电阻读数规则：第 1、2 环为有效数字，第 3 环为倍乘（<b>黑0 棕1 红2 橙3 黄4 绿5 蓝6 紫7 灰8 白9</b>，金为 ×0.1），第 4 环为允许偏差（<b>金 ±5%、银 ±10%、棕 ±1%</b>）。<br>每小题 4 分：阻值 3 分 + 允许偏差 1 分。',
    mount(el) {
      el.innerHTML = e1Items.map((it, i) =>
        '<div class="q-block"><h4>' + (i + 1) + '. 读出下列色环电阻的阻值和允许偏差</h4>' + resistorSVG(it.bands) +
        '<div class="q-label">阻值：' + u.numField(it.id + 'v', '', '数值') +
          '<select class="inp" data-ans="' + it.id + 'u"><option value="">单位</option><option value="Ω">Ω</option><option value="kΩ">kΩ</option><option value="MΩ">MΩ</option></select></label>' +
        '</div>' +
        '<div class="q-label">允许偏差：<select class="inp" data-ans="' + it.id + 't"><option value="">请选择</option><option value="±1%">±1%</option><option value="±5%">±5%</option><option value="±10%">±10%</option></select></div>' +
        '</div>'
      ).join('');
      return {
        grade() {
          const items = [];
          e1Items.forEach((it, i) => {
            const v = u.num(u.getAns(el, it.id + 'v'));
            const un = u.getAns(el, it.id + 'u');
            const ohms = v * (unitFactor[un] || NaN);
            const okV = isFinite(ohms) && u.near(ohms, it.ohms, 0.005, 0);
            const okT = u.getAns(el, it.id + 't') === it.tol;
            const disp = it.ohms >= 1e6 ? (it.ohms / 1e6) + ' MΩ' : it.ohms >= 1000 ? (it.ohms / 1000) + ' kΩ' : it.ohms + ' Ω';
            items.push({ label: '第 ' + (i + 1) + ' 题阻值：' + it.bands.join('、') + ' = ' + disp + '（3 分）', ok: okV, pts: 3 });
            items.push({ label: '第 ' + (i + 1) + ' 题允许偏差：' + it.tol + '（1 分）', ok: okT, pts: 1 });
          });
          return u.grade(items);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>棕 黑 红 金</b>：1、0 × 10² = 1000 Ω = <b>1 kΩ</b>，金环 ±5%。</li>' +
      '<li><b>黄 紫 橙 金</b>：4、7 × 10³ = 47000 Ω = <b>47 kΩ</b>，金环 ±5%。</li>' +
      '<li><b>红 红 棕 金</b>：2、2 × 10¹ = 220 Ω，金环 ±5%。</li></ul>'
  };

  /* ================= E2 电路搭建与仿真（24 分） ================= */
  const ADD = {
    source: { id: 'source', type: 'source', name: '电源', val: '12 V', color: '#1d4ed8', home: [340, 70] },
    switch: { id: 'switch', type: 'switch', name: '开关', val: '断开', color: '#475569', home: [130, 200] },
    r1: { id: 'r1', type: 'resistor', r: 100, name: 'R1', val: '100 Ω', color: '#b45309', home: [300, 200] },
    r2: { id: 'r2', type: 'resistor', r: 200, name: 'R2', val: '200 Ω', color: '#0284c7', home: [490, 200] },
    ammeter: { id: 'ammeter', type: 'ammeter', name: '电流表', val: 'A', color: '#0f766e', home: [340, 340] }
  };
  const WB_W = 690, WB_H = 410;

  function createWorkbench(host) {
    host.innerHTML =
      '<div class="sim-flex">' +
        '<div class="palette">' +
          '<button class="btn sm ghost" data-add="source">＋ 电源 12V</button>' +
          '<button class="btn sm ghost" data-add="switch">＋ 开关</button>' +
          '<button class="btn sm ghost" data-add="r1">＋ 电阻 R1（100Ω）</button>' +
          '<button class="btn sm ghost" data-add="r2">＋ 电阻 R2（200Ω）</button>' +
          '<button class="btn sm ghost" data-add="ammeter">＋ 电流表</button>' +
          '<button class="btn sm" data-act="clearw">清除连线</button>' +
          '<button class="btn sm" data-act="clearall">清空元件</button>' +
        '</div>' +
        '<div>' +
          '<div class="sim-wrap"><canvas data-wbcv></canvas></div>' +
          '<div class="status-line" data-st>请从左侧元件库添加元件：先点击元件按钮添加，再拖动摆放。</div>' +
        '</div>' +
      '</div>';

    const canvas = host.querySelector('[data-wbcv]');
    const statusEl = host.querySelector('[data-st]');
    const ctx = u.setupCanvas(canvas, WB_W, WB_H);
    const comps = [];
    let wires = [];
    let pending = null, drag = null;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const bodyHalf = { w: 48, h: 23 }, lead = 16;

    function termPos(c, side) {
      return { x: c.x + (side === 'a' ? -(bodyHalf.w + lead) : (bodyHalf.w + lead)), y: c.y };
    }
    function evPos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (WB_W / r.width), y: (e.clientY - r.top) * (WB_H / r.height) };
    }
    function hitTerminal(pt) {
      for (const c of comps) {
        for (const side of ['a', 'b']) {
          const p = termPos(c, side);
          if (Math.hypot(pt.x - p.x, pt.y - p.y) <= 14) return { key: c.id + ':' + side, comp: c, side };
        }
      }
      return null;
    }
    function hitComp(pt) {
      for (let i = comps.length - 1; i >= 0; i--) {
        const c = comps[i];
        if (Math.abs(pt.x - c.x) <= bodyHalf.w && Math.abs(pt.y - c.y) <= bodyHalf.h) return c;
      }
      return null;
    }
    function findTerm(key) {
      const [id, side] = key.split(':');
      const c = comps.find(x => x.id === id);
      return c ? termPos(c, side) : null;
    }
    function toggleWire(a, b) {
      if (a === b) return;
      const i = wires.findIndex(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
      if (i >= 0) wires.splice(i, 1); else wires.push({ a, b });
    }

    function drawWire(w) {
      const p1 = findTerm(w.a), p2 = findTerm(w.b);
      if (!p1 || !p2) return;
      ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      const mx = (p1.x + p2.x) / 2;
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(mx, p1.y); ctx.lineTo(mx, p2.y); ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    function drawComp(c) {
      const col = c.color;
      // 引线
      ctx.strokeStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(c.x - bodyHalf.w, c.y); ctx.lineTo(c.x - bodyHalf.w - lead, c.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c.x + bodyHalf.w, c.y); ctx.lineTo(c.x + bodyHalf.w + lead, c.y); ctx.stroke();
      // 接线柱
      ['a', 'b'].forEach(side => {
        const p = termPos(c, side);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
        if (pending === c.id + ':' + side) {
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.stroke();
        }
      });
      // 元件本体
      const x0 = c.x - bodyHalf.w, y0 = c.y - bodyHalf.h;
      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0, y0, bodyHalf.w * 2, bodyHalf.h * 2, 9); else ctx.rect(x0, y0, bodyHalf.w * 2, bodyHalf.h * 2);
      ctx.fillStyle = (c.type === 'switch' && c.closed) ? '#ecfdf5' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
      if (c.type === 'switch') {
        // 开关闸刀示意
        const lx = c.x - 20, rx = c.x + 20, yy = c.y + 10;
        ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath();
        ctx.moveTo(lx, yy); ctx.lineTo(rx, yy); ctx.stroke();
        ctx.beginPath(); ctx.arc(lx, yy, 3, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        ctx.beginPath(); ctx.arc(rx, yy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(lx, yy); ctx.lineTo(c.closed ? rx : rx - 4, c.closed ? yy : yy - 14); ctx.stroke();
      }
      ctx.fillStyle = '#64748b'; ctx.font = '11.5px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(c.name, c.x, y0 + 13);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
      ctx.fillText(c.type === 'switch' ? (c.closed ? '闭合' : '断开') : c.val, c.x, y0 + 33);
      if (c.type === 'source') {
        ctx.fillStyle = '#dc2626'; ctx.font = 'bold 14px Consolas, monospace';
        ctx.fillText('+', c.x - bodyHalf.w - lead + 1, c.y - 12);
        ctx.fillStyle = '#334155';
        ctx.fillText('−', c.x + bodyHalf.w + lead - 1, c.y - 12);
      }
      ctx.textAlign = 'left';
    }

    function updateStatus() {
      const need = ['source', 'switch', 'r1', 'r2', 'ammeter'];
      const missing = need.filter(id => !comps.some(c => c.id === id));
      statusEl.className = 'status-line';
      if (missing.length) {
        const disp = { source: '电源 12V', switch: '开关', r1: '电阻 R1', r2: '电阻 R2', ammeter: '电流表' };
        statusEl.textContent = '请从元件库添加：' + missing.map(id => disp[id]).join('、') + '。';
        return;
      }
      const solve = JX.circuit.solveCircuit(comps, wires);
      if (solve.status === 'short') {
        statusEl.className = 'status-line bad';
        statusEl.textContent = '⚠ 短路报警：电源被直接短接，请检查连线！';
      } else if (solve.status === 'open' || solve.status === 'no-source') {
        statusEl.className = 'status-line bad';
        statusEl.textContent = '电路未形成闭合回路：请检查连线是否有缺口（点击一个接线柱，再点击另一个接线柱即可连线；再次点击同一对可拆除）。';
      } else if (solve.hasOpenSwitch) {
        statusEl.className = 'status-line';
        statusEl.textContent = '电路已连接，但开关处于断开状态——点击开关使其闭合。';
      } else {
        statusEl.className = 'status-line ok';
        const mA = (solve.ammeterReading || 0) * 1000;
        statusEl.textContent = '电路已接通：电流表示数 ' + mA.toFixed(1) + ' mA';
      }
    }

    function render() {
      ctx.clearRect(0, 0, WB_W, WB_H);
      ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, WB_W, WB_H);
      ctx.strokeStyle = '#eef2f7'; ctx.lineWidth = 1;
      for (let x = 20; x < WB_W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WB_H); ctx.stroke(); }
      for (let y = 20; y < WB_H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WB_W, y); ctx.stroke(); }
      wires.forEach(drawWire);
      comps.forEach(drawComp);
      if (pending) {
        const p = findTerm(pending);
        if (p) {
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.font = '12px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#c2410c';
          ctx.fillText('已选中接线柱，请点击另一个接线柱完成连线', 14, 20);
        }
      }
      updateStatus();
    }

    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const pt = evPos(e);
      const t = hitTerminal(pt);
      if (t) {
        if (!pending) pending = t.key;
        else if (pending === t.key) pending = null;
        else { toggleWire(pending, t.key); pending = null; }
        render(); return;
      }
      const c = hitComp(pt);
      if (c) {
        drag = { c, dx: pt.x - c.x, dy: pt.y - c.y, moved: false, sx: pt.x, sy: pt.y };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
      } else if (pending) { pending = null; render(); }
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const pt = evPos(e);
      if (Math.hypot(pt.x - drag.sx, pt.y - drag.sy) > 4) drag.moved = true;
      if (drag.moved) {
        drag.c.x = clamp(Math.round((pt.x - drag.dx) / 10) * 10, 80, WB_W - 80);
        drag.c.y = clamp(Math.round((pt.y - drag.dy) / 10) * 10, 44, WB_H - 44);
        render();
      }
    });
    canvas.addEventListener('pointerup', () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.moved && d.c.type === 'switch') { d.c.closed = !d.c.closed; render(); }
    });

    host.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-add');
        if (comps.some(c => c.id === key)) return;
        const def = ADD[key];
        comps.push({
          id: def.id, type: def.type, x: def.home[0], y: def.home[1],
          closed: false, r: def.r || null, name: def.name, val: def.val, color: def.color
        });
        render();
      });
    });
    host.querySelector('[data-act="clearw"]').addEventListener('click', () => { wires = []; pending = null; render(); });
    host.querySelector('[data-act="clearall"]').addEventListener('click', () => { comps.length = 0; wires = []; pending = null; render(); });
    render();

    function analyze() {
      const need = ['source', 'switch', 'r1', 'r2', 'ammeter'];
      const complete = need.every(id => comps.some(c => c.id === id));
      const solve = complete ? JX.circuit.solveCircuit(comps, wires) : null;
      const sw = comps.find(c => c.id === 'switch');
      if (!complete) return { complete: false, series: false, parallel: false, switchClosed: false, solve: null, ammeter: null };
      const netOf = JX.circuit.netMap(comps, wires).netOf;
      const elems = comps.map(c => ({ id: c.id, a: netOf(c.id, 'a'), b: netOf(c.id, 'b') }));
      const selfLoop = elems.some(e => e.a === e.b);
      const deg = new Map(), adj = new Map();
      elems.forEach(e => {
        deg.set(e.a, (deg.get(e.a) || 0) + 1); deg.set(e.b, (deg.get(e.b) || 0) + 1);
        if (!adj.has(e.a)) adj.set(e.a, []); if (!adj.has(e.b)) adj.set(e.b, []);
        adj.get(e.a).push(e.b); adj.get(e.b).push(e.a);
      });
      const start = elems[0].a, seen = new Set([start]), stack = [start];
      while (stack.length) {
        const n = stack.pop();
        (adj.get(n) || []).forEach(m => { if (!seen.has(m)) { seen.add(m); stack.push(m); } });
      }
      const connected = elems.every(e => seen.has(e.a) && seen.has(e.b));
      const series = connected && !selfLoop && Array.from(deg.values()).every(d => d === 2);

      let parallel = false;
      const ra1 = netOf('r1', 'a'), rb1 = netOf('r1', 'b'), ra2 = netOf('r2', 'a'), rb2 = netOf('r2', 'b');
      if (connected && !selfLoop && ra1 !== rb1 && ((ra2 === ra1 && rb2 === rb1) || (ra2 === rb1 && rb2 === ra1))) {
        const allNets = new Set(); elems.forEach(e => { allNets.add(e.a); allNets.add(e.b); });
        const chainCnt = new Map();
        elems.filter(e => e.id !== 'r1' && e.id !== 'r2').forEach(e => {
          chainCnt.set(e.a, (chainCnt.get(e.a) || 0) + 1); chainCnt.set(e.b, (chainCnt.get(e.b) || 0) + 1);
        });
        parallel = allNets.size === 4 &&
          Array.from(chainCnt.entries()).every(([n, cnt]) => (n === ra1 || n === rb1) ? cnt === 1 : cnt === 2) &&
          chainCnt.has(ra1) && chainCnt.has(rb1);
      }
      return {
        complete: true, series, parallel, switchClosed: !!(sw && sw.closed), solve,
        ammeter: (solve && solve.status === 'ok') ? solve.ammeterReading : null
      };
    }
    return { analyze, comps, wires };
  }

  const e2 = {
    id: 'ee-2',
    title: '电路搭建与仿真：串联 / 并联',
    pts: 24,
    time: '约 10 分钟',
    brief: '使用左侧元件库搭建电路并仿真。<br><b>操作：</b>点击元件库按钮添加元件 → 按住元件拖动摆放 → 点击一个接线柱（圆圈），再点击另一个接线柱即可连线（再次点击同一对可拆除）→ 点击开关可切换通断。电源左端为“+”、右端为“−”。<br>电流表内阻忽略不计；<b>每个任务：连线正确 8 分 + 读数正确 4 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><h4>任务 A（串联电路，12 分）</h4>' +
          '<p class="q-sub" style="margin:0 0 6px">要求：将 电源（12V）、开关、R1（100Ω）、R2（200Ω）、电流表 连接成<b>串联电路</b>（电流表串联在回路中），并闭合开关。</p>' +
          '<div data-wb="A"></div>' +
          '<div class="q-label">闭合开关后，电流表示数为 ' + u.numField('e2-1', 'mA', '数值') + '（4 分）</div>' +
        '</div>' +
        '<div class="q-block"><h4>任务 B（并联电路，12 分）</h4>' +
          '<p class="q-sub" style="margin:0 0 6px">要求：用同样五个元件连接成<b>并联电路</b>——R1 与 R2 并联，电流表串联在干路中测量干路电流，并闭合开关。</p>' +
          '<div data-wb="B"></div>' +
          '<div class="q-label">闭合开关后，干路电流（电流表示数）为 ' + u.numField('e2-2', 'mA', '数值') + '（4 分）</div>' +
        '</div>';
      const wbA = createWorkbench(el.querySelector('[data-wb="A"]'));
      const wbB = createWorkbench(el.querySelector('[data-wb="B"]'));
      return {
        grade() {
          const a = wbA.analyze(), b = wbB.analyze();
          const aTopo = a.complete && a.series && a.switchClosed && a.solve && a.solve.status === 'ok';
          const bTopo = b.complete && b.parallel && b.switchClosed && b.solve && b.solve.status === 'ok';
          return u.grade([
            { label: '任务 A：串联电路连线正确且开关闭合（8 分）', ok: !!aTopo, pts: 8 },
            { label: '任务 A：串联电流 I = 12 ÷ (100 + 200) = 0.04 A = 40 mA（4 分）', ok: u.near(u.num(u.getAns(el, 'e2-1')), 40, 0.03, 0.5), pts: 4 },
            { label: '任务 B：并联电路连线正确（R1∥R2，电流表在干路）且开关闭合（8 分）', ok: !!bTopo, pts: 8 },
            { label: '任务 B：干路电流 I = 12 ÷ (100∥200) = 12 ÷ 66.7 ≈ 0.18 A = 180 mA（4 分）', ok: u.near(u.num(u.getAns(el, 'e2-2')), 180, 0.03, 1), pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>任务 A（串联）</b>：五个元件首尾相接成一个回路。总电阻 R = R1 + R2 = 100 + 200 = 300 Ω，电流 I = U / R = 12 / 300 = 0.04 A = <b>40 mA</b>，串联电路中各处电流相等，电流表示数即为 40 mA。</li>' +
      '<li><b>任务 B（并联）</b>：R1 与 R2 两端分别连在一起，再与电源、开关、电流表串联成干路。并联总电阻 R = R1·R2/(R1+R2) = 20000/300 ≈ 66.7 Ω，干路电流 I = 12 / 66.7 ≈ 0.18 A = <b>180 mA</b>。</li>' +
      '<li>连线的关键：每个接线柱只能按电路要求接入对应节点；若把电源两端直接连通会触发短路报警。</li></ul>'
  };

  /* ================= E3 万用表的使用（12 分） ================= */
  const MM_FUNCS = {
    DCV: { label: '直流电压 DCV', ranges: ['200mV', '2V', '20V', '200V', '1000V'] },
    ACV: { label: '交流电压 ACV', ranges: ['200V', '750V'] },
    OHM: { label: '电阻 Ω', ranges: ['200Ω', '2kΩ', '20kΩ', '200kΩ', '2MΩ'] }
  };
  const MM_RANGES = {
    '200mV': { max: 0.2, unit: 'mV', scale: 1000, dec: 1 },
    '2V': { max: 2, unit: 'V', scale: 1, dec: 3 },
    '20V': { max: 20, unit: 'V', scale: 1, dec: 2 },
    '200V': { max: 200, unit: 'V', scale: 1, dec: 1 },
    '1000V': { max: 1000, unit: 'V', scale: 1, dec: 0 },
    '750V': { max: 750, unit: 'V', scale: 1, dec: 0 },
    '200Ω': { max: 200, unit: 'Ω', scale: 1, dec: 1 },
    '2kΩ': { max: 2, unit: 'kΩ', scale: 0.001, dec: 3 },
    '20kΩ': { max: 20, unit: 'kΩ', scale: 0.001, dec: 2 },
    '200kΩ': { max: 200, unit: 'kΩ', scale: 0.001, dec: 1 },
    '2MΩ': { max: 2, unit: 'MΩ', scale: 1e-6, dec: 3 }
  };
  const e3Items = [
    { id: 'e3-1', title: '测量一节新干电池的电压（约 1.5 V）', kind: 'dc', trueVal: 1.48, func: 'DCV', range: '2V', ansUnit: 'V', target: 1.48, abs: 0.01 },
    { id: 'e3-2', title: '测量一个约几百欧的电阻的阻值（电路已断电）', kind: 'r', trueVal: 216, func: 'OHM', range: '2kΩ', ansUnit: 'Ω', target: 216, abs: 1 },
    { id: 'e3-3', title: '测量家用交流市电的电压', kind: 'ac', trueVal: 221, func: 'ACV', range: '750V', ansUnit: 'V', target: 221, abs: 1 }
  ];

  const e3 = {
    id: 'ee-3',
    title: '万用表的使用',
    pts: 12,
    time: '约 5 分钟',
    brief: '为每个测量场景选择合适的<b>功能挡位</b>与<b>量程</b>，点击「按下测量」读取显示值，再把读数换算为标准单位填入答案。<br>每小题 4 分：挡位/量程选择正确 2 分 + 读数正确 2 分。',
    mount(el) {
      const states = {};
      el.innerHTML = e3Items.map((it, i) =>
        '<div class="q-block" data-mm="' + it.id + '">' +
          '<h4>' + (i + 1) + '. ' + it.title + '</h4>' +
          '<div class="mm">' +
            '<div class="mm-body">' +
              '<div class="mm-screen" data-screen>－ － －</div>' +
              '<div class="mm-ctrl">' +
                '<label>功能挡位<select data-func>' + Object.keys(MM_FUNCS).map(f => '<option value="' + f + '">' + MM_FUNCS[f].label + '</option>').join('') + '</select></label>' +
                '<label>量程<select data-range></select></label>' +
                '<button class="btn sm primary" data-measure>按下测量</button>' +
              '</div>' +
            '</div>' +
            '<div style="flex:1;min-width:230px">' +
              '<p class="q-sub" style="margin:0 0 8px">提示：数字表显示超过量程时会显示“1 .”（溢出）；应选择能包含被测值且尽量接近的量程。测电阻前必须使电路断电。</p>' +
              '<div class="q-label">万用表读数（用 ' + it.ansUnit + ' 表示）为：' + u.numField(it.id, it.ansUnit, '数值') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      ).join('');
      el.querySelectorAll('[data-mm]').forEach(card => {
        const id = card.getAttribute('data-mm');
        const it = e3Items.find(x => x.id === id);
        const fSel = card.querySelector('[data-func]');
        const rSel = card.querySelector('[data-range]');
        const screen = card.querySelector('[data-screen]');
        const btn = card.querySelector('[data-measure]');
        states[id] = { func: null, range: null };
        function fillRanges() {
          const f = fSel.value;
          rSel.innerHTML = '<option value="">请选择量程</option>' + MM_FUNCS[f].ranges.map(r => '<option value="' + r + '">' + r + '</option>').join('');
        }
        fillRanges();
        fSel.addEventListener('change', fillRanges);
        btn.addEventListener('click', () => {
          const f = fSel.value, r = rSel.value;
          if (!r) { screen.textContent = '请先选择量程'; screen.classList.add('over'); states[id] = { func: null, range: null }; return; }
          const spec = MM_RANGES[r];
          let val;
          if (it.kind === 'dc') val = f === 'DCV' ? it.trueVal : (f === 'OHM' ? Infinity : 0);
          else if (it.kind === 'ac') val = f === 'ACV' ? it.trueVal : 0;
          else val = f === 'OHM' ? it.trueVal : 0;
          let txt, over = false;
          if (val === Infinity || val > spec.max * 1.0005) { txt = '1 .'; over = true; }
          else txt = (val * spec.scale).toFixed(spec.dec) + ' ' + spec.unit;
          screen.textContent = txt;
          screen.classList.toggle('over', over);
          states[id] = { func: f, range: r };
        });
      });
      return {
        grade() {
          const items = [];
          e3Items.forEach((it, i) => {
            const st = states[it.id] || {};
            const selOk = st.func === it.func && st.range === it.range;
            const ansOk = u.near(u.num(u.getAns(el, it.id)), it.target, 0.015, it.abs);
            items.push({ label: '第 ' + (i + 1) + ' 题挡位/量程：' + MM_FUNCS[it.func].label + '，' + it.range + ' 量程（2 分）', ok: selOk, pts: 2 });
            items.push({ label: '第 ' + (i + 1) + ' 题读数：' + it.target + ' ' + it.ansUnit + '（2 分）', ok: ansOk, pts: 2 });
          });
          return u.grade(items);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>干电池（约 1.5 V，直流）</b>：选直流电压 DCV，量程选 2 V（显示 1.480 V），读数 <b>1.48 V</b>。若选 20 V 量程精度下降；选 200 mV 会溢出。</li>' +
      '<li><b>几百欧电阻</b>：必须先将待测电阻与电源断开，选电阻挡；200 Ω 量程显示溢出（216 Ω &gt; 200 Ω），应选 <b>2 kΩ</b> 量程（显示 0.216 kΩ），阻值 <b>216 Ω</b>。</li>' +
      '<li><b>家用市电</b>：选交流电压 ACV；200 V 量程溢出（221 V &gt; 200 V），应选 <b>750 V</b> 量程，读数 <b>221 V</b>。</li></ul>'
  };

  /* ================= E4 欧姆定律计算（12 分） ================= */
  const e4Svg =
    '<svg viewBox="0 0 420 190" style="width:100%;max-width:420px;height:auto;display:block;margin:4px auto 6px;background:#fff;border:1px solid #e2e8f0;border-radius:10px">' +
    '<line x1="50" y1="35" x2="350" y2="35" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="50" y1="155" x2="350" y2="155" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="50" y1="35" x2="50" y2="82" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="50" y1="108" x2="50" y2="155" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="34" y1="88" x2="66" y2="88" stroke="#1e293b" stroke-width="2.4"/>' +
    '<line x1="41" y1="102" x2="59" y2="102" stroke="#1e293b" stroke-width="2.4"/>' +
    '<text x="12" y="74" font-size="13" fill="#1d4ed8" font-weight="700">U=12V</text>' +
    '<line x1="180" y1="35" x2="180" y2="62" stroke="#1e293b" stroke-width="2"/>' +
    '<rect x="166" y="62" width="28" height="66" fill="#fff" stroke="#b45309" stroke-width="2.2"/>' +
    '<text x="200" y="100" font-size="13" fill="#b45309" font-weight="700">R1 = 20 Ω</text>' +
    '<line x1="180" y1="128" x2="180" y2="155" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="300" y1="35" x2="300" y2="62" stroke="#1e293b" stroke-width="2"/>' +
    '<rect x="286" y="62" width="28" height="66" fill="#fff" stroke="#0284c7" stroke-width="2.2"/>' +
    '<text x="320" y="100" font-size="13" fill="#0284c7" font-weight="700">R2 = 30 Ω</text>' +
    '<line x1="300" y1="128" x2="300" y2="155" stroke="#1e293b" stroke-width="2"/>' +
    '<circle cx="180" cy="35" r="4" fill="#1e293b"/><circle cx="180" cy="155" r="4" fill="#1e293b"/>' +
    '<circle cx="300" cy="35" r="4" fill="#1e293b"/><circle cx="300" cy="155" r="4" fill="#1e293b"/>' +
    '</svg>';

  const e4 = {
    id: 'ee-4',
    title: '欧姆定律与电功率计算',
    pts: 12,
    time: '约 4 分钟',
    brief: '已知电源电压 U = 12 V，电阻 R1 = 20 Ω 与 R2 = 30 Ω <b>并联</b>。完成下列计算（每小题 3 分，允许约 1.5% 误差）。',
    mount(el) {
      el.innerHTML = e4Svg +
        '<div class="q-block">' +
        '<div class="q-label">（1）并联后的总电阻 R = ' + u.numField('e4-1', 'Ω', '') + '</div>' +
        '<div class="q-label">（2）干路电流 I = ' + u.numField('e4-2', 'A', '') + '</div>' +
        '<div class="q-label">（3）通过 R1 的电流 I1 = ' + u.numField('e4-3', 'A', '') + '</div>' +
        '<div class="q-label">（4）R2 消耗的电功率 P2 = ' + u.numField('e4-4', 'W', '') + '</div>' +
        '</div>';
      return {
        grade() {
          const v = k => u.num(u.getAns(el, k));
          return u.grade([
            { label: '（1）总电阻 R = R1·R2/(R1+R2) = 12 Ω', ok: u.near(v('e4-1'), 12, 0.015, 0.05), pts: 3 },
            { label: '（2）干路电流 I = U/R = 1 A', ok: u.near(v('e4-2'), 1, 0.015, 0.005), pts: 3 },
            { label: '（3）通过 R1 的电流 I1 = U/R1 = 0.6 A', ok: u.near(v('e4-3'), 0.6, 0.015, 0.005), pts: 3 },
            { label: '（4）P2 = U²/R2 = 4.8 W', ok: u.near(v('e4-4'), 4.8, 0.015, 0.02), pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>并联总电阻：1/R = 1/R1 + 1/R2 = 1/20 + 1/30 = 1/12，R = <b>12 Ω</b>。</li>' +
      '<li>干路电流：I = U / R = 12 / 12 = <b>1 A</b>。</li>' +
      '<li>并联各支路电压相等：I1 = U / R1 = 12 / 20 = <b>0.6 A</b>（I2 = 12/30 = 0.4 A，I1 + I2 = 1 A 验证正确）。</li>' +
      '<li>R2 消耗功率：P2 = U² / R2 = 144 / 30 = <b>4.8 W</b>（或用 P2 = U·I2 = 12 × 0.4 = 4.8 W）。</li></ul>'
  };

  JX.registerModule({
    id: 'ee', name: '电工电子技术与技能', icon: '🔌',
    desc: '色环电阻识别、电路搭建与仿真、万用表、欧姆定律计算',
    tasks: [e1, e2, e3, e4]
  });
})();
