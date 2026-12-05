/* Bike & Terroir — comportamento do site.
   Rolagem suave (Lenis), animações ligadas à rolagem com amortecimento, fotos do início que se revezam,
   sobrevoo 3D das rotas (rota3d.js, carregado só quando chega perto), hélice de fotos, cursor e detalhes.
   Espera o conteudo.js aplicar os textos e fotos trocados no painel (BT.pronto) antes de começar. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var SRC = (d.currentScript && d.currentScript.src) || '';
  var JSDIR = SRC.replace(/site\.js.*$/, ''), VER = (SRC.match(/\?v=[^&]+/) || [''])[0];
  var pronto = w.BT && w.BT.pronto;
  if (pronto && pronto.then) pronto.then(boot, boot); else boot();

  function boot() {
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var EDIT = !!(w.BT && w.BT.editando); /* painel aberto: nada de animação que troque o texto de lugar */
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- abertura: cortina com a marca (só na primeira visita da sessão) ---------- */
  var pre = $('#pre');
  function ready() { root.classList.add('ready'); }
  if (!pre || root.classList.contains('pre-skip') || reduce) { ready(); if (pre && pre.parentNode) pre.parentNode.removeChild(pre); }
  else {
    var t0 = Date.now(), lifted = false;
    var lift = function () {
      if (lifted) return; lifted = true;
      w.setTimeout(function () {
        root.classList.add('pre-out'); ready();
        try { w.sessionStorage.setItem('bt-pre', '1'); } catch (e) {}
        w.setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 1200);
      }, Math.max(0, 1150 - (Date.now() - t0)));
    };
    if (d.readyState === 'complete') lift(); else w.addEventListener('load', lift);
    w.setTimeout(lift, 2800);
  }

  /* ---------- rolagem suave (só no computador) ---------- */
  var lenis = null;
  if (w.Lenis && fine && !reduce && !EDIT) {
    try {
      lenis = new w.Lenis({ duration: 1.1, smoothWheel: true });
      var raf = function (t) { lenis.raf(t); w.requestAnimationFrame(raf); };
      w.requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  function scrollToEl(t) {
    if (lenis) lenis.scrollTo(t, { offset: 0, duration: 1.5 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- motor de animações ligadas à rolagem (com amortecimento opcional) ---------- */
  var scrubs = [], ticking = false, easing = false;
  /* modos: 'view' 0 quando o topo entra por baixo, 1 quando o fim sai por cima · 'pin' para seções com sticky · 'top' 0 no topo */
  function scrub(el, fn, mode, ease) { if (el) scrubs.push({ el: el, fn: fn, mode: mode || 'view', last: -1, cur: -1, ease: reduce ? 0 : (ease || 0) }); }
  function measure() {
    var vh = w.innerHeight;
    for (var i = 0; i < scrubs.length; i++) {
      var s = scrubs[i], r = s.el.getBoundingClientRect(), p;
      if (s.mode === 'pin') p = -r.top / Math.max(1, r.height - vh);
      else if (s.mode === 'top') p = -r.top / Math.max(1, r.height);
      else p = (vh - r.top) / (vh + r.height);
      s.t = clamp(p, 0, 1); s.r = r; s.vh = vh;
    }
  }
  function apply() {
    var more = false;
    for (var i = 0; i < scrubs.length; i++) {
      var s = scrubs[i]; if (s.t === undefined) continue;
      if (!s.ease) { if (s.t !== s.last) { s.last = s.t; s.fn(s.t, s.r, s.vh); } continue; }
      if (s.cur < 0) s.cur = s.t;
      var df = s.t - s.cur;
      if (Math.abs(df) < 0.0004) s.cur = s.t; else { s.cur += df * s.ease; more = true; }
      if (s.cur !== s.last) { s.last = s.cur; s.fn(s.cur, s.r, s.vh); }
    }
    return more;
  }
  function loop() { if (apply()) w.requestAnimationFrame(loop); else easing = false; }
  function run() { ticking = false; reveal(); measure(); if (apply() && !easing) { easing = true; w.requestAnimationFrame(loop); } }
  function request() { if (!ticking) { ticking = true; w.requestAnimationFrame(run); } }

  /* ---------- entradas ao rolar (por posição) ---------- */
  var pending = $$('.rv, .rv-img, .day, .band, .steps, .fact');
  function countUp(el) {
    var b = $('b', el); if (!b || !b.firstChild || b.firstChild.nodeType !== 3) return;
    var txt = b.firstChild.nodeValue.trim(); if (!/^\d+$/.test(txt)) return;
    var n = parseInt(txt, 10), t0 = null, node = b.firstChild;
    var step = function (ts) { if (!t0) t0 = ts; var k = clamp((ts - t0) / 1300, 0, 1); node.nodeValue = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) w.requestAnimationFrame(step); };
    node.nodeValue = '0'; w.requestAnimationFrame(step);
  }
  function reveal() {
    if (!pending.length) return;
    var vh = w.innerHeight, keep = [];
    for (var i = 0; i < pending.length; i++) {
      var el = pending[i], r = el.getBoundingClientRect();
      if (r.width + r.height > 0 && r.top < vh * 0.9) { el.classList.add('in'); if (!reduce && !EDIT && el.classList.contains('fact')) countUp(el); } else keep.push(el);
    }
    pending = keep;
  }
  if (reduce) { pending.forEach(function (el) { el.classList.add('in'); }); pending = []; }

  /* ---------- cabeçalho, barra de progresso ---------- */
  var hd = $('#hd'), prog = $('.prog i'), lastY = 0, menuOpen = false, wa = $('#wa'), darks = $$('.rota-stage, .helix'), h3p = $('.h3-panel'), waSobe = 0;
  function header() {
    var y = w.scrollY || w.pageYOffset;
    hd.classList.toggle('is-solid', y > 48);
    var dk = false;
    for (var i = 0; i < darks.length; i++) { var dr = darks[i].getBoundingClientRect(); if (dr.top <= 34 && dr.bottom >= 34) { dk = true; break; } }
    hd.classList.toggle('is-dark', dk);
    if (wa && h3p) { /* na abertura da página inicial, o botão do WhatsApp fica acima da faixa azul, sem cobrir nada */
      var pr = h3p.getBoundingClientRect(), vh0 = w.innerHeight;
      var sobe = (pr.top < vh0 - 4 && pr.bottom > vh0 - 96) ? Math.round(vh0 - pr.top) : 0;
      if (sobe !== waSobe) { waSobe = sobe; wa.style.setProperty('--sobe', sobe + 'px'); }
    }
    if (prog) prog.style.transform = 'scaleX(' + clamp(y / Math.max(1, root.scrollHeight - w.innerHeight), 0, 1).toFixed(4) + ')';
    if (!menuOpen) {
      if (y > lastY + 4 && y > 560) hd.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 560) hd.classList.remove('is-hidden');
    }
    lastY = y;
  }
  w.addEventListener('scroll', function () { header(); request(); }, { passive: true });
  w.addEventListener('resize', function () { header(); request(); });

  /* ---------- menu do celular ---------- */
  var burger = $('.hd-burger'), menu = $('#menu');
  function setMenu(open) {
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    d.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) hd.classList.remove('is-hidden');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menuOpen); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (menuOpen) setMenu(false); closeWa(); } });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- âncoras internas ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href'); if (id.length < 2) return;
    a.addEventListener('click', function (e) {
      var t = $(id); if (!t) return;
      e.preventDefault();
      w.setTimeout(function () { scrollToEl(t); }, 60);
      if (id === '#contato' && w.history && w.history.replaceState) w.history.replaceState(null, '', id);
    });
  });

  /* ---------- texto que acende palavra por palavra ---------- */
  $$('.words').forEach(function (el) {
    if (reduce || EDIT) return;
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map(function (t) { return '<span class="w" aria-hidden="true">' + t + '</span>'; }).join(' ');
    var ws = $$('.w', el), shown = 0;
    scrub(el, function (p, r, vh) {
      var n = Math.round(clamp((vh * 0.86 - r.top) / (r.height + vh * 0.36), 0, 1) * ws.length);
      if (n === shown) return;
      for (var i = Math.min(n, shown); i < Math.max(n, shown); i++) ws[i].classList.toggle('on', i < n);
      shown = n;
    });
  });

  /* ---------- frases-chave: cada palavra gira em 3D ao entrar ---------- */
  if (!reduce && !EDIT) $$('.band .phrase').forEach(function (ph) {
    var k = 0;
    ph.setAttribute('aria-label', ph.textContent.replace(/\s+/g, ' ').trim());
    $$('span', ph).forEach(function (line) {
      line.setAttribute('aria-hidden', 'true');
      line.innerHTML = line.textContent.trim().split(/\s+/).map(function (t) { return '<span class="pw" style="--i:' + (k++) + '"><span>' + t + '</span></span>'; }).join(' ');
    });
  });

  /* ---------- parallax e deslocamentos ---------- */
  if (!reduce) {
    var ph = $('.phero');
    if (ph) {
      var pin = $('.phero-in', ph), pim = $('.hero-par img', ph);
      scrub(ph, function (p) {
        if (pin) { pin.style.transform = 'translate3d(0,' + (p * -40).toFixed(1) + 'px,0)'; pin.style.opacity = clamp(1 - p * 1.5, 0, 1).toFixed(3); }
        if (pim) pim.style.transform = 'scale(' + (1 + p * 0.14).toFixed(4) + ')';
      }, 'top', 0.2);
    }
    $$('.px').forEach(function (box) {
      var img = $('img', box); if (!img || img.hasAttribute('data-fixa')) return; /* data-fixa: retrato inteiro, sem corte nem movimento */
      scrub(box, function (p) { img.style.transform = 'translate3d(0,' + ((p - 0.5) * 13).toFixed(2) + '%,0)'; });
    });
    $$('.cta').forEach(function (c) {
      var bg = $('.cta-bg', c);
      scrub(c, function (p) { if (bg) bg.style.transform = 'translate3d(0,' + ((p - 0.5) * 12).toFixed(2) + '%,0) scale(' + (1.12 - p * 0.1).toFixed(4) + ')'; });
    });
    $$('.band').forEach(function (b) {
      var ls = $$('.phrase > span', b);
      if (ls.length < 2 || w.innerWidth < 821) return;
      scrub(b, function (p) {
        ls[0].style.transform = 'translate3d(' + ((0.5 - p) * 9).toFixed(2) + '%,0,0)';
        ls[1].style.transform = 'translate3d(' + ((p - 0.5) * 9).toFixed(2) + '%,0,0)';
      }, 'view', 0.14);
    });
    $$('.mq').forEach(function (m) {
      var inn = $('.mq-in', m);
      scrub(m, function (p) { inn.style.transform = 'translate3d(' + (-p * 34).toFixed(2) + '%,0,0)'; }, 'view', 0.12);
    });
    $$('.days').forEach(function (days) {
      var bar = $('.days-line i', days);
      scrub(days, function (p, r, vh) { if (bar) bar.style.transform = 'scaleY(' + clamp((vh * 0.62 - r.top) / r.height, 0, 1).toFixed(4) + ')'; });
    });
  } else { $$('.days-line i').forEach(function (b) { b.style.transform = 'none'; }); }

  /* ---------- início: fotos em tela cheia que se revezam ---------- */
  var hero = $('[data-hero3]');
  if (hero) {
    var slides = $$('.h3-par img', hero), dotsBox = $('.h3-dots', hero), line = $('.h3-line i', hero);
    var hi = 0, timer = null, onScreen = true, DUR = 3800, en = root.lang.indexOf('en') === 0;
    var need = function (im, cb) {
      var u = im.getAttribute('data-src');
      if (u) { im.removeAttribute('data-src'); im.src = u; }
      if (!cb) return;
      if (im.complete && im.naturalWidth) cb(); else { im.addEventListener('load', cb, { once: true }); im.addEventListener('error', cb, { once: true }); }
    };
    var go = function (i) {
      if (i === hi) { plan(); return; }
      w.clearTimeout(timer);
      need(slides[i], function () {
        slides[hi].classList.remove('is-on'); slides[i].classList.add('is-on'); hi = i; mark(); plan();
        need(slides[(i + 1) % slides.length]);
      });
    };
    var dotsEl = slides.map(function (im, i) {
      var b = d.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', (en ? 'Photo ' : 'Foto ') + (i + 1));
      b.textContent = (i < 9 ? '0' : '') + (i + 1);
      b.addEventListener('click', function () { go(i); });
      if (dotsBox && slides.length > 1) dotsBox.appendChild(b);
      return b;
    });
    var mark = function () { dotsEl.forEach(function (b, k) { b.classList.toggle('is-on', k === hi); }); };
    var plan = function () {
      w.clearTimeout(timer);
      var auto = !reduce && !EDIT && onScreen && !d.hidden && slides.length > 1;
      if (line) { line.style.animation = 'none'; void line.offsetWidth; line.style.animation = auto ? 'h3-fill ' + DUR + 'ms linear forwards' : 'none'; }
      if (auto) timer = w.setTimeout(function () { go((hi + 1) % slides.length); }, DUR);
    };
    mark();
    w.setTimeout(function () { if (slides[1]) need(slides[1]); plan(); }, 900);
    d.addEventListener('visibilitychange', plan);
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v !== onScreen) { onScreen = v; plan(); } }, { threshold: 0.25 }).observe(hero);
    if (!reduce && !EDIT) {
      var par = $('.h3-par', hero);
      scrub(hero, function (p) { par.style.setProperty('--sy', p.toFixed(4)); }, 'top', 0.2);
      if (fine) {
        var mx = 0, my = 0, cx = 0, cy = 0, moving = false;
        var tiltLoop = function () {
          cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
          par.style.setProperty('--mx', cx.toFixed(4)); par.style.setProperty('--my', cy.toFixed(4));
          if (Math.abs(mx - cx) + Math.abs(my - cy) > 0.002) w.requestAnimationFrame(tiltLoop); else moving = false;
        };
        hero.addEventListener('pointermove', function (ev) {
          mx = ev.clientX / w.innerWidth - 0.5; my = ev.clientY / w.innerHeight - 0.5;
          if (!moving) { moving = true; w.requestAnimationFrame(tiltLoop); }
        });
      }
    }
  }

  /* ---------- as rotas: mini-mapa 2D + sobrevoo 3D ---------- */
  $$('[data-rota]').forEach(function (sec) {
    var stage = $('.rota-stage', sec), segs = $$('.rota-line', sec), bike = $('.rota-bike', sec);
    var dots = $$('.rota-dot', sec), stops = $$('.rota-stop', sec), bar = $('.rota-bar i', sec);
    if (!stage || !segs.length) return;
    var lens = segs.map(function (p) { return p.getTotalLength(); });
    var total = lens.reduce(function (a, b) { return a + b; }, 0);
    var cum = [0]; lens.forEach(function (l, i) { cum.push(cum[i] + l); });
    var n = segs.length, current = -2, lab = 0, gl = null, glState = 0, visible = false, lastP = 0;
    /* onde cada parada fica ao longo da rota (-1 = ponto fora da rota, só aparece na vista do alto) */
    var at = stops.map(function (st) {
      var sg = st.getAttribute('data-seg'); if (sg === null) return -1;
      sg = parseInt(sg, 10); return cum[sg] + lens[sg] * (parseFloat(st.getAttribute('data-f')) || 0);
    });
    var extra = -1; at.forEach(function (v, i) { if (v < 0 && extra < 0) extra = i; });
    function setStop(i) {
      if (i === current) return; current = i;
      stops.forEach(function (st, k) { st.classList.toggle('is-on', k === i); });
      lab = parseInt(stops[i].getAttribute('data-lab'), 10) || 0;
    }
    function draw(p) {
      lastP = p;
      /* 0–5% respiro · 5–85% viagem · 87–97% a câmera sobe para ver a rota inteira */
      var q = clamp((p - 0.05) / 0.8, 0, 1), f = smooth(0.87, 0.97, p), L = q * total, i;
      for (i = 0; i < n; i++) segs[i].style.strokeDashoffset = (lens[i] - clamp(L - cum[i], 0, lens[i])).toFixed(1);
      var si = 0; while (si < n - 1 && L > cum[si + 1]) si++;
      var pt = segs[si].getPointAtLength(clamp(L - cum[si], 0, lens[si]));
      if (bike) { bike.setAttribute('cx', pt.x.toFixed(1)); bike.setAttribute('cy', pt.y.toFixed(1)); }
      var dk = 0; for (i = 1; i <= n; i++) if (L >= cum[i] - 1) dk = i;
      for (i = 0; i < dots.length; i++) { dots[i].classList.toggle('is-on', i <= dk); dots[i].classList.toggle('is-now', i === dk); }
      var idx = 0; for (i = 0; i < at.length; i++) if (at[i] >= 0 && L >= at[i] - 2) idx = i;
      if (p > 0.93 && extra >= 0) idx = extra;
      setStop(idx);
      if (bar) bar.style.transform = 'scaleX(' + q.toFixed(4) + ')';
      sec.classList.toggle('is-over', f > 0.5);
      if (gl) gl.set(q, f, lab);
    }
    if (reduce) { sec.classList.add('rota-flat'); return; } /* no modo edição o sobrevoo continua vivo: edita-se a parada que está na tela */
    segs.forEach(function (p, i) { p.style.strokeDasharray = lens[i] + ' ' + (lens[i] + 4); p.style.strokeDashoffset = lens[i]; });
    sec.classList.add('rota-live');
    function load3d() {
      if (glState) return; glState = 1;
      var nome = {}; stops.forEach(function (st) { nome[st.getAttribute('data-lab')] = $('h3', st).textContent; });
      var info = dots.map(function (g, i) {
        var c = $('circle', g);
        return { x: parseFloat(c.getAttribute('cx')), y: parseFloat(c.getAttribute('cy')), name: nome[i] || $('text', g).textContent, t: g.getAttribute('data-t') || 'm', torre: g.hasAttribute('data-torre') };
      });
      var minors = [];
      stops.forEach(function (st) {
        var sg = st.getAttribute('data-seg'), ff = parseFloat(st.getAttribute('data-f'));
        if (sg !== null && ff > 0 && ff < 1) minors.push({ seg: parseInt(sg, 10), f: ff, name: $('h3', st).textContent });
      });
      var sides = $$('.rota-side', sec).map(function (g, i) {
        return { x: parseFloat(g.getAttribute('data-x')), y: parseFloat(g.getAttribute('data-y')), name: nome[info.length + minors.length + i] || $('text', g).textContent, kind: g.getAttribute('data-kind') || 'vila' };
      });
      import(JSDIR + 'rota3d.js' + VER).then(function (m) {
        gl = m.mount({ canvas: $('.rota-gl', sec), labels: $('.rota-labels', sec), paths: segs, stops: info, minors: minors, sides: sides,
          relevo: sec.getAttribute('data-relevo') || 'oeste', floresta: sec.hasAttribute('data-floresta'), tema: sec.getAttribute('data-tema') || '',
          photos: $$('.rota-photo img', sec).map(function (im) { return im.getAttribute('data-src'); }) });
        glState = 2; sec.classList.add('rota-3d'); gl.active(visible); gl.set(clamp((lastP - 0.05) / 0.8, 0, 1), smooth(0.87, 0.97, lastP), lab);
      }).catch(function (err) { glState = -1; sec.classList.add('rota-flat'); if (w.console) w.console.warn('Sobrevoo 3D indisponível:', err); });
    }
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting) load3d(); }, { rootMargin: '140% 0px' }).observe(stage);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (gl) gl.active(visible); }, { rootMargin: '8% 0px' }).observe(stage);
    } else { visible = true; load3d(); }
    scrub(stage, draw, 'pin');
    draw(0);
  });

  /* ---------- galeria: hélice de fotos que gira com a rolagem ---------- */
  $$('[data-helix]').forEach(function (hx) {
    var spin = $('.helix-spin', hx), cards = $$('.hx', hx), n = cards.length, word = $('.helix-word', hx), frente = -1;
    if (!n) return;
    if (reduce) { hx.classList.add('is-static'); return; }
    hx.classList.add('is-live');
    cards.forEach(function (c, i) { c.style.setProperty('--i', i); });
    scrub(hx, function (p) {
      var a = p * (n - 1), fr = Math.round(a);
      if (fr !== frente) { if (cards[frente]) cards[frente].classList.remove('is-front'); frente = fr; if (cards[fr]) cards[fr].classList.add('is-front'); } /* o painel põe o "Trocar foto" só na foto da frente */
      spin.style.setProperty('--a', a.toFixed(4));
      for (var i = 0; i < n; i++) {
        var dd = Math.abs(i - a), vis = dd <= 3.4;
        if (cards[i]._v !== vis) { cards[i]._v = vis; cards[i].style.visibility = vis ? 'visible' : 'hidden'; }
        if (vis) cards[i].style.setProperty('--dim', clamp((dd - 0.25) * 0.3, 0, 0.82).toFixed(2));
      }
      if (word) word.style.transform = 'translate3d(' + ((0.5 - p) * 26).toFixed(2) + '%,0,0)';
      if (EDIT && w.BT.aoGirar) w.BT.aoGirar(); /* painel: os botões da foto acompanham o giro */
    }, 'pin', 0.13);
  });

  /* ---------- inclinação 3D com brilho (cartões e retratos) ---------- */
  if (fine && !reduce && !EDIT) {
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointerenter', function () { card.classList.add('is-tilting'); });
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg'); card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () { card.classList.remove('is-tilting'); card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
    });

    /* foto que acompanha o cursor nos diferenciais */
    var peek = $('#peek');
    if (peek) {
      var pimg = $('img', peek), px = 0, py = 0, tx = 0, ty = 0, on = false, vx = 0;
      var follow = function () {
        var ox = px; px += (tx - px) * 0.14; py += (ty - py) * 0.14; vx += ((px - ox) - vx) * 0.2;
        peek.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + clamp(vx * 0.5, -9, 9).toFixed(2) + 'deg)';
        if (on || Math.abs(tx - px) + Math.abs(ty - py) > 0.5) w.requestAnimationFrame(follow);
      };
      $$('.list-row[data-img]').forEach(function (row) {
        row.addEventListener('pointerenter', function (e) {
          pimg.src = row.getAttribute('data-img'); tx = e.clientX; ty = e.clientY;
          if (!on) { px = tx; py = ty; on = true; w.requestAnimationFrame(follow); }
          peek.classList.add('is-on');
        });
        row.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
        row.addEventListener('pointerleave', function () { on = false; peek.classList.remove('is-on'); });
      });
    }

    /* cursor: anel dourado que acompanha e cresce nos links */
    var cur = $('#cur');
    if (cur) {
      var kx = -100, ky = -100, qx = -100, qy = -100, alive = false;
      var cl = function () {
        qx += (kx - qx) * 0.2; qy += (ky - qy) * 0.2;
        cur.style.transform = 'translate3d(' + qx.toFixed(1) + 'px,' + qy.toFixed(1) + 'px,0)';
        w.requestAnimationFrame(cl);
      };
      d.addEventListener('pointermove', function (e) {
        kx = e.clientX; ky = e.clientY;
        if (!alive) { alive = true; qx = kx; qy = ky; root.classList.add('has-cur'); w.requestAnimationFrame(cl); }
        var t = e.target && e.target.closest ? e.target.closest('a,button,summary,.hx,label,input,textarea') : null;
        cur.classList.toggle('is-link', !!t);
        cur.classList.toggle('is-view', !!(t && t.closest('.tour,.hx,.dep')));
      }, { passive: true });
      d.addEventListener('pointerleave', function () { cur.classList.add('is-out'); });
      d.addEventListener('pointerenter', function () { cur.classList.remove('is-out'); });
    }
  }

  /* ---------- WhatsApp flutuante: link direto, sempre visível (só sai da frente com o menu aberto) ---------- */

  /* ---------- carrossel de fotos ---------- */
  $$('[data-car]').forEach(function (car) {
    var track = $('.car-track', car), prev = $('.car-prev', car), next = $('.car-next', car), items = $$('.car-item', car);
    if (!track || items.length < 2) return;
    var pausa = 0, naTela = false, parou = false;
    function borda() { return parseFloat(w.getComputedStyle(track).paddingLeft) || 0; }
    function fim() { return track.scrollWidth - track.clientWidth; }
    function estado() {
      var x = track.scrollLeft;
      if (prev) prev.disabled = x < 4;
      if (next) next.disabled = x > fim() - 4;
      if (EDIT && w.BT.aoGirar) w.BT.aoGirar(); /* painel: os botões da foto acompanham */
    }
    function vai(dir, volta) {
      var x = track.scrollLeft, b = borda(), alvo = null, i;
      if (dir > 0) {
        if (x > fim() - 4) { if (!volta) return; alvo = 0; }
        else for (i = 0; i < items.length; i++) if (items[i].offsetLeft - b > x + 8) { alvo = items[i].offsetLeft - b; break; }
        if (alvo === null) alvo = fim();
      } else {
        alvo = 0;
        for (i = items.length - 1; i >= 0; i--) if (items[i].offsetLeft - b < x - 8) { alvo = items[i].offsetLeft - b; break; }
      }
      track.scrollTo({ left: Math.min(alvo, fim()), behavior: reduce ? 'auto' : 'smooth' });
    }
    function quieto() { parou = true; } /* quem mexe no carrossel passa a mandar nele: ele não anda mais sozinho */
    if (prev) prev.addEventListener('click', function () { quieto(12000); vai(-1); });
    if (next) next.addEventListener('click', function () { quieto(12000); vai(1); });
    track.addEventListener('scroll', estado, { passive: true });
    /* gesto de lado no trackpad: a rolagem suave da página não entra no meio */
    track.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.stopPropagation(); quieto(9000); } }, { passive: true });
    ['pointerdown', 'touchstart', 'keydown', 'focusin'].forEach(function (ev) { car.addEventListener(ev, function () { quieto(9000); }, { passive: true }); });
    car.addEventListener('mouseenter', function () { pausa = Infinity; });
    car.addEventListener('mouseleave', function () { pausa = Date.now() + 2500; });
    w.addEventListener('resize', estado);
    estado();
    if (!reduce && !EDIT && 'IntersectionObserver' in w) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { naTela = e.isIntersecting; }); }, { threshold: 0.35 }).observe(track);
      w.setInterval(function () { if (naTela && !parou && !d.hidden && Date.now() > pausa) vai(1, true); }, 4200);
    }
  });

  /* ---------- formulário: a mensagem vai direto para o e-mail da Bike & Terroir (função bt-contato).
     Se o envio direto falhar, abre o aplicativo de e-mail do visitante com a mensagem pronta. ---------- */
  var form = $('#form-contato');
  if (form) {
    var aberto = Date.now(), enviando = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (enviando) return;
      var f = form.elements, note = $('.form-note', form), bt = $('button[type=submit]', form);
      var nome = (f.nome.value + ' ' + f.sobrenome.value).trim(), email = f.email.value.trim(), msg = f.mensagem.value.trim();
      var emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);
      if (!f.nome.value.trim() || !emailOk || !msg) {
        note.textContent = note.getAttribute('data-err'); note.classList.add('err');
        (!f.nome.value.trim() ? f.nome : !emailOk ? f.email : f.mensagem).focus();
        return;
      }
      var en = root.lang.indexOf('en') === 0, rotulo = bt.textContent;
      function porEmail() { /* caminho reserva: o e-mail do próprio visitante */
        var assunto = f.assunto.value.trim() || (en ? 'Contact from the Bike & Terroir website' : 'Contato pelo site da Bike & Terroir');
        var lines = [msg, '', nome, email, en ? '(sent from the Bike & Terroir website)' : '(enviado pelo site da Bike & Terroir)'];
        var a = d.createElement('a');
        a.href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(lines.join('\n'));
        a.click();
        note.textContent = note.getAttribute('data-falha'); note.classList.remove('err');
      }
      function fim() { enviando = false; bt.disabled = false; bt.textContent = rotulo; }
      var api = form.getAttribute('data-api');
      if (!api || !w.fetch) { porEmail(); return; }
      enviando = true; bt.disabled = true; bt.textContent = note.getAttribute('data-env'); note.textContent = ''; note.classList.remove('err');
      w.fetch(api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        nome: f.nome.value.trim(), sobrenome: f.sobrenome.value.trim(), email: email, assunto: f.assunto.value.trim(), mensagem: msg,
        idioma: en ? 'en' : 'pt', site: f.site ? f.site.value : '', t: Date.now() - aberto }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error('envio'); }); })
        .then(function () { fim(); form.reset(); aberto = Date.now(); note.textContent = note.getAttribute('data-ok'); })
        .catch(function () { fim(); porEmail(); });
    });
  }

  header(); run();
  w.addEventListener('load', function () { run(); header(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(header);
  if (h3p && 'ResizeObserver' in w) new ResizeObserver(header).observe(h3p); /* a faixa da abertura muda de altura: o botão do WhatsApp acompanha */
  }
})();
