/* Waves — symbols and widgets */
window.SYMBOLS = {
  A: { n: "A — amplitude", t: "same unit as y", s: "The height of a crest above the rest position.", code: { py: "A = 1.0", js: "const A = 1;" } },
  k: { n: "k — wavenumber", t: "rad/m", s: "2π/λ: how many radians of phase per metre.", code: { py: "k = 2*np.pi/lam", js: "const k = 2 * Math.PI / lam;" } },
  w: { n: "ω — angular frequency", t: "rad/s", s: "2πf: how many radians of phase per second.", code: { py: "w = 2*np.pi*f", js: "const w = 2 * Math.PI * f;" } },
  vw: { n: "v — wave speed", t: "m/s", s: "Speed of the pattern (not of the particles): 343 m/s for sound in air.", code: { py: "v = f*lam", js: "const v = f * lam;" } },
  f: { n: "f — frequency", t: "Hz", s: "Oscillations per second at any fixed point.", code: { py: "f = 440.0", js: "const f = 440;" } },
  lam: { n: "λ — wavelength", t: "m", s: "Distance between two crests.", code: { py: "lam = v/f", js: "const lam = v / f;" } }
};

(function () {
  const W = (window.WIDGETS = window.WIDGETS || {});

  W.travel = (root) => {
    UI.head(root, "A TRAVELLING WAVE · FOLLOW THE RED PARTICLE");
    const k = UI.kpis(root, [["v", "wave speed v = fλ"], ["T", "period 1/f"]]);
    const P = UI.canvas(root, 230);
    const c = UI.ctrls(root); let lam = 4, f = 0.5;
    UI.slider(c, { label: "wavelength λ", min: 1.5, max: 8, step: 0.1, value: lam, fmt: (v) => v.toFixed(1) + " m", on: (v) => { lam = v; anim.render(); } });
    UI.slider(c, { label: "frequency f", min: 0.1, max: 1.5, step: 0.05, value: f, fmt: (v) => v.toFixed(2) + " Hz", on: (v) => { f = v; anim.render(); } });
    const anim = UI.player(root, { duration: 20, loop: true, on: draw });
    function draw(t) {
      const K = 2 * Math.PI / lam, Wf = 2 * Math.PI * f, xs = M.linspace(0, 16, 400);
      P.begin({ xlim: [0, 16], ylim: [-1.6, 1.6], xlabel: "x [m]", ylabel: "y" });
      P.line(xs, xs.map((x) => Math.sin(K * x - Wf * t)), { c: "purple", w: 2.5 });
      const px = M.linspace(0.5, 15.5, 31); P.pts(px, px.map((x) => Math.sin(K * x - Wf * t)), { c: "faint", r: 3 });
      const x0 = 8, y0 = Math.sin(K * x0 - Wf * t); P.vline(x0, { c: "faint" }); P.pts([x0], [y0], { c: "red", r: 7, stroke: "ink" });
      const xc = ((Wf * t + Math.PI / 2) / K) % lam; for (let x = xc; x < 16; x += lam) P.text(x, 1.15, "▼", { c: "purple", align: "center", base: "bottom" });
      k.set("v", (f * lam).toFixed(2) + " m/s"); k.set("T", (1 / f).toFixed(2) + " s");
    }
    root._redraw = () => anim.render();
  };

  W.beats = (root) => {
    UI.head(root, "TWO WAVES ADD · LISTEN WITH YOUR EYES");
    const k = UI.kpis(root, [["b", "beat frequency |f₁ − f₂|"], ["m", "max of the sum"]]);
    const A = UI.canvas(root, 150), B = UI.canvas(root, 170);
    const c = UI.ctrls(root); let f1 = 10, f2 = 11;
    UI.slider(c, { label: "f₁", min: 5, max: 15, step: 0.1, value: f1, fmt: (v) => v.toFixed(1) + " Hz", on: (v) => { f1 = v; anim.render(); } });
    UI.slider(c, { label: "f₂", min: 5, max: 15, step: 0.1, value: f2, fmt: (v) => v.toFixed(1) + " Hz", on: (v) => { f2 = v; anim.render(); } });
    const anim = UI.player(root, { duration: 4, loop: true, speed: 0.5, on: draw });
    function draw(t0) {
      const ts = M.linspace(t0, t0 + 2, 800), s1 = (t) => Math.sin(2 * Math.PI * f1 * t), s2 = (t) => Math.sin(2 * Math.PI * f2 * t);
      A.begin({ xlim: [t0, t0 + 2], ylim: [-1.3, 1.3], ylabel: "waves" }); A.line(ts, ts.map(s1), { c: "blue", w: 1.5 }); A.line(ts, ts.map(s2), { c: "orange", w: 1.5 });
      B.begin({ xlim: [t0, t0 + 2], ylim: [-2.3, 2.3], xlabel: "t [s]", ylabel: "sum" });
      const env = ts.map((t) => 2 * Math.abs(Math.cos(Math.PI * (f1 - f2) * t)));
      B.fill(ts, env.map((e) => -e), env, { c: "purple", a: 0.12 }); B.line(ts, ts.map((t) => s1(t) + s2(t)), { c: "purple", w: 1.6 });
      k.set("b", Math.abs(f1 - f2).toFixed(1) + " Hz"); k.set("m", Math.max(...ts.map((t) => s1(t) + s2(t))).toFixed(2));
    }
    root._redraw = () => anim.render();
  };

  W.fourier = (root) => {
    UI.head(root, "ADD ONE HARMONIC PER STEP · A SQUARE WAVE APPEARS");
    const k = UI.kpis(root, [["n", "harmonics"], ["last", "last added"], ["o", "overshoot"]]);
    const sp = UI.el("div", "split"); root.append(sp);
    const P = UI.canvas(sp, 240), Q = UI.canvas(sp, 240);
    const xs = M.linspace(-Math.PI, Math.PI, 600);
    const anim = UI.player(root, { steps: 20, stepTime: 0.8, loop: true, label: (n) => `${Math.max(1, n)} harmonics`, on: draw });
    function draw(n) {
      n = Math.max(1, n);
      const sum = (x, N) => { let s = 0; for (let j = 0; j < N; j++) { const q = 2 * j + 1; s += Math.sin(q * x) / q; } return 4 / Math.PI * s; };
      P.begin({ xlim: [-Math.PI, Math.PI], ylim: [-1.5, 1.5], xlabel: "x", ylabel: "sum" });
      P.line(xs, xs.map((x) => Math.sign(Math.sin(x))), { c: "faint", w: 2 });
      P.line(xs, xs.map((x) => sum(x, n)), { c: "purple", w: 2.5 });
      const q = 2 * n - 1; P.line(xs, xs.map((x) => 4 / Math.PI * Math.sin(q * x) / q), { c: "orange", w: 1.5, a: 0.8 });
      Q.begin({ xlim: [0, 40], ylim: [0, 1.4], xlabel: "harmonic n", ylabel: "amplitude 4/(πn)" });
      for (let j = 0; j < n; j++) { const m = 2 * j + 1; Q.seg(m, 0, m, 4 / Math.PI / m, { c: j === n - 1 ? "orange" : "purple", w: 5 }); }
      const mx = Math.max(...xs.filter((x) => x > 0).map((x) => sum(x, n)));
      k.set("n", n); k.set("last", `(4/π)·sin(${q}x)/${q}`); k.set("o", ((mx - 1) * 50).toFixed(1) + "% of the jump");
    }
    root._redraw = () => anim.render();
  };
})();
