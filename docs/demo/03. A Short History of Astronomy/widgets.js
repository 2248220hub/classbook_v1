/* A Short History of Astronomy — widgets (no code languages needed in this unit) */
window.SYMBOLS = {};

(function () {
  const W = (window.WIDGETS = window.WIDGETS || {});

  /* a stepped timeline: one event per step, the model of the sky drawn beside it */
  const EV = [
    [150, "Ptolemy", "Earth at the centre, epicycles", "geo"], [1543, "Copernicus", "Sun at the centre, circles", "helio"],
    [1588, "Tycho Brahe", "arcminute measurements", "helio"], [1609, "Kepler", "orbits are ellipses", "ellipse"],
    [1610, "Galileo", "moons of Jupiter, phases of Venus", "ellipse"], [1687, "Newton", "universal gravitation", "ellipse"]];
  W.timeline = (root) => {
    UI.head(root, "STEP THROUGH 1,500 YEARS");
    const k = UI.kpis(root, [["y", "year"], ["who", "who"], ["what", "idea"]]);
    const sp = UI.el("div", "split"); root.append(sp);
    const T = UI.canvas(sp, 230, { pad: [10, 14, 30, 14] }), S = UI.canvas(sp, 230, { pad: [4, 4, 4, 4] });
    const anim = UI.player(root, { steps: EV.length - 1, stepTime: 1.8, loop: true, label: (i) => `${EV[i][1]}`, on: draw });
    function draw(i, t) {
      T.begin({ xlim: [0, EV.length - 1], ylim: [0, 1], axes: false });
      T.seg(0, 0.5, EV.length - 1, 0.5, { c: "line", w: 3 }); T.seg(0, 0.5, i, 0.5, { c: "orange", w: 4 });
      EV.forEach((e, j) => { T.pts([j], [0.5], { c: j <= i ? "orange" : "paper", r: j === i ? 10 : 7, stroke: "ink" });
        T.text(j, j % 2 ? 0.3 : 0.72, String(e[0]), { c: j === i ? "ink" : "muted", align: "center", base: j % 2 ? "top" : "bottom", bold: j === i, size: 11 }); });
      const e = EV[i]; T.text((EV.length - 1) / 2, 0.02, e[1] + " — " + e[2], { align: "center", base: "bottom", bold: true, size: 12.5 });
      S.begin({ xlim: [-1.6, 1.6], ylim: [-1.1, 1.1], axes: false });
      const tt = performance.now() / 1000, sun = e[3] === "geo" ? [0.95 * Math.cos(tt * 0.6), 0.95 * Math.sin(tt * 0.6)] : [e[3] === "ellipse" ? 0.3 : 0, 0];
      const centre = e[3] === "geo" ? "Earth" : "Sun";
      if (e[3] === "ellipse") { const a = 0.95, b = 0.8, xs = M.linspace(0, 2 * Math.PI, 120); S.line(xs.map((u) => a * Math.cos(u)), xs.map((u) => b * Math.sin(u)), { c: "faint", w: 1.5 }); }
      else { const xs = M.linspace(0, 2 * Math.PI, 120); S.line(xs.map((u) => 0.95 * Math.cos(u)), xs.map((u) => 0.95 * Math.sin(u)), { c: "faint", w: 1.5 }); }
      S.pts([e[3] === "geo" ? 0 : sun[0]], [0], { c: e[3] === "geo" ? "blue" : "orange", r: 12, stroke: "ink" });
      S.text(e[3] === "geo" ? 0 : sun[0], -0.18, centre, { align: "center", c: "muted", size: 11 });
      const p = e[3] === "geo" ? sun : e[3] === "ellipse" ? [0.95 * Math.cos(tt), 0.8 * Math.sin(tt)] : [0.95 * Math.cos(tt), 0.95 * Math.sin(tt)];
      S.pts([p[0]], [p[1]], { c: e[3] === "geo" ? "orange" : "blue", r: 7, stroke: "ink" });
      k.set("y", e[0] < 1000 ? "c. " + e[0] : e[0]); k.set("who", e[1]); k.set("what", e[2]);
    }
    let raf; const loop = () => { if (root.isConnected && root.offsetParent) draw(Math.round(anim.t)); raf = requestAnimationFrame(loop); }; loop();
    root._redraw = () => draw(Math.round(anim.t));
  };

  /* Kepler's second law: equal areas in equal times on an eccentric orbit */
  W.kepler = (root) => {
    UI.head(root, "EQUAL AREAS IN EQUAL TIMES · CHANGE THE ECCENTRICITY");
    const k = UI.kpis(root, [["e", "eccentricity"], ["r", "fastest / slowest speed"], ["T", "slices"]]);
    const P = UI.canvas(root, (w) => Math.min(340, Math.round(w * 0.55)), { pad: [6, 6, 6, 6] });
    const c = UI.ctrls(root); let ecc = 0.6; const N = 12;
    UI.slider(c, { label: "eccentricity e", min: 0, max: 0.85, step: 0.01, value: ecc, fmt: (v) => v.toFixed(2), on: (v) => { ecc = v; anim.render(); } });
    const E = (Mn) => { let x = Mn; for (let i = 0; i < 30; i++) x -= (x - ecc * Math.sin(x) - Mn) / (1 - ecc * Math.cos(x)); return x; };   // Kepler's equation
    const pos = (Mn) => { const u = E(Mn); return [Math.cos(u) - ecc, Math.sqrt(1 - ecc * ecc) * Math.sin(u)]; };   // Sun at the origin (focus), a = 1
    const anim = UI.player(root, { duration: 8, loop: true, on: draw });
    function draw(t) {
      const Mnow = 2 * Math.PI * t / 8, b = Math.sqrt(1 - ecc * ecc);
      P.begin({ xlim: [-2.3, 1.3], ylim: [-1.15, 1.15], axes: false });
      const done = Math.floor(Mnow / (2 * Math.PI / N));
      for (let s = 0; s <= done; s++) {
        const m0 = s * 2 * Math.PI / N, m1 = Math.min(Mnow, (s + 1) * 2 * Math.PI / N), pts = M.linspace(m0, m1, 30).map(pos);
        const g = P.ctx; g.beginPath(); g.moveTo(P.px(0), P.py(0)); pts.forEach((p) => g.lineTo(P.px(p[0]), P.py(p[1]))); g.closePath();
        g.fillStyle = col(s % 2 ? "purple" : "orange"); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
      }
      const us = M.linspace(0, 2 * Math.PI, 200); P.line(us.map((u) => Math.cos(u) - ecc), us.map((u) => b * Math.sin(u)), { c: "ink", w: 1.5 });
      P.pts([0], [0], { c: "orange", r: 11, stroke: "ink" }); const p = pos(Mnow); P.pts([p[0]], [p[1]], { c: "blue", r: 7, stroke: "ink" });
      k.set("e", ecc.toFixed(2)); k.set("r", ((1 + ecc) / (1 - ecc)).toFixed(2) + " ×"); k.set("T", `${Math.min(done + 1, N)} of ${N}, each 1/${N} of the year`);
    }
    root._redraw = () => anim.render();
  };
})();
