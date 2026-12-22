/* 单科专项模拟考试：数控技术（100 分 · 45 分钟）
   覆盖：数控机床基础 / 编程基础与坐标计算 / 插补指令与轨迹识读 / 刀具补偿与加工工艺 / 切削参数计算 / 车削编程实操 */
(function () {
  'use strict';
  const u = JX.u;

  function mcqBlock(num, q, name, options) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + q + '</div>' + u.radioList(name, options) + '</div>';
  }
  function tfBlock(num, q, name) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + q + '</div>' + u.radioList(name, ['正确（√）', '错误（×）']) + '</div>';
  }

  // 根据 G 代码在 XY 平面绘制的通用 SVG 缩略图（自动适配坐标范围）
  function pathSVG(code) {
    const run = JX.cnc.runGcode(code);
    const pts = [];
    run.segments.forEach(s => {
      if (s.kind !== 'cut') return;
      if (s.arc) s.points.forEach(p => pts.push(p));
      else { pts.push(s.from); pts.push(s.to); }
    });
    const xs = [0], ys = [0];
    pts.forEach(p => { xs.push(p.x); ys.push(p.y); });
    let minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    let minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    const span = Math.max(maxX - minX, maxY - minY, 20);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    minX = cx - span * 0.62; maxX = cx + span * 0.62;
    minY = cy - span * 0.62; maxY = cy + span * 0.62;
    const f = v => Math.round(v * 100) / 100;
    let d = '';
    run.segments.forEach(s => {
      if (s.kind !== 'cut') return;
      if (s.arc) {
        d += 'M' + f(s.from.x) + ',' + f(-s.from.y) + ' L' + s.points.map(p => f(p.x) + ',' + f(-p.y)).join(' L') + ' ';
      } else if (s.xyLen > 0.01) {
        d += 'M' + f(s.from.x) + ',' + f(-s.from.y) + ' L' + f(s.to.x) + ',' + f(-s.to.y) + ' ';
      }
    });
    const vb = f(minX) + ' ' + f(-maxY) + ' ' + f(maxX - minX) + ' ' + f(maxY - minY);
    const sw = Math.max(1.8, span * 0.04), aw = Math.max(0.6, span * 0.012);
    let s = '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" style="width:100%;height:132px;display:block">';
    s += '<line x1="' + f(minX) + '" y1="0" x2="' + f(maxX) + '" y2="0" stroke="#cbd5e1" stroke-width="' + f(aw) + '"/>';
    s += '<line x1="0" y1="' + f(-maxY) + '" x2="0" y2="' + f(-minY) + '" stroke="#cbd5e1" stroke-width="' + f(aw) + '"/>';
    s += '<path d="' + d + '" fill="none" stroke="#1d4ed8" stroke-width="' + f(sw) + '" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    return s;
  }

  /* ---------------- 一、数控机床基础（14 分） ---------------- */
  const t1 = {
    id: 'cnc-ex-1', title: '单项选择题：数控机床基础', pts: 8, time: '约 3 分钟',
    brief: '从四个选项中选出最恰当的一项。<b>每小题 2 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcqBlock(1, '数控机床中，被称为机床“大脑”、负责接收并处理加工程序的部件是：', 'ce1q1', ['数控装置（CNC 装置）', '伺服系统', '机床本体', '冷却系统']) +
        mcqBlock(2, '按控制运动轨迹分类，能够加工任意形状复杂曲面和轮廓的数控机床属于：', 'ce1q2', ['点位控制数控机床', '直线控制数控机床', '轮廓控制（连续控制）数控机床', '手动控制机床']) +
        mcqBlock(3, '半闭环伺服控制系统中，位置检测元件通常安装在：', 'ce1q3', ['工作台上，检测直线位移', '伺服电机轴端或丝杠端，检测角位移', '刀具上，检测切削力', '刀库上，检测刀位']) +
        mcqBlock(4, '加工中心与普通数控铣床相比，最主要的区别是加工中心：', 'ce1q4', ['配有刀库并能自动换刀', '主轴功率一定更大', '不能进行铣削加工', '只能加工孔类零件']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：数控装置（CNC 装置）是数控机床的“大脑”', ok: R('ce1q1') === 0, pts: 2 },
            { label: '第 2 题：轮廓控制（连续控制）数控机床可加工复杂曲面轮廓', ok: R('ce1q2') === 2, pts: 2 },
            { label: '第 3 题：半闭环系统检测电机轴端/丝杠端的角位移', ok: R('ce1q3') === 1, pts: 2 },
            { label: '第 4 题：加工中心配有刀库和自动换刀装置', ok: R('ce1q4') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>数控机床主要由<b>数控装置</b>（CNC，核心/大脑）、<b>伺服系统</b>（执行驱动）、<b>机床本体</b>（机械结构）以及检测、辅助装置等组成。</li>' +
      '<li>按运动轨迹分：点位控制（如数控钻床）、直线控制（如简易数控车床/镗铣床）、<b>轮廓控制（连续控制）</b>——可同时控制两个及以上坐标轴联动，加工曲线曲面。</li>' +
      '<li>半闭环：检测元件装在伺服电机轴端或丝杠端，检测<b>角位移</b>并间接推算工作台位移；闭环：检测元件装在工作台上，直接检测直线位移；开环：无检测反馈。</li>' +
      '<li>加工中心（MC）最突出的特征是配有<b>刀库和自动换刀装置（ATC）</b>，可一次装夹完成多道工序。</li></ul>'
  };

  const t2 = {
    id: 'cnc-ex-2', title: '判断题：数控机床特点与分类', pts: 6, time: '约 2 分钟',
    brief: '判断下列说法是否正确。<b>每小题 2 分，共 3 小题</b>。',
    mount(el) {
      el.innerHTML =
        tfBlock(1, '开环数控机床没有位置检测和反馈装置，结构简单、成本较低，但加工精度和稳定性一般不如闭环系统。', 'ce2q1') +
        tfBlock(2, '数控机床最适合大批量、结构简单的零件生产。', 'ce2q2') +
        tfBlock(3, '数控机床的标准坐标系为右手直角坐标系，Z 轴方向与主轴轴线平行。', 'ce2q3');
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：正确。开环无反馈，结构简单成本低，精度和稳定性不如闭环', ok: R('ce2q1') === 0, pts: 2 },
            { label: '第 2 题：错误。数控机床适合多品种、小批量、形状复杂的零件', ok: R('ce2q2') === 1, pts: 2 },
            { label: '第 3 题：正确。右手直角坐标系，Z 轴平行于主轴轴线', ok: R('ce2q3') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>正确</b>。开环系统无位置检测反馈，结构简单、成本低，但精度和稳定性受限。</li>' +
      '<li><b>错误</b>。数控机床加工精度高、柔性好，适合<b>多品种、小批量</b>及形状复杂零件的加工；大批量简单零件宜用普通机床或专用机床。</li>' +
      '<li><b>正确</b>。标准坐标系为右手直角坐标系，规定 Z 轴与主轴轴线平行（+Z 为刀具远离工件的方向）。</li></ul>'
  };

  /* ---------------- 二、数控编程基础与坐标计算（20 分） ---------------- */
  const t3 = {
    id: 'cnc-ex-3', title: '常用 M / G 指令功能选择', pts: 10, time: '约 3 分钟',
    brief: '根据功能描述选择正确的指令。<b>每小题 2 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcqBlock(1, '程序执行到该指令时无条件暂停，按“循环启动”后继续执行后续程序，应使用：', 'ce3q1', ['M00', 'M01', 'M02', 'M30']) +
        mcqBlock(2, '仅当机床面板上“选择停止”开关有效时，程序执行到该指令才暂停，应使用：', 'ce3q2', ['M00', 'M01', 'M02', 'M08']) +
        mcqBlock(3, '使主轴反转的指令是：', 'ce3q3', ['M03', 'M04', 'M05', 'M08']) +
        mcqBlock(4, '使程序延时（暂停）一段时间的指令是：', 'ce3q4', ['G02', 'G04', 'G28', 'G40']) +
        mcqBlock(5, '选择 XY 平面作为圆弧插补平面的指令是：', 'ce3q5', ['G17', 'G18', 'G19', 'G21']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：M00 程序无条件暂停（按循环启动继续）', ok: R('ce3q1') === 0, pts: 2 },
            { label: '第 2 题：M01 选择停止（取决于面板选择停止开关）', ok: R('ce3q2') === 1, pts: 2 },
            { label: '第 3 题：M04 主轴反转', ok: R('ce3q3') === 1, pts: 2 },
            { label: '第 4 题：G04 延时（暂停）', ok: R('ce3q4') === 1, pts: 2 },
            { label: '第 5 题：G17 选择 XY 圆弧插补平面', ok: R('ce3q5') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>M00</b>：程序无条件暂停；按“循环启动”后继续执行。<b>M01</b>：选择停止，只有面板“选择停止”开关打开时才暂停。</li>' +
      '<li><b>M03</b> 主轴正转、<b>M04</b> 主轴反转、<b>M05</b> 主轴停止。</li>' +
      '<li><b>G04</b>：延时/暂停（如 G04 X1.5 延时 1.5 s，具体单位随系统而定）。</li>' +
      '<li>圆弧插补平面：<b>G17</b> XY 平面、G18 ZX 平面、G19 YZ 平面。</li></ul>'
  };

  const t4 = {
    id: 'cnc-ex-4', title: '坐标与轨迹长度计算', pts: 10, time: '约 4 分钟',
    brief: '根据 G90（绝对编程）/ G91（增量编程）计算坐标与轨迹长度。<b>每小题 5 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 增量编程 G91 方式下，刀具当前位置为 (35, 20)，执行程序段 “G01 X-15 Y30 F100” 后，刀具位置为：</div>' +
          '<span class="inline">X = ' + u.numField('ce-4ax', 'mm') + '</span>' +
          '<span class="inline">Y = ' + u.numField('ce-4ay', 'mm') + '</span>' +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 绝对编程 G90 方式下，依次执行 “G00 X10 Y20”、“G01 X50 Y20 F200”、“G01 X50 Y50”。从第一段 G01 到第三段结束，切削进给（G01）走过的总路程为：</div>' +
          '<div class="q-label">总路程 = ' + u.numField('ce-4b', 'mm') + '</div>' +
        '</div>';
      return {
        grade() {
          const x = u.num(u.getAns(el, 'ce-4ax')), y = u.num(u.getAns(el, 'ce-4ay'));
          const d = u.num(u.getAns(el, 'ce-4b'));
          return u.grade([
            { label: '第 1 题：G91 增量编程 (35-15, 20+30) = (20, 50)', ok: u.near(x, 20, 0.01, 0.1) && u.near(y, 50, 0.01, 0.1), pts: 5 },
            { label: '第 2 题：|50-10| + |50-20| = 40 + 30 = 70 mm（G00 段不计）', ok: u.near(d, 70, 0.01, 0.2), pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>G91 为增量编程：新位置 = 当前坐标 + 增量值 → (35 + (-15), 20 + 30) = <b>(20, 50)</b>。</li>' +
      '<li>G90 为绝对编程，坐标直接是终点位置。G00 是快速定位，不属于切削进给，不计入；第一段 G01：(10,20) → (50,20) 长 40 mm；第二段 G01：(50,20) → (50,50) 长 30 mm；总计 <b>70 mm</b>。</li></ul>'
  };

  /* ---------------- 三、插补指令与轨迹识读（20 分） ---------------- */
  const t5 = {
    id: 'cnc-ex-5', title: '圆弧插补与轨迹识读', pts: 12, time: '约 5 分钟',
    brief: '根据程序段判断刀具运动轨迹（俯视 XY 平面，X 向右、Y 向上）。<b>每小题 4 分</b>。',
    mount(el) {
      const optsB = [
        { tag: 'A', code: 'G90 G17\nG00 X50 Y0\nG01 Z-2 F80\nG03 X50 Y0 I-50 J0 F150' },
        { tag: 'B', code: 'G90 G17\nG00 X50 Y0\nG01 Z-2 F80\nG03 X-50 Y0 I-50 J0 F150' },
        { tag: 'C', code: 'G90 G17\nG00 X50 Y0\nG01 Z-2 F80\nG03 X0 Y50 I-50 J0 F150' },
        { tag: 'D', code: 'G90 G17\nG00 X50 Y0\nG01 Z-2 F80\nG01 X-50 Y0 F150' }
      ];
      const optsC = [
        { tag: 'A', code: 'G90 G21\nG00 X0 Y0\nG01 Z-2 F80\nG01 X60 Y0 F200\nG01 X80 Y0\nG01 X80 Y60' },
        { tag: 'B', code: 'G90 G21\nG00 X0 Y0\nG01 Z-2 F80\nG01 X60 Y0 F200\nG02 X80 Y20 R20\nG01 X80 Y60' },
        { tag: 'C', code: 'G90 G21\nG00 X0 Y0\nG01 Z-2 F80\nG01 X60 Y0 F200\nG03 X80 Y20 R20\nG01 X80 Y60' },
        { tag: 'D', code: 'G90 G21\nG00 X0 Y0\nG01 Z-2 F80\nG01 X60 Y0 F200\nG02 X80 Y20 R40\nG01 X80 Y60' }
      ];
      let pickB = -1, pickC = -1;
      el.innerHTML =
        mcqBlock(1, '在 XY 平面内进行圆弧插补时，G02 表示：', 'ce5q1', ['顺时针圆弧插补', '逆时针圆弧插补', '直线插补', '延时暂停']) +
        '<div class="q-block"><div class="q-label">2. 执行下列程序段后，刀具在 XY 平面内的运动轨迹是：</div>' +
          '<pre class="code">G90 G17\nG00 X50 Y0\nG01 Z-2 F80\nG03 X50 Y0 I-50 J0 F150</pre>' +
          '<div class="svg-opts" data-pick="b">' + optsB.map((op, i) =>
            '<div class="svg-opt" data-opt="' + i + '"><div class="tag">' + op.tag + '</div>' + pathSVG(op.code) + '</div>'
          ).join('') + '</div></div>' +
        '<div class="q-block"><div class="q-label">3. 执行下列程序段后，刀具在 XY 平面内加工出的轮廓是：</div>' +
          '<pre class="code">G90 G21\nG00 X0 Y0\nG01 Z-2 F80\nG01 X60 Y0 F200\nG02 X80 Y20 R20\nG01 X80 Y60</pre>' +
          '<div class="svg-opts" data-pick="c">' + optsC.map((op, i) =>
            '<div class="svg-opt" data-opt="' + i + '"><div class="tag">' + op.tag + '</div>' + pathSVG(op.code) + '</div>'
          ).join('') + '</div></div>';
      u.bindRadios(el);
      const boxB = el.querySelector('[data-pick="b"]'), boxC = el.querySelector('[data-pick="c"]');
      boxB.addEventListener('click', e => {
        const card = e.target.closest('.svg-opt'); if (!card) return;
        pickB = parseInt(card.getAttribute('data-opt'), 10);
        boxB.querySelectorAll('.svg-opt').forEach(c => c.classList.toggle('selected', c === card));
      });
      boxC.addEventListener('click', e => {
        const card = e.target.closest('.svg-opt'); if (!card) return;
        pickC = parseInt(card.getAttribute('data-opt'), 10);
        boxC.querySelectorAll('.svg-opt').forEach(c => c.classList.toggle('selected', c === card));
      });
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：G02 为顺时针圆弧插补', ok: u.getRadio(el, 'ce5q1') === 0, pts: 4 },
            { label: '第 2 题：起点与终点同为 (50,0) 且用 I、J 指定圆心 → 以原点为圆心、半径 50 的整圆（选 A）', ok: pickB === 0, pts: 4 },
            { label: '第 3 题：G02 X80 Y20 R20 为圆心在 (80,0) 的内凹四分之一圆弧，再沿 X80 向上到 (80,60)（选 B）', ok: pickC === 1, pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>在 XY 平面（从 +Z 向原点俯视）内：<b>G02 顺时针、G03 逆时针</b>。</li>' +
      '<li>第 2 题：起点 (50,0)、终点也是 (50,0)，I=-50、J=0 表示圆心相对起点偏移 (-50, 0)，即圆心在原点、半径 50；G03 逆时针走 <b>360° 整圆</b>（选 A）。B 为半圆、C 为四分之一圆、D 为直线。</li>' +
      '<li>第 3 题：直线到 (60,0) 后，G02 X80 Y20 R20：起点 (60,0)、终点 (80,20)、R20、顺时针，圆心为 (80,0)，圆弧过点约 (65.9, 14.1)（向轮廓内侧凹入的四分之一圆弧），随后 G01 X80 Y60 沿 X=80 向上 → 选 B。若用 G03 则圆心为 (60,20)，是向外凸的圆角（C）。</li></ul>'
  };

  const t6 = {
    id: 'cnc-ex-6', title: '圆弧编程：I / J 与方向判断', pts: 8, time: '约 4 分钟',
    brief: 'I、J 表示<b>圆心相对圆弧起点</b>的增量坐标（X 方向为 I、Y 方向为 J）。<b>每小题 4 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 在 XY 平面内，圆弧从起点 A(40, 0) 逆时针插补到终点 B(0, 40)，圆心在原点 (0, 0)，半径 40。补全程序段：</div>' +
          '<pre class="code">G03 X0 Y40 I__ J__ F150</pre>' +
          '<span class="inline">I = ' + u.numField('ce-6ai', 'mm') + '</span>' +
          '<span class="inline">J = ' + u.numField('ce-6aj', 'mm') + '</span>' +
        '</div>' +
        '<div class="q-block"><div class="q-label">2. 圆弧起点为 (10, 10)、终点为 (10, 50)，圆心为 (40, 30)，要求从起点到终点沿<b>短弧（劣弧）</b>插补。则圆心相对起点的偏移为：</div>' +
          '<span class="inline">I = ' + u.numField('ce-6bi', 'mm') + '</span>' +
          '<span class="inline">J = ' + u.numField('ce-6bj', 'mm') + '</span>' +
          '<div class="q-label">该短弧应选用的插补指令是：</div>' +
          u.radioList('ce-6bdir', ['G02（顺时针圆弧插补）', 'G03（逆时针圆弧插补）']) +
        '</div>';
      u.bindRadios(el);
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          const aOk = u.near(v('ce-6ai'), -40, 0.01, 0.1) && u.near(v('ce-6aj'), 0, 0.01, 0.1);
          const bI = u.near(v('ce-6bi'), 30, 0.01, 0.1), bJ = u.near(v('ce-6bj'), 20, 0.01, 0.1);
          return u.grade([
            { label: '第 1 题：I = 0 - 40 = -40，J = 0 - 0 = 0', ok: aOk, pts: 4 },
            { label: '第 2 题偏移：I = 40 - 10 = 30，J = 30 - 10 = 20', ok: bI && bJ, pts: 2 },
            { label: '第 2 题方向：从 213.7° 顺时针转到 146.3° 的短弧 → G02', ok: u.getRadio(el, 'ce-6bdir') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>第 1 题：I、J 是圆心相对<b>起点</b>的增量：I = X圆心 - X起点 = 0 - 40 = <b>-40</b>；J = Y圆心 - Y起点 = 0 - 0 = <b>0</b>。即 “G03 X0 Y40 I-40 J0 F150”。</li>' +
      '<li>第 2 题：I = 40 - 10 = <b>30</b>，J = 30 - 10 = <b>20</b>。起点相对圆心为 (-30, -20)，方向角约 213.7°；终点相对圆心为 (-30, 20)，方向角约 146.3°。从 213.7° 到 146.3° 沿<b>顺时针</b>只需转 67.4°（短弧），沿逆时针要转 292.6°，所以选 <b>G02</b>。</li></ul>'
  };

  /* ---------------- 四、刀具补偿与加工工艺（18 分） ---------------- */
  const t7 = {
    id: 'cnc-ex-7', title: '单项选择题：刀具补偿与加工工艺', pts: 10, time: '约 3 分钟',
    brief: '从四个选项中选出最恰当的一项。<b>每小题 2 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcqBlock(1, '沿刀具进给方向看，刀具位于工件轮廓左侧时，应使用的刀具半径补偿指令是：', 'ce7q1', ['G40', 'G41', 'G42', 'G43']) +
        mcqBlock(2, '建立或取消刀具半径补偿，不能在下列哪种插补指令的程序段中进行？', 'ce7q2', ['快速定位 G00', '直线插补 G01', '圆弧插补 G02 / G03', '延时 G04']) +
        mcqBlock(3, '程序段 “G41 D01” 中的 D01 表示：', 'ce7q3', ['刀具半径补偿寄存器号', '刀具长度补偿寄存器号', '主轴转速代号', '程序段号']) +
        mcqBlock(4, '用面铣刀铣削平面时，面铣刀直径一般应取铣削宽度的：', 'ce7q4', ['0.5 倍以下', '1.2～1.6 倍', '必须恰好相等', '与铣削宽度无关，可任意选择']) +
        mcqBlock(5, '采用滚珠丝杠传动的数控铣床，精加工时一般优先采用：', 'ce7q5', ['顺铣', '逆铣', '只能采用逆铣', '顺铣与逆铣没有区别']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：沿进给方向看刀具在工件左侧 → G41 左刀补', ok: R('ce7q1') === 1, pts: 2 },
            { label: '第 2 题：建立/取消刀补不能在 G02 / G03 圆弧程序段中进行', ok: R('ce7q2') === 2, pts: 2 },
            { label: '第 3 题：D01 为刀具半径补偿寄存器号', ok: R('ce7q3') === 0, pts: 2 },
            { label: '第 4 题：面铣刀直径一般为铣削宽度的 1.2～1.6 倍', ok: R('ce7q4') === 1, pts: 2 },
            { label: '第 5 题：滚珠丝杠反向间隙小，一般采用顺铣', ok: R('ce7q5') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>刀具半径补偿：<b>G41 左补偿</b>（沿进给方向看刀具在工件左侧）、G42 右补偿、G40 取消；长度补偿为 G43/G44/G49。</li>' +
      '<li>刀具半径补偿的建立和取消只能在 <b>G00 或 G01</b> 移动段中进行（且其移动距离应大于刀具半径），在 G02/G03 圆弧段中建立或取消会报警。</li>' +
      '<li>D 后的数字为<b>刀具半径补偿寄存器号</b>，寄存器中存放刀具半径值；长度补偿用 H。</li>' +
      '<li>面铣刀直径一般取铣削宽度的 <b>1.2～1.6 倍</b>，既保证刀具中心能覆盖铣削区域，又避免过大造成切削力矩增加。</li>' +
      '<li>顺铣时切削力方向向下压紧工件，且滚珠丝杠传动间隙小、可预紧，因此数控铣床精加工一般优先采用<b>顺铣</b>。</li></ul>'
  };

  const t8 = {
    id: 'cnc-ex-8', title: '判断题：刀具补偿与加工工艺', pts: 8, time: '约 3 分钟',
    brief: '判断下列说法是否正确。<b>每小题 2 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        tfBlock(1, '建立和取消刀具半径补偿一般应在 G00 或 G01 移动指令的程序段中进行。', 'ce8q1') +
        tfBlock(2, '使用刀具半径补偿功能编程时，可以直接按工件轮廓尺寸编程，由数控系统自动计算刀具中心轨迹。', 'ce8q2') +
        tfBlock(3, '粗加工时宜选用较小的背吃刀量和较小的进给量，精加工时宜选用较大的背吃刀量。', 'ce8q3') +
        tfBlock(4, '选择面铣刀直径时，应使刀具直径大于铣削宽度，以减少接刀次数。', 'ce8q4');
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：正确。刀补建立/取消应在 G00 或 G01 段中进行', ok: R('ce8q1') === 0, pts: 2 },
            { label: '第 2 题：正确。按工件轮廓编程，系统自动偏移刀具中心轨迹', ok: R('ce8q2') === 0, pts: 2 },
            { label: '第 3 题：错误。粗加工用大背吃刀量、大进给量；精加工用小背吃刀量、高转速', ok: R('ce8q3') === 1, pts: 2 },
            { label: '第 4 题：正确。面铣刀直径应大于铣削宽度以减少接刀', ok: R('ce8q4') === 0, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>正确</b>。G00/G01 建立和取消刀补不会产生圆弧段的过切风险。</li>' +
      '<li><b>正确</b>。这正是刀具半径补偿的意义：按轮廓编程，由系统自动偏移出刀具中心轨迹。</li>' +
      '<li><b>错误</b>。粗加工追求效率，选用较大的背吃刀量和进给量；精加工追求质量，选用较小的背吃刀量、较小的进给量和较高的切削速度。</li>' +
      '<li><b>正确</b>。面铣刀直径大于铣削宽度可一次覆盖铣削区域，减少接刀纹、提高效率。</li></ul>'
  };

  /* ---------------- 五、切削参数计算（14 分） ---------------- */
  const t9 = {
    id: 'cnc-ex-9', title: '切削参数计算', pts: 14, time: '约 5 分钟',
    brief: '完成下列计算（允许约 1% 误差）。<b>第 1 题 4 分，第 2、3 题各 5 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 用面铣刀铣削平面，刀具直径 D = 80 mm，主轴转速 n = 750 r/min，切削速度 vc = πDn / 1000 ≈ ' + u.numField('ce-9a', 'm/min', '保留一位小数') + '（π 取 3.14）</div></div>' +
        '<div class="q-block"><div class="q-label">2. 铣削时铣刀齿数 z = 6，每齿进给量 fz = 0.15 mm/z，主轴转速 n = 1000 r/min，进给速度 F = fz·z·n = ' + u.numField('ce-9b', 'mm/min', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">3. 车削外圆时每转进给量 f = 0.2 mm/r，主轴转速 n = 800 r/min，则进给速度 vf = f·n = ' + u.numField('ce-9c', 'mm/min', '') + '</div></div>';
      return {
        grade() {
          const v = k => u.num(u.getAns(el, k));
          return u.grade([
            { label: '第 1 题：vc = 3.14 × 80 × 750 ÷ 1000 ≈ 188.4 m/min', ok: u.near(v('ce-9a'), 188.4, 0.01, 0.5), pts: 4 },
            { label: '第 2 题：F = 0.15 × 6 × 1000 = 900 mm/min', ok: u.near(v('ce-9b'), 900, 0.01, 1), pts: 5 },
            { label: '第 3 题：vf = 0.2 × 800 = 160 mm/min', ok: u.near(v('ce-9c'), 160, 0.01, 1), pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>切削速度：vc = πDn / 1000 = 3.14 × 80 × 750 / 1000 = 188.4 m/min（D 单位 mm、n 单位 r/min 时除以 1000 换算为 m/min）。</li>' +
      '<li>铣削进给速度：F = fz × z × n = 0.15 × 6 × 1000 = 900 mm/min。</li>' +
      '<li>车削进给速度：vf = f × n = 0.2 × 800 = 160 mm/min。</li></ul>'
  };

  /* ---------------- 六、数控编程实操：车削台阶轴（14 分） ---------------- */
  const LATHE_TARGET = {
    vertices: [[21, 0], [18, 0], [18, -20], [15, -20], [15, -40]],
    edges: [[21, 0, 18, 0], [18, 0, 18, -20], [18, -20, 15, -20], [15, -20, 15, -40]],
    perimeter: 46
  };

  const t10 = {
    id: 'cnc-ex-10', title: '数控车削编程实操：台阶轴', pts: 14, time: '约 12 分钟',
    brief: '编写数控车削程序，使外圆车刀按给定轨迹完成精车（X 坐标为<b>直径值</b>，Z 坐标为轴向位置；仿真时刀具初始位置为 X100 Z100）。<br>' +
      '<b>要求完成的切削轨迹（按顺序、连续进给）：</b><br>' +
      '① 端面：(X42, Z0) → (X36, Z0)；② φ36 外圆：(X36, Z0) → (X36, Z-20)；③ 台阶端面：(X36, Z-20) → (X30, Z-20)；④ φ30 外圆：(X30, Z-20) → (X30, Z-40)。<br>' +
      '<b>要求：</b>① G21 公制；② 先用 <b>G00</b> 快速定位到起点 (X42, Z0)，再用 <b>G01</b> 进给切削（F 值自定）；③ 切削过程连续不抬刀；④ 结束后用 G00 退刀；⑤ 含主轴启动 <b>M03</b> 和程序结束 <b>M30</b>（或 M02）。<br>' +
      '<b>评分（14 分）：</b>4 段切削轨迹每段 2 分（8 分）+ 连续走完轮廓 2 分 + G00 定位 2 分 + 主轴启动 1 分 + 程序结束 1 分。可点击「仿真运行」查看刀具轨迹。',
    mount(el) {
      el.innerHTML =
        '<div class="sim-flex">' +
          '<div style="flex:1;min-width:310px">' +
            '<textarea class="code-editor" data-code spellcheck="false" autocomplete="off" placeholder="G21&#10;M03 S800 T0101&#10;G00 X42 Z0&#10;; 请继续编写程序&hellip;&hellip;"></textarea>' +
            '<div class="sim-bar">' +
              '<button class="btn sm primary" data-run>▶ 仿真运行</button>' +
              '<button class="btn sm" data-clear>清空</button>' +
              '<span class="readout">初始刀位：X100 Z100</span>' +
            '</div>' +
            '<div class="status-line" data-st>编写程序后点击「仿真运行」，右侧显示车削轨迹（橙色虚线为目标轮廓，上下对称）。</div>' +
          '</div>' +
          '<div class="sim-wrap"><canvas data-cv></canvas></div>' +
        '</div>';
      const ta = el.querySelector('[data-code]');
      const canvas = el.querySelector('[data-cv]');
      const statusEl = el.querySelector('[data-st]');
      const CW = 430, CH = 300;
      const ctx = u.setupCanvas(canvas, CW, CH);
      const S = 5.2, ZX = 335, BASE = 150; // z=0 -> x=335；r=0 -> y=150
      const P = (r, z) => [ZX + z * S, BASE - r * S];
      let animToken = 0;

      function drawScene(items, doneCount) {
        ctx.clearRect(0, 0, CW, CH);
        ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, CW, CH);
        ctx.lineWidth = 1;
        for (let z = 0; z >= -45; z -= 10) {
          ctx.strokeStyle = z % 20 === 0 ? '#dbe3ee' : '#eef2f7';
          const x = P(0, z)[0];
          ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, CH - 20); ctx.stroke();
        }
        for (let r = 0; r <= 25; r += 5) {
          ctx.strokeStyle = r === 0 ? '#94a3b8' : '#eef2f7';
          ctx.beginPath(); ctx.moveTo(40, P(r, 0)[1]); ctx.lineTo(CW - 14, P(r, 0)[1]); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(40, P(-r, 0)[1]); ctx.lineTo(CW - 14, P(-r, 0)[1]); ctx.stroke();
        }
        // 中心线
        ctx.save(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.setLineDash([12, 4, 2, 4]);
        ctx.beginPath(); ctx.moveTo(40, BASE); ctx.lineTo(CW - 12, BASE); ctx.stroke(); ctx.restore();
        // 坐标轴标注
        ctx.fillStyle = '#64748b'; ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'center';
        ctx.fillText('Z (mm)', CW - 44, BASE + 30);
        for (let z = 0; z >= -40; z -= 10) ctx.fillText(String(z), P(0, z)[0], BASE + 16);
        ctx.textAlign = 'left';
        ctx.fillText('X/2 (mm)', 8, 24);
        ctx.fillText('↑ r = X/2', 8, 40);
        // 目标轮廓（上下对称，橙色虚线）
        ctx.save();
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.lineJoin = 'round';
        [1, -1].forEach(sign => {
          ctx.beginPath();
          LATHE_TARGET.vertices.forEach((v, i) => {
            const p = P(sign * v[0], v[1]);
            if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
          });
          ctx.stroke();
        });
        ctx.restore();
        // 顶点标注（直径值）
        ctx.font = '10.5px Consolas, monospace';
        const labels = [
          { v: [21, 0], t: 'X42 Z0', dx: -10, dy: -8, a: 'right' },
          { v: [18, 0], t: 'X36 Z0', dx: 8, dy: 16, a: 'left' },
          { v: [18, -20], t: 'X36 Z-20', dx: 8, dy: -8, a: 'left' },
          { v: [15, -20], t: 'X30 Z-20', dx: 8, dy: 18, a: 'left' },
          { v: [15, -40], t: 'X30 Z-40', dx: -8, dy: -10, a: 'right' }
        ];
        labels.forEach(lb => {
          const p = P(lb.v[0], lb.v[1]);
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(p[0], p[1], 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#9a3412'; ctx.textAlign = lb.a; ctx.fillText(lb.t, p[0] + lb.dx, p[1] + lb.dy);
        });
        ctx.textAlign = 'left';
        // 用户轨迹
        if (items) {
          for (let i = 0; i < Math.min(doneCount, items.length); i++) {
            const seg = items[i];
            if (!seg.len && seg.kind !== 'cut') continue;
            ctx.save();
            if (seg.kind === 'rapid') { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); }
            else { ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.5; }
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath();
            seg.pts.forEach((pt, k) => {
              const p = P(pt.r, pt.z);
              if (k === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
            });
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      function buildPath(run) {
        return run.segments.map(s => ({
          kind: s.kind, len: s.len,
          pts: [{ r: s.from.x / 2, z: s.from.z }, { r: s.to.x / 2, z: s.to.z }]
        }));
      }

      function simulate() {
        const run = JX.cnc.runLatheGcode(ta.value);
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
        const t0 = performance.now(), dur = items.length ? Math.min(2400, 400 + items.length * 130) : 0;
        function frame(t) {
          if (my !== animToken || !canvas.isConnected) return;
          const frac = dur ? Math.min(1, (t - t0) / dur) : 1;
          drawScene(items, Math.ceil(frac * items.length));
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
          const res = JX.cnc.gradeLatheProgram(ta.value, LATHE_TARGET, { edgePts: 2, contPt: 2, rapidPt: 2, spindlePt: 1, endPt: 1 });
          return { items: res.items, score: res.score, max: 14 };
        }
      };
    },
    solution: '<h5>参考程序（X 为直径值）</h5>' +
      '<pre class="code">G21\nM03 S800 T0101\nG00 X42 Z0\nG01 X36 Z0 F0.15\nG01 Z-20 F0.2\nG01 X30 F0.15\nG01 Z-40 F0.2\nG00 X100 Z100\nM30</pre>' +
      '<ul><li>要点：先用 G00 定位到轮廓起点 (X42, Z0)；G01 X36 Z0 车端面到 φ36；G01 Z-20 车 φ36 外圆至 Z-20；G01 X30 车台阶端面至 φ30；G01 Z-40 车 φ30 外圆至 Z-40；最后 G00 退刀、M30 结束。</li>' +
      '<li>车削编程中 <b>X 坐标按直径值填写</b>（如 φ36 写 X36，而不是 X18）；运动仿真按半径 X/2 绘制轮廓。若某段用 G00 走则会快速移动而非切削，该段不得分。</li></ul>'
  };

  JX.registerExam({
    id: 'cnc-exam',
    moduleId: 'cnc',
    name: '数控技术专项模拟考试',
    short: '数控技术',
    icon: '🖥️',
    desc: '机床基础、编程基础与坐标计算、圆弧插补识图、刀补工艺、切削参数、车削编程仿真',
    duration: 45 * 60,
    sections: [
      { name: '一、数控机床基础', tasks: [t1, t2] },
      { name: '二、编程基础与坐标计算', tasks: [t3, t4] },
      { name: '三、插补指令与轨迹识读', tasks: [t5, t6] },
      { name: '四、刀具补偿与加工工艺', tasks: [t7, t8] },
      { name: '五、切削参数计算', tasks: [t9] },
      { name: '六、数控编程实操（车削）', tasks: [t10] }
    ]
  });
})();
