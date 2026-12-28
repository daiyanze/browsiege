# Copies of tide.html that differ in one thing, to see which one makes taps arrive.
import re
page = open('site/en/tide.html').read()
W = "const stage = document.getElementById('stage'), later = (ms, f) => stage.addEventListener('load', () => setTimeout(() => f(stage.contentWindow), ms));"
again = "(w) => { const i = w.__browsiege.input; i.detach(); i.attach(); }"
for name, js in {
    'a-asis': '',
    'b-again0': f'later(0, {again});',
    'c-again1000': f'later(1000, {again});',
    'd-body': "later(1000, (w) => w.document.body.addEventListener('touchstart', () => {}, { passive: false }));",
    'e-outer': "addEventListener('touchstart', () => {}, { passive: false });",
    'i-pad': "document.body.append(Object.assign(document.createElement('div'), { id: 'pad', style: 'position:fixed;inset:0;touch-action:none' })); const pad = document.getElementById('pad'); for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) pad.addEventListener(t, (e) => { e.preventDefault(); const w = stage.contentWindow, n = new w.Event(t, { bubbles: true, cancelable: true }), f = (l) => Array.from(l, (x) => ({ identifier: x.identifier, clientX: x.clientX, clientY: x.clientY })); Object.defineProperties(n, { touches: { value: f(e.touches) }, changedTouches: { value: f(e.changedTouches) } }); w.document.body.dispatchEvent(n); }, { passive: false });",
    'f-resize': "later(2000, (w) => { stage.style.width = stage.offsetWidth - 1 + 'px'; });",
}.items():
    open(f'site/en/v-{name}.html', 'w').write(page.replace('</body>', f'<script>{{{W}{js}}}</script></body>'))
# Not in a frame at all.
open('site/en/v-g-bare.html', 'w').write(open('site/en/tide-field.html').read().replace('width=device-width', 'width=520'))
open('site/en/v-h-nometa.html', 'w').write(page.replace('view.content = `width=${asked = want}`', '0'))
# The game starts its listeners only once the frame is laid out.
open('site/en/v-j-lateload.html', 'w').write(page.replace("stage.src = touch", "setTimeout(() => stage.src = touch").replace("'tide-wide.html';", "'tide-wide.html', 1500);", 1))
# A frame with nothing of ours but a listener.
open('site/en/plain.html', 'w').write("<!DOCTYPE html><meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;background:#fd0;font:60px sans-serif'>waiting<script>addEventListener('touchstart', () => document.body.append(' TAP'), true)</script>")
open('site/en/v-k-plain.html', 'w').write(page.replace("'tide-field.html'", "'plain.html'"))
open('site/en/v-l-simple.html', 'w').write("<!DOCTYPE html><meta name=viewport content='width=520'><body style='margin:0'><iframe src='tide-field.html' style='border:0;width:520px;height:924px'></iframe>")
