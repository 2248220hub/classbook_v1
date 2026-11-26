/* Motion and Orbits — symbols and widgets */
window.SYMBOLS = {
  v: { n: "v — velocity", t: "m/s", s: "How fast the position changes; the slope of x(t).", code: { py: "v = np.gradient(x, t)", js: "const v = (x2 - x1) / dt;" } },
  v0: { n: "v₀ — initial velocity", t: "m/s", s: "Velocity at t = 0.", code: { py: "v0 = 20.0", js: "const v0 = 20;" } },
  a: { n: "a — acceleration", t: "m/s²", s: "How fast the velocity changes. Constant here.", code: { py: "a = 3.0", js: "const a = 3;" } },
  xx: { n: "x — position", t: "m", s: "Where the object is along the line.", code: { py: "x = x0 + v0*t + 0.5*a*t**2", js: "x = x0 + v0*t + 0.5*a*t*t" } },
  x0: { n: "x₀ — initial position", t: "m", s: "Position at t = 0.", code: { py: "x0 = 0.0", js: "const x0 = 0;" } },
  R: { n: "R — range", t: "m", s: "Horizontal distance travelled before landing.", code: { py: "R = v0**2*np.sin(2*th)/g", js: "R = v0**2*Math.sin(2*th)/g" } },
  H: { n: "H — maximum height", t: "m", s: "Reached when the vertical velocity is zero.", code: { py: "H = (v0*np.sin(th))**2/(2*g)", js: "H = (v0*Math.sin(th))**2/(2*g)" } },
  th: { n: "θ — launch angle", t: "rad", s: "Angle above the horizontal. Degrees → radians: × π/180.", code: { py: "th = np.radians(45)", js: "const th = 45 * Math.PI / 180;" } },
  g: { n: "g — gravitational acceleration", t: "9.81 m/s²", s: "Near the Earth's surface every object falls with this acceleration.", code: { py: "g = 9.81", js: "const g = 9.81;" } },
  vc: { n: "v_c — circular orbital speed", t: "m/s", s: "Speed for a circular orbit of radius r: 7.9 km/s at the surface, 7.66 km/s for the ISS.", code: { py: "vc = np.sqrt(GM/r)", js: "const vc = Math.sqrt(GM / r);" } },
  GM: { n: "GM — gravitational parameter", t: "m³/s²", s: "G times the mass of the Earth: 3.986×10¹⁴. Known far more precisely than G or M alone.", code: { py: "GM = 3.986e14", js: "const GM = 3.986e14;" } },
  r: { n: "r — distance from the centre", t: "m", s: "Measured from the centre of the Earth, not from the ground.", code: { py: "r = 6.371e6 + h", js: "const r = 6.371e6 + h;" } }
};

(function () {
  const W = (window.WIDGETS = window.WIDGETS || {});

  /* a ball with constant acceleration + live graphs of x(t) and v(t) */
  W.cart = (root) => {
    UI.head(root, "PRESS PLAY · A BALL SPEEDS UP (a = 2 m/s²)");
    const k = UI.kpis(root, [["t", "time"], ["x", "position x"], ["v", "velocity v"]]);
    const T = UI.canvas(root, 90, { pad: [10, 20, 26, 20] });
    const sp = UI.el("div", "split"); root.append(sp);
    const A = UI.canvas(sp, 200), B = UI.canvas(sp, 200);
    let a = 2;
    const c = UI.ctrls(root);
    const anim = UI.player(root, { duration: 5, loop: true, on: draw });
    UI.slider(c, { label: "acceleration a", min: 0.5, max: 4, step: 0.1, value: a, fmt: (v) => v.toFixed(1) + " m/s²", on: (v) => { a = v; anim.render(); } });
    function draw(t) {
      const X = 0.5 * a * t * t, V = a * t, Xmax = 0.5 * 4 * 25;
      T.begin({ xlim: [0, Xmax], ylim: [0, 1], axes: false });
      T.seg(0, 0.15, Xmax, 0.15, { c: "ink", w: 2 });
      for (let m = 0; m <= Xmax; m += 10) { T.seg(m, 0.15, m, 0.05, { c: "muted", w: 1 }); T.text(m, 0.02, m + " m", { c: "muted", size: 10, align: "center", base: "top" }); }
      T.pts([X], [0.5], { c: "blue", r: 13, stroke: "ink" });
      const ts = M.linspace(0, t, 80);
      A.begin({ xlim: [0, 5], ylim: [0, Xmax], xlabel: "t [s]", ylabel: "x [m]" }); A.line(ts, ts.map((s) => 0.5 * a * s * s), { c: "blue", w: 2.5 }); A.pts([t], [X], { c: "blue", r: 5 });
      B.begin({ xlim: [0, 5], ylim: [0, 20], xlabel: "t [s]", ylabel: "v [m/s]" }); B.line(ts, ts.map((s) => a * s), { c: "orange", w: 2.5 }); B.pts([t], [V], { c: "orange", r: 5 });
      k.set("t", t.toFixed(2) + " s"); k.set("x", X.toFixed(1) + " m"); k.set("v", V.toFixed(1) + " m/s");
    }
    root._redraw = () => anim.render();
  };

  /* projectile: sliders + flight animation */
  W.projectile = (root) => {
    UI.head(root, "SET ANGLE AND SPEED · PLAY THE FLIGHT");
    const k = UI.kpis(root, [["R", "range R"], ["H", "max height H"], ["T", "flight time"], ["best", "range at 45°"]]);
    const P = UI.canvas(root, 280);
    const c = UI.ctrls(root); let th = 45, v0 = 20; const g = 9.81;
    const anim = UI.player(root, { duration: 1, loop: true, label: (u) => `${Math.round(u * 100)}% of the flight`, on: draw });
    UI.slider(c, { label: "angle θ", min: 5, max: 85, step: 1, value: th, fmt: (v) => v + "°", on: (v) => { th = v; anim.render(); } });
    UI.slider(c, { label: "speed v₀", min: 5, max: 30, step: 0.5, value: v0, fmt: (v) => v + " m/s", on: (v) => { v0 = v; anim.render(); } });
    function draw(u) {
      const r = th * Math.PI / 180, T = 2 * v0 * Math.sin(r) / g, R = v0 * v0 * Math.sin(2 * r) / g, H = (v0 * Math.sin(r)) ** 2 / (2 * g);
      const xy = (s) => [v0 * Math.cos(r) * s, v0 * Math.sin(r) * s - 0.5 * g * s * s];
      P.begin({ xlim: [0, 95], ylim: [0, 48], xlabel: "x [m]", ylabel: "y [m]" });
      const full = M.linspace(0, T, 120).map(xy); P.line(full.map((p) => p[0]), full.map((p) => p[1]), { c: "faint", w: 1.5, dash: [4, 4] });
      const dots = M.linspace(0, T, 13).filter((s) => s <= u * T + 1e-9).map(xy); P.pts(dots.map((p) => p[0]), dots.map((p) => p[1]), { c: "blue", r: 3.5 });
      const [x, y] = xy(u * T); P.pts([x], [y], { c: "orange", r: 8, stroke: "ink" });
      P.vline(R, { c: "green", label: "R" });
      k.set("R", R.toFixed(1) + " m"); k.set("H", H.toFixed(1) + " m"); k.set("T", T.toFixed(2) + " s"); k.set("best", (v0 * v0 / g).toFixed(1) + " m");
    }
    root._redraw = () => anim.render();
  };

  /* Newton's cannon: integrate the orbit for a launch speed */
  W.orbit = (root) => {
    UI.head(root, "NEWTON'S CANNON · CHOOSE THE LAUNCH SPEED");
    const k = UI.kpis(root, [["v", "launch speed"], ["what", "outcome"], ["vc", "circular speed"], ["ve", "escape speed"]]);
    const P = UI.canvas(root, (w) => Math.min(380, Math.round(w * 0.62)), { pad: [6, 6, 6, 6] });
    const c = UI.ctrls(root); const GM = 3.986e14, Re = 6.371e6, h0 = 4e5, r0 = Re + h0; let v = 7.67e3, path = [];
    function integrate() {
      path = []; let x = 0, y = r0, vx = v, vy = 0, ang = 0, prev = Math.atan2(y, x); const dt = 5;
      for (let i = 0; i < 8000; i++) { const r = Math.hypot(x, y); if (r < Re || ang > 2 * Math.PI * 1.02) break; const ph = Math.atan2(y, x); let d = prev - ph; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ang += Math.abs(d); prev = ph; const ax = -GM * x / r ** 3, ay = -GM * y / r ** 3; vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; if (i % 3 === 0) path.push([x, y]); if (r > 6 * Re) break; }
    }
    const anim = UI.player(root, { duration: 8, loop: true, label: (t) => `${Math.round(t / 8 * 100)}%`, on: draw });
    UI.slider(c, { label: "launch speed", min: 5, max: 12, step: 0.05, value: v / 1e3, fmt: (x) => x.toFixed(2) + " km/s", on: (x) => { v = x * 1e3; integrate(); anim.seek(0); anim.play(); } });
    integrate();
    function draw(t) {
      const L = 1.75 * Re; P.begin({ xlim: [-L * 1.6, L * 1.6], ylim: [-L, L], axes: false });
      const g = P.ctx; g.fillStyle = col("blue"); g.globalAlpha = 0.18; g.beginPath(); g.ellipse(P.px(0), P.py(0), P.px(Re) - P.px(0), P.py(0) - P.py(Re), 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = col("ink"); g.lineWidth = 1.5; g.stroke();
      const n = Math.max(1, Math.floor(path.length * t / 8)), seen = path.slice(0, n);
      P.line(seen.map((p) => p[0]), seen.map((p) => p[1]), { c: "orange", w: 2.5 });
      const p = seen[seen.length - 1] || [0, r0]; P.pts([p[0]], [p[1]], { c: "orange", r: 6, stroke: "ink" });
      P.pts([0], [r0], { c: "ink", r: 4 }); P.text(0, r0 + 0.12 * Re, "cannon, 400 km up", { c: "muted", align: "center", base: "bottom", size: 11 });
      const vc = Math.sqrt(GM / r0), last = path[path.length - 1] || [0, 0], hit = Math.hypot(last[0], last[1]) < Re * 1.01;
      k.set("v", (v / 1e3).toFixed(2) + " km/s"); k.set("vc", (vc / 1e3).toFixed(2) + " km/s"); k.set("ve", (vc * Math.SQRT2 / 1e3).toFixed(2) + " km/s");
      k.set("what", hit ? "falls back to Earth" : v > vc * Math.SQRT2 ? "escapes" : Math.abs(v - vc) < 60 ? "circular orbit" : "elliptical orbit");
    }
    root._redraw = () => anim.render();
  };
})();
