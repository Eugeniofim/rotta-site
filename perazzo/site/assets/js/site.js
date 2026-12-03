/* Perazzo Paris — movimento do site.
   Portas que se abrem (abertura), leque de fotos, serviços em profundidade, rota 3D (map3d.js,
   carregado só perto da seção), odômetro 1997 → hoje, entradas em 3D e formulário que abre o WhatsApp/e-mail. */
(function (w, d) {
  'use strict';
  var html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = w.gsap, ST = w.ScrollTrigger;
  if (!G || !ST) RM = true; // sem a biblioteca: tudo estático e legível
  if (RM) html.classList.add('rm');
  if (G && ST) G.registerPlugin(ST);

  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var isMobile = function () { return w.innerWidth <= 760; };
  // posição com "paradas": segura em cada etapa e anda entre elas
  function plateau(u, n) {
    u = clamp(u, 0, n - 1); var i = Math.min(Math.floor(u), n - 2); var f = u - i;
    return { i: i, f: sstep(.28, .72, f), v: i + sstep(.28, .72, f) };
  }

  /* ---------- rolagem suave ---------- */
  var lenis = null;
  if (!RM && w.Lenis) {
    try {
      lenis = new w.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: 1, prevent: () => false });
      lenis.on('scroll', ST.update);
      G.ticker.add(function (t) { lenis.raf(t * 1000); });
      G.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; }
  }
  function goTo(target) {
    var el = typeof target === 'string' ? $(target) : target; if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'inicio' ? 0 : -60, duration: 1.6 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2 || !$(id)) return;
      e.preventDefault(); closeMenu(); goTo(id);
      if (id === '#conteudo') $(id).focus && $(id).setAttribute('tabindex', '-1');
    });
  });

  /* ---------- menu ---------- */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); }
  menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- topo e botão flutuante ---------- */
  var top = $('#top'), wa = $('.wa-float'), inRoute = false;
  function onScrollUI() {
    var y = w.scrollY || w.pageYOffset, h = w.innerHeight;
    top.classList.toggle('solid', y > h * (RM ? .4 : 1.2));
    wa.classList.toggle('hide', y < h * (RM ? .6 : 1.6) || inRoute);
  }
  w.addEventListener('scroll', onScrollUI, { passive: true }); onScrollUI();

  /* ---------- formulário: monta a mensagem e abre WhatsApp ou e-mail ---------- */
  var form = $('#ctForm'), err = $('#formErr');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.value) || 'wa', f = form.elements;
    var v = function (n) { return (f[n].value || '').trim(); };
    if (!v('nome')) { err.textContent = 'Escreva o seu nome para continuarmos.'; f.nome.focus(); return; }
    if (via === 'mail' && !v('email') && !v('telefone')) { err.textContent = 'Deixe um e-mail ou telefone para a nossa resposta.'; f.email.focus(); return; }
    err.textContent = '';
    var dt = function (s) { if (!s) return ''; var p = s.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; };
    var linhas = ['Olá, Perazzo! Gostaria de planejar minha viagem.', '',
      'Nome: ' + v('nome') + (v('sobrenome') ? ' ' + v('sobrenome') : '')];
    if (v('email')) linhas.push('E-mail: ' + v('email'));
    if (v('telefone')) linhas.push('Telefone: ' + v('telefone'));
    if (v('chegada') || v('saida')) linhas.push('Datas: ' + (dt(v('chegada')) || '?') + ' a ' + (dt(v('saida')) || '?'));
    if (v('hospedagem')) linhas.push('Hospedagem: ' + v('hospedagem'));
    if (v('necessidade')) linhas.push('Necessidade: ' + v('necessidade'));
    if (v('mensagem')) { linhas.push(''); linhas.push(v('mensagem')); }
    var txt = linhas.join('\n');
    if (via === 'mail') w.location.href = 'mailto:reservas@perazzoparis.com?subject=' + encodeURIComponent('Pedido de cotação – Experiência Perazzo') + '&body=' + encodeURIComponent(txt);
    else w.open('https://wa.me/33660772020?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });

  /* ---------- conversa de exemplo dos agentes ---------- */
  var demo = $('.ag-demo');
  if ('IntersectionObserver' in w && !RM) {
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { demo.classList.add('play'); o.disconnect(); } }, { threshold: .35 }).observe(demo);
  } else demo.classList.add('play');

  /* ---------- odômetro: monta os tambores ---------- */
  var drums = $$('.drum').map(function (dr) {
    var cyl = d.createElement('div'); cyl.className = 'cyl';
    for (var i = 0; i < 10; i++) {
      var f = d.createElement('span'); f.className = 'face'; f.textContent = i;
      f.style.transform = 'rotateX(' + (-i * 36) + 'deg) translateZ(1.539em)'; cyl.appendChild(f);
    }
    dr.appendChild(cyl); return { el: cyl, place: +dr.getAttribute('data-place') };
  });
  function setOdo(v) {
    drums.forEach(function (dr) {
      var p = dr.place, pos;
      if (p === 1) pos = v % 10;
      else { var dgt = Math.floor(v / p) % 10, r = v % p; pos = dgt + (r > p - 1 ? r - (p - 1) : 0); }
      dr.el.style.transform = 'translateZ(-1.539em) rotateX(' + (pos * 36) + 'deg)';
    });
  }
  setOdo(1997);

  if (RM) { $$('.ht')[0].classList.add('on'); $$('.stop')[0].classList.add('on'); $('.rota').classList.add('flat'); return; }

  /* =====================================================================
     A partir daqui, só com movimento
     ===================================================================== */

  /* ---------- 1. abertura: as portas do carro se abrem para Paris ---------- */
  var hero = $('.hero'), stage = $('.hero-stage'), heroP = 0;
  hero.classList.add('intro');
  function setHero(p) {
    heroP = p;
    var o = easeIO(clamp(p / .52, 0, 1));
    stage.style.setProperty('--open', (o * 86).toFixed(2));
    stage.style.setProperty('--bgS', (1.32 - .32 * easeIO(clamp(p / .7, 0, 1))).toFixed(4));
    stage.style.setProperty('--seamO', (1 - clamp(p / .06, 0, 1)).toFixed(3));
    stage.style.setProperty('--capO', (1 - clamp(p / .1, 0, 1)).toFixed(3));
    stage.style.setProperty('--sheen', (-40 + o * 160).toFixed(1) + '%');
    var po = sstep(.48, .72, p);
    stage.style.setProperty('--panelO', po.toFixed(3));
    stage.style.setProperty('--panelV', po > .01 ? 'visible' : 'hidden');
  }
  setHero(0);
  ST.create({ trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { setHero(s.progress); } });
  // portas reagem ao mouse antes de abrir (reflexo e leve inclinação)
  if (w.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mousemove', function (e) {
      if (heroP > .08) return;
      var x = e.clientX / w.innerWidth, y = e.clientY / w.innerHeight;
      G.to(stage, { '--tiltX': ((.5 - y) * 2.4).toFixed(2) + 'deg', '--glint': ((x - .5) * 60).toFixed(1) + '%', duration: 1.2, ease: 'power3.out', overwrite: true });
    });
  }

  /* ---------- títulos que sobem palavra por palavra ---------- */
  $$('.split-words').forEach(function (h) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(t)); return; }
            var o = d.createElement('span'); o.className = 'w'; var i = d.createElement('span'); i.textContent = t; o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(h);
    G.from($$('.w > span', h), { yPercent: 110, rotateX: -40, duration: 1.3, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  ST.batch('.reveal', { start: 'top 88%', onEnter: function (els) { G.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: .12 }); } });

  /* ---------- 2. leque de fotos em 3D ---------- */
  var fanCards = $$('.fan-card');
  ST.create({ trigger: '.fan', start: 'top 90%', end: 'bottom 35%', scrub: true, onUpdate: function (s) {
    var p = easeIO(clamp(s.progress * 1.35, 0, 1)).toFixed(4);
    fanCards.forEach(function (c) { c.style.setProperty('--p', p); });
  } });

  var mm = G.matchMedia();

  /* ---------- 3. serviços em profundidade (computador) ---------- */
  mm.add('(min-width: 761px)', function () {
    var cards = $$('.svc'), dots = $$('.svc-dots li'), road = $('.svc-road'), n = cards.length, GAP = 1500;
    function place(p) {
      var u = clamp((p - .04) / .9, 0, 1) * (n - 1), pl = plateau(u, n), cam = pl.v, act = Math.round(cam);
      cards.forEach(function (c, k) {
        var dd = k - cam, side = k % 2 ? 1 : -1;
        var z = -dd * GAP, x = dd > 0 ? dd * side * 16 : dd * side * -6, r = dd > 0 ? dd * side * -14 : 0, y = dd > 0 ? dd * 40 : 0;
        var op = dd >= 0 ? clamp(1 - dd * .42, 0, 1) : clamp(1 + dd * 2.6, 0, 1);
        c.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(2) + 'vw,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + r.toFixed(2) + 'deg)';
        c.style.opacity = op.toFixed(3);
        c.style.visibility = op < .01 ? 'hidden' : 'visible';
        c.style.zIndex = String(100 - Math.round(Math.abs(dd) * 10));
        c.style.pointerEvents = Math.abs(dd) < .3 ? 'auto' : 'none';
      });
      dots.forEach(function (dt, k) { dt.classList.toggle('on', k === act); });
      road.style.setProperty('--road', (cam * 960).toFixed(1) + 'px');
    }
    place(0);
    var st = ST.create({ trigger: '.svc-pin', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { place(s.progress); } });
    return function () { st.kill(); cards.forEach(function (c) { c.style.cssText = ''; }); };
  });
  /* serviços no celular: cartões sobem girando em 3D */
  mm.add('(max-width: 760px)', function () {
    $$('.svc').forEach(function (c) {
      G.fromTo(c, { rotateX: 30, y: 50, opacity: .15, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 105%', end: 'top 70%', scrub: true } });
    });
  });

  /* ---------- 4. frota: o interior se aproxima ---------- */
  var fimg = $('.frota-media');
  ST.create({ trigger: '.frota', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { fimg.style.setProperty('--fz', (1.22 - .22 * s.progress).toFixed(4)); } });

  /* ---------- 5. rota 3D ---------- */
  var rota = $('.rota'), stops = $$('.stop'), rStage = $('.rota-stage'), gl = null, rp = 0, loading = false;
  // nome no mapa; HIDE_OV: some na visão geral (perto demais de outra parada); HIDE_NR: some quando não é a parada da vez
  var NAMES = ['Paris', 'Versalhes', 'Chartres', 'Giverny', 'Étretat · Rouen', 'Honfleur', 'Lisieux', 'Normandia', 'Mont-Saint-Michel', 'Vale do Loire', 'Borgonha', 'Alsácia', 'Champagne', 'Bélgica', 'Países Baixos'];
  var HIDE_OV = { 1: 1, 3: 1, 5: 1, 6: 1 }, HIDE_NR = { 1: 1, 5: 1 };
  var NS = NAMES.length;
  function routeState(p) {
    var u = clamp((p - .02) / .86, 0, 1) * (NS - 1), pl = plateau(u, NS), ov = sstep(.885, .965, p);
    return { s: pl.v, ov: ov, card: ov > .5 ? NS : Math.round(pl.v) };
  }
  function updRoute(p) {
    rp = p; var r = routeState(p);
    stops.forEach(function (c, k) { c.classList.toggle('on', k === r.card); });
    rStage.style.setProperty('--rp', p.toFixed(4));
    if (gl) gl.update(r.s, r.ov, r.card);
  }
  function flat() { rota.classList.add('flat'); stops.forEach(function (c) { c.classList.add('on'); }); ST.refresh(); }
  function webglOk() { try { var c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function load3d() {
    if (loading) return; loading = true;
    if (!webglOk()) { flat(); return; }
    import('./map3d.js?v=20261201a').then(function (m) {
      gl = m.mount({ canvas: $('.rota-canvas'), labels: $('.rota-labels'), stops: stops.slice(0, NS).map(function (c, k) { return { lon: +c.dataset.lon, lat: +c.dataset.lat, name: NAMES[k], hideOv: !!HIDE_OV[k], hideNear: !!HIDE_NR[k] }; }), mobile: isMobile() });
      updRoute(rp); gl.active(inRoute || visible);
    }).catch(function () { flat(); });
  }
  var visible = false;
  updRoute(0);
  ST.create({ trigger: '.rota-pin', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { updRoute(s.progress); }, onToggle: function (s) { inRoute = s.isActive; onScrollUI(); } });
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) load3d(); }, { rootMargin: '150% 0px' }).observe(rStage);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (gl) gl.active(visible); }, { rootMargin: '10% 0px' }).observe(rStage);
  } else load3d();

  /* ---------- 5b. passeios: galeria em arco 3D que corre com a rolagem ---------- */
  var arc = $('.arc'), arcTrack = $('.arc-track'), arcCards = $$('.arc-card');
  function arcBend() {
    var mid = w.innerWidth / 2;
    arcCards.forEach(function (c) {
      var r = c.getBoundingClientRect(), dx = clamp((r.left + r.width / 2 - mid) / mid, -1.6, 1.6); // -1 .. 1 na tela
      c.style.setProperty('--ry', (dx * -26).toFixed(2) + 'deg');
      c.style.setProperty('--tz', (-Math.abs(dx) * 140).toFixed(1) + 'px');
      c.style.setProperty('--dim', (1 - Math.min(Math.abs(dx), 1) * .35).toFixed(3));
    });
  }
  mm.add('(min-width: 761px)', function () {
    var st = ST.create({ trigger: arc, start: 'top bottom', end: 'bottom top', onUpdate: function (s) {
      var span = Math.max(0, arcTrack.scrollWidth - w.innerWidth);
      arcTrack.style.transform = 'translate3d(' + (-(s.progress * 1.25 - .12) * span).toFixed(1) + 'px,0,0)';
      arcBend();
    } });
    return function () { st.kill(); arcTrack.style.transform = ''; };
  });
  mm.add('(max-width: 760px)', function () { // no celular a galeria rola com o dedo e curva do mesmo jeito
    var on = function () { arcBend(); };
    arc.addEventListener('scroll', on, { passive: true }); arcBend();
    return function () { arc.removeEventListener('scroll', on); };
  });
  G.from('.tour-list li', { x: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: '.tours', start: 'top 80%' } });
  /* restaurantes e espetáculos: cartões abrem como cardápios */
  G.from('.show', { rotateY: -70, x: -40, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .14, transformOrigin: '0% 50%', scrollTrigger: { trigger: '.shows', start: 'top 82%' } });
  var nbg = $('.noites-bg img');
  ST.create({ trigger: '.noites', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { nbg.style.setProperty('--ny', ((s.progress - .5) * 12).toFixed(2) + '%'); } });

  /* ---------- 6. história: odômetro de 1997 a 2024 ---------- */
  var YEARS = [1997, 2005, 2010, 2012, 2024], hts = $$('.ht'), hstage = $('.hist-stage');
  function setHist(p) {
    var u = clamp((p - .04) / .88, 0, 1) * (YEARS.length - 1), pl = plateau(u, YEARS.length);
    var v = YEARS[pl.i] + (YEARS[pl.i + 1] - YEARS[pl.i]) * pl.f;
    setOdo(v);
    var act = pl.f < .5 ? pl.i : pl.i + 1;
    hts.forEach(function (h, k) { h.classList.toggle('on', k === act); });
    hstage.style.setProperty('--hp', (pl.v / (YEARS.length - 1)).toFixed(4));
  }
  setHist(0);
  ST.create({ trigger: '.hist-pin', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { setHist(s.progress); } });

  /* ---------- 7. família: retratos entram girando, números contam ---------- */
  G.from('.retrato', { rotateY: 38, z: -160, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .14, scrollTrigger: { trigger: '.trio', start: 'top 82%' } });
  G.from('.fam-photo', { rotateY: -18, rotateX: 6, scale: .92, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.fam-photo', start: 'top 85%' } });
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count'), start = end > 1000 ? 1900 : 0, o = { v: start };
    G.to(o, { v: end, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: function () { el.textContent = Math.round(o.v); } });
  });
  // inclinação ao passar o mouse
  if (w.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg) translateZ(10px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- 8. compromissos: cartões viram para a frente ---------- */
  G.from('.vow', { rotateX: -24, y: 70, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .12, transformOrigin: '50% 0%', scrollTrigger: { trigger: '.vows', start: 'top 82%' } });
  /* como reservar: os passos sobem em sequência, como degraus */
  G.from('.step', { rotateX: -55, y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .14, transformOrigin: '50% 0%', scrollTrigger: { trigger: '.steps', start: 'top 82%' } });
  G.from('.good article', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.good', start: 'top 86%' } });
  G.from('.faq-list details', { x: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
  G.from('.ag-demo', { rotateY: -40, x: 80, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.agentes', start: 'top 70%' } });
  G.from('.ct-panel', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: '.ct-grid', start: 'top 85%' } });

  /* ---------- 11. contato: foto do Louvre em paralaxe ---------- */
  var cbg = $('.contato-bg img');
  ST.create({ trigger: '.contato', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { cbg.style.setProperty('--cy', ((s.progress - .5) * 10).toFixed(2) + '%'); } });

  w.addEventListener('load', function () { ST.refresh(); });
})(window, document);
