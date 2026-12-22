/* 模块二：机械制图与 CAD（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  /* ---------------- SVG 三视图绘制工具 ---------------- */
  function rectLines(x1, y1, x2, y2) {
    return [[x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]];
  }
  function seg(a) { return { x1: a[0], y1: a[1], x2: a[2], y2: a[3] }; }
  function viewSVG(v) {
    const p = 10, W = v.w + 2 * p, H = v.h + 2 * p;
    const X = x => p + x, Y = y => p + (v.h - y);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="width:100%;height:132px;display:block">';
    (v.lines || []).forEach(raw => {
      const l = Array.isArray(raw) ? seg(raw) : raw;
      s += '<line x1="' + X(l.x1) + '" y1="' + Y(l.y1) + '" x2="' + X(l.x2) + '" y2="' + Y(l.y2) + '" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"' + (l.dash ? ' stroke-dasharray="5 3.5"' : '') + '/>';
    });
    (v.circles || []).forEach(c => {
      s += '<circle cx="' + X(c.cx) + '" cy="' + Y(c.cy) + '" r="' + c.r + '" fill="none" stroke="#1e293b" stroke-width="1.8"' + (c.dash ? ' stroke-dasharray="5 3.5"' : '') + '/>';
    });
    return s + '</svg>';
  }

  /* ---------------- 题目 C1：三视图识读（20 分） ---------------- */
  const c1Items = [
    {
      title: '台阶体：底座长 100、宽 60、高 20；上方凸台长 40、宽 60、高 30，凸台左端距底座左端 20，前后与底座平齐。',
      front: { w: 100, h: 50, lines: [[0, 0, 100, 0], [100, 0, 100, 20], [100, 20, 60, 20], [60, 20, 60, 50], [60, 50, 20, 50], [20, 50, 20, 20], [20, 20, 0, 20], [0, 20, 0, 0]].map(seg) },
      top: { w: 100, h: 60, lines: rectLines(0, 0, 100, 60).concat([[20, 0, 20, 60], [60, 0, 60, 60]]).map(seg) },
      options: [
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([[0, 20, 60, 20]]).map(seg) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).map(seg) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([{ x1: 0, y1: 20, x2: 60, y2: 20, dash: true }]) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([[30, 0, 30, 50]]).map(seg) }
      ],
      correct: 0,
      explain: '从左向右看：底座与凸台前后平齐，轮廓为 60×50 的矩形；底座顶面（高 20 处）在前方可见，画一条水平粗实线。'
    },
    {
      title: '圆筒（套筒）：外径 φ60，内孔 φ30（通孔），高 80。',
      front: { w: 60, h: 80, lines: rectLines(0, 0, 60, 80).concat([{ x1: 15, y1: 0, x2: 15, y2: 80, dash: true }, { x1: 45, y1: 0, x2: 45, y2: 80, dash: true }]) },
      top: { w: 60, h: 60, lines: [], circles: [{ cx: 30, cy: 30, r: 30 }, { cx: 30, cy: 30, r: 15 }] },
      options: [
        { w: 60, h: 80, lines: rectLines(0, 0, 60, 80).concat([{ x1: 15, y1: 0, x2: 15, y2: 80, dash: true }, { x1: 45, y1: 0, x2: 45, y2: 80, dash: true }]) },
        { w: 60, h: 80, lines: rectLines(0, 0, 60, 80).concat([[15, 0, 15, 80], [45, 0, 45, 80]].map(seg)) },
        { w: 60, h: 80, lines: [], circles: [{ cx: 30, cy: 40, r: 30 }, { cx: 30, cy: 40, r: 15 }] },
        { w: 60, h: 80, lines: rectLines(15, 0, 45, 80).map(seg) }
      ],
      correct: 0,
      explain: '圆筒左右对称，左视图与主视图相同：外轮廓为 60×80 的矩形，内孔看不见，用两条竖直虚线表示。'
    },
    {
      title: '阶梯轴：左段为 φ50、长 40 的大圆柱，右段为 φ30、长 40 的小圆柱（轴线水平）。',
      front: { w: 80, h: 50, lines: rectLines(0, 0, 40, 50).concat(rectLines(40, 10, 80, 40)).map(seg) },
      top: { w: 80, h: 50, lines: rectLines(0, 0, 40, 50).concat(rectLines(40, 10, 80, 40)).map(seg) },
      options: [
        { w: 50, h: 50, lines: [], circles: [{ cx: 25, cy: 25, r: 25 }, { cx: 25, cy: 25, r: 15, dash: true }] },
        { w: 50, h: 50, lines: [], circles: [{ cx: 25, cy: 25, r: 25 }, { cx: 25, cy: 25, r: 15 }] },
        { w: 50, h: 50, lines: [], circles: [{ cx: 25, cy: 25, r: 15 }] },
        { w: 50, h: 50, lines: [], circles: [{ cx: 25, cy: 25, r: 25 }] }
      ],
      correct: 0,
      explain: '从左向右看：先看到大圆柱的端面（φ50 粗实线圆）；小圆柱在大圆柱后方，不可见，用 φ30 的虚线同心圆表示。'
    },
    {
      title: '带槽方块：长 80、宽 60、高 50；顶部中间开有宽 20、深 15 的通槽（前后贯穿）。',
      front: { w: 80, h: 50, lines: [[0, 0, 80, 0], [80, 0, 80, 50], [80, 50, 50, 50], [50, 50, 50, 35], [50, 35, 30, 35], [30, 35, 30, 50], [30, 50, 0, 50], [0, 50, 0, 0]].map(seg) },
      top: { w: 80, h: 60, lines: rectLines(0, 0, 80, 60).concat([[30, 0, 30, 60], [50, 0, 50, 60]]).map(seg) },
      options: [
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([[0, 35, 60, 35]]).map(seg) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([{ x1: 0, y1: 35, x2: 60, y2: 35, dash: true }]) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).map(seg) },
        { w: 60, h: 50, lines: rectLines(0, 0, 60, 50).concat([{ x1: 30, y1: 0, x2: 30, y2: 50, dash: true }]) }
      ],
      correct: 1,
      explain: '从左向右看：槽前后贯穿，槽底（距底面高 35 处）被左侧实体遮挡，画一条水平虚线；外轮廓仍是 60×50 的矩形。'
    }
  ];

  const c1 = {
    id: 'cad-1',
    title: '三视图识读',
    pts: 20,
    time: '约 6 分钟',
    brief: '观察每题给出的<b>主视图</b>和<b>俯视图</b>，从 A～D 中选出正确的<b>左视图</b>（从左向右看）。每小题 5 分。',
    mount(el) {
      const answers = {};
      el.innerHTML = c1Items.map((it, qi) =>
        '<div class="q-block"><div class="q-label">' + (qi + 1) + '. ' + it.title + '</div>' +
        '<div class="diagram">' +
          '<div class="view-box"><div class="cap">主视图</div>' + viewSVG(it.front) + '</div>' +
          '<div class="view-box"><div class="cap">俯视图</div>' + viewSVG(it.top) + '</div>' +
        '</div>' +
        '<div class="q-sub" style="margin-top:6px">请选择正确的左视图：</div>' +
        '<div class="svg-opts" data-q="' + qi + '">' + it.options.map((op, oi) =>
          '<div class="svg-opt" data-opt="' + oi + '"><div class="tag">' + u.letters[oi] + '</div>' + viewSVG(op) + '</div>'
        ).join('') + '</div></div>'
      ).join('');
      el.querySelectorAll('.svg-opts').forEach(box => {
        box.addEventListener('click', e => {
          const card = e.target.closest('.svg-opt');
          if (!card) return;
          const qi = box.getAttribute('data-q');
          answers[qi] = parseInt(card.getAttribute('data-opt'), 10);
          box.querySelectorAll('.svg-opt').forEach(c => c.classList.toggle('selected', c === card));
        });
      });
      return {
        grade() {
          return u.grade(c1Items.map((it, qi) => ({
            label: '第 ' + (qi + 1) + ' 题：正确选项为 ' + u.letters[it.correct] + '（' + it.explain + '）',
            ok: answers[qi] === it.correct, pts: 5
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' + c1Items.map((it, i) => '<li><b>第 ' + (i + 1) + ' 题选 ' + u.letters[it.correct] + '：</b>' + it.explain + '</li>').join('') + '</ul>'
  };

  /* ---------------- 题目 C2：尺寸公差与表面粗糙度（20 分） ---------------- */
  const c2Svg =
    '<svg viewBox="0 0 720 175" style="width:100%;max-width:720px;height:auto;display:block;margin:4px auto 8px;background:#fff;border:1px solid #e2e8f0;border-radius:10px">' +
    '<line x1="70" y1="88" x2="450" y2="88" stroke="#94a3b8" stroke-width="1" stroke-dasharray="14 4 2 4"/>' +
    '<rect x="130" y="48" width="240" height="80" fill="none" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="250" y1="48" x2="250" y2="34" stroke="#475569" stroke-width="1"/>' +
    '<text x="256" y="32" font-size="16" font-weight="700" fill="#1d4ed8">φ30H7/f6</text>' +
    '<line x1="130" y1="128" x2="130" y2="152" stroke="#475569" stroke-width="1"/>' +
    '<line x1="370" y1="128" x2="370" y2="152" stroke="#475569" stroke-width="1"/>' +
    '<line x1="130" y1="145" x2="370" y2="145" stroke="#1e293b" stroke-width="1.5"/>' +
    '<polygon points="130,145 142,141 142,149" fill="#1e293b"/><polygon points="370,145 358,141 358,149" fill="#1e293b"/>' +
    '<text x="222" y="166" font-size="16" font-weight="700" fill="#1d4ed8">50±0.1</text>' +
    '<path d="M 470 60 L 482 48 L 494 60" fill="none" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="482" y1="48" x2="482" y2="92" stroke="#1e293b" stroke-width="2"/>' +
    '<line x1="474" y1="68" x2="530" y2="68" stroke="#1e293b" stroke-width="1.5"/>' +
    '<text x="502" y="54" font-size="16" font-weight="700" fill="#c2410c">Ra 1.6</text>' +
    '<text x="470" y="118" font-size="12.5" fill="#64748b">表面粗糙度代号</text>' +
    '<text x="130" y="30" font-size="12.5" fill="#64748b">零件局部图（示意图）</text>' +
    '</svg>';

  const c2 = {
    id: 'cad-2',
    title: '尺寸公差与表面粗糙度识读',
    pts: 20,
    time: '约 5 分钟',
    brief: '观察下方零件图中的标注，完成填空与选择。<b>每小题 4 分</b>。',
    mount(el) {
      el.innerHTML = c2Svg +
        '<div class="q-block"><div class="q-label">1. φ30H7 中 H 是孔的基本偏差代号，该孔属于：</div>' +
          u.radioList('c2q1', ['基孔制中的基准孔', '基轴制中的基准孔', '基轴制中的基准轴']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 孔 φ30H7 与轴 φ30f6 组成的配合属于：</div>' +
          u.radioList('c2q2', ['间隙配合', '过渡配合', '过盈配合']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">3. 尺寸 50±0.1 的公差为 ' + u.numField('c2-3', 'mm', '') + '</div>' +
          '<div class="q-label">4. 该尺寸的最大极限尺寸为 ' + u.numField('c2-4', 'mm', '') + '</div>' +
        '</div>' +
        '<div class="q-block"><div class="q-label">5. 图中标注 Ra 1.6 表示：</div>' +
          u.radioList('c2q5', ['轮廓算术平均偏差 Ra 的上限值为 1.6 μm', '轮廓最大高度 Rz 为 1.6 μm', '表面粗糙度数值越大表面越光滑', '尺寸公差为 1.6 mm']) +
        '</div>';
      u.bindRadios(el);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：H 为基孔制基准孔（EI = 0）', ok: u.getRadio(el, 'c2q1') === 0, pts: 4 },
            { label: '第 2 题：H7/f6 属于间隙配合', ok: u.getRadio(el, 'c2q2') === 0, pts: 4 },
            { label: '第 3 题：公差 = 上偏差 - 下偏差 = (+0.1) - (-0.1) = 0.2 mm', ok: u.near(u.num(u.getAns(el, 'c2-3')), 0.2, 0.02, 0.001), pts: 4 },
            { label: '第 4 题：最大极限尺寸 = 50 + 0.1 = 50.1 mm', ok: u.near(u.num(u.getAns(el, 'c2-4')), 50.1, 0.01, 0.01), pts: 4 },
            { label: '第 5 题：Ra 1.6 表示轮廓算术平均偏差的上限值为 1.6 μm', ok: u.getRadio(el, 'c2q5') === 0, pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>H 是孔的基本偏差代号，基本偏差 EI = 0，为<b>基孔制中的基准孔</b>；小写 f 为轴的基本偏差代号。</li>' +
      '<li>φ30H7/f6：H7 孔的下偏差为 0，f6 轴的上偏差为负值，两公差带不重叠且孔大于轴，属于<b>间隙配合</b>。</li>' +
      '<li>50±0.1：上偏差 +0.1、下偏差 -0.1，公差 = 0.1 - (-0.1) = <b>0.2 mm</b>；最大极限尺寸 = 50 + 0.1 = <b>50.1 mm</b>，最小极限尺寸 = 49.9 mm。</li>' +
      '<li>Ra 是轮廓算术平均偏差，Ra 1.6 表示 Ra 的<b>上限值为 1.6 μm</b>；数值越小表面越光滑。</li></ul>'
  };

  /* ---------------- 题目 C3：CAD 绘图实操（20 分） ---------------- */
  const c3 = {
    id: 'cad-3',
    title: 'CAD 绘图实操：垫板零件',
    pts: 20,
    time: '约 10 分钟',
    brief: '使用左侧工具栏在网格上按尺寸绘图（单位 mm，网格每格 10 mm，自动吸附整数坐标）。<br>' +
      '<b>作图要求：</b>① 外轮廓矩形：左下角 (0,0)，右上角 (120,80)；② 中心圆孔：圆心 (60,40)，半径 20（φ40）；' +
      '③ 四个小圆孔：圆心 (15,15)、(105,15)、(15,65)、(105,65)，半径均为 6（φ12）。<br>' +
      '<b>操作：</b>直线——依次点击起点、终点；圆——先点圆心、再点圆周上一点（半径按两点距离取整）；矩形——依次点击两个对角点；删除——点击要删除的图元。',
    mount(el) {
      el.innerHTML =
        '<div class="sim-flex">' +
          '<div class="palette">' +
            '<button class="btn sm ghost" data-tool="line">╱ 直线</button>' +
            '<button class="btn sm ghost" data-tool="circle">◯ 圆</button>' +
            '<button class="btn sm ghost" data-tool="rect">▭ 矩形</button>' +
            '<button class="btn sm ghost" data-tool="delete">✕ 删除</button>' +
            '<button class="btn sm" data-act="undo">↶ 撤销</button>' +
            '<button class="btn sm" data-act="clear">清空重画</button>' +
          '</div>' +
          '<div>' +
            '<div class="sim-wrap"><canvas data-c="cv"></canvas></div>' +
            '<div class="sim-bar"><span class="readout" data-r="tool">当前工具：直线</span><span class="readout" data-r="pos">坐标：—</span><span class="readout" data-r="cnt">图元：0</span></div>' +
          '</div>' +
        '</div>';
      const canvas = el.querySelector('[data-c="cv"]');
      const W = 720, H = 470, OX = 60, OY = 420, S = 4.4;
      const ctx = u.setupCanvas(canvas, W, H);

      let entities = [];
      const history = [];
      let tool = 'line', pending = [], hover = null;
      const toolNames = { line: '直线', circle: '圆', rect: '矩形', delete: '删除' };

      const toPx = (x, y) => [OX + x * S, OY - y * S];
      function toMM(px, py) {
        let x = Math.round((px - OX) / S), y = Math.round((OY - py) / S);
        x = Math.max(0, Math.min(140, x)); y = Math.max(0, Math.min(90, y));
        return { x, y };
      }

      function drawGrid() {
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1;
        for (let x = 0; x <= 140; x += 10) {
          const [px] = toPx(x, 0);
          ctx.strokeStyle = x % 50 === 0 ? '#cbd5e1' : '#e8edf4';
          ctx.beginPath(); ctx.moveTo(px, toPx(0, 90)[1]); ctx.lineTo(px, OY); ctx.stroke();
        }
        for (let y = 0; y <= 90; y += 10) {
          const [, py] = toPx(0, y);
          ctx.strokeStyle = y % 50 === 0 ? '#cbd5e1' : '#e8edf4';
          ctx.beginPath(); ctx.moveTo(OX, py); ctx.lineTo(toPx(140, 0)[0], py); ctx.stroke();
        }
        // 坐标轴
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(toPx(140, 0)[0] + 8, OY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(OX, toPx(0, 90)[1] - 10); ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.moveTo(OX, toPx(0, 90)[1] - 14); ctx.lineTo(OX - 5, toPx(0, 90)[1] - 5); ctx.lineTo(OX + 5, toPx(0, 90)[1] - 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#64748b'; ctx.font = '10.5px Consolas, monospace';
        for (let x = 0; x <= 140; x += 20) { const [px] = toPx(x, 0); ctx.fillText(String(x), px - 6, OY + 14); }
        for (let y = 0; y <= 90; y += 20) { const [, py] = toPx(0, y); ctx.fillText(String(y), OX - 28, py + 4); }
        ctx.fillStyle = '#94a3b8'; ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.fillText('X (mm)', toPx(128, 0)[0], OY + 30); ctx.fillText('Y (mm)', OX - 44, toPx(0, 86)[1]);
      }

      function drawEntity(e, color, dash, width) {
        ctx.save();
        ctx.strokeStyle = color || '#1d4ed8'; ctx.lineWidth = width || 2.2; ctx.lineCap = 'round';
        if (dash) ctx.setLineDash(dash);
        if (e.type === 'line') {
          const a = toPx(e.x1, e.y1), b = toPx(e.x2, e.y2);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        } else if (e.type === 'circle') {
          const c = toPx(e.cx, e.cy);
          ctx.beginPath(); ctx.arc(c[0], c[1], e.r * S, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.arc(c[0], c[1], 2.5, 0, Math.PI * 2); ctx.fill();
        } else if (e.type === 'rect') {
          const a = toPx(e.x1, e.y1), b = toPx(e.x2, e.y2);
          ctx.beginPath(); ctx.rect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.stroke();
        }
        ctx.restore();
      }

      function draw() {
        drawGrid();
        entities.forEach(e => drawEntity(e));
        // 预览
        if (hover) {
          const p = hover;
          if (tool === 'line' && pending.length === 1) {
            drawEntity({ type: 'line', x1: pending[0].x, y1: pending[0].y, x2: p.x, y2: p.y }, '#f97316', [6, 4], 2);
          } else if (tool === 'rect' && pending.length === 1) {
            const a = pending[0];
            drawEntity({ type: 'rect', x1: Math.min(a.x, p.x), y1: Math.min(a.y, p.y), x2: Math.max(a.x, p.x), y2: Math.max(a.y, p.y) }, '#f97316', [6, 4], 2);
          } else if (tool === 'circle' && pending.length === 1) {
            const c = pending[0], r = Math.hypot(p.x - c.x, p.y - c.y);
            drawEntity({ type: 'circle', cx: c.x, cy: c.y, r: r }, '#f97316', [6, 4], 2);
          }
        }
        // 待定点
        pending.forEach(pt => {
          const [px, py] = toPx(pt.x, pt.y);
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        });
        el.querySelector('[data-r="tool"]').textContent = '当前工具：' + toolNames[tool] + (pending.length ? '（已确定第 1 点）' : '');
        el.querySelector('[data-r="cnt"]').textContent = '图元：' + entities.length;
      }

      function pushHistory() { history.push(JSON.stringify(entities)); if (history.length > 60) history.shift(); }

      function distToEntity(e, x, y) {
        // x,y 为 mm 坐标；返回距离（mm）
        if (e.type === 'line') {
          const dx = e.x2 - e.x1, dy = e.y2 - e.y1, L2 = dx * dx + dy * dy;
          let t = L2 > 0 ? ((x - e.x1) * dx + (y - e.y1) * dy) / L2 : 0;
          t = Math.max(0, Math.min(1, t));
          return Math.hypot(x - (e.x1 + t * dx), y - (e.y1 + t * dy));
        }
        if (e.type === 'circle') return Math.abs(Math.hypot(x - e.cx, y - e.cy) - e.r);
        if (e.type === 'rect') {
          const segs = [[e.x1, e.y1, e.x2, e.y1], [e.x2, e.y1, e.x2, e.y2], [e.x2, e.y2, e.x1, e.y2], [e.x1, e.y2, e.x1, e.y1]];
          let best = Infinity;
          segs.forEach(s => {
            const dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy;
            let t = L2 > 0 ? ((x - s[0]) * dx + (y - s[1]) * dy) / L2 : 0;
            t = Math.max(0, Math.min(1, t));
            best = Math.min(best, Math.hypot(x - (s[0] + t * dx), y - (s[1] + t * dy)));
          });
          return best;
        }
        return Infinity;
      }

      function mmFromEvent(e) {
        const r = canvas.getBoundingClientRect();
        const px = (e.clientX - r.left) * (W / r.width);
        const py = (e.clientY - r.top) * (H / r.height);
        return toMM(px, py);
      }

      canvas.addEventListener('pointermove', e => {
        hover = mmFromEvent(e);
        el.querySelector('[data-r="pos"]').textContent = '坐标：(' + hover.x + ', ' + hover.y + ')';
        draw();
      });
      canvas.addEventListener('pointerleave', () => { hover = null; draw(); });
      canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        const p = mmFromEvent(e);
        if (tool === 'delete') {
          let best = -1, bd = 3.2; // 约 3mm 内视为点中
          entities.forEach((en, i) => { const d = distToEntity(en, p.x, p.y); if (d < bd) { bd = d; best = i; } });
          if (best >= 0) { pushHistory(); entities.splice(best, 1); draw(); }
          return;
        }
        if (tool === 'line') {
          if (!pending.length) pending = [p];
          else {
            const a = pending[0];
            if (Math.hypot(p.x - a.x, p.y - a.y) >= 1) { pushHistory(); entities.push({ type: 'line', x1: a.x, y1: a.y, x2: p.x, y2: p.y }); }
            pending = [];
          }
        } else if (tool === 'rect') {
          if (!pending.length) pending = [p];
          else {
            const a = pending[0];
            const x1 = Math.min(a.x, p.x), x2 = Math.max(a.x, p.x), y1 = Math.min(a.y, p.y), y2 = Math.max(a.y, p.y);
            if (x2 - x1 >= 1 && y2 - y1 >= 1) { pushHistory(); entities.push({ type: 'rect', x1, y1, x2, y2 }); }
            pending = [];
          }
        } else if (tool === 'circle') {
          if (!pending.length) pending = [p];
          else {
            const c = pending[0];
            const r = Math.round(Math.hypot(p.x - c.x, p.y - c.y));
            if (r >= 1) { pushHistory(); entities.push({ type: 'circle', cx: c.x, cy: c.y, r }); }
            pending = [];
          }
        }
        draw();
      });
      el.querySelectorAll('[data-tool]').forEach(btn => {
        btn.addEventListener('click', () => {
          tool = btn.getAttribute('data-tool'); pending = [];
          el.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('primary', b === btn));
          draw();
        });
      });
      el.querySelector('[data-act="undo"]').addEventListener('click', () => {
        if (!history.length) return;
        entities = JSON.parse(history.pop()); pending = []; draw();
      });
      el.querySelector('[data-act="clear"]').addEventListener('click', () => {
        if (entities.length) pushHistory();
        entities = []; pending = []; draw();
      });
      el.querySelector('[data-tool="line"]').classList.add('primary');
      draw();

      return {
        grade() {
          const rectOk = (() => {
            const hit = entities.some(e => e.type === 'rect' &&
              Math.abs(e.x1 - 0) <= 2 && Math.abs(e.y1 - 0) <= 2 && Math.abs(e.x2 - 120) <= 2 && Math.abs(e.y2 - 80) <= 2);
            if (hit) return true;
            // 允许用 4 条直线画矩形
            const edges = [[0, 0, 120, 0], [120, 0, 120, 80], [120, 80, 0, 80], [0, 80, 0, 0]];
            const lines = entities.filter(e => e.type === 'line');
            return edges.every(ed => lines.some(l => {
              const a = [l.x1, l.y1], b = [l.x2, l.y2];
              const m1 = (Math.hypot(a[0] - ed[0], a[1] - ed[1]) <= 2.5 && Math.hypot(b[0] - ed[2], b[1] - ed[3]) <= 2.5);
              const m2 = (Math.hypot(a[0] - ed[2], a[1] - ed[3]) <= 2.5 && Math.hypot(b[0] - ed[0], b[1] - ed[1]) <= 2.5);
              return m1 || m2;
            }));
          })();
          const circles = entities.filter(e => e.type === 'circle');
          const circleAt = (cx, cy, r) => circles.some(c => Math.hypot(c.cx - cx, c.cy - cy) <= 1.5 && Math.abs(c.r - r) <= 1.5);
          const items = [
            { label: '外轮廓矩形 (0,0)—(120,80)（8 分）', ok: rectOk, pts: 8 },
            { label: '中心圆孔：圆心 (60,40)，半径 20（4 分）', ok: circleAt(60, 40, 20), pts: 4 }
          ];
          [[15, 15], [105, 15], [15, 65], [105, 65]].forEach(([cx, cy], i) => {
            items.push({ label: '小圆孔 ' + (i + 1) + '：圆心 (' + cx + ',' + cy + ')，半径 6（2 分）', ok: circleAt(cx, cy, 6), pts: 2 });
          });
          return u.grade(items);
        }
      };
    },
    solution: '<h5>参考画法</h5><ul>' +
      '<li>选「矩形」：依次点击 (0,0) 和 (120,80)。</li>' +
      '<li>选「圆」：先点圆心 (60,40)，再点 (80,40) 或 (60,60)（距离 20）；四个小孔同理：先点圆心，再点正右方 6 格处（如 (21,15)）。</li>' +
      '<li>若画错：选「删除」点击图元，或点「撤销」。评分容差：圆心位置 ±1.5 mm，半径 ±1.5 mm，矩形角点 ±2 mm。</li></ul>'
  };

  JX.registerModule({
    id: 'cad', name: '机械制图与 CAD', icon: '📐',
    desc: '三视图识读、公差与粗糙度、CAD 绘图实操',
    tasks: [c1, c2, c3]
  });
})();
