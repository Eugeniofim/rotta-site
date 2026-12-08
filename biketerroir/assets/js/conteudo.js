/* Bike & Terroir — conteúdo editável pelo painel.
   Os textos, fotos e contatos que a equipe troca no painel ficam num arquivo só (conteudo.json, guardado no
   Supabase Storage). Este script roda antes do site.js: descobre os blocos editáveis da página, dá a cada um
   uma chave estável e aplica por cima o que estiver no arquivo. Visitante nunca baixa o painel.js. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var SB = 'https://uopfqlogjzuqpabptxkb.supabase.co', KEY = 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2', BUCKET = 'biketerroir';
  var PUB = SB + '/storage/v1/object/public/' + BUCKET + '/';
  var SRC = (d.currentScript && d.currentScript.src) || '';
  var JSDIR = SRC.replace(/conteudo\.js.*$/, ''), VER = (SRC.match(/\?v=[^&]+/) || [''])[0];
  var RAIZ = JSDIR.replace(/assets\/js\/$/, '');
  var PAGE = (d.body.className.match(/pg-([\w-]+)/) || [0, 'x'])[1];
  var EN = root.lang.indexOf('en') === 0;
  var OK = { EM: 1, STRONG: 1, B: 1, I: 1, BR: 1, SMALL: 1 };
  var WA1 = '33671509971', IG = 'biketerroir'; /* WA1 = o WhatsApp da Bike & Terroir, um número só */
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function norm(h) { return String(h).replace(/\s+/g, ' ').trim(); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; } return h.toString(36); }
  function ler(k) { try { return JSON.parse(w.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function gravar(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* só passam as marcas de texto simples; todo o resto vira texto puro */
  function sane(html) {
    var t = d.createElement('template'); t.innerHTML = String(html == null ? '' : html);
    (function walk(node) {
      for (var c = node.firstChild, nx; c; c = nx) {
        nx = c.nextSibling;
        if (c.nodeType === 1) {
          walk(c);
          if (OK[c.tagName]) { while (c.attributes.length) c.removeAttribute(c.attributes[0].name); continue; }
          if (/^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE)$/.test(c.tagName)) { node.removeChild(c); continue; }
          if (/^(DIV|P|LI)$/.test(c.tagName) && c.previousSibling) node.insertBefore(d.createElement('br'), c);
          while (c.firstChild) node.insertBefore(c.firstChild, c);
          node.removeChild(c);
        } else if (c.nodeType !== 3) node.removeChild(c);
      }
    })(t.content);
    return norm(t.innerHTML);
  }

  /* ---------- descobre os blocos de texto e as fotos ---------- */
  var T = [], I = [], seen = {};
  function simples(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!OK[c.tagName] || c.attributes.length || !simples(c)) return false;
    return true;
  }
  function folha(el) {
    var txt = false;
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) txt = true; }
      else if (n.nodeType === 1 && (!OK[n.tagName] || n.attributes.length || !simples(n))) return false;
    }
    return txt;
  }
  function chave(pre, id) { var n = seen[id] = (seen[id] || 0) + 1; return pre + id + (n > 1 ? ':' + n : ''); }
  function varrer(el, reg) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      var tag = c.tagName;
      if (/^(svg|SCRIPT|STYLE|FORM|BUTTON|CANVAS|IFRAME|TEMPLATE|NOSCRIPT)$/.test(tag) || c.hasAttribute('data-noed')) continue;
      var r = c.classList.contains('rota') ? 'g:rota' : reg;
      if (tag === 'IMG') { foto(c); continue; }
      if (folha(c)) { var o = c.innerHTML, on = norm(o); T.push({ el: c, k: chave('t:', r + ':' + hash(on)), o: o, on: on, cur: on }); continue; }
      varrer(c, r);
    }
  }
  function foto(im) {
    var src = im.getAttribute('data-src') || im.getAttribute('src') || '', m = src.match(/assets\/img\/([\w.-]+)\.\w+$/);
    if (!m) return;
    I.push({ el: im, k: chave('i:', PAGE + ':' + m[1]), o: src, attr: im.hasAttribute('data-src') ? 'data-src' : 'src', pos: im.style.objectPosition || '', alt: im.getAttribute('alt') || '' });
  }
  var main = d.querySelector('main'), topo = d.querySelector('.hd-cta'), contato = d.querySelector('.contact'), rodape = d.querySelector('.ft');
  if (main) varrer(main, 'p:' + PAGE);
  if (topo && folha(topo)) { var to = topo.innerHTML; T.push({ el: topo, k: chave('t:', 'g:topo:' + hash(norm(to))), o: to, on: norm(to), cur: norm(to) }); }
  if (contato) varrer(contato, 'g:contato');
  if (rodape) varrer(rodape, 'g:rodape');

  /* ---------- aplica o conteúdo ---------- */
  var links = null;
  function contatos(c) {
    c = c || {};
    var m = String(c.wab || '').replace(/\D/g, '') || WA1;
    var ig = String(c.ig || '').replace(/^@/, '').replace(/[^\w.]/g, '') || IG;
    if (!links) links = $$('a[href*="wa.me/"], a[href*="instagram.com/"]').map(function (el) { return { el: el, h: el.getAttribute('href') }; });
    links.forEach(function (L) {
      L.el.setAttribute('href', L.h.replace(WA1, m).replace('instagram.com/' + IG, 'instagram.com/' + ig));
      if (L.h.indexOf('instagram.com/' + IG) > 0) { /* só o perfil da Bike acompanha o painel */
        var tw = d.createTreeWalker(L.el, 4, null), n;
        while ((n = tw.nextNode())) if (/@[\w.]+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/@[\w.]+/, '@' + ig);
      }
    });
  }
  /* perguntas a mais do FAQ: criadas no painel, uma lista para cada língua */
  var FAQ = d.querySelector('.faq');
  function perguntas(f) {
    if (!FAQ || (w.BT && w.BT.faqSujo)) return;
    var lista = (f && f[EN ? 'en' : 'pt']) || [];
    $$('details[data-extra]', FAQ).forEach(function (x) { FAQ.removeChild(x); });
    lista.forEach(function (p) {
      var q = sane(p && p.q), a = sane(p && p.a); if (!q || !a) return;
      var dt = d.createElement('details'); dt.setAttribute('data-extra', '');
      dt.innerHTML = '<summary><span class="faq-q"></span><svg aria-hidden="true"><use href="#i-plus"/></svg></summary><div class="faq-a"><p></p></div>';
      dt.querySelector('.faq-q').innerHTML = q; dt.querySelector('.faq-a p').innerHTML = a;
      FAQ.appendChild(dt);
    });
    if (w.BT && w.BT.aoFaq) w.BT.aoFaq();
  }
  /* a mensagem do WhatsApp de cada data acompanha o texto, se o nome ou a data forem trocados */
  function saidas(t) {
    $$('a.dep[href*="wa.me/"]').forEach(function (a) {
      var mudou = false;
      T.forEach(function (r) { if (t[r.k] != null && a.contains(r.el)) mudou = true; });
      if (!mudou) return;
      var nm = a.querySelector('.dep-name'), dt = a.querySelector('.dep-date'), sm = dt && dt.querySelector('small');
      var dia = dt ? ((dt.firstChild && dt.firstChild.nodeType === 3 ? dt.firstChild.nodeValue.trim() : '') + (sm ? ' ' + sm.textContent.trim() : '')) : '';
      var msg = EN ? 'Hello! I am interested in the ' + (nm ? nm.textContent.trim() : '') + ' departure (' + dia + ').' : 'Olá! Tenho interesse na saída ' + (nm ? nm.textContent.trim() : '') + ' (' + dia + ').';
      a.setAttribute('href', a.getAttribute('href').replace(/\?text=.*$/, '') + '?text=' + encodeURIComponent(msg));
    });
  }
  function aplicar(c) {
    c = c || {};
    var t = c.t || {}, im = c.i || {}, ps = c.p || {};
    T.forEach(function (r) {
      var alvo = t[r.k] != null ? sane(t[r.k]) : r.on;
      if (!alvo || alvo === r.cur || norm(r.el.innerHTML) !== r.cur) return; /* não mexe no que o site já transformou */
      r.el.innerHTML = alvo === r.on ? r.o : alvo; r.cur = alvo;
    });
    I.forEach(function (r) {
      var u = im[r.k];
      if (u && String(u).indexOf(PUB + 'fotos/') === 0) {
        if (r.el.getAttribute('data-src') != null) r.el.setAttribute('data-src', u); else if (r.el.getAttribute('src') !== u) { r.el.removeAttribute('srcset'); r.el.setAttribute('src', u); }
        r.el.setAttribute('alt', '');
      }
      if (ps[r.k] && /^\d{1,3}% \d{1,3}%$/.test(ps[r.k])) r.el.style.objectPosition = ps[r.k];
    });
    contatos(c.c);
    saidas(t);
    perguntas(c.faq);
  }

  /* ---------- lê o arquivo (cópia guardada na hora, a nova por trás) ---------- */
  var sess = ler('bt-painel'), editando = false;
  try { editando = !!(sess && sess.rt) && w.localStorage.getItem('bt-editar') === '1'; } catch (e) {} /* só edita quem pediu para editar */
  var guard = ler('bt-conteudo'), atual = guard && guard.d ? guard.d : null;
  if (atual) aplicar(atual);
  var pronto = new Promise(function (ok) {
    var feito = false, fim = function () { if (!feito) { feito = true; ok(); } };
    if (location.protocol === 'file:') return fim();
    if (guard && !editando) { fim(); if (Date.now() - (guard.at || 0) < 60000) return; }
    fetch(PUB + 'conteudo.json' + (editando ? '?t=' + Date.now() : ''), editando ? { cache: 'no-store' } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        j = j && typeof j === 'object' ? j : {};
        if (JSON.stringify(j) !== JSON.stringify(atual || {})) { atual = j; aplicar(j); }
        atual = j; gravar('bt-conteudo', { d: j, at: Date.now() }); fim();
      }).catch(fim);
    w.setTimeout(fim, editando ? 5000 : 1500);
  });

  w.BT = {
    pronto: pronto, editando: editando, T: T, I: I, sane: sane, norm: norm, aplicar: aplicar, contatos: contatos,
    SB: SB, KEY: KEY, BUCKET: BUCKET, PUB: PUB, RAIZ: RAIZ, PAGE: PAGE, VER: VER, WA1: WA1, IG: IG, FAQ: FAQ, EN: EN,
    conteudo: function () { return atual || {}; }, guardar: function (j) { atual = j; gravar('bt-conteudo', { d: j, at: Date.now() }); }, ler: ler, gravar: gravar
  };
  if (editando) root.classList.add('bt-edit');
  if (sess && sess.rt && !d.querySelector('script[src*="painel.js"]')) {
    var s = d.createElement('script'); s.src = JSDIR + 'painel.js' + VER; s.defer = true; d.head.appendChild(s);
  }
})();
