/* 模块四：数控技术（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  /* ================= N1 G 代码识读（20 分） ================= */
  const n1Code = [
    'G90 G21 G17 G94',
    'M03 S1200',
    'G00 X0 Y0',
    'G01 Z-2 F80',
    'G01 X80 Y0 F200',
    'G01 X80 Y60',
    'G03 X60 Y80 R20',
    'G01 X0 Y80',
    'G01 X0 Y0',
    'G00 Z50',
    'M30'
  ].join('\n');

  function contourSVG(code) {
    const run = JX.cnc.runGcode(code);
    let d = '';
    run.segments.forEach(s => {
      if (s.kind !== 'cut') return;
      if (s.arc) {
        const pts = s.points.map(p => p.x.toFixed(2) + ',' + (100 - p.y).toFixed(2));
        d += 'M' + s.from.x + ',' + (100 - s.from.y) + ' L' + pts.join(' L ') + ' ';
      } else if (s.xyLen > 0.01) {
        d += 'M' + s.from.x + ',' + (100 - s.from.y) + ' L' + s.to.x + ',' + (100 - s.to.y) + ' ';
      }
    });
    return '<svg viewBox="-10 -10 120 120" preserveAspectRatio="xMidYMid meet" style="width:100%;height:132px;display:block">' +
      '<line x1="0" y1="100" x2="100" y2="100" stroke="#cbd5e1" stroke-width="1"/><line x1="0" y1="0" x2="0" y2="100" stroke="#cbd5e1" stroke-width="1"/>' +
      '<path d="' + d + '" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  const n1Options = [
    { tag: 'A', code: 'G0 X0 Y0\nG1 Z-2\nG1 X80 Y0\nG1 X80 Y80\nG1 X0 Y80\nG1 X0 Y0' },
    { tag: 'B', code: 'G0 X0 Y0\nG1 Z-2\nG1 X80 Y0\nG1 X80 Y60\nG03 X60 Y80 R20\nG1 X0 Y80\nG1 X0 Y0' },
    { tag: 'C', code: 'G0 X0 Y0\nG1 Z-2\nG1 X80 Y0\nG1 X80 Y80\nG1 X20 Y80\nG03 X0 Y60 R20\nG1 X0 Y0' },
    { tag: 'D', code: 'G0 X0 Y0\nG1 Z-2\nG1 X80 Y0\nG1 X80 Y60\nG02 X60 Y80 R20\nG1 X0 Y80\nG1 X0 Y0' }
  ];

  const n1 = {
    id: 'cnc-1',
    title: 'G 代码识读',
    pts: 20,
    time: '约 5 分钟',
    brief: '阅读下面的数控铣削程序（工件坐标系原点在工件左下角，X 向右、Y 向上、Z 向上，单位 mm）。<b>每小题 5 分</b>。',
    mount(el) {
      let contourPick = -1;
      el.innerHTML =
        '<pre class="code">' + n1Code + '</pre>' +
        '<div class="q-block"><div class="q-label">1. 程序中 G03 表示：</div>' +
          u.radioList('n1q1', ['顺时针圆弧插补', '逆时针圆弧插补', '快速点定位', '直线插补']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 执行完程序段 “G01 X80 Y60” 后，刀具当前位置为：</div>' +
          '<span class="inline">X = ' + u.numField('n1-2x', 'mm') + '</span>' +
          '<span class="inline">Y = ' + u.numField('n1-2y', 'mm') + '</span>' +
        '</div>' +
        '<div class="q-block"><div class="q-label">3. 该程序加工出的外轮廓形状是（俯视 XY 平面）：</div>' +
          '<div class="svg-opts" data-contour>' + n1Options.map((op, i) =>
            '<div class="svg-opt" data-opt="' + i + '"><div class="tag">' + op.tag + '</div>' + contourSVG(op.code) + '</div>'
          ).join('') + '</div>' +
        '</div>' +
        '<div class="q-block"><div class="q-label">4. 程序段 “G01 X80 Y0 F200” 中的 F200 表示：</div>' +
          u.radioList('n1q4', ['主轴转速 200 r/min', '进给速度 200 mm/min', '背吃刀量 200 mm', '刀具半径 200 mm']) +
        '</div>';
      u.bindRadios(el);
      const box = el.querySelector('[data-contour]');
      box.addEventListener('click', e => {
        const card = e.target.closest('.svg-opt');
        if (!card) return;
        contourPick = parseInt(card.getAttribute('data-opt'), 10);
        box.querySelectorAll('.svg-opt').forEach(c => c.classList.toggle('selected', c === card));
      });
      return {
        grade() {
          const x = u.num(u.getAns(el, 'n1-2x')), y = u.num(u.getAns(el, 'n1-2y'));
          return u.grade([
            { label: '第 1 题：G03 为逆时针圆弧插补', ok: u.getRadio(el, 'n1q1') === 1, pts: 5 },
            { label: '第 2 题：执行 G01 X80 Y60 后刀具位于 X=80、Y=60', ok: u.near(x, 80, 0.01, 0.1) && u.near(y, 60, 0.01, 0.1), pts: 5 },
            { label: '第 3 题：轮廓为 80×80 右上角带 R20 圆角（选 B）', ok: contourPick === 1, pts: 5 },
            { label: '第 4 题：F200 表示进给速度 200 mm/min', ok: u.getRadio(el, 'n1q4') === 1, pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>G03</b>：逆时针圆弧插补（G02 为顺时针）。</li>' +
      '<li>G90 为绝对编程，程序段 “G01 X80 Y60” 直接指定终点坐标，因此执行后刀具位于 <b>X=80、Y=60</b>（Z 仍为 -2）。</li>' +
      '<li>轮廓从 (0,0) → (80,0) → (80,60)，再用 <b>G03 X60 Y80 R20</b> 以 R20 逆时针圆弧过渡到 (60,80)，然后到 (0,80) → 回到 (0,0)：是 <b>80×80 正方形右上角带 R20 圆角</b>（选 B）。若用 G02 则会在右上角形成内凹圆弧（D）。</li>' +
      '<li>F 为进给功能字，单位 mm/min，F200 即进给速度 <b>200 mm/min</b>。</li></ul>'
  };

  /* ================= N2 数控编程实操（20 分） ================= */
  const N2_TARGET = {
    vertices: [[0, 0], [80, 0], [80, 40], [40, 40], [40, 80], [0, 80]],
    edges: [[0, 0, 80, 0], [80, 0, 80, 40], [80, 40, 40, 40], [40, 40, 40, 80], [40, 80, 0, 80], [0, 80, 0, 0]],
    perimeter: 320
  };

  const n2 = {
    id: 'cnc-2',
    title: '数控编程实操：L 形轮廓',
    pts: 20,
    time: '约 12 分钟',
    brief: '编写数控铣削程序，使<b>刀具中心</b>沿 L 形轮廓走一圈（不可使用刀具半径补偿）。工件坐标系原点在毛坯左下角。<br>' +
      '<b>轮廓顶点（依次）：</b>(0,0) → (80,0) → (80,40) → (40,40) → (40,80) → (0,80) → (0,0)。<br>' +
      '<b>要求：</b>① G90 绝对坐标、G21 公制；② 先用 <b>G00</b> 快速定位到轮廓起点（仿真时刀具初始位置为 (50,50,50)），再用 <b>G01</b> 下刀至 Z-2（F 值自定）；③ 沿轮廓切削走完一圈；④ 用 G00 抬刀至 Z50；⑤ 含主轴启动 <b>M03</b> 和程序结束 <b>M30</b>（或 M02）。<br>' +
      '<b>评分（20 分）：</b>轮廓完整 12 分（6 条边每条 2 分）+ 连续闭合一圈 3 分 + G00 定位与下刀 2 分 + 主轴启动 2 分 + 程序结束 1 分。可点击「仿真运行」查看刀具轨迹。',
    mount(el) {
      el.innerHTML =
        '<div class="sim-flex">' +
          '<div style="flex:1;min-width:310px">' +
            '<textarea class="code-editor" data-code spellcheck="false" autocomplete="off" placeholder="G90 G21&#10;M03 S1000&#10;; 请在此编写程序&hellip;&hellip;"></textarea>' +
            '<div class="sim-bar">' +
              '<button class="btn sm primary" data-run>▶ 仿真运行</button>' +
              '<button class="btn sm" data-clear>清空</button>' +
              '<span class="readout">起点：(50,50,50)</span>' +
            '</div>' +
            '<div class="status-line" data-st>编写程序后点击「仿真运行」，右侧显示刀具轨迹（橙色虚线为目标轮廓）。</div>' +
          '</div>' +
          '<div class="sim-wrap"><canvas data-cv></canvas></div>' +
        '</div>';
      const ta = el.querySelector('[data-code]');
      const canvas = el.querySelector('[data-cv]');
      const statusEl = el.querySelector('[data-st]');
      const CW = 390, CH = 390;
      const ctx = u.setupCanvas(canvas, CW, CH);
      const S = 3.15, OX = 38, OY = CH - 34;
      const P = (x, y) => [OX + x * S, OY - y * S];
      let animToken = 0;

      function drawScene(pathItems, doneCount) {
        ctx.clearRect(0, 0, CW, CH);
        ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, CW, CH);
        ctx.lineWidth = 1;
        for (let g = 0; g <= 100; g += 10) {
          ctx.strokeStyle = g % 50 === 0 ? '#dbe3ee' : '#eef2f7';
          const a = P(g, 0), b = P(g, 100);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          const c = P(0, g), d = P(100, g);
          ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
        }
        // 坐标轴
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(P(100, 0)[0], OY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(OX, P(0, 100)[1]); ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.font = '11px Consolas, monospace';
        ctx.fillText('X', P(100, 0)[0] - 4, OY + 16); ctx.fillText('Y', OX - 18, P(0, 100)[1] + 8);
        // 目标轮廓
        ctx.save();
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
        ctx.beginPath();
        N2_TARGET.vertices.forEach((v, i) => { const p = P(v[0], v[1]); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.closePath(); ctx.stroke();
        ctx.restore();
        // 顶点标注
        ctx.fillStyle = '#c2410c'; ctx.font = '10.5px Consolas, monospace';
        N2_TARGET.vertices.forEach(v => {
          const p = P(v[0], v[1]);
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#9a3412';
          const dx = v[0] === 0 ? -6 : (v[0] === 80 ? -66 : -24), dy = v[1] === 0 ? 14 : -6;
          ctx.fillText('(' + v[0] + ',' + v[1] + ')', p[0] + dx, p[1] + dy);
        });
        // 用户轨迹
        if (pathItems) {
          for (let i = 0; i < Math.min(doneCount, pathItems.length); i++) {
            const seg = pathItems[i];
            if (!seg.xyLen && seg.kind !== 'cut') continue;
            ctx.save();
            if (seg.kind === 'rapid') { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); }
            else { ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.4; }
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath();
            seg.pts.forEach((pt, i) => {
              const p = P(pt.x, pt.y);
              if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
            });
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      function buildPath(run) {
        return run.segments.map(s => {
          if (s.arc) return { kind: s.kind, xyLen: s.xyLen, pts: s.points.map(p => ({ x: p.x, y: p.y })) };
          return { kind: s.kind, xyLen: s.xyLen, pts: [{ x: s.from.x, y: s.from.y }, { x: s.to.x, y: s.to.y }] };
        });
      }

      function simulate() {
        const run = JX.cnc.runGcode(ta.value);
        const items = buildPath(run);
        animToken++;
        const my = animToken;
        if (run.errors.length) {
          statusEl.className = 'status-line bad';
          statusEl.textContent = '⚠ ' + run.errors.join('；');
        } else {
          statusEl.className = 'status-line ok';
          const cutCnt = run.segments.filter(s => s.kind === 'cut').length;
          statusEl.textContent = '仿真完成：共 ' + run.segments.length + ' 个运动段，其中切削段 ' + cutCnt + ' 个。';
        }
        const t0 = performance.now(), dur = items.length ? Math.min(2200, 350 + items.length * 110) : 0;
        function frame(t) {
          if (my !== animToken || !canvas.isConnected) return;
          const frac = dur ? Math.min(1, (t - t0) / dur) : 1;
          const n = Math.ceil(frac * items.length);
          drawScene(items, n);
          if (frac < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }

      el.querySelector('[data-run]').addEventListener('click', simulate);
      el.querySelector('[data-clear]').addEventListener('click', () => {
        ta.value = ''; animToken++; drawScene(null, 0);
        statusEl.className = 'status-line'; statusEl.textContent = '已清空。编写程序后点击「仿真运行」。';
      });
      drawScene(null, 0);

      return {
        grade() {
          const res = JX.cnc.gradeProgram(ta.value, N2_TARGET, { edgePts: 2, closedPts: 3, rapidPts: 2, spindlePts: 2, endPts: 1 });
          return { items: res.items, score: res.score, max: 20 };
        }
      };
    },
    solution: '<h5>参考程序（刀具中心沿轮廓，仅供参考，走刀方向可相反）</h5>' +
      '<pre class="code">G90 G21 G17 G94\nM03 S1000\nG00 X0 Y0\nG01 Z-2 F80\nG01 X80 Y0 F200\nG01 X80 Y40\nG01 X40 Y40\nG01 X40 Y80\nG01 X0 Y80\nG01 X0 Y0\nG00 Z50\nM30</pre>' +
      '<ul><li>要点：G00 必须先把刀具移动到轮廓顶点（如 (0,0)）再下刀；切削进给用 G01 并指定 F；切削时 Z 保持在 -2；轮廓首尾相接回到起点；最后抬刀 Z50 并 M30 结束。</li>' +
      '<li>也可从任意一个顶点开始、沿顺/逆方向走完整个闭合轮廓，只要 6 条边全部走到且连续闭合即可得满分。</li></ul>'
  };

  /* ================= N3 数控基础与计算（20 分） ================= */
  const n3 = {
    id: 'cnc-3',
    title: '数控技术基础与计算',
    pts: 20,
    time: '约 5 分钟',
    brief: '完成下列选择与计算。<b>每小题 5 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 数控铣削中，G41 指令表示：</div>' +
          u.radioList('n3q1', ['刀具半径左补偿', '刀具半径右补偿', '取消刀具半径补偿', '刀具长度补偿']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 加工中心与普通数控铣床最主要的区别是：</div>' +
          u.radioList('n3q2', ['加工中心配有刀库，能自动换刀', '加工中心主轴转速一定更高', '加工中心只能加工孔', '加工中心不需要编写程序']) +
        '</div>' +
        '<div class="q-block"><div class="q-label">3. 用面铣刀铣削平面，刀具直径 D = 50 mm，主轴转速 n = 1000 r/min，切削速度 vc = πDn/1000 ≈ ' + u.numField('n3-3', 'm/min', '取整数') + '（π 取 3.14）</div></div>' +
        '<div class="q-block"><div class="q-label">4. 增量编程 G91 方式下，刀具当前位置为 (30, 40)，执行程序段 “G01 X10 Y-20 F100” 后，刀具位置为：</div>' +
          '<span class="inline">X = ' + u.numField('n3-4x', 'mm') + '</span>' +
          '<span class="inline">Y = ' + u.numField('n3-4y', 'mm') + '</span>' +
        '</div>';
      u.bindRadios(el);
      return {
        grade() {
          const x = u.num(u.getAns(el, 'n3-4x')), y = u.num(u.getAns(el, 'n3-4y'));
          return u.grade([
            { label: '第 1 题：G41 为刀具半径左补偿', ok: u.getRadio(el, 'n3q1') === 0, pts: 5 },
            { label: '第 2 题：加工中心配有刀库并能自动换刀', ok: u.getRadio(el, 'n3q2') === 0, pts: 5 },
            { label: '第 3 题：vc = πDn/1000 = 3.14×50×1000/1000 ≈ 157 m/min', ok: u.near(u.num(u.getAns(el, 'n3-3')), 157, 0.02, 1.5), pts: 5 },
            { label: '第 4 题：G91 增量方式：(30+10, 40-20) = (40, 20)', ok: u.near(x, 40, 0.01, 0.1) && u.near(y, 20, 0.01, 0.1), pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>G41 刀具半径左补偿（沿进给方向看刀具在工件左侧）；G42 为右补偿；G40 为取消。</li>' +
      '<li>加工中心最显著的特征是配有<b>刀库和自动换刀装置</b>，能在一次装夹中完成多道工序。</li>' +
      '<li>vc = πDn / 1000 = 3.14 × 50 × 1000 / 1000 = <b>157 m/min</b>（公式中 D 单位 mm、n 单位 r/min 时除以 1000 得 m/min）。</li>' +
      '<li>G91 为增量编程：新位置 = 当前位置 + 增量 → (30+10, 40+(-20)) = <b>(40, 20)</b>。</li></ul>'
  };

  JX.registerModule({
    id: 'cnc', name: '数控技术', icon: '🖥️',
    desc: 'G 代码识读、数控编程与轨迹仿真、切削参数计算',
    tasks: [n1, n2, n3]
  });
})();
