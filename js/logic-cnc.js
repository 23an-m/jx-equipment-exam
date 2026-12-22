/* 数控 G 代码解释器与轮廓评分（纯逻辑，浏览器 / Node 均可加载）
   支持：G00/G01/G02/G03、G90/G91、G21、F、S、M03/M05/M30/M02、R 或 I/J 圆弧 */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};

  function runGcode(code, opts) {
    opts = opts || {};
    const start = opts.start || { x: 50, y: 50, z: 50 };
    let pos = { x: start.x, y: start.y, z: start.z };
    const st = { abs: true, motion: 'G0', f: null, s: null, spindle: false };
    const segments = [], errors = [];
    let sawG0 = false, hasM3 = false, hasM30 = false, ended = false;
    const lines = String(code == null ? '' : code).split(/\r?\n/);

    lines.forEach((raw, idx) => {
      let line = raw.replace(/\([^)]*\)/g, '').replace(/;.*$/, '').toUpperCase().trim();
      if (!line) return;
      const words = [];
      const re = /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g;
      let m;
      while ((m = re.exec(line))) words.push([m[1], parseFloat(m[2])]);
      const leftover = line.replace(re, '').replace(/[%\s]/g, '');
      if (leftover) errors.push('第' + (idx + 1) + '行含无法识别的内容：' + leftover);

      const axes = {};
      let hasXY = false, hasAxis = false;
      for (const w of words) {
        const L = w[0], v = w[1];
        if (L === 'G') {
          const gi = Math.round(v);
          if (gi === 0 || gi === 1 || gi === 2 || gi === 3) st.motion = 'G' + gi;
          else if (gi === 90) st.abs = true;
          else if (gi === 91) st.abs = false;
          // G17 / G21 / G40 / G49 / G54 / G94 等默认状态，忽略
        } else if (L === 'M') {
          const mi = Math.round(v);
          if (mi === 3 || mi === 4) { st.spindle = true; hasM3 = true; }
          else if (mi === 5) st.spindle = false;
          else if (mi === 2 || mi === 30) { hasM30 = true; ended = true; }
        } else if (L === 'X' || L === 'Y' || L === 'Z') {
          axes[L] = v; hasAxis = true; if (L !== 'Z') hasXY = true;
        } else if (L === 'I' || L === 'J' || L === 'R') {
          axes[L] = v; hasAxis = true;
        } else if (L === 'F') { st.f = v; }
        else if (L === 'S') { st.s = v; }
        else if (L === 'N' || L === 'T') { /* 忽略行号、刀号 */ }
        else { errors.push('第' + (idx + 1) + '行含不支持的指令 ' + L + v); }
      }
      if (ended) return;
      if (!hasAxis) return;

      const target = { x: pos.x, y: pos.y, z: pos.z };
      if ('X' in axes) target.x = st.abs ? axes.X : pos.x + axes.X;
      if ('Y' in axes) target.y = st.abs ? axes.Y : pos.y + axes.Y;
      if ('Z' in axes) target.z = st.abs ? axes.Z : pos.z + axes.Z;
      const from = { x: pos.x, y: pos.y, z: pos.z };

      if (st.motion === 'G0') {
        if (hasXY) sawG0 = true;
        segments.push({ kind: 'rapid', from, to: target, xyLen: Math.hypot(target.x - from.x, target.y - from.y) });
        pos = target; return;
      }
      if (st.motion === 'G1') {
        segments.push({ kind: 'cut', arc: false, from, to: target, xyLen: Math.hypot(target.x - from.x, target.y - from.y) });
        pos = target; return;
      }

      // 圆弧 G2(顺时针) / G3(逆时针)
      const ccw = st.motion === 'G3';
      const sx = from.x, sy = from.y, ex = target.x, ey = target.y;
      let cx, cy;
      if (('I' in axes) || ('J' in axes)) {
        cx = sx + (axes.I || 0); cy = sy + (axes.J || 0);
      } else if ('R' in axes) {
        const R = axes.R, dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy);
        if (d < 1e-9) { errors.push('第' + (idx + 1) + '行圆弧起点与终点重合，需用 I/J 指定圆心'); return; }
        if (d > 2 * Math.abs(R) + 1e-6) { errors.push('第' + (idx + 1) + '行圆弧半径 R' + R + ' 过小，无法连接起点和终点'); return; }
        const h = Math.sqrt(Math.max(0, R * R - d * d / 4));
        const sign = (ccw ? 1 : -1) * (R >= 0 ? 1 : -1);
        cx = (sx + ex) / 2 + sign * h * (-dy / d);
        cy = (sy + ey) / 2 + sign * h * (dx / d);
      } else {
        errors.push('第' + (idx + 1) + '行圆弧缺少圆心(I/J)或半径(R)参数'); return;
      }
      const radius = Math.hypot(sx - cx, sy - cy);
      const a0 = Math.atan2(sy - cy, sx - cx), a1 = Math.atan2(ey - cy, ex - cx);
      let delta;
      if (ccw) { delta = a1 - a0; while (delta <= 1e-9) delta += 2 * Math.PI; }
      else { delta = a0 - a1; while (delta <= 1e-9) delta += 2 * Math.PI; }
      const steps = Math.max(6, Math.ceil(delta / (Math.PI / 24)));
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const ang = ccw ? a0 + delta * t : a0 - delta * t;
        points.push({ x: cx + radius * Math.cos(ang), y: cy + radius * Math.sin(ang), z: from.z + (target.z - from.z) * t });
      }
      segments.push({ kind: 'cut', arc: true, ccw, from, to: target, cx, cy, radius, points, xyLen: radius * delta });
      pos = target;
    });

    return { segments, errors, sawG0, hasM3, hasM30, endPos: pos };
  }

  function segDist2D(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    let t = L2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  // 提取刀具处于切削深度（Z<=minDepth）时的 XY 移动及连续走刀段
  function extractCut(run, minDepth) {
    if (minDepth == null) minDepth = -0.5;
    const moves = [], runs = [];
    let cur = null;
    const pushMove = (x1, y1, x2, y2) => {
      if (Math.hypot(x2 - x1, y2 - y1) < 1e-6) return;
      moves.push({ x1, y1, x2, y2 });
      if (cur && Math.hypot(cur[cur.length - 1][0] - x1, cur[cur.length - 1][1] - y1) < 0.6) cur.push([x2, y2]);
      else { cur = [[x1, y1], [x2, y2]]; runs.push(cur); }
    };
    run.segments.forEach(s => {
      if (s.kind !== 'cut') { cur = null; return; }
      if (s.arc) {
        for (let i = 0; i < s.points.length - 1; i++) {
          const a = s.points[i], b = s.points[i + 1];
          if (Math.max(a.z, b.z) > minDepth + 1e-9) { cur = null; continue; }
          pushMove(a.x, a.y, b.x, b.y);
        }
      } else {
        const cutting = Math.max(s.from.z, s.to.z) <= minDepth + 1e-9 && s.xyLen > 0.05;
        if (!cutting) { cur = null; return; }
        pushMove(s.from.x, s.from.y, s.to.x, s.to.y);
      }
    });
    return { moves, runs };
  }

  // 对轮廓加工编程题评分；target: {edges:[[x1,y1,x2,y2]...], vertices:[[x,y]...], perimeter}
  function gradeProgram(code, target, opts) {
    opts = opts || {};
    const run = runGcode(code, opts.runOpts);
    const { moves, runs } = extractCut(run, opts.minDepth);
    const items = [];
    const edgePts = opts.edgePts || 2;
    const tol = opts.tol || 2.0;

    // 1) 每条目标边是否被切削轨迹覆盖
    let edgesOk = 0;
    target.edges.forEach(e => {
      if (!moves.length) return;
      const N = 20;
      let covered = true;
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const px = e[0] + (e[2] - e[0]) * t, py = e[1] + (e[3] - e[1]) * t;
        let dmin = Infinity;
        for (const m of moves) { const d = segDist2D(px, py, m.x1, m.y1, m.x2, m.y2); if (d < dmin) dmin = d; }
        if (dmin > tol) { covered = false; break; }
      }
      if (covered) edgesOk++;
    });
    items.push({
      label: '轮廓完整：' + target.edges.length + ' 条目标边中正确走出 ' + edgesOk + ' 条（每条 ' + edgePts + ' 分）',
      ok: edgesOk === target.edges.length, pts: target.edges.length * edgePts, got: edgesOk * edgePts
    });

    // 2) 沿轮廓连续、闭合走完一圈
    const nearVertex = (x, y) => target.vertices.some(v => Math.hypot(v[0] - x, v[1] - y) <= tol);
    let closedOk = false;
    for (const r of runs) {
      if (r.length < 3) continue;
      if (!nearVertex(r[0][0], r[0][1])) continue;
      if (!nearVertex(r[r.length - 1][0], r[r.length - 1][1])) continue;
      if (Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) > tol) continue;
      let len = 0;
      for (let i = 1; i < r.length; i++) len += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
      if (len < target.perimeter * 0.93 || len > target.perimeter * 1.12) continue;
      let onContour = true;
      for (const p of r) {
        let dmin = Infinity;
        for (const e of target.edges) { const d = segDist2D(p[0], p[1], e[0], e[1], e[2], e[3]); if (d < dmin) dmin = d; }
        if (dmin > 2.5) { onContour = false; break; }
      }
      if (onContour) { closedOk = true; break; }
    }
    items.push({ label: '顺序正确：沿轮廓连续、闭合走完一圈', ok: closedOk, pts: opts.closedPts || 3 });

    // 3) G00 快速定位到轮廓起点后再下刀
    let firstCut = null;
    for (const s of run.segments) {
      if (s.kind === 'cut' && s.xyLen > 0.05 && s.to.z <= (opts.minDepth == null ? -0.5 : opts.minDepth) + 1e-9) { firstCut = s; break; }
    }
    const rapidOk = !!(run.sawG0 && firstCut && nearVertex(firstCut.from.x, firstCut.from.y));
    items.push({ label: '先用 G00 快速定位到轮廓起点，再用 G01 下刀切削', ok: rapidOk, pts: opts.rapidPts || 2 });

    // 4) 主轴启动
    items.push({ label: '程序中有主轴启动指令（M03 / M3）', ok: run.hasM3, pts: opts.spindlePts || 2 });

    // 5) 程序正常结束
    items.push({ label: '程序正常结束指令（M30 / M02）', ok: run.hasM30, pts: opts.endPts || 1 });

    const score = items.reduce((s, it) => s + (it.got != null ? it.got : (it.ok ? it.pts : 0)), 0);
    return { items, score, run, errors: run.errors, edgesOk, closedOk, rapidOk };
  }

  /* ---------- 数控车削（X 为直径编程，Z 为轴向）简化的 G 代码解释与评分 ---------- */
  function runLatheGcode(code, opts) {
    opts = opts || {};
    let pos = { x: opts.startX == null ? 100 : opts.startX, z: opts.startZ == null ? 100 : opts.startZ };
    const st = { abs: true, motion: 'G0', f: null, s: null, spindle: false };
    const segments = [], errors = [];
    let sawG0 = false, hasM3 = false, hasM30 = false, ended = false;
    const lines = String(code == null ? '' : code).split(/\r?\n/);
    lines.forEach((raw, idx) => {
      let line = raw.replace(/\([^)]*\)/g, '').replace(/;.*$/, '').toUpperCase().trim();
      if (!line) return;
      const words = [];
      const re = /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g;
      let m;
      while ((m = re.exec(line))) words.push([m[1], parseFloat(m[2])]);
      const leftover = line.replace(re, '').replace(/[%\s]/g, '');
      if (leftover) errors.push('第' + (idx + 1) + '行含无法识别的内容：' + leftover);
      const axes = {};
      let hasAxis = false;
      for (const w of words) {
        const L = w[0], v = w[1];
        if (L === 'G') {
          const gi = Math.round(v);
          if (gi === 0) st.motion = 'G0';
          else if (gi === 1) st.motion = 'G1';
          else if (gi === 2 || gi === 3) st.motion = 'G' + gi;
          else if (gi === 90) st.abs = true;
          else if (gi === 91) st.abs = false;
          // G21 / G40 / G54 / G98 / G99 等：忽略
        } else if (L === 'M') {
          const mi = Math.round(v);
          if (mi === 3 || mi === 4) { st.spindle = true; hasM3 = true; }
          else if (mi === 5) st.spindle = false;
          else if (mi === 2 || mi === 30) { hasM30 = true; ended = true; }
        } else if (L === 'X' || L === 'Z') { axes[L] = v; hasAxis = true; }
        else if (L === 'F') { st.f = v; }
        else if (L === 'S') { st.s = v; }
        else if (L === 'T' || L === 'N' || L === 'P' || L === 'D' || L === 'H' || L === 'R') { /* 忽略刀号/行号等 */ }
        else { errors.push('第' + (idx + 1) + '行含不支持的指令 ' + L + v); }
      }
      if (ended || !hasAxis) return;
      const target = { x: pos.x, z: pos.z };
      if ('X' in axes) target.x = st.abs ? axes.X : pos.x + axes.X;
      if ('Z' in axes) target.z = st.abs ? axes.Z : pos.z + axes.Z;
      const from = { x: pos.x, z: pos.z };
      const len = Math.hypot((target.x - from.x) / 2, target.z - from.z);
      if (st.motion === 'G0') {
        sawG0 = true;
        segments.push({ kind: 'rapid', from, to: target, len });
        pos = target; return;
      }
      if (st.motion === 'G1') {
        segments.push({ kind: 'cut', from, to: target, len });
        pos = target; return;
      }
      errors.push('第' + (idx + 1) + '行：车削模拟器仅支持 G00 / G01 直线指令');
    });
    return { segments, errors, sawG0, hasM3, hasM30, endPos: pos };
  }

  // 车削轮廓评分：轮廓坐标以 (r = X/2, z) 表示；target: {vertices:[[r,z]...], edges:[[r1,z1,r2,z2]...], perimeter}
  function gradeLatheProgram(code, target, opts) {
    opts = opts || {};
    const run = runLatheGcode(code, opts.runOpts);
    const tol = opts.tol || 1.2;
    const moves = [], runs = [];
    let cur = null;
    run.segments.forEach(s => {
      if (s.kind !== 'cut') { cur = null; return; }
      const a = { r: s.from.x / 2, z: s.from.z }, b = { r: s.to.x / 2, z: s.to.z };
      if (Math.hypot(b.r - a.r, b.z - a.z) < 1e-6) return;
      moves.push({ r1: a.r, z1: a.z, r2: b.r, z2: b.z });
      if (cur && Math.hypot(cur[cur.length - 1].r - a.r, cur[cur.length - 1].z - a.z) < 0.6) cur.push(b);
      else { cur = [a, b]; runs.push(cur); }
    });
    const items = [];
    const edgePts = opts.edgePts || 2;
    let edgesOk = 0;
    target.edges.forEach(e => {
      if (!moves.length) return;
      const N = 20; let covered = true;
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const pr = e[0] + (e[2] - e[0]) * t, pz = e[1] + (e[3] - e[1]) * t;
        let dmin = Infinity;
        for (const m of moves) { const d = segDist2D(pr, pz, m.r1, m.z1, m.r2, m.z2); if (d < dmin) dmin = d; }
        if (dmin > tol) { covered = false; break; }
      }
      if (covered) edgesOk++;
    });
    items.push({
      label: '轮廓完整：' + target.edges.length + ' 段切削轨迹中正确完成 ' + edgesOk + ' 段（每段 ' + edgePts + ' 分）',
      ok: edgesOk === target.edges.length, pts: target.edges.length * edgePts, got: edgesOk * edgePts
    });
    const nearVertex = (r, z) => target.vertices.some(v => Math.hypot(v[0] - r, v[1] - z) <= tol + 0.3);
    let contOk = false;
    for (const rp of runs) {
      if (rp.length < 3) continue;
      const first = rp[0], last = rp[rp.length - 1];
      if (!nearVertex(first.r, first.z) || !nearVertex(last.r, last.z)) continue;
      let len = 0;
      for (let i = 1; i < rp.length; i++) len += Math.hypot(rp[i].r - rp[i - 1].r, rp[i].z - rp[i - 1].z);
      if (len < target.perimeter * 0.95 || len > target.perimeter * 1.08) continue;
      let onContour = true;
      for (const p of rp) {
        let dmin = Infinity;
        for (const e of target.edges) { const d = segDist2D(p.r, p.z, e[0], e[1], e[2], e[3]); if (d < dmin) dmin = d; }
        if (dmin > tol + 0.8) { onContour = false; break; }
      }
      if (onContour) { contOk = true; break; }
    }
    items.push({ label: '沿轮廓连续走完整个阶梯轮廓（中间不抬刀）', ok: contOk, pts: opts.contPt || 2 });
    const firstCut = moves[0];
    const rapidOk = !!(run.sawG0 && firstCut && nearVertex(firstCut.r1, firstCut.z1));
    items.push({ label: '先用 G00 快速定位到轮廓起点后再进给切削', ok: rapidOk, pts: opts.rapidPt || 2 });
    items.push({ label: '程序中有主轴启动指令（M03 / M3）', ok: run.hasM3, pts: opts.spindlePt || 1 });
    items.push({ label: '程序正常结束指令（M30 / M02）', ok: run.hasM30, pts: opts.endPt || 1 });
    const score = items.reduce((s, it) => s + (it.got != null ? it.got : (it.ok ? it.pts : 0)), 0);
    return { items, score, run, errors: run.errors, edgesOk, contOk, rapidOk };
  }

  JX.cnc = { runGcode, extractCut, segDist2D, gradeProgram, runLatheGcode, gradeLatheProgram };
})(typeof window !== 'undefined' ? window : globalThis);
