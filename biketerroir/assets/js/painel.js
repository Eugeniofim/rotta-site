/* Bike & Terroir — painel da equipe.
   Só é baixado por quem entrou com e-mail e senha. Duas partes:
   1) a página /painel/ (entrar, escolher a página, trocar a senha, sair);
   2) o modo de edição em cima do próprio site: clicar num texto para escrever, "Trocar foto" em cada foto,
      e a barra de baixo com Salvar. Tudo vai para um arquivo só (conteudo.json) no Supabase Storage. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement, BT = w.BT;
  if (!BT || w.BTpainel) return; w.BTpainel = 1;
  var SB = BT.SB, KEY = BT.KEY, OBJ = SB + '/storage/v1/object/' + BT.BUCKET + '/';
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = d.createElement('link'); css.rel = 'stylesheet'; css.href = BT.RAIZ + 'assets/css/painel.css' + BT.VER; d.head.appendChild(css);
  /* janela que abre sozinha espera o estilo chegar, para não aparecer torta */
  function depoisDoEstilo(faz) { var foi = false, vai = function () { if (!foi) { foi = true; faz(); } }; if (css.sheet) vai(); else { css.addEventListener('load', vai); w.setTimeout(vai, 3000); } }

  /* ---------- sessão ---------- */
  var sess = BT.ler('bt-painel');
  function guardaSessao(j) { sess = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: (j.user && j.user.email) || (sess && sess.email) || '', uid: (j.user && j.user.id) || (sess && sess.uid) || '' }; BT.gravar('bt-painel', sess); }
  function limpaSessao() { sess = null; try { w.localStorage.removeItem('bt-painel'); w.localStorage.removeItem('bt-editar'); } catch (e) {} }
  function auth(path, body, bearer) {
    var h = { apikey: KEY, 'Content-Type': 'application/json' }; if (bearer) h.Authorization = 'Bearer ' + bearer;
    return fetch(SB + '/auth/v1/' + path, { method: path === 'user' ? 'PUT' : 'POST', headers: h, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  }
  function entrar(email, senha) {
    return auth('token?grant_type=password', { email: email, password: senha }).then(function (r) { if (r.ok && r.j.access_token) { guardaSessao(r.j); return true; } return false; });
  }
  /* devolve a chave de acesso válida (renova quando falta pouco para vencer) */
  function chave() {
    if (!sess || !sess.rt) return Promise.reject(new Error('sem-sessao'));
    if (sess.at && sess.exp - Date.now() > 120000) return Promise.resolve(sess.at);
    return auth('token?grant_type=refresh_token', { refresh_token: sess.rt }).then(function (r) {
      if (r.ok && r.j.access_token) { guardaSessao(r.j); return sess.at; }
      if (r.status === 400 || r.status === 401 || r.status === 403) { limpaSessao(); throw new Error('sem-sessao'); }
      throw new Error('rede');
    });
  }
  function sair() { var t = sess && sess.at; limpaSessao(); if (t) auth('logout', {}, t).catch(function () {}); }
  function subir(caminho, corpo, tipo, cache) {
    return chave().then(function (t) {
      return fetch(OBJ + caminho, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': tipo, 'x-upsert': 'true', 'cache-control': 'max-age=' + (cache || 60) }, body: corpo });
    }).then(function (r) {
      if (r.ok) return true;
      return r.json().catch(function () { return {}; }).then(function (j) {
        var m = ((j.error || '') + ' ' + (j.message || '')).toLowerCase();
        throw new Error(m.indexOf('bucket') >= 0 ? 'desligado' : (m.indexOf('security') >= 0 || m.indexOf('unauthorized') >= 0 || r.status === 403) ? 'sem-permissao' : 'falhou');
      });
    });
  }
  function porque(e) {
    var m = e && e.message;
    if (m === 'sem-sessao') return 'Sua entrada venceu. Entre de novo no painel.';
    if (m === 'desligado') return 'O painel ainda não foi ligado no servidor. Avise o Eugênio.';
    if (m === 'sem-permissao') return 'Este e-mail não tem permissão para mudar o site. Avise o Eugênio.';
    return 'Não consegui falar com o servidor. Confira a internet e tente de novo.';
  }

  /* ---------- avisos e janelas ---------- */
  var ui = el('div', 'bt-ui'); d.body.appendChild(ui);
  var tostaT = null, tosta = el('div', 'bt-toast'); tosta.setAttribute('role', 'status'); ui.appendChild(tosta);
  function aviso(txt, ruim) { tosta.textContent = txt; tosta.className = 'bt-toast is-on' + (ruim ? ' is-err' : ''); w.clearTimeout(tostaT); tostaT = w.setTimeout(function () { tosta.className = 'bt-toast'; }, ruim ? 7000 : 4200); }
  function janela(titulo, corpoHtml, botoes) {
    var fundo = el('div', 'bt-fundo'), cx = el('div', 'bt-janela');
    cx.setAttribute('role', 'dialog'); cx.setAttribute('aria-modal', 'true'); cx.setAttribute('aria-label', titulo);
    cx.innerHTML = '<h2>' + esc(titulo) + '</h2><div class="bt-corpo">' + corpoHtml + '</div><div class="bt-acoes"></div>';
    var fechar = function () { if (fundo.parentNode) ui.removeChild(fundo); d.removeEventListener('keydown', tecla); };
    var tecla = function (e) { if (e.key === 'Escape') fechar(); };
    (botoes || []).forEach(function (b) {
      var bt = el('button', 'bt-btn' + (b.forte ? ' bt-forte' : ''), esc(b.txt)); bt.type = 'button';
      bt.addEventListener('click', function () { var r = b.faz ? b.faz(cx, bt) : null; if (r !== false) fechar(); });
      $('.bt-acoes', cx).appendChild(bt);
    });
    fundo.addEventListener('mousedown', function (e) { if (e.target === fundo) fechar(); });
    d.addEventListener('keydown', tecla);
    fundo.appendChild(cx); ui.appendChild(fundo);
    var f = $('input,button', cx); if (f) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } } /* sem rolar a página */
    return { cx: cx, fechar: fechar };
  }
  function pergunta(titulo, txt, sim, faz) { janela(titulo, '<p>' + esc(txt) + '</p>', [{ txt: 'Cancelar' }, { txt: sim, forte: true, faz: function () { faz(); } }]); }

  var PAGINAS = [['', 'Início'], ['sobre/', 'Essência'], ['equipe/', 'Equipe'], ['roteiros/', 'Roteiros'], ['7dias/', 'Alsácia – Vilas & Vinhas'], ['floresta-negra/', 'Floresta Negra'], ['calendario/', 'Calendário'], ['faq/', 'Perguntas frequentes']];
  function listaPaginas() {
    return '<p class="bt-dica">Cada página existe em português e em inglês. O texto que você muda numa língua não muda sozinho na outra; as fotos mudam nas duas.</p><ul class="bt-pags">' + PAGINAS.map(function (p) {
      return '<li><span>' + esc(p[1]) + '</span><a href="' + BT.RAIZ + p[0] + '">Português</a><a href="' + BT.RAIZ + 'en/' + p[0] + '">Inglês</a></li>';
    }).join('') + '</ul>';
  }
  function trocarSenha() {
    janela('Trocar minha senha', '<label class="bt-campo"><span>Senha nova (pelo menos 8 letras ou números)</span><input type="password" name="s1" autocomplete="new-password"></label><label class="bt-campo"><span>Repita a senha nova</span><input type="password" name="s2" autocomplete="new-password"></label><p class="bt-erro" hidden></p>', [
      { txt: 'Cancelar' },
      { txt: 'Trocar a senha', forte: true, faz: function (cx, bt) {
        var a = $('[name=s1]', cx).value, b = $('[name=s2]', cx).value, er = $('.bt-erro', cx);
        var falha = function (t) { er.textContent = t; er.hidden = false; bt.disabled = false; };
        if (a.length < 8) { falha('A senha precisa ter pelo menos 8 letras ou números.'); return false; }
        if (a !== b) { falha('As duas senhas estão diferentes.'); return false; }
        bt.disabled = true;
        chave().then(function (t) { return auth('user', { password: a }, t); }).then(function (r) {
          if (r.ok) { $('.bt-fundo', ui) && ui.removeChild($('.bt-fundo', ui)); aviso('Senha trocada. Use a senha nova da próxima vez.'); }
          else falha(r.j && /different|same/i.test(r.j.msg || '') ? 'A senha nova precisa ser diferente da atual.' : 'Não consegui trocar a senha. Tente outra, um pouco mais comprida.');
        }).catch(function (e) { falha(porque(e)); });
        return false;
      } }]);
  }

  /* =====================================================================
     1) PÁGINA DO PAINEL
     ===================================================================== */
  var app = $('#painel-app');
  if (app) {
    var telaEntrar = function (msg) {
      app.innerHTML = '<form class="bt-cartao" novalidate><h1>Painel do site</h1><p class="bt-sub">Entre para mudar os textos e as fotos da Bike &amp; Terroir.</p>' +
        '<label class="bt-campo"><span>E-mail</span><input type="email" name="email" autocomplete="username" inputmode="email" required></label>' +
        '<label class="bt-campo"><span>Senha</span><input type="password" name="senha" autocomplete="current-password" required></label>' +
        '<p class="bt-erro"' + (msg ? '' : ' hidden') + '>' + esc(msg || '') + '</p><button class="bt-btn bt-forte" type="submit">Entrar</button>' +
        '<p class="bt-rodape">Esqueceu a senha? Fale com o Eugênio, que ele cria uma nova.</p><p class="bt-rodape"><a href="' + BT.RAIZ + '">Voltar para o site</a></p></form>';
      var f = $('form', app), er = $('.bt-erro', app);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var em = f.elements.email.value.trim(), se = f.elements.senha.value, bt = $('button', f);
        if (!em || !se) { er.textContent = 'Preencha o e-mail e a senha.'; er.hidden = false; return; }
        bt.disabled = true; bt.textContent = 'Entrando…';
        entrar(em, se).then(function (ok) {
          if (ok) telaCasa();
          else { er.textContent = 'E-mail ou senha não conferem.'; er.hidden = false; bt.disabled = false; bt.textContent = 'Entrar'; }
        }).catch(function () { er.textContent = 'Não consegui falar com o servidor. Confira a internet.'; er.hidden = false; bt.disabled = false; bt.textContent = 'Entrar'; });
      });
    };
    var telaCasa = function () {
      app.innerHTML = '<div class="bt-cartao bt-largo"><h1>Painel do site</h1><p class="bt-sub">Você entrou como <b>' + esc(sess.email) + '</b>.</p>' +
        '<p class="bt-estado" id="bt-estado">Conferindo a ligação com o servidor…</p>' +
        '<a class="bt-btn bt-forte bt-grande" href="' + BT.RAIZ + '" id="bt-ir">Editar o site</a>' +
        '<ol class="bt-como"><li><b>Texto:</b> clique em cima de qualquer frase e escreva.</li><li><b>Foto:</b> use o botão “Trocar foto” que aparece em cada foto.</li><li><b>Salvar:</b> aperte “Salvar” na barra de baixo. Em até um minuto, todo mundo vê.</li><li><b>Conferir:</b> “Ver como visitante”, na mesma barra, mostra o site como ele aparece para todo mundo.</li></ol>' +
        '<p class="bt-rodape"><a href="' + BT.RAIZ + '" id="bt-olhar">Só olhar o site, sem editar</a></p>' +
        '<h2>Ir direto para uma página</h2>' + listaPaginas() +
        '<div class="bt-linha"><button class="bt-btn" type="button" id="bt-senha">Trocar minha senha</button><button class="bt-btn" type="button" id="bt-sair">Sair</button></div></div>';
      $$('a', app).forEach(function (a) { a.addEventListener('click', function () { try { w.localStorage.setItem('bt-editar', a.id === 'bt-olhar' ? '0' : '1'); } catch (x) {} }); });
      $('#bt-senha', app).addEventListener('click', trocarSenha);
      $('#bt-sair', app).addEventListener('click', function () { sair(); telaEntrar(); });
      var est = $('#bt-estado', app);
      subir('painel/visto-' + (sess.uid || 'x').slice(0, 8) + '.json', JSON.stringify({ visto: new Date().toISOString() }), 'application/json', 60)
        .then(function () { est.textContent = 'Tudo certo: este login pode mudar o site.'; est.className = 'bt-estado is-ok'; })
        .catch(function (e) { if (e.message === 'sem-sessao') { telaEntrar('Sua entrada venceu. Entre de novo.'); return; } est.textContent = porque(e); est.className = 'bt-estado is-err'; });
    };
    if (sess && sess.rt) chave().then(telaCasa, function () { telaEntrar(); }); else telaEntrar();
    return;
  }

  /* =====================================================================
     2) MODO DE EDIÇÃO EM CIMA DO SITE
     ===================================================================== */
  if (!sess || !sess.rt) return;
  if (!BT.editando) {
    /* entrou, mas está vendo como visitante: só um botão para voltar a editar */
    var volta = el('button', 'bt-chip', 'Editar o site'); volta.type = 'button';
    volta.addEventListener('click', function () { try { w.localStorage.setItem('bt-editar', '1'); } catch (x) {} location.reload(); });
    ui.appendChild(volta);
    return;
  }

  var T = BT.T, I = BT.I, sujo = { t: {}, i: {}, p: {}, c: null }, temSujo = false, saindo = false;
  var barra = el('div', 'bt-barra'), estado = el('span', 'bt-status', 'Modo edição'), bSalvar;
  function marca() { temSujo = true; estado.textContent = 'Alterações não salvas'; barra.classList.add('is-sujo'); }
  function limpo(txt) { temSujo = false; sujo = { t: {}, i: {}, p: {}, c: null }; estado.textContent = txt || 'Tudo salvo'; barra.classList.remove('is-sujo'); }

  /* ---- textos ---- */
  $$('details').forEach(function (x) { x.open = true; });
  T.forEach(function (r) {
    var e = r.el;
    e.setAttribute('contenteditable', 'true'); e.setAttribute('spellcheck', 'true'); e.classList.add('bt-ed');
    var a = e.closest('a'); if (a) a.setAttribute('draggable', 'false');
    e.addEventListener('input', function () { sujo.t[r.k] = 1; marca(); });
    e.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); if (ev.shiftKey) d.execCommand('insertLineBreak'); else e.blur(); }
      else if (ev.key === 'Escape') e.blur();
      else if ((ev.metaKey || ev.ctrlKey) && /^[biu]$/i.test(ev.key)) ev.preventDefault();
      ev.stopPropagation();
    });
    e.addEventListener('keyup', function (ev) { if (ev.key === ' ') ev.preventDefault(); ev.stopPropagation(); });
    e.addEventListener('paste', function (ev) {
      ev.preventDefault();
      var tx = ((ev.clipboardData || w.clipboardData).getData('text/plain') || '').replace(/\s+/g, ' ');
      d.execCommand('insertText', false, tx);
    });
    e.addEventListener('drop', function (ev) { ev.preventDefault(); });
    e.addEventListener('blur', function () {
      var limpa = BT.sane(e.innerHTML);
      if (!limpa.replace(/<br>/g, '').trim()) { e.innerHTML = r.o; sujo.t[r.k] = 1; aviso('Texto vazio não pode: voltei o texto original desse trecho.'); return; }
      if (limpa !== BT.norm(e.innerHTML)) e.innerHTML = limpa;
    });
  });
  /* ---- perguntas a mais do FAQ: "+ Adicionar pergunta" no fim da lista ---- */
  var FAQ = BT.FAQ, LG = BT.EN ? 'en' : 'pt', FQ = 'Escreva a pergunta aqui', FA = 'Escreva a resposta aqui.';
  function faqMudou() { BT.faqSujo = true; sujo.faq = 1; marca(); }
  function faqEditavel(dt) {
    if (dt.getAttribute('data-ok')) return;
    dt.setAttribute('data-ok', '1'); dt.open = true;
    [dt.querySelector('.faq-q'), dt.querySelector('.faq-a p')].forEach(function (e) {
      e.setAttribute('contenteditable', 'true'); e.setAttribute('spellcheck', 'true'); e.classList.add('bt-ed');
      e.addEventListener('input', faqMudou);
      e.addEventListener('focus', function () { if (e.textContent === FQ || e.textContent === FA) { var s = w.getSelection(), r = d.createRange(); r.selectNodeContents(e); s.removeAllRanges(); s.addRange(r); } });
      e.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); if (ev.shiftKey) d.execCommand('insertLineBreak'); else e.blur(); }
        else if (ev.key === 'Escape') e.blur();
        else if ((ev.metaKey || ev.ctrlKey) && /^[biu]$/i.test(ev.key)) ev.preventDefault();
        ev.stopPropagation();
      });
      e.addEventListener('keyup', function (ev) { if (ev.key === ' ') ev.preventDefault(); ev.stopPropagation(); });
      e.addEventListener('paste', function (ev) { ev.preventDefault(); d.execCommand('insertText', false, ((ev.clipboardData || w.clipboardData).getData('text/plain') || '').replace(/\s+/g, ' ')); });
      e.addEventListener('drop', function (ev) { ev.preventDefault(); });
      e.addEventListener('blur', function () { var limpa = BT.sane(e.innerHTML); if (limpa !== BT.norm(e.innerHTML)) e.innerHTML = limpa; });
    });
    var tira = el('button', 'bt-faq-tira', 'Remover esta pergunta'); tira.type = 'button';
    tira.addEventListener('click', function () { pergunta('Remover esta pergunta?', 'Ela sai da lista. Só vale depois de apertar “Salvar”.', 'Remover', function () { if (dt.parentNode) dt.parentNode.removeChild(dt); faqMudou(); }); });
    dt.querySelector('.faq-a').appendChild(tira);
  }
  function faqLista() {
    return $$('details[data-extra]', FAQ).map(function (dt) { return { q: BT.sane(dt.querySelector('.faq-q').innerHTML), a: BT.sane(dt.querySelector('.faq-a p').innerHTML) }; });
  }
  if (FAQ) {
    var bMais = el('button', 'bt-faq-mais', '+ Adicionar pergunta'); bMais.type = 'button';
    bMais.addEventListener('click', function () {
      var dt = d.createElement('details'); dt.setAttribute('data-extra', '');
      dt.innerHTML = '<summary><span class="faq-q"></span><svg aria-hidden="true"><use href="#i-plus"/></svg></summary><div class="faq-a"><p></p></div>';
      dt.querySelector('.faq-q').textContent = FQ; dt.querySelector('.faq-a p').textContent = FA;
      FAQ.appendChild(dt); faqEditavel(dt); faqMudou();
      try { dt.querySelector('.faq-q').focus(); } catch (x) {}
      aviso('Pergunta nova: escreva a pergunta e a resposta e aperte “Salvar”. Ela vale só ' + (BT.EN ? 'na página em inglês' : 'na página em português') + '.');
    });
    FAQ.parentNode.insertBefore(bMais, FAQ.nextSibling);
    BT.aoFaq = function () { $$('details[data-extra]', FAQ).forEach(faqEditavel); };
    BT.aoFaq();
  }

  /* clicar num texto é para escrever, não para seguir o link */
  d.addEventListener('click', function (ev) {
    var t = ev.target; if (!t.closest || t.closest('.bt-ui')) return;
    if (t.closest('.bt-ed')) { if (t.closest('a,summary,label')) ev.preventDefault(); ev.stopPropagation(); return; }
    var a = t.closest('a[href]');
    if (a && temSujo && !saindo && a.getAttribute('href').charAt(0) !== '#' && a.target !== '_blank') {
      ev.preventDefault(); ev.stopPropagation();
      pergunta('Sair sem salvar?', 'Você mudou coisas nesta página e ainda não salvou. Se sair agora, perde o que mudou.', 'Sair sem salvar', function () { saindo = true; location.href = a.href; });
    }
  }, true);
  w.addEventListener('beforeunload', function (ev) { if (temSujo && !saindo) { ev.preventDefault(); ev.returnValue = ''; } });

  /* ---- fotos ---- */
  var camada = el('div', 'bt-fotos'); ui.appendChild(camada);
  var arq = el('input'); arq.type = 'file'; arq.accept = 'image/*'; arq.hidden = true; ui.appendChild(arq);
  var POS = ['50% 50%', '50% 15%', '50% 85%', '15% 50%', '85% 50%'], POSN = ['no centro', 'mais para cima', 'mais para baixo', 'mais para a esquerda', 'mais para a direita'], vez = null;
  I.forEach(function (r) {
    var cx = el('div', 'bt-foto'), b1 = el('button', '', 'Trocar foto'), b2 = el('button', 'bt-enq', 'Enquadrar');
    b1.type = b2.type = 'button'; b2.title = 'Muda a parte da foto que aparece';
    b1.addEventListener('click', function () { vez = { r: r, b: b1 }; arq.value = ''; arq.click(); });
    b2.addEventListener('click', function () {
      var at = r.el.style.objectPosition || '', i = (POS.indexOf(at) + 1) % POS.length;
      r.el.style.objectPosition = POS[i]; sujo.p[r.k] = POS[i]; marca(); aviso('Foto enquadrada ' + POSN[i] + '.');
    });
    cx.appendChild(b1); cx.appendChild(b2); camada.appendChild(cx); r.cx = cx;
  });
  function reduz(file) {
    var abre = w.createImageBitmap ? w.createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return null; }) : Promise.resolve(null);
    return abre.then(function (bmp) {
      if (bmp) return bmp;
      return new Promise(function (ok, no) { var im = new Image(), u = URL.createObjectURL(file); im.onload = function () { URL.revokeObjectURL(u); ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('formato')); }; im.src = u; });
    }).then(function (im) {
      var W = im.width || im.naturalWidth, H = im.height || im.naturalHeight, k = Math.min(1, 2200 / Math.max(W, H));
      var cv = d.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      return new Promise(function (ok, no) { cv.toBlob(function (b) { if (b) ok(b); else no(new Error('formato')); }, 'image/jpeg', 0.84); });
    });
  }
  arq.addEventListener('change', function () {
    var f = arq.files && arq.files[0], v = vez; if (!f || !v) return;
    v.b.textContent = 'Enviando…'; v.b.disabled = true;
    var nome = 'fotos/' + v.r.k.replace(/^i:/, '').replace(/[^\w-]+/g, '-') + '-' + Date.now().toString(36) + '.jpg';
    reduz(f).then(function (blob) { return subir(nome, blob, 'image/jpeg', 31536000); }).then(function () {
      var u = BT.PUB + nome, im = v.r.el;
      im.removeAttribute('srcset'); im.removeAttribute('data-src'); im.src = u; im.alt = '';
      sujo.i[v.r.k] = u; marca(); aviso('Foto trocada. Aperte “Salvar” para valer no site.');
    }).catch(function (e) {
      aviso(e && e.message === 'formato' ? 'Esse arquivo não abre aqui. Use uma foto em JPG ou PNG.' : porque(e), true);
    }).then(function () { v.b.textContent = 'Trocar foto'; v.b.disabled = false; });
  });
  function arruma() {
    var sx = w.scrollX || w.pageXOffset, sy = w.scrollY || w.pageYOffset, vw = root.clientWidth;
    var onde = [], i;
    for (i = 0; i < I.length; i++) {
      var im = I[i].el, b = im.getBoundingClientRect(), p = im.parentElement.getBoundingClientRect(), cs = w.getComputedStyle(im);
      var x0 = Math.max(b.left, p.left, 0), y0 = Math.max(b.top, p.top), x1 = Math.min(b.right, p.right, vw), y1 = Math.min(b.bottom, p.bottom);
      var hxc = im.closest('.helix.is-live .hx'); /* espiral girando: só a foto da frente ganha os botões */
      var some = x1 - x0 < 150 || y1 - y0 < 70 || cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none' || (hxc && !hxc.classList.contains('is-front'));
      onde.push(some ? null : [Math.round(x0 + sx + 10), Math.round(Math.max(y0 + sy + 10, 124))]);
    }
    for (i = 0; i < I.length; i++) {
      var cx = I[i].cx;
      if (!onde[i]) { if (cx.style.display !== 'none') cx.style.display = 'none'; continue; }
      if (cx.style.display) cx.style.display = '';
      cx.style.transform = 'translate(' + onde[i][0] + 'px,' + onde[i][1] + 'px)';
    }
  }
  arruma(); w.setInterval(arruma, 600); w.addEventListener('resize', arruma); w.addEventListener('load', arruma);
  /* enquanto a página rola (e a espiral ainda assenta), os botões acompanham as fotos */
  var segueAte = 0, seguindo = false;
  function segue() { arruma(); if (Date.now() < segueAte) w.requestAnimationFrame(segue); else seguindo = false; }
  function acompanha(ms) { segueAte = Math.max(segueAte, Date.now() + ms); if (!seguindo) { seguindo = true; w.requestAnimationFrame(segue); } }
  w.addEventListener('scroll', function () { acompanha(800); }, { passive: true });
  BT.aoGirar = function () { acompanha(300); }; /* o site avisa enquanto a espiral ainda gira */

  /* ---- salvar ---- */
  function salvar() {
    if (d.activeElement && d.activeElement.blur) d.activeElement.blur();
    var novas = sujo.faq && FAQ ? faqLista() : null;
    if (novas && novas.some(function (p) { return !p.q || !p.a || p.q === FQ || p.a === FA; })) { aviso('Falta escrever a pergunta ou a resposta de uma pergunta nova. Complete (ou remova) antes de salvar.', true); return; }
    bSalvar.disabled = true; bSalvar.textContent = 'Salvando…';
    var antes = null;
    chave().then(function () { return fetch(BT.PUB + 'conteudo.json?t=' + Date.now(), { cache: 'no-store' }); })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (j) {
        antes = j; j = j && typeof j === 'object' ? JSON.parse(JSON.stringify(j)) : {};
        j.t = j.t || {}; j.i = j.i || {}; j.p = j.p || {};
        T.forEach(function (r) { if (!sujo.t[r.k]) return; var h = BT.sane(r.el.innerHTML); if (!h || h === r.on) delete j.t[r.k]; else j.t[r.k] = h; r.cur = h || r.on; });
        Object.keys(sujo.i).forEach(function (k) { if (sujo.i[k]) j.i[k] = sujo.i[k]; else delete j.i[k]; });
        Object.keys(sujo.p).forEach(function (k) { if (sujo.p[k]) j.p[k] = sujo.p[k]; else delete j.p[k]; });
        if (sujo.c) j.c = sujo.c;
        if (novas) { j.faq = j.faq && typeof j.faq === 'object' ? j.faq : {}; j.faq[LG] = novas; }
        j.v = (j.v || 0) + 1; j.at = new Date().toISOString(); j.por = (sess.uid || '').slice(0, 8); /* arquivo público: nunca o e-mail de quem salvou */
        var copia = antes ? subir('historico/' + new Date().toISOString().replace(/[:.]/g, '-') + '.json', JSON.stringify(antes), 'application/json', 60).catch(function () {}) : Promise.resolve();
        return copia.then(function () { return subir('conteudo.json', JSON.stringify(j), 'application/json', 60); }).then(function () { BT.guardar(j); });
      }).then(function () { BT.faqSujo = false; limpo('Tudo salvo'); aviso('Salvo! Em até um minuto aparece para todo mundo.'); })
      .catch(function (e) { aviso(porque(e), true); })
      .then(function () { bSalvar.disabled = false; bSalvar.textContent = 'Salvar'; });
  }
  function contatos() {
    var c = sujo.c || BT.conteudo().c || {};
    janela('Contatos do site', '<p class="bt-dica">O WhatsApp e o Instagram aparecem nos botões do site inteiro. No WhatsApp, escreva com o código do país, só números (ex.: 33671509971).</p>' +
      '<label class="bt-campo"><span>WhatsApp da Bike &amp; Terroir</span><input name="wab" inputmode="numeric" value="' + esc(c.wab || BT.WA1) + '"></label>' +
      '<label class="bt-campo"><span>Instagram</span><input name="ig" value="@' + esc(c.ig || BT.IG) + '"></label><p class="bt-erro" hidden></p>', [
      { txt: 'Cancelar' },
      { txt: 'Usar esses contatos', forte: true, faz: function (cx) {
        var n = { wab: $('[name=wab]', cx).value.replace(/\D/g, ''), ig: $('[name=ig]', cx).value.trim().replace(/^@/, '').replace(/[^\w.]/g, '') }, er = $('.bt-erro', cx);
        if (n.wab.length < 10) { er.textContent = 'O WhatsApp precisa do código do país e do número completo.'; er.hidden = false; return false; }
        if (!n.ig) { er.textContent = 'Escreva o nome do Instagram.'; er.hidden = false; return false; }
        sujo.c = n; BT.contatos(n); marca(); aviso('Contatos trocados. Aperte “Salvar” para valer no site.');
      } }]);
  }
  function original() {
    pergunta('Voltar esta página ao original?', 'Todos os textos e fotos desta página voltam a ser os do site original. Só vale depois de apertar “Salvar”.', 'Voltar ao original', function () {
      T.forEach(function (r) { if (BT.norm(r.el.innerHTML) !== r.on) r.el.innerHTML = r.o; sujo.t[r.k] = 1; });
      I.forEach(function (r) { r.el.removeAttribute('data-src'); r.el.src = r.o; r.el.alt = r.alt; r.el.style.objectPosition = r.pos; sujo.i[r.k] = ''; sujo.p[r.k] = ''; });
      if (FAQ) { $$('details[data-extra]', FAQ).forEach(function (x) { FAQ.removeChild(x); }); faqMudou(); }
      marca(); aviso('Página no original. Aperte “Salvar” para valer.');
    });
  }
  function verVisitante() { var vai = function () { saindo = true; try { w.localStorage.setItem('bt-editar', '0'); } catch (x) {} location.reload(); }; if (temSujo) pergunta('Sair da edição sem salvar?', 'Você perde o que mudou e ainda não salvou.', 'Sair sem salvar', vai); else vai(); }
  function mais() {
    var j = janela('Mais opções', '<div class="bt-menu"></div>', [{ txt: 'Fechar' }]), m = $('.bt-menu', j.cx);
    [['Ver o site como visitante', verVisitante],
     ['Desfazer o que ainda não salvei', function () { if (!temSujo) { aviso('Não há nada para desfazer.'); return; } pergunta('Desfazer?', 'A página volta a como estava na última vez que você salvou.', 'Desfazer', function () { saindo = true; location.reload(); }); }],
     ['Voltar esta página ao original', original],
     ['Trocar minha senha', trocarSenha],
     ['Abrir a página do painel', function () { location.href = BT.RAIZ + 'painel/'; }],
     ['Sair do painel', function () { var vai = function () { saindo = true; sair(); location.reload(); }; if (temSujo) pergunta('Sair sem salvar?', 'Você perde o que mudou e ainda não salvou.', 'Sair sem salvar', vai); else vai(); }]
    ].forEach(function (o) { var b = el('button', 'bt-item', esc(o[0])); b.type = 'button'; b.addEventListener('click', function () { j.fechar(); o[1](); }); m.appendChild(b); });
  }

  /* ---- barra de baixo ---- */
  function botao(txt, faz, forte) { var b = el('button', 'bt-btn' + (forte ? ' bt-forte' : ''), txt); b.type = 'button'; b.addEventListener('click', faz); barra.appendChild(b); return b; }
  barra.appendChild(estado);
  botao('Páginas', function () { janela('Ir para outra página', listaPaginas(), [{ txt: 'Fechar' }]); });
  botao('Contatos', contatos);
  botao('Ver como visitante', verVisitante).classList.add('bt-ver');
  botao('Mais', mais);
  bSalvar = botao('Salvar', salvar, true);
  ui.appendChild(barra);
  var jaViu = false; try { jaViu = w.localStorage.getItem('bt-dica') === '1'; } catch (x) {}
  if (jaViu) aviso('Modo edição: clique num texto para escrever ou use “Trocar foto”.');
  else depoisDoEstilo(function () { janela('Você está no modo edição','<p>O site aparece pronto para mexer: clique num texto para escrever e use “Trocar foto” nas fotos. Nada muda para quem visita até você apertar “Salvar”.</p>' +
    '<p>Aqui a abertura não troca de foto sozinha (use os números para escolher a foto) e alguns efeitos ficam mais calmos, para dar para clicar. Para ver o site igual ao visitante, aperte “Ver como visitante” na barra de baixo.</p>',
    [{ txt: 'Entendi', forte: true, faz: function () { try { w.localStorage.setItem('bt-dica', '1'); } catch (x) {} } }]); });
})();
