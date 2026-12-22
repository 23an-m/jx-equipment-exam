/* 模块五：液压与气动技术（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  /* ================= H1 液压元件作用匹配（12 分） ================= */
  const h1opts = ['请选择', '溢流阀', '减压阀', '换向阀', '单向阀', '节流阀', '过滤器', '蓄能器', '液压泵'];
  const h1qs = [
    ['h1-1', '系统压力达到调定值时开启，使多余油液流回油箱，起稳压和过载保护作用：', '溢流阀'],
    ['h1-2', '控制油液流动方向，从而控制执行元件的运动方向：', '换向阀'],
    ['h1-3', '只允许油液单向流动，反向时截止：', '单向阀'],
    ['h1-4', '储存压力能、吸收系统压力脉动，在液压系统中作辅助动力源：', '蓄能器']
  ];
  const h1 = {
    id: 'hyd-1',
    title: '液压元件作用匹配',
    pts: 12,
    time: '约 3 分钟',
    brief: '根据功能描述，选择对应的液压元件。<b>每小题 3 分</b>。',
    mount(el) {
      el.innerHTML = h1qs.map(([id, q], i) =>
        '<div class="q-block"><div class="q-label">' + (i + 1) + '. ' + q + '</div>' +
        '<select class="inp" data-ans="' + id + '">' + h1opts.map(o => '<option value="' + (o === '请选择' ? '' : o) + '">' + o + '</option>').join('') + '</select></div>'
      ).join('');
      return {
        grade() {
          return u.grade(h1qs.map(([id, q, ans], i) => ({
            label: '第 ' + (i + 1) + ' 题：' + ans, ok: u.getAns(el, id) === ans, pts: 3
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>系统压力达到调定值开启、使多余油液回油箱，起稳压和过载保护作用的是<b>溢流阀</b>（用于调定或限制系统最高压力）。</li>' +
      '<li>控制油液流动方向的是<b>换向阀</b>（方向控制阀）。</li>' +
      '<li>只允许油液单向流过的是<b>单向阀</b>。</li>' +
      '<li>储存压力能、吸收压力脉动、作辅助动力源的是<b>蓄能器</b>。</li></ul>'
  };

  /* ================= H2 液压回路搭建（20 分） ================= */
  const HW = 720, HH = 400;
  const HY_PORTS = [
    { key: 'tank.T', x: 360, y: 318, label: '油箱 T', lx: 374, ly: 311, anchor: 'start', color: '#475569' },
    { key: 'pump.P', x: 120, y: 238, label: '出口 P', lx: 120, ly: 222, anchor: 'middle', color: '#1d4ed8' },
    { key: 'pump.S', x: 120, y: 304, label: '吸油口 S', lx: 120, ly: 322, anchor: 'middle', color: '#1d4ed8' },
    { key: 'relief.P', x: 275, y: 238, label: '进油口 P', lx: 275, ly: 222, anchor: 'middle', color: '#b45309' },
    { key: 'relief.T', x: 275, y: 304, label: '回油口 T', lx: 275, ly: 322, anchor: 'middle', color: '#b45309' },
    { key: 'valve.P', x: 478, y: 246, label: 'P', lx: 468, ly: 262, anchor: 'middle', color: '#0f766e' },
    { key: 'valve.T', x: 524, y: 246, label: 'T', lx: 534, ly: 262, anchor: 'middle', color: '#0f766e' },
    { key: 'valve.A', x: 478, y: 156, label: 'A', lx: 460, ly: 146, anchor: 'middle', color: '#0f766e' },
    { key: 'valve.B', x: 524, y: 156, label: 'B', lx: 542, ly: 146, anchor: 'middle', color: '#0f766e' },
    { key: 'cyl.A', x: 440, y: 112, label: '无杆腔 A', lx: 440, ly: 130, anchor: 'middle', color: '#7c3aed' },
    { key: 'cyl.B', x: 560, y: 112, label: '有杆腔 B', lx: 560, ly: 130, anchor: 'middle', color: '#7c3aed' }
  ];
  const HY_EXPECT = [
    { label: '压力油路：泵出口 P ↔ 溢流阀进油口 P ↔ 换向阀 P', ports: ['pump.P', 'relief.P', 'valve.P'], pts: 5 },
    { label: '回油/吸油路（通油箱）：泵吸油口 S ↔ 油箱 T ↔ 溢流阀回油口 T ↔ 换向阀 T', ports: ['pump.S', 'tank.T', 'relief.T', 'valve.T'], pts: 5 },
    { label: '工作油路 A：换向阀 A ↔ 液压缸无杆腔 A', ports: ['valve.A', 'cyl.A'], pts: 5 },
    { label: '工作油路 B：换向阀 B ↔ 液压缸有杆腔 B', ports: ['valve.B', 'cyl.B'], pts: 5 }
  ];
  const hyBoxes = [
    { x: 360, y: 350, w: 130, h: 46, title: '油箱', sub: '（回油箱）', color: '#475569' },
    { x: 120, y: 271, w: 116, h: 52, title: '液压泵', sub: '定量泵', color: '#1d4ed8' },
    { x: 275, y: 271, w: 120, h: 52, title: '溢流阀', sub: '稳压 / 过载保护', color: '#b45309' },
    { x: 500, y: 201, w: 150, h: 72, title: '三位四通换向阀', sub: 'P • T • A • B', color: '#0f766e' },
    { x: 500, y: 76, w: 200, h: 56, title: '单杆液压缸', sub: '', color: '#7c3aed' }
  ];

  const h2 = {
    id: 'hyd-2',
    title: '液压回路搭建：液压缸基本回路',
    pts: 20,
    time: '约 8 分钟',
    brief: '点击一个<b>油口</b>，再点击另一个<b>油口</b>即可连线（再次点击同一对可拆除）。请把下列回路连接正确：<br>' +
      '① 泵出口 P、溢流阀进油口 P、换向阀 P 连成<b>压力油路</b>（溢流阀与系统并联）；② 泵吸油口 S、溢流阀回油口 T、换向阀 T 均接<b>油箱</b>；' +
      '③ 换向阀 A 接液压缸无杆腔 A；④ 换向阀 B 接液压缸有杆腔 B。<br><b>每条正确油路 5 分，共 20 分</b>；连接完成后可点击「运行仿真」。',
    mount(el) {
      el.innerHTML =
        '<div class="sim-wrap"><canvas data-cv></canvas></div>' +
        '<div class="sim-bar">' +
          '<button class="btn sm primary" data-run>▶ 运行仿真</button>' +
          '<button class="btn sm" data-clear>清空连线</button>' +
        '</div>' +
        '<div class="status-line" data-st>点击油口圆圈进行连线：已连接 0 根。</div>';
      const canvas = el.querySelector('[data-cv]');
      const statusEl = el.querySelector('[data-st]');
      const ctx = u.setupCanvas(canvas, HW, HH);
      const portMap = {};
      HY_PORTS.forEach(p => { portMap[p.key] = p; });
      let wires = [], pending = null, animToken = 0, extend = 0, runMsg = '', runClass = 'status-line';

      function evPos(e) {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * (HW / r.width), y: (e.clientY - r.top) * (HH / r.height) };
      }
      function hitPort(pt) {
        for (const p of HY_PORTS) if (Math.hypot(pt.x - p.x, pt.y - p.y) <= 15) return p.key;
        return null;
      }
      function gradeWiring() {
        return JX.hyd.gradeWiring(HY_PORTS.map(p => p.key), wires, HY_EXPECT);
      }
      function toggle(a, b) {
        if (a === b) return;
        const i = wires.findIndex(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
        if (i >= 0) wires.splice(i, 1); else wires.push({ a, b });
      }
      function roundRect(x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
      }
      function draw() {
        ctx.clearRect(0, 0, HW, HH);
        ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, HW, HH);
        ctx.strokeStyle = '#eef2f7'; ctx.lineWidth = 1;
        for (let x = 24; x < HW; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HH); ctx.stroke(); }
        for (let y = 24; y < HH; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(HW, y); ctx.stroke(); }
        // 连线
        wires.forEach(w => {
          const a = portMap[w.a], b = portMap[w.b];
          if (!a || !b) return;
          ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
          ctx.beginPath();
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const nx = -(b.y - a.y), ny = (b.x - a.x); const L = Math.hypot(nx, ny) || 1;
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(mx + nx / L * 14, my + ny / L * 14, b.x, b.y);
          ctx.stroke();
        });
        // 元件框
        hyBoxes.forEach(b => {
          roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 10);
          ctx.fillStyle = '#ffffff'; ctx.fill();
          ctx.strokeStyle = b.color; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(b.title, b.x, b.y - 1);
          if (b.sub) { ctx.fillStyle = '#64748b'; ctx.font = '11px "Microsoft YaHei", sans-serif'; ctx.fillText(b.sub, b.x, b.y + 15); }
          if (b.title === '单杆液压缸') {
            // 缸筒与活塞
            const cx = b.x, left = cx - 78, right = cx + 42, top = b.y - 18, bot = b.y + 14;
            ctx.fillStyle = '#f5f3ff'; ctx.fillRect(left, top, right - left, bot - top);
            ctx.strokeStyle = b.color; ctx.lineWidth = 2; ctx.strokeRect(left, top, right - left, bot - top);
            const pst = left + 8 + extend * 44;
            ctx.fillStyle = '#7c3aed'; ctx.fillRect(pst, top + 2, 10, bot - top - 4);
            ctx.fillRect(pst + 10, b.y - 4, right - pst - 10 + 26, 8);
            ctx.strokeStyle = '#7c3aed'; ctx.strokeRect(right, b.y - 8, 26, 16);
          }
        });
        // 油口
        HY_PORTS.forEach(p => {
          if (pending === p.key) {
            ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = p.color; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.fillStyle = p.color; ctx.font = 'bold 11.5px "Microsoft YaHei", sans-serif'; ctx.textAlign = p.anchor;
          ctx.fillText(p.label, p.lx, p.ly);
        });
        // 更新状态
        const g = gradeWiring();
        const okCnt = g.items.filter(it => it.ok).length;
        if (pending) {
          statusEl.className = 'status-line';
          statusEl.textContent = '已选中油口 ' + pending + '，请点击另一个油口完成连线。';
        } else if (runMsg) {
          statusEl.className = runClass;
          statusEl.textContent = runMsg;
        } else {
          statusEl.className = 'status-line';
          statusEl.textContent = '已连接 ' + wires.length + ' 根油管；当前正确油路 ' + okCnt + ' / 4 条。';
        }
      }
      canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        const k = hitPort(evPos(e));
        if (!k) { if (pending) { pending = null; draw(); } return; }
        if (!pending) pending = k;
        else if (pending === k) pending = null;
        else { toggle(pending, k); pending = null; runMsg = ''; }
        draw();
      });
      el.querySelector('[data-clear]').addEventListener('click', () => { wires = []; pending = null; extend = 0; animToken++; runMsg = ''; draw(); });
      el.querySelector('[data-run]').addEventListener('click', () => {
        const g = gradeWiring();
        const bad = g.items.filter(it => !it.ok);
        animToken++;
        if (bad.length) {
          extend = 0;
          runMsg = '回路未连接正确：还有 ' + bad.length + ' 条油路未按要求连通——' + bad.map(b => b.label.split('：')[0]).join('、') + '。';
          runClass = 'status-line bad';
          draw();
          return;
        }
        // 动画：活塞杆伸出
        const my = animToken; const t0 = performance.now(), dur = 1400;
        runMsg = '✓ 回路连接正确！液压泵供油，换向阀处于左位，活塞杆伸出（仿真动画）。';
        runClass = 'status-line ok';
        draw();
        function frame(t) {
          if (my !== animToken || !canvas.isConnected) return;
          extend = Math.min(1, (t - t0) / dur);
          draw();
          if (extend < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      draw();
      return {
        grade() {
          return gradeWiring();
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>压力油路</b>：液压泵出口 → 溢流阀进油口 → 换向阀 P 口（三点连通）。溢流阀与系统并联，起稳压和过载保护作用。</li>' +
      '<li><b>回油/吸油路</b>：液压泵吸油口、溢流阀回油口、换向阀 T 口都接回油箱（同一路回油）。</li>' +
      '<li><b>工作油路</b>：换向阀 A 口 → 液压缸无杆腔 A；换向阀 B 口 → 液压缸有杆腔 B。换向阀换向即可改变液压缸运动方向。</li></ul>'
  };

  /* ================= H3 液压缸参数计算（16 分） ================= */
  const h3 = {
    id: 'hyd-3',
    title: '液压缸参数计算',
    pts: 16,
    time: '约 5 分钟',
    brief: '已知单杆活塞液压缸：缸筒内径（无杆腔直径）D = 100 mm，活塞杆直径 d = 50 mm。压力油进入无杆腔，输入压力 p = 4 MPa，输入流量 q = 20 L/min，π 取 3.14。<br>' +
      '<b>提示公式：</b>A₁ = πD²/4；F = p·A₁；v = q/A₁；P = p·q。单位换算：1 MPa = 1 N/mm²；1 L = 10⁶ mm³。<b>每空 4 分</b>，允许约 2% 误差。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block">' +
        '<div class="q-label">（1）无杆腔有效面积 A₁ = ' + u.numField('h3-1', 'mm²', '') + '</div>' +
        '<div class="q-label">（2）活塞推力 F = ' + u.numField('h3-2', 'kN', '') + '</div>' +
        '<div class="q-label">（3）活塞运动速度 v = ' + u.numField('h3-3', 'm/min', '') + '</div>' +
        '<div class="q-label">（4）液压缸输出功率 P = ' + u.numField('h3-4', 'kW', '') + '</div>' +
        '</div>';
      return {
        grade() {
          const v = k => u.num(u.getAns(el, k));
          return u.grade([
            { label: '（1）A₁ = πD²/4 = 3.14 × 100² / 4 = 7850 mm²', ok: u.near(v('h3-1'), 7850, 0.02, 5), pts: 4 },
            { label: '（2）F = p·A₁ = 4 × 7850 = 31400 N = 31.4 kN', ok: u.near(v('h3-2'), 31.4, 0.025, 0.1), pts: 4 },
            { label: '（3）v = q/A₁ = 20×10⁶ ÷ 7850 ≈ 2548 mm/min ≈ 2.55 m/min', ok: u.near(v('h3-3'), 2.55, 0.025, 0.02), pts: 4 },
            { label: '（4）P = p·q = 4 MPa × 20 L/min ≈ 1.33 kW', ok: u.near(v('h3-4'), 1.33, 0.03, 0.02), pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>无杆腔有效面积：A₁ = πD²/4 = 3.14 × 100² / 4 = <b>7850 mm²</b>。</li>' +
      '<li>推力：F = p·A₁ = 4 N/mm² × 7850 mm² = 31400 N = <b>31.4 kN</b>。</li>' +
      '<li>速度：v = q/A₁ = 20 × 10⁶ mm³/min ÷ 7850 mm² ≈ 2548 mm/min ≈ <b>2.55 m/min</b>。</li>' +
      '<li>输出功率：P = p·q = 4×10⁶ Pa × (20×10⁻³ / 60) m³/s ≈ 1333 W ≈ <b>1.33 kW</b>。</li></ul>'
  };

  /* ================= H4 气压传动与液压基础（12 分） ================= */
  const h4 = {
    id: 'hyd-4',
    title: '气压传动与液压基础',
    pts: 12,
    time: '约 3 分钟',
    brief: '完成下列选择。<b>每小题 4 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 气压传动的工作介质是：</div>' +
          u.radioList('h4q1', ['压缩空气', '液压油', '水', '乳化液']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 气源处理三联件由哪三部分组成（按压缩空气流经顺序）？</div>' +
          u.radioList('h4q2', ['过滤器、减压阀、油雾器', '减压阀、过滤器、油雾器', '油雾器、过滤器、减压阀', '过滤器、油雾器、减压阀']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">3. 液压系统中，液压泵的输出压力大小主要取决于：</div>' +
          u.radioList('h4q3', ['外负载的大小', '液压泵的转速', '油箱的容积', '管路的长度']) +
        '</div>';
      u.bindRadios(el);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：气压传动的工作介质是压缩空气', ok: u.getRadio(el, 'h4q1') === 0, pts: 4 },
            { label: '第 2 题：气源处理三联件 = 过滤器、减压阀、油雾器', ok: u.getRadio(el, 'h4q2') === 0, pts: 4 },
            { label: '第 3 题：液压泵的输出压力主要取决于外负载', ok: u.getRadio(el, 'h4q3') === 0, pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>气压传动以<b>压缩空气</b>为工作介质；液压传动以液压油为工作介质。</li>' +
      '<li>气源处理三联件按气流顺序为：<b>过滤器 → 减压阀 → 油雾器</b>（过滤 → 稳压 → 润滑）。</li>' +
      '<li>液压系统中，液压泵的输出压力由<b>外负载</b>决定（负载越大压力越高，由溢流阀限制最高压力）；输出流量由泵的排量和转速决定。</li></ul>'
  };

  JX.registerModule({
    id: 'hyd', name: '液压与气动技术', icon: '💧',
    desc: '液压元件作用匹配、液压回路搭建、液压缸计算、气压传动基础',
    tasks: [h1, h2, h3, h4]
  });
})();
