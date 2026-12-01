/* =====================================================================
   NAVERA HOME — MOTION & INTERACTION v2.0
   GSAP 3 + ScrollTrigger + Lenis · model-viewer for 3D/AR
   Motion tokens mirror tokens.css (--ease-*, --dur-*)
   ===================================================================== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const anim = !!(G && ST) && !reduce;
  const EASE = { out: 'expo.out', inOut: 'expo.inOut', soft: 'power3.out' };
  const DUR = { sm: .35, md: .6, lg: 1, xl: 1.6 };
  /* pinned chapters (hero, categories, rooms, AR) take a quarter more scroll than their motion needs,
     so each one turns a little slower under the wheel */
  const SLOW = 1.25;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  if (!anim) { root.classList.remove('is-anim'); $('#loader')?.remove(); }
  else { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); G.defaults({ ease: EASE.out, duration: DUR.lg }); }

  /* ---------- toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.__toast = m => { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 1800); };

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (anim && window.Lenis) {
    lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis;
  }
  const goTo = t => lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (typeof t === 'number' ? scrollTo({ top: t, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    e.preventDefault();
    if (id.length < 2) return;
    const t = $(id); if (!t) return;
    closeMenu();
    goTo(id === '#top' ? 0 : t);
  }));
  $('#toTop')?.addEventListener('click', () => goTo(0));

  /* =========================================================
     HEADER · progress · rotating note · menu
     ========================================================= */
  /* Header rules: hidden while scrolling down · back on scroll up ·
     always hidden inside pinned (immersive) sections so it never crops their top */
  const hdr = $('#hdr'), prog = $('#progress');
  let lastY = 0, menuOpen = false, panel = null;
  const immersive = new Set();
  function syncHeader(y, dir) {
    const H = innerHeight;
    hdr.classList.toggle('is-solid', y > H * .16);
    /* over the hero the bar is part of the picture: transparent, light ink */
    hdr.classList.toggle('is-top', y <= H * .16 && !panel);
    if (menuOpen || panel) { hdr.classList.remove('is-hidden'); return; }
    if (immersive.size) hdr.classList.add('is-hidden');
    else if (dir > 0 && y > H * .35) hdr.classList.add('is-hidden');
    else if (dir < 0 || y < H * .35) hdr.classList.remove('is-hidden');
  }
  function onScroll(y, dir) {
    if (dir === undefined) dir = Math.sign(y - lastY);
    if (panel === 'mega' && Math.abs(y - lastY) > 2) setPanel(null);
    lastY = y;
    syncHeader(y, dir);
    const max = root.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  const markImmersive = s => { s.isActive ? immersive.add(s) : immersive.delete(s); syncHeader(lastY, 0); };
  window.__immersive = immersive;
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll, e.direction)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* Announcement — one message at a time; arrows step through, auto-advance pauses on hover */
  const noteTrack = $('#note'), notes = $$('p', noteTrack); let ni = 0, noteT;
  function showNote(n, back) {
    if (n === ni) return;
    const a = notes[ni], b = notes[n]; ni = n;
    notes.forEach(p => p.classList.toggle('back', !!back));
    b.classList.remove('out'); a.classList.remove('on'); a.classList.add('out');
    void b.offsetWidth; b.classList.add('on');
    setTimeout(() => a.classList.remove('out'), 800);
  }
  const noteAuto = () => { clearInterval(noteT); noteT = setInterval(() => showNote((ni + 1) % notes.length), 4800); };
  if (notes.length > 1) {
    noteAuto();
    $$('.note__nav').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.d; showNote((ni + d + notes.length) % notes.length, d < 0); noteAuto(); }));
    const msg = $('.note__msg'); msg.addEventListener('mouseenter', () => clearInterval(noteT)); msg.addEventListener('mouseleave', noteAuto);
  }

  /* Drop panels — «الأقسام» mega menu & search; the header stays put while one is open */
  const scrim = $('#scrim'), megaBtn = $('#megaBtn'), searchBtn = $('#searchBtn');
  const panels = { mega: [$('#mega'), megaBtn], sbar: [$('#sbar'), searchBtn] };
  let megaT;
  function setPanel(id) {
    if (panel === id) return;
    Object.entries(panels).forEach(([k, [el, btn]]) => { const o = k === id; el.classList.toggle('open', o); el.setAttribute('aria-hidden', String(!o)); btn.setAttribute('aria-expanded', String(o)); });
    panel = id; scrim.classList.toggle('on', !!id);
    hdr.classList.toggle('has-panel', !!id);            // the bar takes the panel's colour so they read as one sheet
    /* search locks the page; the mega menu just closes itself as soon as you scroll */
    if (id) hdr.classList.remove('is-hidden');
    if (lenis) id === 'sbar' ? lenis.stop() : !menuOpen && lenis.start();
    syncHeader(lastY, 0);
    if (id === 'sbar') setTimeout(() => $('#sbarInput').focus({ preventScroll: true }), 250);
  }
  megaBtn.addEventListener('click', () => setPanel(panel === 'mega' ? null : 'mega'));
  if (fine) {
    megaBtn.addEventListener('mouseenter', () => { clearTimeout(megaT); megaT = setTimeout(() => panel !== 'sbar' && setPanel('mega'), 120); });
    megaBtn.addEventListener('mouseleave', () => clearTimeout(megaT));
    hdr.addEventListener('mouseleave', () => { clearTimeout(megaT); if (panel === 'mega') megaT = setTimeout(() => setPanel(null), 220); });
    hdr.addEventListener('mouseenter', () => panel === 'mega' && clearTimeout(megaT));
  }
  searchBtn.addEventListener('click', () => setPanel(panel === 'sbar' ? null : 'sbar'));
  $('#sbarClose').addEventListener('click', () => setPanel(null));
  scrim.addEventListener('click', () => setPanel(null));
  $$('.hpanel a').forEach(a => a.addEventListener('click', () => setPanel(null)));

  const menu = $('#menu'), menuBtn = $('#menuBtn');
  const menuBtnHTML = menuBtn.innerHTML;
  function openMenu() {
    setPanel(null);
    menuOpen = true; menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false');
    hdr.classList.add('menu-open'); hdr.classList.remove('is-hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.innerHTML = '<svg class="ic"><use href="#ic-close"/></svg>';
    lenis && lenis.stop();
    if (anim) G.fromTo('.menu__links a', { yPercent: 110 }, { yPercent: 0, stagger: .06, duration: 1.1, delay: .35 });
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false; menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true');
    hdr.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.innerHTML = menuBtnHTML;
    lenis && lenis.start();
  }
  menuBtn.addEventListener('click', () => menuOpen ? closeMenu() : openMenu());
  const pv = $$('.menu__preview img');
  $$('.menu__links a').forEach(a => a.addEventListener('mouseenter', () => pv.forEach((im, j) => im.classList.toggle('on', j === +a.dataset.pv))));

  /* =========================================================
     OFFICIAL MARK helpers — split the traced compound path into its
     sub-shapes so each stroke / dot can be drawn on its own
     ========================================================= */
  const MARK_D = window.NAVERA_MARK_D || '';
  const markParts = MARK_D.split(/(?=M)/).filter(Boolean);
  function fillMarkSvg(svg) {
    if (!svg || !markParts.length) return [];
    svg.innerHTML = markParts.map(d => `<path d="${d}"/>`).join('');
    return $$('path', svg);
  }
  if (MARK_D) root.style.setProperty('--mark-mask', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 388 389'><path fill-rule='evenodd' d='${MARK_D}'/></svg>`)}")`);

  /* =========================================================
     DIAMOND GEOMETRY — the hero window is the mark's own 45° diamond
     ========================================================= */
  function diaGeom() {
    const W = innerWidth, H = innerHeight, m = W < 900;
    const s = m ? Math.min(W * .74, H * .5) : Math.min(H * .66, W * .36);   // diagonal size
    return { W, H, r: s / 2, cx: W / 2, cy: H / 2 + H * (m ? .02 : .05) };
  }
  const clipArch = g => `polygon(${g.cx}px ${g.cy - g.r}px, ${g.cx + g.r}px ${g.cy}px, ${g.cx}px ${g.cy + g.r}px, ${g.cx - g.r}px ${g.cy}px)`;
  const clipSeed = g => `polygon(${g.cx}px ${g.cy}px, ${g.cx}px ${g.cy}px, ${g.cx}px ${g.cy}px, ${g.cx}px ${g.cy}px)`;
  const clipFull = () => `polygon(0px 0px, ${innerWidth}px 0px, ${innerWidth}px ${innerHeight}px, 0px ${innerHeight}px)`;
  const archGeom = diaGeom;

  /* =========================================================
     PRELOADER → the official mark draws itself, then its diamond
     becomes the window you enter the home through
     ========================================================= */
  function runLoader() {
    const el = $('#loader');
    if (!anim || !el) { lenis && lenis.start(); return; }
    const g0 = diaGeom();
    G.set('#heroMedia', { clipPath: clipSeed(g0) });
    G.set('.hero__img', { scale: 1.5 });
    G.set('.hero__shade', { opacity: 0 });
    G.set('.hero__title .line>span', { yPercent: 118 });
    G.set(['.hero [data-fade]', '.room-card'], { opacity: 0, y: 26 });
    G.set('.hdr', { yPercent: -100, opacity: 0 });

    const paths = fillMarkSvg($('#ldMark'));
    paths.forEach(p => { const L = p.getTotalLength() + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    const frame = $$('.loader__frame path'), outer = frame[0], fdot = $('.loader__fdot');
    frame.forEach(p => { const L = p.getTotalLength() + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    /* a giant mark is ruled very faintly behind everything */
    const bgPaths = $('#ldBg') ? fillMarkSvg($('#ldBg')) : [];
    bgPaths.forEach(p => { const L = p.getTotalLength() + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    /* the logo alone, on the dark ground:
       ① the brand's dot lands in the empty centre and sends out three diamond ripples
       ② it climbs to the top corner and walks the outer diamond, ruling it as it goes; the inner one follows the other way
       ③ the mark is drawn stroke by stroke while it turns from 45° into place, then fills; a sheen of light crosses it
       ④ the Arabic name sweeps in from the right, the Latin one from the left — while the dot keeps walking the frame at one steady pace */
    const OL = outer.getTotalLength(), walk = { t: 0 };
    const LAP = 1.7;                                                                      // one steady pace: the dot never stops
    const placeDot = () => { const p = outer.getPointAtLength((walk.t % 1) * OL); fdot.setAttribute('cx', p.x.toFixed(2)); fdot.setAttribute('cy', p.y.toFixed(2)); };
    frame[1].style.strokeDashoffset = -(frame[1].getTotalLength() + 1);                 // the inner diamond rules the other way
    G.set('.loader__mark', { rotate: -45, scale: .82 });
    G.set(fdot, { opacity: 0 });
    G.set('.loader__dot', { scale: 0 });
    G.set('.loader__ripple', { scale: 0, opacity: .9 });
    G.set('.loader__ar', { clipPath: 'inset(0% 0% 0% 100%)' });
    G.set('.loader__en', { clipPath: 'inset(0% 100% 0% 0%)', opacity: .4 });
    G.timeline()
      .to('.loader__dot', { scale: 1, duration: .45, ease: 'back.out(3)' }, 0)
      .to('.loader__ripple', { scale: 2.4, opacity: 0, duration: 1.1, ease: 'power2.out', stagger: .18 }, .12)
      .to('.loader__dot', { y: () => -($('.loader__emblem').offsetHeight * .48), duration: .45, ease: 'power3.inOut' }, .45)
      .set('.loader__dot', { opacity: 0 }, .9)
      .set(fdot, { opacity: 1 }, .9)
      .to(walk, { t: 12, duration: LAP * 12, ease: 'none', onUpdate: placeDot }, .9)          // walks on until the window opens
      .to(outer, { strokeDashoffset: 0, duration: LAP, ease: 'none' }, .9)
      .to(frame[1], { strokeDashoffset: 0, duration: LAP, ease: 'power1.inOut' }, 1.05)
      .to(bgPaths, { strokeDashoffset: 0, duration: 3.2, ease: 'power1.inOut', stagger: .06 }, .3)
      .to(paths, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: .07 }, 1.1)
      .to('.loader__mark', { rotate: 0, scale: 1, duration: 1.6, ease: 'expo.out' }, 1.15)
      .to(paths, { fillOpacity: 1, strokeOpacity: 0, duration: .7, ease: 'power2.out', stagger: .04 }, 2.1)
      .fromTo('.loader__mark', { y: 0 }, { y: -4, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out' }, 2.4)
      .fromTo('.loader__mark', { filter: 'drop-shadow(0 0 0px rgba(175,209,206,0))' }, { filter: 'drop-shadow(0 0 16px rgba(175,209,206,.85))', duration: .55, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.35)
      .to('.loader__ar', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 2.05)
      .to('.loader__en', { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1, ease: 'expo.inOut' }, 2.3);

    const c = { v: 0 };
    let done = false;
    const finish = () => { if (done) return; done = true; G.to(c, { v: 100, duration: .4, onComplete: exit }); };
    G.to(c, { v: 86, duration: 3.1, ease: 'power2.inOut', onComplete: () => {
      const img = $('.hero__img');
      if (img.complete) finish(); else { img.addEventListener('load', finish, { once: true }); img.addEventListener('error', finish, { once: true }); }
      setTimeout(finish, 2400);
    } });

    /* exit: the name lifts away, the emblem turns back to 45° and shrinks, and a diamond window opens
       from the centre of the dark ground — the home is behind it */
    function exit() {
      const er = $('.loader__emblem')?.getBoundingClientRect();
      const W = innerWidth, H = innerHeight, cx = er ? er.left + er.width / 2 : W / 2, cy = er ? er.top + er.height / 2 : H / 2, hole = { r: 0 };
      const cut = () => { el.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${cx} ${cy - hole.r}L${cx + hole.r} ${cy}L${cx} ${cy + hole.r}L${cx - hole.r} ${cy}Z")`; };
      G.set('#heroMedia', { clipPath: clipFull() });
      const fr = Math.max(1, ($('.loader__emblem')?.offsetWidth || 170) * .48);        // half-diagonal of the outer diamond
      G.killTweensOf('.loader__frame');
      G.delayedCall(.3, () => G.killTweensOf(walk));
      G.timeline({ onComplete: () => { el.remove(); heroScroll(); } })
        .to(fdot, { opacity: 0, duration: .3 }, 0)
        .to(['.loader__ar', '.loader__en'], { y: -22, opacity: 0, duration: .5, ease: 'power3.in', stagger: .05 }, 0)
        .to('.loader__mark', { scale: .55, opacity: 0, duration: .55, ease: 'power3.in' }, 0)
        .to('.loader__bg', { opacity: 0, scale: 1.1, duration: .7, ease: 'power2.in' }, 0)
        .to('.loader__frame', { rotate: 90, duration: .3, ease: 'power2.out' }, 0)
        /* the ruled diamond becomes the window's edge and opens with it */
        .to(hole, { r: Math.hypot(W, H) * 1.5, duration: 1.35, ease: 'expo.inOut', onUpdate: () => { cut(); G.set('.loader__frame', { scale: Math.max(1, hole.r / fr) }); } }, .3)
        .to('.loader__frame', { opacity: 0, duration: .45 }, 1.2)
        .set(el, { pointerEvents: 'none' }, .5)
        .fromTo('.hero__img', { scale: 1.32 }, { scale: 1.06, duration: 2, ease: EASE.out }, .3)
        .to('.hero__shade', { opacity: 1, duration: 1.2 }, .75)
        .to('.hero__title .line>span', { yPercent: 0, duration: 1.4, stagger: .12 }, .9)
        .to('.hdr', { yPercent: 0, opacity: 1, duration: 1.2, clearProps: 'transform,opacity' }, 1.05)
        .to(['.hero [data-fade]', '.room-card'], { opacity: 1, y: 0, duration: 1.2, stagger: .08 }, 1.15)
        .add(() => lenis && lenis.start(), 1.6);
    }
  }

  /* HERO FIT — the copy sits exactly midway between the header and the bottom edge,
     and the AR card shares the buttons' baseline */
  const heroPin0 = $('#heroPin'), hdrEl = $('.hdr');
  let hdrH = 0;
  function heroFit() {
    if (!heroPin0) return;
    const card = $('.room-card', heroPin0), cta = $('.hero__cta', heroPin0), content = $('.hero__content', heroPin0);
    if (innerWidth < 900) { heroPin0.style.removeProperty('--hero-top'); if (card) card.style.bottom = ''; return; }
    hdrH = Math.max(hdrH, hdrEl ? hdrEl.offsetHeight : 0) || 118;
    heroPin0.style.setProperty('--hero-top', hdrH + 'px');
    if (card && cta && content) card.style.bottom = Math.max(24, heroPin0.clientHeight - (content.offsetTop + cta.offsetTop + cta.offsetHeight)) + 'px';
  }
  heroFit(); addEventListener('resize', heroFit); document.fonts?.ready.then(heroFit);

  /* =========================================================
     HERO SCROLL — full-bleed room folds into an arch window
     ========================================================= */
  function heroScroll() {
    if (!anim) return;
    const pin = $('#heroPin');
    const setCaption = () => { const g = diaGeom(); pin.style.setProperty('--arch-b', (g.cy + g.r + 18) + 'px'); };
    setCaption();
    G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=' + Math.round(115 * SLOW) + '%', pin, scrub: .8, refreshPriority: 30, invalidateOnRefresh: true, onRefresh: setCaption }
    })
      .to('.hero__content', { y: -90, opacity: 0, duration: .32 }, 0)
      .to('.room-card', { y: 40, opacity: 0, duration: .25 }, 0)
      .to('.hero__shade', { opacity: 0, duration: .5 }, 0)
      .fromTo('#heroMedia', { clipPath: clipFull }, { clipPath: () => clipArch(diaGeom()), duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo('.hero__img', { scale: 1.06 }, { scale: 1, duration: 1 }, 0)
      .fromTo('.hero__word--a>span', { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power2.out' }, .45)
      .fromTo('.hero__word--b>span', { x: -90, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power2.out' }, .5)
      .fromTo('.hero__caption', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }, .7);
    ST.sort();
    ST.refresh();
  }

  /* =========================================================
     SECTION MOTION
     ========================================================= */
  function scrollFX() {
    if (!anim) {
      $$('.step').forEach(s => s.classList.add('is-on'));
      return;
    }

    /* generic: masked line reveals & soft rises */
    $$('.split').forEach(h => G.fromTo($$('.line>span', h), { yPercent: 118 }, { yPercent: 0, duration: 1.4, stagger: .12, scrollTrigger: { trigger: h, start: 'top 87%' } }));
    $$('[data-reveal]').forEach((el, i) => G.fromTo(el, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, delay: el.classList.contains('value') ? (i % 4) * .1 : 0, scrollTrigger: { trigger: el, start: 'top 94%' } }));

/* best sellers — product cards rise in sequence (the row itself scrolls natively) */
    const mm = G.matchMedia();
    G.from('.best__head, .best__ctrl', { y: 30, opacity: 0, duration: 1.2, stagger: .08, scrollTrigger: { trigger: '#best', start: 'top 75%' } });
    G.from('#pgrid .pcard', { y: 70, opacity: 0, duration: 1.3, stagger: .07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#pgrid', start: 'top 85%' } });

    /* the vow — four cards stack as you scroll: each one settles on the pile and the card beneath it
       steps back a little, so the promises read as a deck being laid down */
    G.from('.vowx__head > *', { y: 40, opacity: 0, duration: 1.2, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '#story', start: 'top 75%' } });
    const vcards = $$('.vcard');
    vcards.forEach((card, i) => {
      G.from($$('.vcard__body > *', card), { y: 40, opacity: 0, duration: 1.1, stagger: .07, ease: EASE.out, scrollTrigger: { trigger: card, start: 'top 75%' } });
      G.fromTo($('.vcard__media img', card), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 30%', scrub: true } });
      /* the card underneath steps back a little as the next one slides over it — no dimming */
      if (i < vcards.length - 1) G.to(card, { scale: .96 - (vcards.length - 2 - i) * .01, ease: 'none', scrollTrigger: { trigger: vcards[i + 1], start: 'top 85%', end: 'top 25%', scrub: true } });
    });

    /* AR — the section is the camera: ① the floor is scanned and the piece lands ② a full turn while
       the fabric wheel cycles ③ it rests on a 3/4 angle and its real dimensions draw in 3D */
    const mv = $('#sofa'), arView = $('#arStage'), arStatus = $('#arStatus'), steps = $$('.step'), sbar = $('#stepsBar');
    const AR_STATUS = ['جارٍ مسح الأرضية…', 'قلّبها 360° · بدّل القماش', 'مقاسها الحقيقي بالسنتيمتر'];
    mm.add('(min-width: 1181px)', () => {
      mv.removeAttribute('auto-rotate');
      let k0 = -1;
      ST.create({
        trigger: '#ar', start: 'top top', end: '+=' + Math.round(240 * SLOW) + '%', pin: true, refreshPriority: 10, anticipatePin: 1, onToggle: markImmersive,
        onUpdate: s => {
          const p = s.progress, k = p < .3 ? 0 : p < .64 ? 1 : 2;
          arView.classList.toggle('is-landed', p > .1);
          arView.classList.toggle('is-measure', k === 2);
          let th, ph, r;
          if (k === 0) { th = -72 + (p / .3) * 32; ph = 80; r = 82; }
          else if (k === 1) { const t = (p - .3) / .34; th = -40 + t * 360; ph = 80 - t * 8; r = 82 + t * 18; arAutoFabric(t); }
          else { const t = (p - .64) / .36; th = 320 + t * 6; ph = 72 - t * 3; r = 100; }
          mv.setAttribute('camera-orbit', `${th.toFixed(1)}deg ${ph.toFixed(1)}deg ${r.toFixed(1)}%`);
          if (k !== k0) { k0 = k; arView.dataset.step = k; arStatus.textContent = AR_STATUS[k]; steps.forEach((el, j) => el.classList.toggle('is-on', j === k)); }
          sbar.style.transform = `scaleY(${p})`;
        }
      });
      return () => { mv.setAttribute('auto-rotate', ''); arView.classList.remove('is-landed', 'is-measure'); };
    });
    mm.add('(max-width: 1180px)', () => {
      mv.setAttribute('auto-rotate', ''); mv.setAttribute('rotation-per-second', '14deg');
      mv.setAttribute('camera-orbit', `-40deg 72deg ${innerWidth < 600 ? 140 : 112}%`);   // room for the cm labels on narrow screens
      arView.dataset.step = 2; arView.classList.add('is-landed', 'is-measure'); arStatus.textContent = AR_STATUS[2];
      steps.forEach(el => el.classList.add('is-on')); sbar.style.transform = 'scaleY(1)';
    });

    /* AR — the official mark draws itself in outline and drifts as you scroll */
    const wm = $('#arMark');
    if (wm) {
      const ps = fillMarkSvg(wm);
      ps.forEach(p => { const L = p.getTotalLength() + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
      G.to(ps, { strokeDashoffset: 0, duration: 2.8, ease: 'power2.inOut', stagger: .15, scrollTrigger: { trigger: '#ar', start: 'top 75%' } });
      G.fromTo(wm, { rotate: -12, scale: .92 }, { rotate: 12, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '#ar', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    /* giant chapter titles rise line by line */
    $$('.cats__top, .rooms__title, .igh__title').forEach(h => G.from(h.children, { y: 50, opacity: 0, duration: 1.3, stagger: .1, ease: EASE.out, scrollTrigger: { trigger: h, start: 'top 88%' } }));

    /* categories — the chapter holds while its gallery slides sideways, one category after another */
    G.from('.cats__head > *', { y: 40, opacity: 0, duration: 1.2, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '#shop', start: 'top 75%' } });
    G.fromTo('.ccard', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: .06, ease: EASE.out, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#catField', start: 'top 88%' } });
    mm.add('(min-width: 900px)', () => {
      const rail = $('#catField'), track = $('#catTrack'); if (!track) return;
      const cards = $$('.ccard', track), cNow = $('#catNow'), cBar = $('#catBar');
      const dist = () => Math.max(0, track.scrollWidth - rail.clientWidth + parseFloat(getComputedStyle(rail).paddingLeft) * 2);
      const tw = G.to(track, { x: () => dist(), ease: 'none' });            // RTL: the row runs off to the left, so it travels right
      ST.create({ trigger: '#shop', start: 'top top', end: () => '+=' + Math.round(dist() * SLOW), pin: '#catsPin', scrub: .6, animation: tw, refreshPriority: 22, anticipatePin: 1, invalidateOnRefresh: true, onToggle: markImmersive,
        onUpdate: s => { const i = Math.min(cards.length - 1, Math.round(s.progress * (cards.length - 1))); cNow.textContent = String(i + 1).padStart(2, '0'); cBar.style.transform = `scaleX(${s.progress.toFixed(3)})`; } });
      return () => G.set(track, { clearProps: 'transform' });
    });

    /* rooms (Stanzza) — a small frame opens to the whole room, then the pinned scroll turns room after room */
    mm.add('(min-width: 900px)', () => {
      const GROW = .2, N = rItems.length;
      const tl = G.timeline({ defaults: { ease: 'none' } })
        .fromTo('#roomsMedia', { clipPath: 'inset(34% 30% 8% 30% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: GROW, ease: 'power2.inOut' }, 0)
        .to('#roomsIntro', { yPercent: -50, opacity: 0, duration: GROW * .6 }, 0)
        .fromTo('.rooms__shade', { opacity: 0 }, { opacity: 1, duration: GROW * .5 }, GROW * .6)
        .fromTo('#roomsInfo', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: GROW * .4 }, GROW * .7)
        .to({}, { duration: 1 - GROW }, GROW);
      let open = false;
      roomsST = ST.create({ trigger: '#collections', start: 'top top', end: '+=' + Math.round((N * 48 + 60) * SLOW) + '%', pin: '#roomsPin', scrub: .6, animation: tl, refreshPriority: 20, anticipatePin: 1, onToggle: markImmersive,
        onUpdate: s => {
          const p = s.progress, q = Math.max(0, (p - GROW) / (1 - GROW)) * N, i = Math.min(N - 1, Math.floor(q));
          setRoomX(i); setRoomProg(i, Math.min(1, q - i));
          if ((p > GROW * .8) !== open) { open = !open; roomsSec.classList.toggle('is-open', open); if (open) popSpots(rCur); else closeSpots(); }
        } });
      return () => { roomsST = null; open = false; roomsSec.classList.remove('is-open'); G.set(['#roomsMedia', '#roomsIntro', '.rooms__shade', '#roomsInfo'], { clearProps: 'all' }); };
    });
    mm.add('(max-width: 899px)', () => {
      setTimeout(() => setRoomProg(rCur, 1), 60);
      const t = setInterval(() => { if (document.hidden || Date.now() < roomHold) return; const k = (rCur + 1) % rItems.length; setRoomX(k); setRoomProg(k, 1); }, 4800);
      return () => clearInterval(t);
    });

    /* offers (Charles Alexander) — one number at architectural scale, the ruler is drawn, the deals read as an index */
    G.from('.offers__big > *', { yPercent: 60, opacity: 0, duration: 1.6, stagger: .1, ease: EASE.out, scrollTrigger: { trigger: '.offers__big', start: 'top 88%' } });
    G.from('.timer__ticks', { scaleX: 0, duration: 1.6, ease: EASE.inOut, scrollTrigger: { trigger: '.ticket', start: 'top 90%' } });
    G.from('.ticket', { y: 50, opacity: 0, duration: 1.3, ease: EASE.out, scrollTrigger: { trigger: '.ticket', start: 'top 92%' } });

    /* reviews — the heading rises, the stars land, the score counts up to 5.0 (the ring spins itself in) */
    if ($('#rvRing')) {
      G.from('.rvr__head > *', { y: 40, opacity: 0, duration: 1.2, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '#reviews', start: 'top 78%' } });
      G.from('.rvr__score .stars svg', { scale: 0, rotate: -90, duration: .5, stagger: .06, ease: 'back.out(3)', scrollTrigger: { trigger: '#reviews', start: 'top 72%' } });
      const rvNum = $('#rvNum'), cnt = { v: 0 };
      if (rvNum) G.fromTo(cnt, { v: 0 }, { v: 5, duration: 1.8, ease: 'power2.out', onUpdate: () => { rvNum.textContent = cnt.v.toFixed(1); }, scrollTrigger: { trigger: '#reviews', start: 'top 72%' } });
      G.from('.rvr__nav', { y: 24, opacity: 0, duration: 1, ease: EASE.out, scrollTrigger: { trigger: '.rvr__nav', start: 'top 95%' } });
    }
    G.from('.fq__side > *', { y: 36, opacity: 0, duration: 1.2, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '#faq', start: 'top 78%' } });
    G.from(['#fqTabs button', '.fq__item'], { y: 30, opacity: 0, duration: 1, stagger: .05, ease: EASE.out, scrollTrigger: { trigger: '#faqList', start: 'top 88%' } });
    G.fromTo('#dealList .pcard', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: .08, ease: EASE.out, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#dealList', start: 'top 86%' } });

    /* ONE PIECE — the page is one sheet: its colour turns like a page between chapters,
       and every chapter rule is drawn the same way as you arrive */
    const toned = $$('main section[data-tone]'), tones = toned.map(s => s.dataset.tone);
    const zones = toned.map((sec, i) => i ? ST.create({ trigger: sec, start: 'top 66%', end: 'top 30%' }) : null);
    const paint = () => {
      const y = scrollY; let c = tones[0];
      for (let i = 1; i < zones.length; i++) {
        const z = zones[i], p = (y - z.start) / Math.max(1, z.end - z.start);
        if (p <= 0) break;
        c = p >= 1 ? tones[i] : G.utils.interpolate(tones[i - 1], tones[i], p);
      }
      root.style.setProperty('--page', c);
    };
    ST.create({ start: 0, end: 'max', onUpdate: paint, onRefresh: paint });
    paint();
    $$('.ch__rule').forEach(r => {
      const tl = G.timeline({ scrollTrigger: { trigger: r, start: 'top 92%' } }), line = $('.ch__line', r), bits = $$('.ch__no, .ch__name, .ch__en, .ch__meta', r);
      if (line) tl.from(line, { scaleX: 0, duration: 1.4, ease: EASE.inOut }, 0);
      if (bits.length) tl.from(bits, { y: 12, opacity: 0, duration: .9, stagger: .06 }, .1);
    });

    /* instagram — the profile slides in, the posts land one after another like a feed loading */
    G.from('.igp', { x: -40, opacity: 0, duration: 1.3, ease: EASE.out, scrollTrigger: { trigger: '#inspo', start: 'top 72%' } });
    G.from('#igMarquee', { x: -160, opacity: 0, duration: 1.8, ease: EASE.out, scrollTrigger: { trigger: '#igMarquee', start: 'top 90%' } });

    /* app — the panel opens, then the download card and its two codes */
    G.from('.app__panel', { y: 60, opacity: 0, duration: 1.4, ease: EASE.out, scrollTrigger: { trigger: '#app', start: 'top 75%' } });
    G.from(['.app__id', '.qrcard', '.app__hint'], { y: 30, opacity: 0, duration: 1.1, stagger: .1, delay: .3, ease: EASE.out, scrollTrigger: { trigger: '#app', start: 'top 75%' } });
    G.from('.app__copy > *', { y: 40, opacity: 0, duration: 1.2, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '#app', start: 'top 72%' } });

    /* footer — the promises rise, the diamond window opens from its centre and its edge draws round it */
    G.from('.ftx__promise li', { y: 30, opacity: 0, duration: 1.1, stagger: .08, ease: EASE.out, scrollTrigger: { trigger: '.ftx', start: 'top 90%' } });
    G.from(['.ftx__brand > *', '.ftx__cols > div'], { y: 30, opacity: 0, duration: 1.1, stagger: .06, ease: EASE.out, scrollTrigger: { trigger: '.ftx__main', start: 'top 88%' } });
    const edge = $('.ftx__edge path');
    if (edge) {
      edge.setAttribute('pathLength', '1'); edge.style.strokeDasharray = '1'; edge.style.strokeDashoffset = '1';
      const ftl = G.timeline({ scrollTrigger: { trigger: '.ftx__win', start: 'top 92%' } });
      ftl.fromTo('.ftx__dia', { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)' }, { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', duration: 1.6, ease: 'expo.inOut' })
        .to(edge, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, .2)
        .from('.ftx__mark', { scale: .4, rotate: -45, opacity: 0, duration: 1.4, ease: 'back.out(1.6)' }, .7)
        .from('.ftx__dot', { scale: 0, duration: .6, ease: 'back.out(3)' }, 1.4)
        .from('.ftx__cap', { y: 16, opacity: 0, duration: .9, ease: EASE.out }, 1.1);
    }
  }

  /* =========================================================
     ROOMS — one full-bleed room at a time. Desktop: the pinned scroll turns them (see scrollFX);
     touch: they turn on their own like stories, or tap a bar
     ========================================================= */
  const roomsSec = $('#collections'), rImgs = $$('#roomsMedia > img'), rItems = $$('#roomsList li');
  const rNo = $('#roomNo'), rBig = $('#roomBig'), rMood = $('#roomMood');
  const rMedia = $('#roomsMedia'), rGroups = $$('#roomSpots .rspots'), rKit = $('#roomKit');
  let rCur = 0, roomsST = null, roomHold = 0;

  /* every room carries its pieces: hotspots pinned to the photo (cover-aware), a kit of thumbnails and the room's total */
  const spotsOf = i => rGroups[i] ? $$('.spot', rGroups[i]) : [];
  function placeSpots() {
    if (!rMedia) return;
    const W = rMedia.clientWidth, H = rMedia.clientHeight, mr = rMedia.getBoundingClientRect();
    const blocks = $$('.rooms__count, .rooms__big, .rooms__mood, .rooms__kit, .rooms__cta, .rooms__list').map(el => el.getBoundingClientRect()).filter(r => r.width)
      .map(r => ({ l: r.left - mr.left - 22, r: r.right - mr.left + 22, t: r.top - mr.top - 30, b: r.bottom - mr.top + 22 }));
    rGroups.forEach(g => {
      const im = rImgs[+g.dataset.room]; if (!im) return;
      const iw = im.naturalWidth || 1300, ih = im.naturalHeight || 1625, s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s;
      const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const ox = (W - dw) * (isNaN(px) ? .5 : px), oy = (H - dh) * (isNaN(py) ? .5 : py);
      $$('.spot', g).forEach(sp => {
        const x = ox + (+sp.dataset.x) * dw, y = oy + (+sp.dataset.y) * dh;
        sp.style.left = x + 'px'; sp.style.top = y + 'px';
        const off = x < 30 || x > W - 30 || y < 64 || y > H - 30 || blocks.some(k => x > k.l && x < k.r && y > k.t && y < k.b);
        sp.classList.toggle('is-off', off);
        sp.dataset.side = y < 150 ? 'down' : 'up';          // the name tag floats above the dot unless it would leave the photo
        sp.dataset.v = y > H * .5 ? 'up' : '';               // the product card opens away from the nearest edge
        sp.dataset.h = x < 340 ? 'end' : '';
        const cw = innerWidth < 900 ? 240 : 300;                 // the card centres on its dot but never leaves the photo
        sp.style.setProperty('--cx', Math.round(Math.max(10 - x, Math.min(W - 10 - x - cw, -cw / 2))) + 'px');
      });
    });
  }
  const closeSpots = () => { rGroups.forEach(g => $$('.spot', g).forEach(o => o.classList.remove('open'))); rMedia?.classList.remove('is-focus'); };
  /* the room dims around the piece you are looking at, like a lamp turned toward it */
  function focusSpot(sp, on) {
    if (!rMedia) return;
    if (on && sp && !sp.classList.contains('is-off')) { rMedia.style.setProperty('--fx', sp.style.left); rMedia.style.setProperty('--fy', sp.style.top); rMedia.classList.add('is-focus'); }
    else rMedia.classList.remove('is-focus');
  }
  function hlSpot(i, on) { const sp = spotsOf(rCur)[i]; sp?.classList.toggle('hl', on); rKit && $$('.kit__it', rKit)[i]?.classList.toggle('hl', on); focusSpot(sp, on); }
  /* every popup becomes a small product card: photo, category, name, price, and one clear action */
  rGroups.forEach(g => $$('.spot', g).forEach(sp => {
    const card = $('.spot__card', sp), txt = card && $('.th + span', card), cta = txt && $('a', txt);
    if (!card || !txt || !cta) return;
    txt.classList.add('sc__txt'); cta.classList.add('sc__cta'); card.appendChild(cta);
    if (sp.dataset.price) { const pr = document.createElement('span'); pr.className = 'sc__price t-num'; pr.innerHTML = (+sp.dataset.price).toLocaleString('en-US') + ' <small>ر.س</small>'; txt.appendChild(pr); }
    else card.classList.add('is-cat');
  }));
  function buildKit(i) {
    if (!rKit) return;
    const sp = spotsOf(i), priced = sp.filter(s => s.dataset.price), sum = priced.reduce((a, s) => a + +s.dataset.price, 0);
    const q = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    rKit.innerHTML = `<span class="kit__row">${sp.map((s, j) => `<button type="button" class="kit__it" data-k="${j}" aria-label="${q($('.spot__btn', s).getAttribute('aria-label'))}"><img src="${q($('.spot__card img', s).getAttribute('src'))}" alt=""><b class="t-num">${String(j + 1).padStart(2, '0')}</b></button>`).join('')}</span>`;
    /* the count and the room's total live inside the shop button itself */
    const sumEl = $('#roomSum');
    if (sumEl) {
      const n = priced.length, pieces = n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n + ' قطع', cats = sp.length === 1 ? 'قسم واحد' : sp.length === 2 ? 'قسمان' : sp.length + ' أقسام';
      sumEl.innerHTML = n ? `${pieces} · <span class="t-num">${sum.toLocaleString('en-US')}</span> ر.س` : `${cats} من المتجر`;
    }
  }
  function popSpots(i) {
    const sp = spotsOf(i); if (!sp.length || !anim) return;
    G.fromTo(sp, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .8, ease: 'back.out(2.2)', stagger: .1, delay: .25, overwrite: true });
    G.fromTo($$('.kit__it', rKit), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .06, ease: EASE.out, overwrite: true });
  }
  function roomShop(i, instant) {
    closeSpots();
    rGroups.forEach(g => g.classList.toggle('on', +g.dataset.room === i));
    buildKit(i); placeSpots();
    if (!instant) popSpots(i);
  }
  if (rMedia) {
    rGroups.forEach(g => $$('.spot', g).forEach((sp, j) => {
      $('.spot__btn', sp).addEventListener('click', e => { e.stopPropagation(); roomHold = Date.now() + 12000; const was = sp.classList.contains('open'); closeSpots(); if (!was) sp.classList.add('open'); });
      if (fine) { sp.addEventListener('mouseenter', () => { closeSpots(); sp.classList.add('open'); hlSpot(j, true); }); sp.addEventListener('mouseleave', () => { sp.classList.remove('open'); hlSpot(j, false); }); }
      else $('.spot__btn', sp).addEventListener('click', () => focusSpot(sp, sp.classList.contains('open')));
    }));
    rKit?.addEventListener('mouseover', e => { const b = e.target.closest('.kit__it'); if (b) hlSpot(+b.dataset.k, true); });
    rKit?.addEventListener('mouseout', e => { const b = e.target.closest('.kit__it'); if (b) hlSpot(+b.dataset.k, false); });
    rKit?.addEventListener('click', e => {
      const b = e.target.closest('.kit__it'); if (!b) return; e.stopPropagation(); roomHold = Date.now() + 12000;
      const sp = spotsOf(rCur)[+b.dataset.k]; closeSpots(); if (sp && !sp.classList.contains('is-off')) sp.classList.add('open');
    });
    rMedia.addEventListener('pointerdown', () => { roomHold = Date.now() + 12000; });
    document.addEventListener('click', closeSpots);
    addEventListener('resize', placeSpots);
    rImgs.forEach(im => im.addEventListener('load', placeSpots));
    document.fonts?.ready.then(placeSpots);
  }

  function setRoomX(i, instant) {
    if (!rItems[i] || (i === rCur && !instant)) return;
    const prev = rCur, dir = i > prev ? 1 : -1; rCur = i;
    const li = rItems[i];
    rItems.forEach((el, j) => el.classList.toggle('on', j === i));
    rImgs.forEach((im, j) => { im.style.zIndex = j === i ? 3 : j === prev ? 2 : 1; });
    if (anim && !instant) {
      G.set(rImgs[i], { opacity: 1 });
      G.fromTo(rImgs[i], { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.16 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: EASE.inOut, overwrite: true,
        onComplete: () => rImgs.forEach((im, j) => { if (j !== rCur) G.set(im, { opacity: 0 }); }) });
      G.fromTo([rNo, rBig], { yPercent: 40 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .04, overwrite: true });
      G.fromTo(rMood, { y: 8 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: .1, overwrite: true });
    } else rImgs.forEach((im, j) => { im.style.opacity = j === i ? 1 : 0; });
    rNo.textContent = String(i + 1).padStart(2, '0');
    rBig.textContent = $('span', li).textContent;
    rMood.textContent = li.dataset.mood;
    roomShop(i, instant);
  }
  const setRoomProg = (i, t) => rItems.forEach((li, j) => li.style.setProperty('--p', j < i ? 1 : j === i ? t.toFixed(3) : 0));
  if (rItems.length) {
    setRoomX(0, true);
    rItems.forEach((li, j) => $('button', li).addEventListener('click', () => {
      if (roomsST) {
        const y = roomsST.start + (.2 + (j + .5) * .8 / rItems.length) * (roomsST.end - roomsST.start);
        lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
      } else { setRoomX(j); setRoomProg(j, 0); requestAnimationFrame(() => setRoomProg(j, 1)); }
    }));
  }

  /* =========================================================
     PROMISE ICONS — drawn stroke by stroke (from the icon system)
     ========================================================= */
  $$('[data-draw]').forEach(el => {
    const src = window.NAVERA_ICON_SRC && window.NAVERA_ICON_SRC[el.dataset.draw];
    if (!src) return;
    el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${src}</svg>`;
    if (!anim) return;
    const shapes = $$('path,circle,rect,ellipse', el);
    const lens = shapes.map(s => { try { return Math.ceil(s.getTotalLength()) + 1; } catch (e) { return 80; } });
    shapes.forEach((s, i) => { s.style.strokeDasharray = lens[i]; s.style.strokeDashoffset = lens[i]; });
    const draw = () => G.fromTo(shapes, { strokeDashoffset: (i) => lens[i] }, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut', stagger: .14, overwrite: true });
    ST.create({ trigger: el, start: 'top 86%', once: true, onEnter: draw });
    el.closest('.pr')?.addEventListener('mouseenter', draw);
  });

  /* =========================================================
     BEST SELLERS — horizontal product grid: arrows · drag · filter · progress
     ========================================================= */
  const pg = $('#pgrid');
  if (pg) {
    const cards = $$('.pcard', pg), bar = $('#pgBar'), now = $('#pgNow'), all = $('#pgAll'), prev = $('#pgPrev'), next = $('#pgNext');
    const visible = () => cards.filter(c => !c.classList.contains('is-out'));
    const step = () => { const c = visible()[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(pg).columnGap || 0) : 300; };
    const maxX = () => Math.max(1, pg.scrollWidth - pg.clientWidth);
    const pos = () => Math.abs(pg.scrollLeft);                              // RTL: scrollLeft runs 0 → negative
    function syncGrid() {
      const v = visible(), p = Math.min(1, pos() / maxX()), w = Math.min(1, pg.clientWidth / pg.scrollWidth);
      bar.style.width = (w * 100).toFixed(2) + '%'; bar.style.right = (p * (1 - w) * 100).toFixed(2) + '%';
      now.textContent = String(Math.min(v.length, Math.round(pos() / step()) + 1)).padStart(2, '0');
      all.textContent = String(v.length).padStart(2, '0');
      prev.disabled = pos() < 4; next.disabled = pos() > maxX() - 4;
    }
    pg.addEventListener('scroll', syncGrid, { passive: true });
    addEventListener('resize', syncGrid);
    next.addEventListener('click', () => pg.scrollBy({ left: -step(), behavior: 'smooth' }));   // RTL: "next" travels left
    prev.addEventListener('click', () => pg.scrollBy({ left: step(), behavior: 'smooth' }));
    /* drag with the mouse (touch already swipes natively) */
    let down = false, sx = 0, sl = 0, moved = 0;
    pg.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = 0; sx = e.clientX; sl = pg.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { pg.classList.add('is-drag'); pg.scrollLeft = sl - dx; } });
    addEventListener('pointerup', () => { if (!down) return; down = false; if (pg.classList.contains('is-drag')) { pg.classList.remove('is-drag'); const s = step(); pg.scrollTo({ left: -Math.round(pos() / s) * s, behavior: 'smooth' }); } });
    pg.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    /* filter by room */
    $$('#bestTabs button').forEach(b => b.addEventListener('click', () => {
      $$('#bestTabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      const f = b.dataset.f;
      cards.forEach(c => c.classList.toggle('is-out', f !== 'all' && c.dataset.cat !== f));
      pg.scrollTo({ left: 0 });
      if (anim) G.fromTo(visible(), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .05, overwrite: true, clearProps: 'transform,opacity' });
      syncGrid();
    }));
    /* favourites & add-to-cart give real feedback */
    const cartCount = $('.tool .count');
    /* colour swatches: hover previews the colour's name, a click picks it */
    const toneName = sw => $('.pcard__tone', sw.closest('.pcard__tones'));
    const picked = box => $('[aria-checked="true"]', box);
    pg.addEventListener('pointerover', e => { const sw = e.target.closest('.pcard__sw button'); if (sw) toneName(sw).textContent = sw.dataset.name; });
    pg.addEventListener('pointerout', e => { const sw = e.target.closest('.pcard__sw button'); if (sw) { const box = sw.closest('.pcard__tones'); toneName(sw).textContent = picked(box).dataset.name; } });
    pg.addEventListener('click', e => {
      const sw = e.target.closest('.pcard__sw button');
      if (sw) { const box = sw.closest('.pcard__tones'); $$('button', box).forEach(b => b.setAttribute('aria-checked', String(b === sw))); toneName(sw).textContent = sw.dataset.name; return; }
      const fav = e.target.closest('.pcard__fav');
      if (fav) { const on = fav.getAttribute('aria-pressed') !== 'true'; fav.setAttribute('aria-pressed', String(on)); __toast(on ? 'أُضيفت إلى المفضلة' : 'أُزيلت من المفضلة'); if (anim) G.fromTo(fav, { scale: .7 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); return; }
      const add = e.target.closest('.pcard__add');
      if (add) {
        e.preventDefault();
        if (cartCount) { cartCount.textContent = String((+cartCount.textContent || 0) + 1); if (anim) G.fromTo(cartCount, { scale: 1.8 }, { scale: 1, duration: .7, ease: 'back.out(3)' }); }
        const use = $('use', add), lab = $('span', add);
        add.classList.add('is-done'); use.setAttribute('href', '#ic-check'); lab.textContent = 'أُضيفت';
        clearTimeout(add._t); add._t = setTimeout(() => { add.classList.remove('is-done'); use.setAttribute('href', '#ic-bag'); lab.textContent = 'أضف للسلة'; }, 1600);
        __toast('أُضيفت إلى السلة');
      }
    });
    syncGrid();
  }

  /* =========================================================
     AR / 3D — fabric «mode wheel», live 3D dimensions, AR launch
     ========================================================= */
  const mv = $('#sofa');
  const VAR = { champagne: ['شامبين', '#d9c8a6'], navy: ['كحلي', '#22304d'], gray: ['رمادي', '#8d8f92'], grey: ['رمادي', '#8d8f92'], black: ['أسود', '#1e1e20'], 'pale pink': ['وردي هادئ', '#dcb4ae'], pink: ['وردي', '#d6a5a0'] };
  const wheel = $('#swatches'), modesBox = $('#arModes'), swName = $('#swName');
  let modes = [], arUserPicked = false;
  const checkedMode = () => modes.find(m => m.getAttribute('aria-checked') === 'true');
  function centerWheel(b) { if (!b) return; wheel.style.transform = `translateX(${(modesBox.clientWidth / 2 - (b.offsetLeft + b.offsetWidth / 2)).toFixed(1)}px)`; }
  function pickMode(b, byUser) {
    if (!b) return;
    if (byUser) arUserPicked = true;
    modes.forEach(x => x.setAttribute('aria-checked', String(x === b)));
    swName.textContent = b.dataset.nm;
    const v = b.dataset.v || null;
    if (mv.variantName !== v) mv.variantName = v;
    centerWheel(b);
  }
  /* while pinned, beat ② walks through the fabrics — until the visitor picks one */
  function arAutoFabric(t) { if (arUserPicked || !modes.length) return; const b = modes[Math.min(modes.length - 1, Math.floor(t * modes.length))]; if (b !== checkedMode()) pickMode(b); }
  wheel.addEventListener('click', e => { const b = e.target.closest('.mode'); if (b) pickMode(b, true); });
  addEventListener('resize', () => centerWheel(checkedMode()));
  mv.addEventListener('progress', e => { const p = e.detail.totalProgress, bar = $('#mvProgress'); $('i', bar).style.transform = `scaleX(${p})`; bar.classList.toggle('hide', p >= 1); });

  /* live dimensions: hotspots ride the bounding box; SVG lines are redrawn on every camera change */
  const dimLines = $$('#dimLines line'), hs = n => mv.queryHotspot('hotspot-' + n);
  function drawLine(l, a, b, dim) {
    if (!a || !b) return;
    l.setAttribute('x1', a.canvasPosition.x); l.setAttribute('y1', a.canvasPosition.y);
    l.setAttribute('x2', b.canvasPosition.x); l.setAttribute('y2', b.canvasPosition.y);
    l.classList.toggle('hide', !!dim && !dim.facingCamera);
  }
  function renderDims() {
    drawLine(dimLines[0], hs('dot+X-Y+Z'), hs('dot+X-Y-Z'), hs('dim+X-Y'));
    drawLine(dimLines[1], hs('dot+X-Y-Z'), hs('dot+X+Y-Z'), hs('dim+X-Z'));
    drawLine(dimLines[2], hs('dot+X+Y-Z'), hs('dot-X+Y-Z'));
    drawLine(dimLines[3], hs('dot-X+Y-Z'), hs('dot-X-Y-Z'), hs('dim-X-Z'));
    drawLine(dimLines[4], hs('dot-X-Y-Z'), hs('dot-X-Y+Z'), hs('dim-X-Y'));
    dimLabels.forEach(el => { const h = mv.queryHotspot(el.slot); el.classList.toggle('is-back', !!h && !h.facingCamera); });
  }
  const dimLabels = $$('#sofa .dim');
  mv.addEventListener('camera-change', renderDims);
  mv.addEventListener('load', () => {
    const vs = mv.availableVariants || [];
    wheel.innerHTML = '';
    modes = (vs.length ? vs : ['']).map(v => {
      const key = Object.keys(VAR).find(k => v.toLowerCase().includes(k));
      const [nm, col] = key ? VAR[key] : [v || 'الأصلي', '#c7b79b'];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mode'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      b.dataset.v = v; b.dataset.nm = nm; b.innerHTML = `<i style="--c:${col}"></i>${nm}`;
      wheel.appendChild(b); return b;
    });
    pickMode(modes[0]);
    const c = mv.getBoundingBoxCenter(), s = mv.getDimensions(), x2 = s.x / 2, y2 = s.y / 2, z2 = s.z / 2, cm = n => `${Math.round(n * 100)} سم`;
    const put = (n, x, y, z) => mv.updateHotspot({ name: 'hotspot-' + n, position: `${x} ${y} ${z}` });
    put('dot+X-Y+Z', c.x + x2, c.y - y2, c.z + z2); put('dim+X-Y', c.x + x2 * 1.2, c.y - y2 * 1.1, c.z);
    put('dot+X-Y-Z', c.x + x2, c.y - y2, c.z - z2); put('dim+X-Z', c.x + x2 * 1.2, c.y, c.z - z2 * 1.2);
    put('dot+X+Y-Z', c.x + x2, c.y + y2, c.z - z2); put('dim+Y-Z', c.x, c.y + y2 * 1.15, c.z - z2 * 1.1);
    put('dot-X+Y-Z', c.x - x2, c.y + y2, c.z - z2); put('dim-X-Z', c.x - x2 * 1.2, c.y, c.z - z2 * 1.2);
    put('dot-X-Y-Z', c.x - x2, c.y - y2, c.z - z2); put('dim-X-Y', c.x - x2 * 1.2, c.y - y2 * 1.1, c.z);
    put('dot-X-Y+Z', c.x - x2, c.y - y2, c.z + z2);
    const label = (n, t) => { const el = mv.querySelector(`[slot="hotspot-${n}"]`); if (el) el.textContent = t; };
    label('dim+X-Y', 'العمق ' + cm(s.z)); label('dim-X-Y', 'العمق ' + cm(s.z));
    label('dim+X-Z', 'الارتفاع ' + cm(s.y)); label('dim-X-Z', 'الارتفاع ' + cm(s.y));
    label('dim+Y-Z', 'العرض ' + cm(s.x));
    renderDims();
  });
  /* inline QR for desktop visitors (the modal stays as the fallback) */
  addEventListener('load', () => {
    const q = $('#qrInline');
    if (q && window.QRCode && !q.childElementCount) new QRCode(q, { text: 'https://naverahome.com/', width: 160, height: 160, colorDark: '#00393B', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
  });
  const modal = $('#qrModal'); let qrMade = false;
  $('#arBtn').addEventListener('click', () => {
    if (mv.canActivateAR) { mv.activateAR(); return; }
    if (!qrMade && window.QRCode) { new QRCode($('#qr'), { text: 'https://naverahome.com/', width: 352, height: 352, colorDark: '#00393B', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); qrMade = true; }
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  });
  const closeQR = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  $('#qrClose').addEventListener('click', closeQR);
  modal.addEventListener('click', e => { if (e.target === modal) closeQR(); });

  /* =========================================================
     CTA HOVER — each label becomes a row of small windows: on hover every word
     tumbles out over the top while its twin rolls in from below, one after another,
     and the arrow leaves forward while its twin arrives behind it
     ========================================================= */
  if (!reduce) {
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    /* Arabic labels roll word by word; a Latin label (App Store) rolls as one piece so its words keep their order */
    const rollHTML = (text, from = 0) => {
      const t = text.trim(), words = /[؀-ۿ]/.test(t) ? t.split(/\s+/) : [t];
      return { html: words.map((w, i) => `<span class="roll" style="--i:${from + i}"><span class="roll__a">${esc(w)}</span><span class="roll__b" aria-hidden="true">${esc(w)}</span></span>`).join(' '), n: words.length };
    };
    const rollEl = (el, from = 0) => {
      if (!el || el.dataset.roll || !el.textContent.trim()) return 0;
      const r = rollHTML(el.textContent, from); el.dataset.roll = '1'; el.innerHTML = r.html; return r.n;
    };
    const rollText = el => {
      if (!el || el.dataset.roll) return; el.dataset.roll = '1';
      [...el.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const s = document.createElement('span'); s.className = 'roll-t'; s.innerHTML = rollHTML(n.textContent).html; n.replaceWith(s); } });
    };
    $$('.btn > span:not(.btn__ic)').forEach(el => rollEl(el));
    $$('.rooms__cta-t > b').forEach(el => rollEl(el));
    $$('.store > span').forEach(s => { const n = rollEl($('small', s)); rollEl($('b', s), n); });
    $$('.sc__cta, .igp__follow').forEach(rollText);
    $$('.btn__ic > .ic, .rooms__cta-ic > .ic').forEach(ic => {
      if (ic.nextElementSibling?.classList.contains('ic-b')) return;
      const b = ic.cloneNode(true); b.classList.add('ic-b'); b.setAttribute('aria-hidden', 'true'); ic.after(b);
    });
  }

  /* =========================================================
     CURSOR
     ========================================================= */
  if (fine && G) {
    root.classList.add('has-cursor');
    const dot = $('.c-dot'), ring = $('.c-ring'), lab = $('.c-label');
    G.set([dot, ring, lab], { xPercent: -50, yPercent: -50 });
    const q = (el, d) => [G.quickTo(el, 'x', { duration: d, ease: 'power3' }), G.quickTo(el, 'y', { duration: d, ease: 'power3' })];
    const [dx, dy] = q(dot, .1), [rx, ry] = q(ring, .45), [lx, ly] = q(lab, .5);
    addEventListener('mousemove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); lx(e.clientX); ly(e.clientY); }, { passive: true });
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a,button,[data-cursor],model-viewer,input');
      const label = e.target.closest('[data-cursor]')?.dataset.cursor;
      ring.classList.toggle('is-link', !!t && !label);
      ring.classList.toggle('is-label', !!label);
      lab.classList.toggle('on', !!label); if (label) lab.textContent = label;
    });
  }

  addEventListener('keydown', e => { if (e.key === 'Escape') { closeQR(); closeMenu(); setPanel(null); } });

  /* =========================================================
     COMMERCE — category rail arrows · campaign countdown
     ========================================================= */

  /* INSTAGRAM — the reels drift on their own and follow your hand: drag with the mouse or a finger,
     let go and the row glides on; it holds still under the cursor and rests while off screen */
  {
    const box = $('#igMarquee'), track = box && $('.igm__track', box);
    if (track) {
      const kids = [...track.children], PER = 7.5;
      kids.forEach(k => { const c = k.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('tabindex', '-1'); track.appendChild(c); });
      track.style.animation = 'none';
      let x = 0, half = 0, vis = true, hover = false, drag = false, sx = 0, x0 = 0, lx = 0, lt = 0, vel = 0, moved = 0, glide = 0, t0 = performance.now(), pid = null;
      const measure = () => { half = track.scrollWidth / 2; };
      measure(); addEventListener('resize', measure); addEventListener('load', measure);
      const speed = () => half / (kids.length * PER);
      const tick = now => {
        const dt = Math.min(64, now - t0) / 1000; t0 = now;
        if (!drag && vis) { if (Math.abs(glide) > 4) { x += glide * dt; glide *= Math.pow(.05, dt); } else if (!hover && anim) x -= speed() * dt; }
        if (half) { x = ((x % half) + half) % half; track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      box.addEventListener('pointerdown', e => { if (e.button) return; drag = true; moved = 0; pid = e.pointerId; sx = lx = e.clientX; x0 = x; lt = performance.now(); vel = 0; glide = 0; });
      addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== pid) return;
        const dx = e.clientX - sx;
        if (!moved && Math.abs(dx) < 6) return;
        if (!moved) { box.classList.add('is-drag'); try { box.setPointerCapture(pid); } catch (_) {} }
        moved = Math.max(moved, Math.abs(dx)); x = x0 + dx;
        const now = performance.now(); vel = (e.clientX - lx) / Math.max(1, now - lt) * 1000; lx = e.clientX; lt = now;
      });
      const up = () => { if (!drag) return; drag = false; box.classList.remove('is-drag'); if (moved > 6) glide = Math.max(-2600, Math.min(2600, vel)); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up);
      box.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
      box.addEventListener('dragstart', e => e.preventDefault());
      box.addEventListener('mouseenter', () => { hover = true; }); box.addEventListener('mouseleave', () => { hover = false; });
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(box);
    }
  }

  /* CATEGORIES — the pinned gallery can also be pulled by hand: dragging the row moves the page under it
     (the row and the page scroll are one), and a flick keeps it gliding a little */
  {
    const rail = $('#catField');
    if (rail) {
      let on = false, sx = 0, s0 = 0, lx = 0, lt = 0, vel = 0, moved = 0, pid = null;
      const pinST = () => window.ScrollTrigger && ScrollTrigger.getAll().find(s => s.pin && s.pin.id === 'catsPin');
      const to = (y, opt) => { const st = pinST(); if (st) y = Math.max(st.start, Math.min(st.end, y)); lenis ? lenis.scrollTo(y, opt || { immediate: true, force: true }) : scrollTo(0, y); };
      rail.addEventListener('pointerdown', e => { if (e.button || innerWidth < 900 || !pinST()) return; on = true; moved = 0; pid = e.pointerId; sx = lx = e.clientX; s0 = scrollY; lt = performance.now(); vel = 0; });
      addEventListener('pointermove', e => {
        if (!on || e.pointerId !== pid) return;
        const dx = e.clientX - sx;
        if (!moved && Math.abs(dx) < 6) return;
        if (!moved) { rail.classList.add('is-drag'); try { rail.setPointerCapture(pid); } catch (_) {} }
        moved = Math.max(moved, Math.abs(dx));
        const now = performance.now(); vel = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
        to(s0 + dx * SLOW);                                          // RTL row: pulling it right brings the next categories in; the row stays under the hand
      });
      const end = () => { if (!on) return; on = false; rail.classList.remove('is-drag'); if (moved > 6 && Math.abs(vel) > .15) to(scrollY + vel * 320 * SLOW, { duration: 1 }); };
      addEventListener('pointerup', end); addEventListener('pointercancel', end);
      rail.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
      rail.addEventListener('dragstart', e => e.preventDefault());
    }
  }

  /* OFFERS — the deal cards are the same product cards: colours, favourite, add to cart */
  const dealList = $('#dealList');
  if (dealList) {
    const toneOf = sw => $('.pcard__tone', sw.closest('.pcard__tones'));
    dealList.addEventListener('pointerover', e => { const sw = e.target.closest('.pcard__sw button'); if (sw) toneOf(sw).textContent = sw.dataset.name; });
    dealList.addEventListener('pointerout', e => { const sw = e.target.closest('.pcard__sw button'); if (sw) toneOf(sw).textContent = $('[aria-checked="true"]', sw.closest('.pcard__tones')).dataset.name; });
    dealList.addEventListener('click', e => {
      const sw = e.target.closest('.pcard__sw button');
      if (sw) { $$('button', sw.closest('.pcard__tones')).forEach(b => b.setAttribute('aria-checked', String(b === sw))); toneOf(sw).textContent = sw.dataset.name; return; }
      const fav = e.target.closest('.pcard__fav');
      if (fav) { const on = fav.getAttribute('aria-pressed') !== 'true'; fav.setAttribute('aria-pressed', String(on)); __toast(on ? 'أُضيفت إلى المفضلة' : 'أُزيلت من المفضلة'); if (anim) G.fromTo(fav, { scale: .7 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); return; }
      const add = e.target.closest('.pcard__add');
      if (add) {
        const cartCount = $('.tool .count');
        if (cartCount) { cartCount.textContent = String((+cartCount.textContent || 0) + 1); if (anim) G.fromTo(cartCount, { scale: 1.8 }, { scale: 1, duration: .7, ease: 'back.out(3)' }); }
        const use = $('use', add), lab = $('span', add);
        add.classList.add('is-done'); use.setAttribute('href', '#ic-check'); lab.textContent = 'أُضيفت';
        clearTimeout(add._t); add._t = setTimeout(() => { add.classList.remove('is-done'); use.setAttribute('href', '#ic-bag'); lab.textContent = 'أضف للسلة'; }, 1600);
        __toast('أُضيفت إلى السلة');
      }
    });
  }

  /* REVIEWS — a ring of voices in 3D: it turns one voice at a time on its own, follows a drag (mouse or finger),
     glides and settles on the nearest voice; the one facing you is lit, the others step back into the dark */
  const rvRing = $('#rvRing');
  if (rvRing) {
    const ringIn = $('#rvRingIn'), base = $$('.rvr__card', ringIn), big = $('#rvBig');
    base.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); ringIn.appendChild(k); });
    const cards = $$('.rvr__card', ringIn), N = cards.length, STEP = 360 / N, M = base.length, K = .16;
    const st = { a: 0 };
    let R = 0, hover = false, vis = false, dragging = false, front = -1;
    const norm = d => ((d % 360) + 540) % 360 - 180;
    const render = () => {
      ringIn.style.transform = `translateZ(${-R}px) rotateY(${st.a.toFixed(3)}deg)`;
      let f = 0, best = 999;
      cards.forEach((c, i) => {
        const d = Math.abs(norm(st.a - i * STEP));
        if (d < best) { best = d; f = i; }
        c.style.opacity = Math.max(0, 1 - d / 112).toFixed(3);
        c.style.visibility = d > 116 ? 'hidden' : 'visible';
      });
      if (f !== front) {
        front = f;
        cards.forEach((c, i) => c.classList.toggle('is-front', i === f));
        if (big) big.textContent = String(f % M + 1).padStart(2, '0');
        if (anim) G.fromTo($$('.stars svg', cards[f]), { scale: .3, rotate: -60 }, { scale: 1, rotate: 0, duration: .5, stagger: .05, ease: 'back.out(3)', overwrite: true });
      }
    };
    const layout = () => {
      const w = cards[0].offsetWidth || 360;
      R = Math.round((w / 2) / Math.tan(Math.PI / N) * 1.08);
      cards.forEach((c, i) => { c.style.transform = `rotateY(${-i * STEP}deg) translateZ(${R}px)`; });
      render();
    };
    const snap = a => Math.round(a / STEP) * STEP;
    const spin = (a, dur = 1.1, ease = 'power3.inOut') => G.to(st, { a, duration: anim ? dur : 0, ease, onUpdate: render, overwrite: true });
    layout(); addEventListener('resize', layout);
    $('#rvNext')?.addEventListener('click', () => spin(snap(st.a) + STEP));
    $('#rvPrev')?.addEventListener('click', () => spin(snap(st.a) - STEP));
    setInterval(() => { if (!hover && vis && !dragging && !document.hidden) spin(snap(st.a) + STEP, 1.3); }, 4600);
    /* drag: toward the right brings the next voice (RTL); a flick keeps it turning a little, then it settles */
    let sx = 0, a0 = 0, lx = 0, lt = 0, vel = 0, moved = 0, pid = null;
    rvRing.addEventListener('pointerdown', e => { if (e.button) return; dragging = true; moved = 0; pid = e.pointerId; sx = lx = e.clientX; a0 = st.a; lt = performance.now(); vel = 0; G.killTweensOf(st); });
    addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) < 4) return;
      if (!moved) { rvRing.classList.add('is-drag'); try { rvRing.setPointerCapture(pid); } catch (_) {} }
      moved = Math.max(moved, Math.abs(dx));
      st.a = a0 + dx * K; render();
      const now = performance.now(); vel = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    });
    const up = () => { if (!dragging) return; dragging = false; rvRing.classList.remove('is-drag'); spin(snap(st.a + G.utils.clamp(-STEP * 1.5, STEP * 1.5, vel * K * 150)), .9 + Math.min(.6, Math.abs(vel) * .3), 'power3.out'); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    rvRing.addEventListener('dragstart', e => e.preventDefault());
    rvRing.addEventListener('mouseenter', () => { hover = true; });
    rvRing.addEventListener('mouseleave', () => { hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: .35 }).observe(rvRing); else vis = true;
    /* it spins into place the first time you reach it */
    if (anim && window.ScrollTrigger) { st.a = -2 * STEP * 2; render(); ScrollTrigger.create({ trigger: rvRing, start: 'top 82%', once: true, onEnter: () => spin(0, 2.4, 'expo.out') }); }
  }
  /* the ribbon of their own words: doubled for a seamless loop, it leans with the speed of your scroll */
  {
    const rib = $('#rvRibbon'), rtr = rib && $('.rvb__rtrack', rib);
    if (rtr) {
      rtr.innerHTML += rtr.innerHTML;
      if (anim && window.ScrollTrigger) {
        const sk = G.quickTo(rib, 'skewX', { duration: .5, ease: 'power3' });
        let rest;
        ScrollTrigger.create({ trigger: '#reviews', start: 'top bottom', end: 'bottom top', onUpdate: s => { sk(G.utils.clamp(-8, 8, s.getVelocity() / -260)); clearTimeout(rest); rest = setTimeout(() => sk(0), 140); } });
      }
    }
  }

  /* FAQ — pick a topic; one answer open at a time */
  const fqTabs = $('#fqTabs');
  if (fqTabs) {
    const items = $$('.fq__item');
    fqTabs.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', fqTabs).forEach(x => x.classList.toggle('on', x === b));
      const f = b.dataset.f, show = items.filter(d => f === 'all' || d.dataset.cat === f);
      items.forEach(d => { d.hidden = !show.includes(d); });
      if (show.length && !show.some(d => d.open)) show[0].open = true;
      if (anim) G.fromTo(show, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: EASE.out, overwrite: true });
      clearTimeout(fqTabs._t); fqTabs._t = setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 450);
    });
  }

  /* FOOTER — the brand's diamond lattice shows only where the pointer is, like a lamp moved over a wall */
  const ftx = $('.ftx');
  if (ftx && fine) ftx.addEventListener('pointermove', e => {
    const r = ftx.getBoundingClientRect();
    ftx.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); ftx.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
  });

  /* APP — a code for each store, drawn in the brand's ink */
  if (window.QRCode) $$('[data-qr]').forEach(el => { if (!el.childElementCount) new QRCode(el, { text: el.dataset.qr, width: 128, height: 128, colorDark: '#012C2E', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); });

const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') }, noteCd = $('#noteCd'), cdHead = $('#cdHead'), cdCards = $$('[data-cd]');
  {
    const end = new Date('2026-12-03T23:59:59+03:00').getTime();   // campaign end — set from the store
    const pad = n => String(Math.max(0, n)).padStart(2, '0');
    const tick = () => {
      const all = Math.max(0, Math.floor((end - Date.now()) / 1000));
      let t = all; const d = Math.floor(t / 86400); t %= 86400;
      const h = Math.floor(t / 3600); t %= 3600; const m = Math.floor(t / 60), s = t % 60;
      if (cd.d) { cd.d.textContent = pad(d); cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s); }
      /* the marker walks the ruler once a minute, draining toward its start */
      if (cdHead) { cdHead.style.transition = s === 59 ? 'none' : ''; cdHead.style.setProperty('--p', (s / 59).toFixed(4)); }
      /* announcement: total hours so the strip stays one short line (e.g. 74:12:05) */
      if (noteCd) noteCd.textContent = `${pad(Math.floor(all / 3600))}:${pad(m)}:${pad(s)}`;
      cdCards.forEach(b => { b.textContent = `${pad(Math.floor(all / 3600))}:${pad(m)}:${pad(s)}`; });
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- boot ---------- */
  scrollFX();
  runLoader();
  if (anim) { document.fonts && document.fonts.ready.then(() => ST.refresh()); addEventListener('load', () => ST.refresh()); }
})();
