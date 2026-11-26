#!/usr/bin/env python3
"""Render the 30-second Classbook promo (1920x1080, 30 fps) from promo/stage.html.

    python promo/render.py                    # full render → docs/video/classbook-promo.mp4
    python promo/render.py --preview 3,13.8   # only save those moments as JPEGs (promo/preview_*.jpg)

The live demo pages run inside iframes on a virtual clock: requestAnimationFrame and
performance.now advance exactly 1/30 s per video frame, so animations are smooth and repeatable.
Needs: pip install playwright && playwright install chromium; ffmpeg on PATH.
"""
import argparse, functools, http.server, os, subprocess, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, DUR = 30, 30.0
CHUNKS = [(0, 4.5), (4.5, 9.3), (9.3, 17.0), (17.0, 24.2), (24.2, 30.0)]
VCLOCK = """(() => { let now = 0, id = 0; const q = new Map();
  performance.now = () => now;
  window.requestAnimationFrame = (cb) => { q.set(++id, cb); return id; };
  window.cancelAnimationFrame = (i) => q.delete(i);
  window.__advance = (ms) => { now += ms; const c = [...q.values()]; q.clear(); c.forEach((f) => { try { f(now); } catch (e) {} }); };
})();"""

ACTIONS = {  # time → JS run in the stage page (F(id) = iframe window)
    9.0: """{ const d = F('f-orbit').document, s = d.querySelector('section.active .stage'); F('f-orbit').scrollTo(0, s.getBoundingClientRect().top + F('f-orbit').scrollY - 175); }""",
    10.9: """{ const d = F('f-orbit').document, r = d.querySelector('section.active input[type=range]'); r.value = 9.4; r.dispatchEvent(new Event('input')); }""",
    12.3: """{ const w = F('f-hover'), f = w.document.querySelector('section.active .formula'); w.scrollTo(0, f.getBoundingClientRect().top + w.scrollY - 190); }""",
    13.4: """{ const w = F('f-hover'), e = w.document.querySelector('section.active .formula [data-s=R]'), b = e.getBoundingClientRect();
              e.dispatchEvent(new w.MouseEvent('click', { bubbles: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 })); }""",
    15.2: """{ const w = F('f-steps'), x = w.document.querySelector('section.active .xsteps'); w.scrollTo(0, x.getBoundingClientRect().top + w.scrollY - 190); }""",
    18.2: """{ const w = F('f-four'), s = w.document.querySelector('section.active .stage'); w.scrollTo(0, s.getBoundingClientRect().top + w.scrollY - 175); }""",
    21.3: """{ const w = F('f-prac'); w.document.querySelector('.tab[data-view=practice]').click(); w.scrollTo(0, 0); }""",
    22.3: """{ const w = F('f-prac'), m = w.document.querySelector('.v-practice .mcq'); w.scrollTo(0, m.getBoundingClientRect().top + w.scrollY - 330); }""",
    22.8: """{ const w = F('f-prac'), m = w.document.querySelector('.v-practice .mcq'); m.querySelector('.mcq-o[data-k=' + m.dataset.mcq + ']').click(); }""",
    23.3: """{ const w = F('f-prac'), x = w.document.querySelector('.v-practice .ex:not(.mcq)'); x.querySelector('input').value = '24'; x.querySelector('.check').click(); }""",
}
for k, t in enumerate([15.8, 16.3, 16.8, 17.3, 17.8]):
    ACTIONS[t] = "{ F('f-steps').document.querySelector('section.active .xs-next').click(); }"
ACTIVE = [(4.2, 9.6, "f-home"), (9.2, 12.4, "f-orbit"), (12.4, 15.3, "f-hover"), (15.3, 18.3, "f-steps"), (18.3, 21.3, "f-four"), (21.3, 24.4, "f-prac")]


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", help="comma-separated seconds to save as JPEG instead of rendering")
    a = ap.parse_args()
    want = sorted(float(x) for x in a.preview.split(",")) if a.preview else None
    srv = serve(); url = f"http://127.0.0.1:{srv.server_address[1]}/promo/stage.html"
    out = os.path.join(ROOT, "docs", "video"); os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        ctx.add_init_script(VCLOCK)
        pg = ctx.new_page(); pg.goto(url); pg.wait_for_timeout(4000)
        pg.evaluate("() => { window.F = (id) => document.getElementById(id).contentWindow; }")
        done, files, n = set(), [], int(DUR * FPS)
        chunk_i, ff = -1, None
        for i in range(n):
            t = i / FPS
            for at, js in sorted(ACTIONS.items()):
                if at <= t and at not in done:
                    done.add(at)
                    try: pg.evaluate(js)
                    except Exception as e: print('action', at, 'failed:', str(e)[:200])
            act = [f for (s, e, f) in ACTIVE if s <= t < e]
            pg.evaluate(f"(() => {{ setT({t}); for (const id of {act}) {{ try {{ F(id).__advance(1000 / {FPS}); }} catch (e) {{}} }} }})()")
            if want is not None:
                if any(abs(t - w) < 0.5 / FPS for w in want):
                    pg.screenshot(path=os.path.join(ROOT, "promo", f"preview_{t:05.2f}.jpg"), type="jpeg", quality=92)
                    print("saved", t)
                if t > want[-1]:
                    break
                continue
            ci = next(k for k, (s, e) in enumerate(CHUNKS) if s <= t < e or (k == len(CHUNKS) - 1))
            if ci != chunk_i:
                if ff:
                    ff.stdin.close(); ff.wait(); os.replace(tmp, files[-1]) if ff.returncode == 0 else None
                chunk_i = ci; files.append(os.path.join(out, f"_scene{ci}.mp4")); tmp = files[-1][:-4] + ".tmp.mp4"
                ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                                       "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
                print("scene", ci)
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        if ff:
            ff.stdin.close(); ff.wait()
            if ff.returncode == 0:
                os.replace(tmp, files[-1])
        b.close()
    if want is None:
        lst = os.path.join(out, "_list.txt")
        open(lst, "w").write("".join(f"file '{os.path.basename(f)}'\n" for f in files))
        final = os.path.join(out, "classbook-promo.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", final], check=True, cwd=out)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "3.2", "-i", final, "-frames:v", "1", "-q:v", "3", os.path.join(out, "poster.jpg")], check=True)
        for f in files + [lst]:
            os.remove(f)
        print("wrote", final)


if __name__ == "__main__":
    main()
