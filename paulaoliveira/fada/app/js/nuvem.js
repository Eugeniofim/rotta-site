/* O Clube da Fada de verdade: liga o app à sala 'fadamarinha' (Supabase do estúdio) e ao carteiro (função 'fada'),
   que é quem conversa com a loja dela na Nuvemshop e manda os avisos no celular e os e-mails.

   Ligado para todo mundo (ligado: true). Para abrir a demonstração antiga neste aparelho: ?nuvem=0 (e ?nuvem=1 volta).

   Quem decide ponto, aviso e fila é o banco. Este arquivo só pede (entrar, estado, ganhar, trocar, caixa, fila,
   avisos) e espelha a resposta no motor do app (comum/pontos.js, Est e Loja), que desenha as telas como antes.
   O painel da Paula usa PontosNuvem.dona: login do Supabase + funções da dona (painel_estado, criar_aviso...). */
(function () {
  const CFG = {
    url: 'https://uopfqlogjzuqpabptxkb.supabase.co',
    chave: 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2',   // pública por desenho: quem protege é a sala
    sala: 'fadamarinha',
    ligado: true,
    loja: 'https://fadamarinha.com',
  };
  const FN = CFG.url + '/functions/v1/fada';
  const K = { modo: 'fada_modo', tok: 'fada_token', cache: 'fada_nuvem_v1', convite: 'fada_convite', sessao: 'fada_adm_sessao' };
  const ler = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const gravar = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };

  const q = new URLSearchParams(location.search);
  let mudou = false;
  if (q.has('nuvem') || q.has('convite')) {
    if (q.has('nuvem')) { const novo = q.get('nuvem') === '1' ? 'nuvem' : 'demo'; mudou = ler(K.modo) !== novo; gravar(K.modo, novo); }
    if (q.get('convite')) gravar(K.convite, q.get('convite').slice(0, 12));
    try { const u = new URL(location.href); u.searchParams.delete('nuvem'); u.searchParams.delete('convite'); history.replaceState(null, '', u.toString()); } catch (e) {}
  }
  const modo = ler(K.modo);
  const ativo = modo === 'nuvem' || (CFG.ligado && modo !== 'demo');
  if (!ativo) {
    // demonstração: apaga o espelho do Clube de verdade deste aparelho
    if (mudou) { gravar(K.cache, null); try { Pontos.espelhar(M, null); Rec.sair(M); Est.mexe((s) => { s.cupons = []; s.avisos = []; }); } catch (e) {} }
    return;
  }

  const cabBanco = (extra) => Object.assign({ apikey: CFG.chave, 'Content-Type': 'application/json', 'Content-Profile': CFG.sala, 'Accept-Profile': CFG.sala }, extra || {});
  async function rpc(nome, args) {
    const r = await fetch(`${CFG.url}/rest/v1/rpc/${nome}`, { method: 'POST', headers: cabBanco(), body: JSON.stringify(args || {}) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error('O Clube não respondeu agora. Tente de novo.');
    return d;
  }
  async function carteiro(rota, corpo, cab) {
    const r = await fetch(FN + rota, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cab || {}), body: JSON.stringify(corpo || {}) });
    return r.json().catch(() => ({ ok: false, erro: 'O servidor não respondeu agora.' }));
  }
  const avisa = (t) => { if (typeof window.toast === 'function') window.toast(t); };

  let est = null;
  try { est = JSON.parse(ler(K.cache) || 'null'); } catch (e) { est = null; }
  window.FILAS_FADA = (est && est.filas) || {};

  function espelhaCupons(cs) {
    Est.mexe((s) => {
      s.cupons = (cs || []).filter((c) => ['pronto', 'gerando', 'separar'].includes(c.estado)).map((c) => ({
        id: c.codigo, premio: c.premio, t: c.nome, tipo: c.tipo === 'brinde' ? 'brinde' : 'cupom',
        valor: c.tipo === 'frete' ? 'frete' : (c.valor != null ? +c.valor : null),
        codigo: c.tipo === 'brinde' ? null : c.codigo, em: new Date(c.criado).toISOString(),
        validade: c.vence ? new Date(c.vence + 'T23:59:00-03:00').toISOString() : null, usado: false, nuvem: true,
      }));
    });
  }
  /* os avisos que a Paula mandou aparecem na central de avisos do app */
  function espelhaAvisos(avs) {
    Est.mexe((s) => {
      s.avisos = (avs || []).map((a) => ({ id: 'n' + a.id, titulo: a.titulo, texto: a.texto, link: a.link || '', imagem: a.imagem || '', quando: new Date(a.quando).toISOString(), publico: '', alcance: 0 }));
    });
    if (typeof window.atualizaSino === 'function') window.atualizaSino();
  }
  /* os lotes marcados no painel viram "A próxima maré" e os Lançamentos */
  let lotesJa = '';
  function espelhaLotes(ls) {
    const lista = (ls || []).map((l) => ({ id: 'l' + l.id, marca: M, produto: l.produto, nome: l.nome, quando: new Date(l.quando).toISOString(), lote: l.unidades, nuvem: true }));
    const j = JSON.stringify(lista);
    if (j === lotesJa) return;
    lotesJa = j;
    const quieto = document.readyState === 'loading';
    if (quieto) semAviso = true;
    Loja.mexe((s) => { s.lancamentos = (s.lancamentos || []).filter((l) => l.marca !== M).concat(lista); });
    if (quieto) semAviso = false;
  }
  function aplica(e) {
    est = e; gravar(K.cache, JSON.stringify(e));
    window.FILAS_FADA = e.filas || {};
    if (e.regras) Object.keys(Pontos.REGRAS).forEach((k) => { if (e.regras[k] != null) Pontos.REGRAS[k] = +e.regras[k]; });
    if (Array.isArray(e.premios) && e.premios.length) {
      Pontos.CFG.fada.premios = e.premios.map((p) => ({ id: p.id, t: p.t, d: p.d, pts: +p.pts, tipo: p.tipo, valor: p.valor === 'frete' ? 'frete' : (p.valor != null ? +p.valor : null) }));
    }
    espelhaAvisos(e.avisos);
    espelhaLotes(e.lotes);
    const m = e.membro;
    if (!m) { espelhaCupons([]); Rec.sair(M); Pontos.espelhar(M, null); return; }
    Rec.entrar(M, { nome: m.nome, email: m.email, wa: m.whats, membro: m.id });
    const feitos = { celular: m.whats, emailOk: m.aceitaEmail };
    (m.feitos || []).forEach((t) => { feitos[t] = true; });
    if (m.niver) feitos.nascimento = '2000-' + m.niver;
    espelhaCupons(e.cupons);
    Pontos.espelhar(M, {
      extrato: (e.extrato || []).map((x) => ({ t: x.t, pts: x.pts, em: new Date(x.em).toISOString() })),
      srv: { saldo: m.saldo, ganhos: m.ganhos }, feitos,
    });
  }
  async function sync() {
    const tok = ler(K.tok);
    const e = await rpc('estado', { p_token: tok || '' });
    if (tok && e && !e.membro) gravar(K.tok, null);   // chave deste celular não vale mais
    if (e) aplica(e);
    return e;
  }

  /* ---------- avisos no celular (Web Push) ---------- */
  function b64u(b) { const p = '='.repeat((4 - b.length % 4) % 4); const s = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); }
  let pushFeito = '';
  async function ligarPush() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) || Notification.permission !== 'granted') return false;
      const vap = est && est.vapid; if (!vap) return false;
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(vap) });
      const chave = sub.endpoint + '|' + (ler(K.tok) || '');
      if (chave === pushFeito) return true;
      const r = await rpc('guardar_push', { p_token: ler(K.tok) || '', p_sub: sub.toJSON() });
      if (r && r.ok) pushFeito = chave;
      return !!(r && r.ok);
    } catch (e) { return false; }
  }

  async function entrar(d) {
    const r = await rpc('entrar', { p_email: d.email || '', p_whats: d.whats || '', p_nome: d.nome || null, p_niver: d.niver || null,
      p_aceita: d.aceita !== false, p_convite: ler(K.convite) });
    if (!r || r.erro) throw new Error((r && r.erro) || 'Não deu para entrar agora.');
    if (r.precisaNome) throw new Error('Falta o seu nome.');
    gravar(K.tok, r.token); gravar(K.convite, null);
    await sync();
    ligarPush();
    return r;
  }
  /* o que o app tenta dar sozinho: no banco, só valem os avisos e o aniversário (o app já vem na entrada) */
  function ganhar(m, chave) {
    const tok = ler(K.tok);
    if (chave === 'avisos') ligarPush();
    if (!tok) return 0;
    if (chave === 'avisos') {
      rpc('ganhar', { p_token: tok, p_tipo: 'avisos' })
        .then((r) => { if (r && r.ok) avisa('+' + Pontos.REGRAS.avisos + ' pontos · Ligou os avisos'); return sync(); }).catch(() => {});
    } else if (chave === 'aniversario') {
      const n = (Pontos.estado(M).feitos || {}).nascimento;
      if (n) rpc('guardar_aniversario', { p_token: tok, p_niver: String(n).slice(5, 10) })
        .then((r) => { if (r && r.ok) avisa('+' + Pontos.REGRAS.aniversario + ' pontos · Contou o aniversário'); return sync(); }).catch(() => {});
    }
    return 0;
  }
  async function trocar(premio) {
    const d = await carteiro('/trocar', { token: ler(K.tok) || '', premio });
    await sync().catch(() => {});
    return d;
  }
  async function entrarFila(produto, nome, whats) {
    const r = await rpc('entrar_fila', { p_token: ler(K.tok) || '', p_produto: produto, p_nome: nome || null, p_whats: whats || null });
    if (!r || !r.ok) throw new Error((r && r.erro) || 'Não deu para entrar na fila agora.');
    sync().catch(() => {});
    return r.posicao;
  }
  /* a sacola vira pedido no caixa da loja. Precisa da loja ligada (produtos com o número da variação). */
  async function caixa(itens) {
    if (!est || !est.lojaLigada) return null;
    const vit = await rpc('vitrine', {}).catch(() => []);
    const porId = {}; (vit || []).forEach((p) => { porId[p.id] = p; });
    const lista = [];
    for (const i of itens) {
      const p = porId[String(i.nid || '')];
      const v = p && p.variantes && p.variantes[0];
      if (!v) return null;          // um item que a loja não conhece: termina no site
      lista.push({ variante: v.id, qtd: i.qtd });
    }
    const d = await carteiro('/caixa', { token: ler(K.tok) || '', itens: lista });
    return d && d.ok ? d.url : null;
  }
  async function sair() {
    const tok = ler(K.tok);
    if (tok) await rpc('sair', { p_token: tok }).catch(() => {});
    gravar(K.tok, null);
    aplica(Object.assign({}, est || {}, { membro: null, extrato: [], cupons: [] }));
    avisa('Você saiu deste celular. Seus pontos continuam guardados.');
  }

  /* ---------- o painel da dona: login do Supabase e as funções que só a dona chama ---------- */
  let sessao = null; try { sessao = JSON.parse(ler(K.sessao) || 'null'); } catch (e) { sessao = null; }
  let painel = null, painelEm = 0;
  const auth = (rota, corpo) => fetch(`${CFG.url}/auth/v1/${rota}`, { method: 'POST', headers: { apikey: CFG.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  function guardaSessao(d) {
    sessao = { access: d.access_token, refresh: d.refresh_token, exp: Date.now() + ((d.expires_in || 3600) - 60) * 1000, email: (d.user && d.user.email) || (sessao && sessao.email) || '' };
    gravar(K.sessao, JSON.stringify(sessao));
  }
  async function tokenDona() {
    if (!sessao) return null;
    if (Date.now() < sessao.exp) return sessao.access;
    const r = await auth('token?grant_type=refresh_token', { refresh_token: sessao.refresh });
    if (!r.ok) { sairDona(); return null; }
    guardaSessao(await r.json());
    return sessao.access;
  }
  async function rpcDona(nome, args) {
    const t = await tokenDona();
    if (!t) throw new Error('Entre no painel de novo.');
    const r = await fetch(`${CFG.url}/rest/v1/rpc/${nome}`, { method: 'POST', headers: cabBanco({ Authorization: 'Bearer ' + t }), body: JSON.stringify(args || {}) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && d.message) || 'Não deu agora. Tente de novo.');
    return d;
  }
  async function entrarDona(email, senha) {
    const r = await auth('token?grant_type=password', { email: String(email || '').trim(), password: senha || '' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(/invalid/i.test(d.error_description || d.msg || d.error || '') ? 'E-mail ou senha não conferem.' : 'Não deu para entrar agora.');
    guardaSessao(d);
    const dona = await rpcDona('is_owner', {}).catch(() => false);
    if (dona !== true) { sairDona(); throw new Error('Esta conta não está liberada para o painel da Fada.'); }
    await carregar();
  }
  async function carregar() { painel = await rpcDona('painel_estado', {}); painelEm = Date.now(); return painel; }
  function sairDona() { sessao = null; painel = null; gravar(K.sessao, null); }
  async function enviarAgora() {
    const t = await tokenDona();
    if (!t) throw new Error('Entre no painel de novo.');
    return carteiro('/enviar', {}, { Authorization: 'Bearer ' + t });
  }
  const dona = {
    logada: () => !!sessao, email: () => (sessao && sessao.email) || '', painel: () => painel, velho: () => Date.now() - painelEm > 30e3,
    entrar: entrarDona, sair: sairDona, carregar, enviarAgora,
    criarAviso: (a) => rpcDona('criar_aviso', { p_titulo: a.titulo, p_texto: a.texto, p_link: a.link || null, p_imagem: a.imagem || null, p_publico: a.publico || 'todos', p_publico_nome: a.publicoNome || null, p_quando: a.quando || null, p_email: !!a.email }),
    cancelarAviso: (id) => rpcDona('cancelar_aviso', { p_id: +id }),
    marcarLote: (l) => rpcDona('marcar_lote', { p_produto: l.produto, p_nome: l.nome, p_quando: l.quando, p_unidades: l.unidades || null, p_imagem: l.imagem || null }),
    cancelarLote: (id) => rpcDona('cancelar_lote', { p_id: +String(id).replace(/^l/, '') }),
    salvarRegras: (r, p) => rpcDona('salvar_regras', { p_regras: r || null, p_premios: p || null }),
    entregar: (c) => rpcDona('entregar', { p_codigo: c }),
    darPontos: (m, n, mo) => rpcDona('dar_pontos', { p_membro: m, p_pontos: n, p_motivo: mo || null }),
    salvarEmails: (o) => rpcDona('salvar_emails', { p: o }),
  };

  window.PontosNuvem = {
    ativo: true, entrar, sync, ganhar, trocar, caixa, sair, entrarFila, ligarPush, dona,
    membro: () => (est && est.membro) || null,
    lojaLigada: () => !!(est && est.lojaLigada),
    minhasFilas: () => (est && est.minhasFilas) || [],
    loja: CFG.loja,
  };

  // primeira vez no Clube de verdade: tira a conta, os pontos e os avisos de exemplo da demonstração
  if (mudou || !est) { espelhaCupons([]); Est.mexe((s) => { s.avisos = []; }); Rec.sair(M); Pontos.espelhar(M, null); }
  else aplica(est);
  sync().then(() => ligarPush()).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync().catch(() => {}); });
})();
