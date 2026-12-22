/* 模块一：机械基础（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  /* ---------------- 题目 M1：四杆机构仿真与判别（20 分） ---------------- */
  const m1 = {
    id: 'mech-1',
    title: '四杆机构仿真与判别',
    pts: 20,
    time: '约 5 分钟',
    brief: '拖动下方滑块可改变各杆长度并实时观察机构运动；<b>初始参数（a=30，b=70，c=60，d=80）</b>用于第 1～3 题。d 为机架，a 为曲柄（连架杆），b 为连杆，c 为另一连架杆。<br>需要时点击「恢复初始参数」按钮。',
    mount(el) {
      el.innerHTML =
        '<div class="sim-bar">' +
          '<span class="readout" data-r="theta">曲柄转角 θ = 0°</span>' +
          '<span class="readout" data-r="lens"></span>' +
          '<span class="gap"></span>' +
          '<button class="btn sm ghost" data-act="reset">恢复初始参数</button>' +
        '</div>' +
        '<div class="sim-wrap"><canvas data-c="cv"></canvas></div>' +
        '<div class="sim-bar" data-c="sliders" style="display:grid;grid-template-columns:repeat(2,minmax(220px,1fr));gap:6px 22px;max-width:680px"></div>' +
        '<div class="q-block"><h4>请根据仿真观察作答 <span class="q-sub">（每小题 5 分）</span></h4>' +
          '<div class="q-label">1. 在初始参数（a=30，b=70，c=60，d=80）下，该铰链四杆机构属于：</div>' +
          u.radioList('m1q1', ['曲柄摇杆机构', '双曲柄机构', '双摇杆机构']) +
          '<div class="q-label">2. 在初始参数下，以曲柄为主动件匀速转动，该机构：</div>' +
          u.radioList('m1q2', ['具有急回特性', '不具有急回特性']) +
          '<div class="q-label">3. 在初始参数下，以曲柄为主动件时，该机构：</div>' +
          u.radioList('m1q3', ['存在死点位置', '不存在死点位置']) +
          '<div class="q-label">4. 将连杆长度 b 调为 25（其余杆长不变：a=30，c=60，d=80），此时机构变为：<span class="q-sub">（可拖动滑块观察）</span></div>' +
          u.radioList('m1q4', ['曲柄摇杆机构', '双曲柄机构', '双摇杆机构']) +
        '</div>';
      u.bindRadios(el);

      const canvas = el.querySelector('[data-c="cv"]');
      const W = 680, H = 340;
      const ctx = u.setupCanvas(canvas, W, H);
      const L = { a: 30, b: 70, c: 60, d: 80 };
      const INIT = { a: 30, b: 70, c: 60, d: 80 };
      const sliderBox = el.querySelector('[data-c="sliders"]');
      const defs = [['a', '曲柄 a', 20, 120], ['b', '连杆 b', 20, 120], ['c', '连架杆 c', 20, 120], ['d', '机架 d', 40, 120]];
      sliderBox.innerHTML = defs.map(([k, name, mn, mx]) =>
        '<label class="inline" style="margin:0"><span class="unit" style="min-width:74px;color:#334155;font-weight:600">' + name + '</span>' +
        '<input type="range" data-s="' + k + '" min="' + mn + '" max="' + mx + '" value="' + L[k] + '" style="flex:1;accent-color:#2563eb">' +
        '<span class="readout" data-v="' + k + '" style="min-width:40px;text-align:center">' + L[k] + '</span></label>'
      ).join('');

      let theta = 0, dir = 1, lastT = 0, raf = 0;

      function info() {
        const runs = JX.mech.feasibleAngles(L.a, L.b, L.c, L.d);
        let full = runs.length === 1 && runs[0][1] - runs[0][0] >= 359;
        let lo = 0, hi = 360;
        if (!full && runs.length) {
          // 取最长可行区间
          let best = runs[0];
          runs.forEach(r => { if (r[1] - r[0] > best[1] - best[0]) best = r; });
          lo = best[0]; hi = best[1];
        }
        return { runs, full, lo, hi };
      }

      function draw() {
        ctx.clearRect(0, 0, W, H);
        const b = JX.mech.motionBounds(L.a, L.b, L.c, L.d);
        const bw = Math.max(1, b.maxX - b.minX), bh = Math.max(1, b.maxY - b.minY);
        const scale = Math.min((W - 110) / bw, (H - 90) / bh);
        const ox = W / 2 - ((b.minX + b.maxX) / 2) * scale;
        const oy = H / 2 + ((b.minY + b.maxY) / 2) * scale;
        const P = (x, y) => [ox + x * scale, oy - y * scale];

        // 机架
        const [g1x, g1y] = P(0, 0), [g2x, g2y] = P(L.d, 0);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(g1x, g1y); ctx.lineTo(g2x, g2y); ctx.stroke();
        [g1x, g2x].forEach(gx => {
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath(); ctx.moveTo(gx, g1y); ctx.lineTo(gx - 11, g1y + 18); ctx.lineTo(gx + 11, g1y + 18); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
          for (let i = -9; i <= 9; i += 6) { ctx.beginPath(); ctx.moveTo(gx + i, g1y + 18); ctx.lineTo(gx + i - 5, g1y + 26); ctx.stroke(); }
        });
        ctx.fillStyle = '#64748b'; ctx.font = '12px "Microsoft YaHei", sans-serif';
        ctx.fillText('O₂', g1x - 20, g1y - 8); ctx.fillText('O₄', g2x + 8, g2y - 8);

        const sol = JX.mech.solveB(L.a, L.b, L.c, L.d, theta * Math.PI / 180);
        if (!sol) {
          ctx.fillStyle = '#dc2626'; ctx.font = '14px "Microsoft YaHei", sans-serif';
          ctx.fillText('当前杆长组合在该角度下无法装配', 20, 26);
          el.querySelector('[data-r="theta"]').textContent = '曲柄转角 θ = ' + Math.round(theta) + '°';
          return;
        }
        const [o1x, o1y] = P(0, 0), [ax, ay] = P(sol.ax, sol.ay), [bx, by] = P(sol.x, sol.y), [o4x, o4y] = P(L.d, 0);
        const link = (x1, y1, x2, y2, color) => { ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
        link(o1x, o1y, ax, ay, '#ef4444');
        link(ax, ay, bx, by, '#2563eb');
        link(bx, by, o4x, o4y, '#16a34a');
        // 铰链
        [[o1x, o1y], [ax, ay], [bx, by], [o4x, o4y]].forEach(([x, y]) => {
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5; ctx.stroke();
        });
        // 杆件标注
        ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
        const lab = (x1, y1, x2, y2, t, c, off) => {
          const mx = (x1 + x2) / 2 + (off || 0), my = (y1 + y2) / 2 - 8 - (off ? Math.abs(off) : 0) * 0;
          ctx.fillStyle = c; ctx.fillText(t, mx, my);
        };
        lab(o1x, o1y, ax, ay, 'a=' + L.a, '#dc2626', -14);
        lab(ax, ay, bx, by, 'b=' + L.b, '#1d4ed8', 8);
        lab(bx, by, o4x, o4y, 'c=' + L.c, '#15803d', 8);
        ctx.fillStyle = '#475569'; ctx.fillText('机架 d=' + L.d, (g1x + g2x) / 2 - 34, g1y + 40);
        // 角度提示
        ctx.fillStyle = '#0f172a'; ctx.font = '14px "Microsoft YaHei", sans-serif';
        ctx.fillText('曲柄转角 θ = ' + Math.round(theta) + '°', 18, 26);
        el.querySelector('[data-r="theta"]').textContent = '曲柄转角 θ = ' + Math.round(theta) + '°';
        el.querySelector('[data-r="lens"]').textContent = 'a=' + L.a + '  b=' + L.b + '  c=' + L.c + '  d=' + L.d;
      }

      function tick(t) {
        raf = requestAnimationFrame(tick);
        if (!canvas.isConnected) { cancelAnimationFrame(raf); return; }
        if (canvas.offsetParent === null) { lastT = t; return; }
        if (!lastT) lastT = t;
        const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
        const inf = info();
        if (inf.full) {
          theta += dir * 80 * dt;
          if (theta >= 360) { theta -= 360; }
          if (theta < 0) theta += 360;
        } else if (inf.hi > inf.lo) {
          theta += dir * 70 * dt;
          if (theta >= inf.hi) { theta = inf.hi; dir = -1; }
          if (theta <= inf.lo) { theta = inf.lo; dir = 1; }
        }
        draw();
      }

      sliderBox.addEventListener('input', e => {
        const s = e.target.getAttribute && e.target.getAttribute('data-s');
        if (!s) return;
        const v = parseInt(e.target.value, 10);
        L[s] = v;
        el.querySelector('[data-v="' + s + '"]').textContent = v;
        const inf = info();
        if (theta > inf.hi || theta < inf.lo) theta = (inf.lo + inf.hi) / 2;
        dir = 1;
        draw();
      });
      el.querySelector('[data-act="reset"]').addEventListener('click', () => {
        Object.keys(INIT).forEach(k => {
          L[k] = INIT[k];
          const sl = el.querySelector('[data-s="' + k + '"]'); sl.value = INIT[k];
          el.querySelector('[data-v="' + k + '"]').textContent = INIT[k];
        });
        theta = 0; dir = 1; draw();
      });
      draw(); raf = requestAnimationFrame(tick);

      return {
        grade() {
          return u.grade([
            { label: '第 1 题：初始参数下的机构类型（曲柄摇杆机构）', ok: u.getRadio(el, 'm1q1') === 0, pts: 5 },
            { label: '第 2 题：以曲柄为主动件具有急回特性', ok: u.getRadio(el, 'm1q2') === 0, pts: 5 },
            { label: '第 3 题：以曲柄为主动件时不存在死点位置', ok: u.getRadio(el, 'm1q3') === 1, pts: 5 },
            { label: '第 4 题：b 调为 25 后变为双摇杆机构', ok: u.getRadio(el, 'm1q4') === 2, pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>杆长条件（Grashof）</b>：最短杆 + 最长杆 ≤ 其余两杆之和时，存在整转副。初始参数：30 + 80 = 110 ≤ 70 + 60 = 130，满足条件；最短杆 a=30 是连架杆，因此以它为曲柄得到<b>曲柄摇杆机构</b>。</li>' +
      '<li>曲柄摇杆机构以曲柄为主动件时，两极限位置存在极位夹角，<b>具有急回特性</b>；死点只出现在以摇杆（从动件）为主动件时，以曲柄为主动件<b>不存在死点</b>。</li>' +
      '<li>b 调为 25 后：最短杆是连杆 b=25，最长杆 d=80，25 + 80 = 105 &gt; 30 + 60 = 90，不满足杆长条件，为<b>双摇杆机构</b>。</li>' +
      '</ul>'
  };

  /* ---------------- 题目 M2：带传动与齿轮传动计算（20 分） ---------------- */
  const beltSvg = '<svg width="220" height="120" viewBox="0 0 220 120"><circle cx="52" cy="64" r="30" fill="none" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="164" cy="64" r="44" fill="none" stroke="#0e7490" stroke-width="2.5"/>' +
    '<line x1="42" y1="36" x2="122" y2="22" stroke="#334155" stroke-width="2.5"/><line x1="42" y1="92" x2="122" y2="106" stroke="#334155" stroke-width="2.5"/>' +
    '<circle cx="52" cy="64" r="4" fill="#1d4ed8"/><circle cx="164" cy="64" r="4" fill="#0e7490"/>' +
    '<text x="20" y="112" font-size="12" fill="#1d4ed8">主动轮 dd1</text><text x="136" y="116" font-size="12" fill="#0e7490">从动轮 dd2</text></svg>';
  const gearSvg = '<svg width="230" height="120" viewBox="0 0 230 120"><circle cx="68" cy="60" r="36" fill="none" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="150" cy="60" r="36" fill="none" stroke="#0e7490" stroke-width="2.5" stroke-dasharray="10 6"/>' +
    '<circle cx="68" cy="60" r="4" fill="#1d4ed8"/><circle cx="150" cy="60" r="4" fill="#0e7490"/>' +
    '<line x1="68" y1="60" x2="32" y2="60" stroke="#1d4ed8" stroke-width="1.5"/><line x1="150" y1="60" x2="186" y2="60" stroke="#0e7490" stroke-width="1.5"/>' +
    '<text x="24" y="114" font-size="12" fill="#1d4ed8">主动轮 z1</text><text x="126" y="114" font-size="12" fill="#0e7490">从动轮 z2</text></svg>';

  const m2 = {
    id: 'mech-2',
    title: '带传动与齿轮传动计算',
    pts: 20,
    time: '约 5 分钟',
    brief: '根据图中已知条件计算并填空。<b>要求</b>：代入正确数值，保留合适小数位（评分允许约 1.5% 的误差）。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><h4>一、V 带传动（每空 4 分）</h4>' +
        '<div class="diagram">' + beltSvg + '</div>' +
        '<p style="margin:4px 0 8px;font-size:14px">已知：电动机（主动轮）转速 n₁ = 1440 r/min，主动轮基准直径 dd₁ = 100 mm，从动轮基准直径 dd₂ = 250 mm。</p>' +
        '<div class="q-label">（1）传动比 i = dd₂ / dd₁ = ' + u.numField('m2-1', '', '') + '</div>' +
        '<div class="q-label">（2）从动轮转速 n₂ = ' + u.numField('m2-2', 'r/min', '') + '</div>' +
        '</div>' +
        '<div class="q-block"><h4>二、标准直齿圆柱齿轮传动（每空 4 分）</h4>' +
        '<div class="diagram">' + gearSvg + '</div>' +
        '<p style="margin:4px 0 8px;font-size:14px">已知：模数 m = 3 mm，主动轮齿数 z₁ = 20，从动轮齿数 z₂ = 60（标准齿轮，分度圆直径 d = m·z，标准中心距 a = m(z₁ + z₂)/2）。</p>' +
        '<div class="q-label">（3）主动轮分度圆直径 d₁ = ' + u.numField('m2-3', 'mm', '') + '</div>' +
        '<div class="q-label">（4）从动轮分度圆直径 d₂ = ' + u.numField('m2-4', 'mm', '') + '</div>' +
        '<div class="q-label">（5）两轮标准中心距 a = ' + u.numField('m2-5', 'mm', '') + '</div>' +
        '</div>';
      return {
        grade() {
          const v = k => u.num(u.getAns(el, k));
          return u.grade([
            { label: '（1）传动比 i = 2.5', ok: u.near(v('m2-1'), 2.5, 0.015, 0.02), pts: 4 },
            { label: '（2）从动轮转速 n₂ = 576 r/min', ok: u.near(v('m2-2'), 576, 0.015, 0.5), pts: 4 },
            { label: '（3）d₁ = m·z₁ = 60 mm', ok: u.near(v('m2-3'), 60, 0.015, 0.2), pts: 4 },
            { label: '（4）d₂ = m·z₂ = 180 mm', ok: u.near(v('m2-4'), 180, 0.015, 0.2), pts: 4 },
            { label: '（5）a = m(z₁+z₂)/2 = 120 mm', ok: u.near(v('m2-5'), 120, 0.015, 0.2), pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>带传动传动比 i = dd₂ / dd₁ = 250 / 100 = <b>2.5</b>；n₂ = n₁ / i = 1440 / 2.5 = <b>576 r/min</b>（即 n₁·dd₁/dd₂）。</li>' +
      '<li>d₁ = m·z₁ = 3 × 20 = <b>60 mm</b>；d₂ = m·z₂ = 3 × 60 = <b>180 mm</b>。</li>' +
      '<li>标准中心距 a = (d₁ + d₂)/2 = m(z₁ + z₂)/2 = 3 × 80 / 2 = <b>120 mm</b>。</li></ul>'
  };

  /* ---------------- 题目 M3：常用零部件识别与选用（20 分） ---------------- */
  const m3opts = ['请选择', 'V 带传动', '平键连接', '深沟球轴承', '万向联轴器', '弹性联轴器', '螺纹连接', '凸轮机构', '齿轮传动'];
  const m3qs = [
    ['m3-1', '依靠带与带轮之间的摩擦力传递运动和动力，过载时会打滑：', 'V 带传动'],
    ['m3-2', '用于轴与轮毂的连接，实现周向固定并传递转矩：', '平键连接'],
    ['m3-3', '主要承受径向载荷，摩擦阻力小、结构简单：', '深沟球轴承'],
    ['m3-4', '连接两轴并传递转矩，允许两轴间有较大的角向偏移：', '万向联轴器'],
    ['m3-5', '具有缓冲吸振能力，能补偿两轴间微小的相对位移：', '弹性联轴器']
  ];
  const m3 = {
    id: 'mech-3',
    title: '常用零部件识别与选用',
    pts: 20,
    time: '约 4 分钟',
    brief: '根据功能描述，为每个场景选择最合适的机械零部件或传动形式。<b>每小题 4 分</b>。',
    mount(el) {
      el.innerHTML = m3qs.map(([id, q], i) =>
        '<div class="q-block"><div class="q-label">' + (i + 1) + '. ' + q + '</div>' +
        '<select class="inp" data-ans="' + id + '">' + m3opts.map(o => '<option value="' + (o === '请选择' ? '' : o) + '">' + o + '</option>').join('') + '</select></div>'
      ).join('');
      return {
        grade() {
          return u.grade(m3qs.map(([id, q, ans], i) => ({
            label: '第 ' + (i + 1) + ' 题：' + ans, ok: u.getAns(el, id) === ans, pts: 4
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>带传动依靠摩擦力工作，过载时带在带轮上打滑，可起过载保护作用 → <b>V 带传动</b>。</li>' +
      '<li>平键连接结构简单、对中性好、装拆方便，用于轴与轮毂的周向固定并传递转矩 → <b>平键连接</b>。</li>' +
      '<li>深沟球轴承主要承受径向载荷，也能承受一定轴向载荷，摩擦阻力小 → <b>深沟球轴承</b>。</li>' +
      '<li>万向联轴器允许两轴间有较大的角位移（夹角） → <b>万向联轴器</b>。</li>' +
      '<li>弹性联轴器利用弹性元件缓冲吸振并补偿微小位移 → <b>弹性联轴器</b>。</li></ul>'
  };

  JX.registerModule({
    id: 'mech', name: '机械基础', icon: '⚙️',
    desc: '四杆机构仿真、带传动与齿轮计算、常用零部件选用',
    tasks: [m1, m2, m3]
  });
})();
