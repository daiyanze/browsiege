# Copies of tide.html that differ in one thing, to see which one makes taps arrive.
import re
page = open('site/tide.html').read()
W = "const stage = document.getElementById('stage'), later = (ms, f) => stage.addEventListener('load', () => setTimeout(() => f(stage.contentWindow), ms));"
again = "(w) => { const i = w.__browsiege.input; i.detach(); i.attach(); }"
for name, js in {
    'a-asis': '',
    'b-again0': f'later(0, {again});',
    'c-again1000': f'later(1000, {again});',
    'd-body': "later(1000, (w) => w.document.body.addEventListener('touchstart', () => {}, { passive: false }));",
    'e-outer': "addEventListener('touchstart', () => {}, { passive: false });",
    'f-resize': "later(2000, (w) => { stage.style.width = stage.offsetWidth - 1 + 'px'; });",
}.items():
    open(f'site/v-{name}.html', 'w').write(page.replace('</body>', f'<script>{{{W}{js}}}</script></body>'))
# Not in a frame at all.
open('site/v-g-bare.html', 'w').write(open('site/tide-field.html').read().replace('width=device-width', 'width=520'))
open('site/v-h-nometa.html', 'w').write(page.replace('view.content = `width=${asked = want}`', '0'))
