// Parallax version: hero, prices and tail insurance use the parallax motion,
// every section from "See what we'd catch" down keeps the cinematic motion.
// The full cinematic version is in ../versions/cinematic.
(() => {
  const mq = matchMedia('(prefers-reduced-motion:reduce)');
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a || 1));
  const out = t => 1 - Math.pow(1 - t, 3);

  const hero = $('.hero'), copy = $('.hero-copy'), paper = $('.hero .paper');
  const costHead = $('.cost h2');
  const tail = $('.tail'), inner = $('.tail .wrap'), ol = $('.tail ol'), lis = $$('.tail li');
  const sheet = $('#sample-paper'), final = $('.final');
  const sample = $('.sample'), stage = $('.sample-stage'), cards = $$('.sample .card'), picks = $$('#picker button');
  const foil = $('.plan.best');
  const groups = ['.steps li', '.plan', '.trust-grid>div', '.seals-title', '.seals li', '.faq details', '.final .btn', '.final .hint'];

  // Cinematic headings rise word by word from behind a mask.
  const heads = ['.sample-head h2', '.steps h2', '.pricing h2', '.trust h2', '.faq h2', '.final h2'].map($);
  for (const h of heads) {
    h.innerHTML = h.textContent.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  }

  let wait = 0;
  let items = [], words = [], bars = [], y = scrollY, frame = 0, lastH = 0, seenW = 0, seenH = 0;
  let on = false, vh = 0, wide = false, heroPin = false, pinned = false, max = 0;
  let samplePin = false, smTop = 0, smLen = 1, head = 0;
  let heroH = 1, cTop = 0, tTop = 0, tH = 0, sTop = 0, fTop = 0, pTop = 0, lean = 0;

  const top = e => { let t = 0; for (; e; e = e.offsetParent) t += e.offsetTop; return t; };

  function reset() {
    root.classList.remove('motion', 'hero-pin', 'tail-pin', 'sample-pin');
    sample.style.height = ''; for (const c of cards) for (const v of ['--o', '--s', '--n', '--r']) c.style.removeProperty(v);
    foil.style.removeProperty('--foil'); inner.style.top = ''; hero.style.minHeight = '';
    const all = [copy, paper, costHead, sheet, inner, ...lis, ...words.map(w => w.e),
      ...items.map(i => i.e), ...bars.flatMap(b => [b.bar, b.label])];
    for (const e of all) for (const p of ['transform', 'opacity']) e.style[p] = '';
  }

  function measure() {
    // Measuring briefly changes the page height, so hold the reader's place.
    const keep = scrollY, wasOn = on;
    reset();
    vh = seenH = innerHeight; seenW = innerWidth;
    on = !mq.matches && vh >= 520;
    if (!on) { cancelAnimationFrame(frame); frame = 0; return; }
    wide = innerWidth >= 860;
    root.classList.add('motion');

    head = $('.top').offsetHeight;
    // Whole pixels, so the section sliding over the pinned hero leaves no hairline.
    hero.style.minHeight = Math.ceil(hero.getBoundingClientRect().height) + 'px';
    heroH = hero.offsetHeight; heroPin = wide && heroH + head <= vh;
    const innerH = inner.offsetHeight;
    pinned = innerH + head + (wide ? 80 : 150) <= vh;
    if (pinned) inner.style.top = Math.round((vh + head - innerH - (wide ? 0 : 80)) / 2) + 'px';
    root.classList.toggle('tail-pin', pinned);

    // Sample review: pin the stage and give each clause about one screen of scroll.
    // Measure the stage as it looks pinned (cards overlapped), then keep or drop the pin.
    root.classList.add('sample-pin');
    samplePin = wide && stage.offsetHeight <= vh - head;
    if (!samplePin) root.classList.remove('sample-pin');
    if (samplePin) {
      sample.style.height = Math.round(vh * (cards.length * .85 + .6)) + 'px';
      smTop = top(sample) - head; smLen = sample.offsetHeight - (vh - head);
    }
    max = root.scrollHeight - vh;
    cTop = top(costHead); tTop = top(tail); tH = tail.offsetHeight; sTop = top(sheet); fTop = top(final); pTop = top(foil);
    words = heads.flatMap(h => {
      const t = top(h), end = Math.min(t - vh * .62, max), start = Math.min(t - vh * .95, end - vh * .25);
      const all = [...h.querySelectorAll('.w>span')], step = (end - start) / (all.length + 2);
      return all.map((e, i) => ({ e, a: start + i * step, b: start + (i + 3) * step }));
    });
    items = groups.flatMap(g => $$(g).map((e, i) => {
      const t = top(e);
      const lag = wide ? (g === '.steps li' ? i : g.startsWith('.trust-grid') ? i : g === '.seals li' ? i * .5 : 0) * vh * .08 : 0;
      const b = Math.min(t - vh * .66 + lag, max);
      const x = wide && g === '.plan' ? (i % 2 ? 160 : -160) : 0;
      return { e, x, a: Math.min(t - vh + lag, b - vh * .2), b };
    }));
    bars = $$('.bars>div').map(e => {
      const t = top(e), bar = e.querySelector('i');
      return { bar, label: e.querySelector('b'), w: bar.offsetWidth, a: t - vh * .95, b: t - vh * .52 };
    });
    root.classList.toggle('hero-pin', heroPin);
    if (wasOn && Math.abs(scrollY - keep) > 1) scrollTo({ top: keep, behavior: 'instant' });
    y = scrollY; draw(); kick();
  }

  function draw() {
    // Parallax: hero, prices, tail insurance.
    const k = wide ? 1 : .35, h = clamp(y / heroH);
    copy.style.transform = `translateY(${h * (heroPin ? -70 : 60 * k)}px)`;
    paper.style.transform = `translateY(${h * (heroPin ? -190 : -50 * k)}px) rotate(${h * -3 * k}deg)`;
    const c = out(span(y, cTop - vh * .98, cTop - vh * .7));
    costHead.style.transform = `translateY(${(1 - c) * (wide ? 72 : 40)}px)`;
    costHead.style.opacity = c;
    for (const { bar, label, w, a, b } of bars) {
      const q = out(span(y, a, b));
      bar.style.transform = `scaleX(${q})`;
      label.style.transform = `translateX(${(q - 1) * w}px)`;
    }
    const p = pinned ? (y - tTop) / (tH - vh) : 0;
    const t = pinned ? span(p, .12, .74) : clamp(1.15 * (y - tTop + vh * .55) / (tH * .9));
    // The text fades in, holds while the steps play, then fades out. The photo stays.
    const fin = pinned ? span(y, tTop - vh * .12, tTop + vh * .16) : span(y, tTop - vh * .6, tTop - vh * .2);
    const fout = pinned ? span(p, .84, .98) : span(y, tTop + tH - vh * .5, tTop + tH - vh * .18);
    inner.style.opacity = out(fin) * (1 - fout);
    inner.style.transform = `translateY(${(1 - out(fin)) * 40 - fout * 40}px)`;
    ol.style.setProperty('--p', t);
    lis.forEach((li, i) => {
      const q = i ? out(clamp((t - i * .25) / .2)) : 1;
      li.style.opacity = .3 + .7 * q;
      li.style.transform = `translateX(${(1 - q) * (wide ? 28 : 12)}px)`;
    });

    // Cinematic: everything from the sample review down.
    for (const { e, a, b } of words) e.style.transform = `translateY(${(1 - out(span(y, a, b))) * 112}%)`;
    for (const { e, x, a, b } of items) {
      const q = out(span(y, a, b));
      e.style.transform = `translate(${(1 - q) * x}px,${(1 - q) * (x ? 0 : wide ? 110 : 60)}px)`;
      e.style.opacity = q;
    }
    // Foil: the light crosses as the plan moves up the screen, and follows the pointer.
    foil.style.setProperty('--foil', clamp(span(y, pTop - vh, pTop) + lean, -.2, 1.2));
    if (samplePin) {
      const s = out(span(y, sTop - vh, sTop - vh * .3));
      sheet.style.transform = `perspective(1400px) translateY(${(1 - s) * 90}px) rotateX(${(1 - s) * 30}deg) scale(${.88 + .12 * s})`;
      // Each clause gets an equal share of the pinned scroll: strike, then insert, then the reason.
      const k = clamp((y - smTop) / smLen) * cards.length, cur = Math.min(cards.length - 1, Math.floor(k));
      cards.forEach((c, i) => {
        const f = i < cur ? 1 : i > cur ? 0 : k - i;
        const o = i === cur ? (i ? out(clamp(f / .1)) : 1) : i === cur - 1 ? 1 - out(clamp((k - cur) / .1)) : 0;
        c.style.setProperty('--o', o);
        c.style.setProperty('--s', out(span(f, .1, .38)));
        c.style.setProperty('--n', out(span(f, .38, .52)));
        c.style.setProperty('--r', out(span(f, .52, .66)));
      });
      picks.forEach((b, i) => b.classList.toggle('on', i === cur));
    }
    final.style.setProperty('--f', out(span(y, Math.min(fTop - vh * .95, max - vh * .5), Math.min(fTop - vh * .3, max))));
  }

  function tick() {
    // Long jumps (menu links) skip ahead instead of replaying everything.
    if (Math.abs(scrollY - y) > vh * 1.5) y = scrollY - Math.sign(scrollY - y) * vh * .5;
    const d = scrollY - y;
    y = Math.abs(d) < .4 ? scrollY : y + d * (wide ? .15 : .3);
    draw();
    frame = y === scrollY ? 0 : requestAnimationFrame(tick);
  }
  function kick() { if (!frame && on) frame = requestAnimationFrame(tick); }

  foil.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !on) return;
    const b = foil.getBoundingClientRect();
    lean = ((e.clientX - b.left) / b.width - .5) * .7; draw();
  });
  // The list jumps to that clause's moment in the scroll.
  $('#picker').addEventListener('click', e => {
    const i = +e.target.dataset.i;
    if (samplePin && e.target.dataset.i) scrollTo({ top: smTop + smLen * (i + .7) / cards.length, behavior: 'smooth' });
  });
  // Links to the sample review land where the first clause is fully shown, edit and reason included.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#sample"]');
    if (!a || !samplePin) return;
    e.preventDefault();
    history.pushState(null, '', '#sample');
    scrollTo({ top: smTop + smLen * .7 / cards.length, behavior: 'smooth' });
  });
  addEventListener('scroll', kick, { passive: true });
  // Ignore the small height changes of a phone's address bar.
  addEventListener('resize', () => { if (innerWidth !== seenW || Math.abs(innerHeight - seenH) > 130) measure(); });
  mq.addEventListener('change', measure);
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (Math.abs(h - lastH) < 2) return;
    // Remeasure once the height settles, not on every frame of an animation.
    clearTimeout(wait);
    wait = setTimeout(() => { measure(); lastH = document.body.offsetHeight; }, lastH ? 120 : 0);
  }).observe(document.body);
  measure();
  if (document.fonts) document.fonts.ready.then(measure);
})();
