/* 机械基础纯逻辑：四杆机构分类与运动求解（浏览器 / Node 均可加载） */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};

  // a=曲柄(连架杆1) b=连杆 c=摇杆(连架杆2) d=机架；按杆长判断铰链四杆机构类型
  function classifyFourBar(a, b, c, d) {
    const arr = [a, b, c, d];
    const s = Math.min.apply(null, arr);
    const l = Math.max.apply(null, arr);
    const sum = a + b + c + d;
    const pq = sum - s - l;
    const grashof = s + l <= pq + 1e-9;
    if (!grashof) return { type: 'doubleRocker', grashof: false, reason: '不满足杆长条件（最短杆+最长杆 > 其余两杆之和）', minIndex: arr.indexOf(s) };
    const idx = arr.indexOf(s);
    if (idx === 3) return { type: 'doubleCrank', grashof: true, reason: '满足杆长条件，最短杆为机架', minIndex: idx };
    if (idx === 1) return { type: 'doubleRocker', grashof: true, reason: '满足杆长条件，最短杆为连杆', minIndex: idx };
    return { type: 'crankRocker', grashof: true, reason: '满足杆长条件，最短杆为连架杆', minIndex: idx };
  }

  // 给定各杆长与曲柄转角 theta(弧度)，求铰链 B 的坐标（取上侧解）；无解返回 null
  function solveB(a, b, c, d, theta) {
    const ax = a * Math.cos(theta), ay = a * Math.sin(theta);
    const dx = d - ax, dy = 0 - ay;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-9) return null;
    if (dist > b + c + 1e-9 || dist < Math.abs(b - c) - 1e-9) return null;
    const a0 = (b * b - c * c + dist * dist) / (2 * dist);
    const h2 = b * b - a0 * a0;
    if (h2 < 0) return null;
    const h = Math.sqrt(Math.max(0, h2));
    const px = ax + a0 * dx / dist, py = ay + a0 * dy / dist;
    const ux = -dy / dist, uy = dx / dist; // 垂直方向
    const x1 = px + h * ux, y1 = py + h * uy;
    const x2 = px - h * ux, y2 = py - h * uy;
    // 取 y 较大的交点，保持动画分支连续
    if (y1 >= y2) return { x: x1, y: y1, ax: ax, ay: ay };
    return { x: x2, y: y2, ax: ax, ay: ay };
  }

  // 返回曲柄可转动的角度区间（度）；曲柄可整周转动时返回 [[0,360]]
  function feasibleAngles(a, b, c, d) {
    const ok = [];
    for (let deg = 0; deg < 360; deg++) {
      if (solveB(a, b, c, d, deg * Math.PI / 180)) ok.push(deg);
    }
    if (!ok.length) return [];
    // 找第 4 个拐点：从第一个连续段起点开始循环扫描
    let start = 0;
    for (let i = 0; i < ok.length; i++) {
      const prev = ok[(i - 1 + ok.length) % ok.length];
      if (ok[i] !== (prev + 1) % 360) { start = i; break; }
    }
    const runs = [];
    let run = [ok[start]];
    for (let k = 1; k < ok.length; k++) {
      const cur = ok[(start + k) % ok.length];
      const prev = run[run.length - 1];
      if (cur === (prev + 1) % 360) run.push(cur);
      else { runs.push(run); run = [cur]; }
    }
    runs.push(run);
    return runs.map(r => [r[0], r[r.length - 1]]).filter(r => r[1] - r[0] >= 1);
  }

  // 采样机构运动范围（用于自动缩放画布）
  function motionBounds(a, b, c, d) {
    let minX = Math.min(0, d), maxX = Math.max(0, d), minY = 0, maxY = 0;
    for (let deg = 0; deg < 360; deg += 2) {
      const sol = solveB(a, b, c, d, deg * Math.PI / 180);
      if (!sol) continue;
      minX = Math.min(minX, sol.ax, sol.x); maxX = Math.max(maxX, sol.ax, sol.x);
      minY = Math.min(minY, sol.ay, sol.y); maxY = Math.max(maxY, sol.ay, sol.y);
    }
    return { minX, maxX, minY, maxY };
  }

  const typeName = { crankRocker: '曲柄摇杆机构', doubleCrank: '双曲柄机构', doubleRocker: '双摇杆机构' };

  JX.mech = { classifyFourBar, solveB, feasibleAngles, motionBounds, typeName };
})(typeof window !== 'undefined' ? window : globalThis);
