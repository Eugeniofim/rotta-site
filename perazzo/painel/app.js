/* =====================================================
   PAINEL DA PERAZZO PARIS (30/11/2026) — nasceu do app da Milla (o CRM das imobiliárias da Ti Artes).
   Um app por cliente: a marca vem do config.js e os dados moram na sala dele no banco
   (sala 'perazzo'; jamais misturar um cliente com outro).

   A Perazzo é um receptivo de chauffeur e concierge em Paris. Quem chega são AGENTES DE VIAGEM
   brasileiros (B2B), pelo chat do site, pelo WhatsApp e pelo Instagram. O Assistente (o robô do
   cofre) atende 24 h e anota o lead; este painel é onde a equipe vê cada conversa, os Leads B2B
   (com o Resumo Perazzo) e responde pelo mesmo número.

   Um arquivo, sem framework, rotas por #/, um clique tratado por data-act:
     #/inicio     o que precisa da equipe agora (resumo do dia)
     #/whats      as conversas (whats.js)
     #/leads      os Leads B2B: Novo → Em contato → Cotação enviada → Fechado → Perdido
     #/servicos   os serviços da Perazzo, só leitura (servicos.js + dados/servicos.json)
     #/cerebro    o que o Assistente sabe: Oportunidades, Locais, Prioridades e Links oficiais (cerebro.js)
     #/gestao     só quem gere: relatórios com gráficos mensais (relatorios.js)
     #/equipe     só quem gere: quem recebe o aviso e quem entra no app
     #/assinatura o dono e a gerência: a mensalidade com o estúdio, o Pix e o "Já paguei" (assinatura.js)
     #/pagamento  o estúdio, o dono e a gerência: a mensalidade no cartão e os Créditos de IA (pagamento.js)

   Sem banco (config.js do fonte) abre a demonstração com agências e conversas inventadas.
   Com banco, só entra quem está na lista da sala (a RLS confere de novo no banco).
   ===================================================== */
'use strict';

const MARCA = (typeof APP_CONFIG !== 'undefined' && (APP_CONFIG.curto || APP_CONFIG.nome)) || 'Perazzo';
const SITE = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.site) || '';
/* quem responde 24 h pelo número (o robô do cofre); o painel nunca diz "Milla" */
const ROBO = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.robo) || 'Assistente';
const ICO = {
  whats: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-4.6A8 8 0 1 1 21 12zM9 10h6M9 14h4',
  leads: 'M4 5h16M7 12h10M10 19h4',
  servicos: 'M4 18h16M6 18a6 6 0 0 1 12 0M12 12V10M10.5 10h3',
  site: 'M4 12h16M12 4a16 16 0 0 1 0 16M12 4a16 16 0 0 0 0 16M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0',
  inicio: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  sair: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11',
  gestao: 'M3 21h18M6 17v-5M11 17V6M16 17v-8M20 17v-3',
  assinatura: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h4',
  equipe: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1a4 4 0 0 0-3-3.9M15.5 4.1a3.5 3.5 0 0 1 0 6.8',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  insta: 'M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 7h.01',
  tema: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  cerebro: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2v.5h5v-.5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z',
};
/* as camadas: o menu tem o que a equipe usa todo dia; quem gere ganha mais dois itens,
   separados por um traço: Equipe (avisos e quem entra no app) e Gestão (os relatórios).
   O terceiro campo é o nome curto, para a barra de baixo do celular. */
const MENU = [['inicio', 'Início'], ['whats', 'WhatsApp'], ['leads', 'Leads B2B', 'Leads'], ['servicos', 'Serviços'], ['cerebro', 'Cérebro'], ['equipe', 'Equipe'], ['gestao', 'Gestão']];
const SO_GESTOR = ['equipe', 'gestao'];
/* a Sua assinatura (assinatura.js) e o Plano e pagamento (pagamento.js) são telas sem item no menu:
   abrem pelas linhas embaixo do nome da empresa (computador) ou pelo topo da Gestão (celular) */
const TELAS = [...MENU.map(([id]) => id), 'assinatura', 'pagamento'];
const menuVisivel = () => MENU.filter(([id]) => !SO_GESTOR.includes(id) || GESTOR());
const menuOn = (id, tela) => tela === id;
const LEAD_ABERTO = s => !['atendido', 'perdido'].includes(s);

/* ---------- estado ---------- */
const S = { leadFiltro: 'abertos', leadOrigem: '', rotaAnterior: '', senhaNova: false, entrarMsg: '', primeiro: false };
/* quem entra no app: cada pessoa com o próprio e-mail; a sala diz o papel (meu_acesso) */
const AC = { lista: [], carregou: false, erro: '', salvando: false, semTabela: false };
/* 'gerente' não é papel no banco: é a Equipe (papel corretor no banco) com acessos.gerente = true */
const PAPEIS = [['corretor', 'Equipe', 'vê e responde conversas e leads; não mexe na Equipe'], ['gerente', 'Gerente', 'como a Equipe, e também vê e mexe na Equipe e vê a Gestão; não mexe em quem entra no app nem na assinatura'], ['dono', 'Dono', 'tudo, inclusive a Equipe e quem entra no app']];
const LD = { lista: [], carregou: false, buscando: false, erro: '' };
const EQ = { lista: [], carregou: false, buscando: false, erro: '', salvando: false, cfg: { modo: 'todos', prazoMin: 10, fds: 'segura' } };
/* o rodízio por produto do app da Milla (venda, locação, temporada) não existe aqui: a vez gira entre todas as pessoas */
const EQ_PRODUTOS = [];
const eqProds = x => (Array.isArray(x && x.produtos) && x.produtos.length ? x.produtos : EQ_PRODUTOS.map(p => p[0]));
const EQ_MAX = 5;
/* OS DIAS DE CADA PESSOA: os dias da semana em que ela recebe lead novo, 0 = domingo … 6 = sábado: a mesma conta
   do cofre (aviso-equipe.js, diasDe/deServico). Sem o campo, todos os dias. Fora dos dias dela, é como a folga. */
const EQ_DIAS = [[1, 'seg'], [2, 'ter'], [3, 'qua'], [4, 'qui'], [5, 'sex'], [6, 'sáb'], [0, 'dom']];
const eqDias = x => { const l = Array.isArray(x && x.dias) ? [...new Set(x.dias.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))] : []; return l.length ? l : EQ_DIAS.map(d => d[0]); };
const eqDiasTxt = l => l.length >= 7 ? 'todos os dias' : EQ_DIAS.filter(d => l.includes(d[0])).map(d => d[1]).join(', ');

/* ---------- peças ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const tag = (sc, t) => `<span class="tag tag-${sc}">${esc(t)}</span>`;
function av(nome, extra) {
  const ini = String(nome || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('') || '?';
  return `<span class="av p ${extra || ''}" title="${esc(nome)}" aria-label="${esc(nome)}">${esc(ini)}</span>`;
}
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3600); }
/* o monograma da Perazzo: o P da marca num círculo fino de latão */
const SIMBOLO = (cls = '') => `<svg class="simbolo ${cls}" viewBox="0 0 64 64" aria-hidden="true"><circle class="aro" cx="32" cy="32" r="30"/><circle class="aro2" cx="32" cy="32" r="26.5"/><text x="32" y="43.5" text-anchor="middle">P</text></svg>`;
/* a marca escrita: PERAZZO espaçada e, embaixo, Chauffeur & Concierge entre dois fios */
/* a marca pelo vetor do pacote (Manual da marca Perazzo v1, 03/12/2026): nunca o nome digitado numa fonte.
   Cada lugar com a versão e o tamanho mínimo do manual: barra lateral (sempre marinho) = 04 horizontal reduzido branco
   (≥ 220 px de desenho; 02 vertical reduzido quando a barra estreita); porta = 01 vertical com assinatura (≥ 260 px);
   faixa do celular = 07 monograma (cápsula ≥ 32 px). Marinho no claro, branco no escuro. */
const LOGO = `<span class="logo-pz"><img class="lg-h" src="arte/marca/perazzo_04_horizontal_reduzido_branco.svg" alt="Perazzo" width="249" height="83"><img class="lg-v" src="arte/marca/perazzo_02_vertical_reduzido_branco.svg" alt="Perazzo" width="184" height="142"></span>`;
const LOGO_PORTA = `<span class="logo-porta"><img class="lg-claro" src="arte/marca/perazzo_01_vertical_assinatura_marinho.svg" alt="Perazzo · L’excellence en mouvement" width="297" height="246"><img class="lg-escuro" src="arte/marca/perazzo_01_vertical_assinatura_branco.svg" alt="Perazzo · L’excellence en mouvement" width="297" height="246"></span>`;
const LOGO_CEL = `<span class="logo-mono"><img class="lg-claro" src="arte/marca/perazzo_07_monograma_marinho.svg" alt="Perazzo" width="48" height="64"><img class="lg-escuro" src="arte/marca/perazzo_07_monograma_branco.svg" alt="Perazzo" width="48" height="64"></span>`;

/* ---------- rota ---------- */
function rota() {
  const h = location.hash.replace(/^#\/?/, '');
  const [tela, param] = h.split('/');
  return { tela: TELAS.includes(tela) ? tela : 'inicio', param: param ? decodeURIComponent(param) : '' };
}
const ir = h => { location.hash = h; };

/* ---------- a porta: entra quem está na lista da sala (a RLS confere de novo no banco) ---------- */
const REAL = () => typeof WZ_REAL === 'function' && WZ_REAL();
const LOGADO = () => typeof isLoggedIn === 'function' && isLoggedIn();
/* quem gere: a conta do estúdio (admin), o dono e quem tem a GERÊNCIA (acessos.gerente, veio do app da Milla). GESTOR = vê e mexe na Equipe e vê a Gestão. A assinatura e quem entra no app ficam
   só com o dono e o estúdio (DONO). Na demonstração, a pessoa escolhida na entrada. */
const GESTOR = () => REAL() ? (WZ.papel === 'admin' || WZ.papel === 'dono' || WZ.gere === true) : demoPessoa().papel === 'dono';
const DONO = () => REAL() ? (WZ.papel === 'admin' || WZ.papel === 'dono') : demoPessoa().papel === 'dono';
/* A GERENTE VÊ A CONTA: a assinatura e o Plano e pagamento aparecem para o dono e para quem tem a gerência.
   Quem entra no app continua só com o dono. */
const VE_CONTA = () => DONO() || (REAL() && WZ.gere === true);
/* a moldura das telas de entrar: o fundo marinho, a marca grande e o pé discreto do estúdio */
const entrarMarca = (olho, titulo, sub) => `<div class="entrar-marca">${LOGO_PORTA}<span class="entrar-fio" aria-hidden="true"></span>${olho ? `<span class="olho">${olho}</span>` : ''}<h1>${titulo}</h1>${sub ? `<div class="sm">${sub}</div>` : ''}</div>`;
const ENTRAR_PE = '<div class="entrar-pe">Perazzo Paris<span aria-hidden="true">·</span>painel por studio Ti Artes</div>';
function vEntrar() {
  return `<div class="entrar-fundo"><form class="entrar-caixa" id="entrar-form" aria-label="Entrar no painel da ${esc(MARCA)}">
    ${entrarMarca('Painel da equipe', 'Entrar', 'Cada pessoa da equipe entra com o próprio e-mail e a própria senha.')}
    <label for="e-mail" class="sm b">E-mail</label><input id="e-mail" class="inp" type="email" autocomplete="username" required>
    <label for="e-senha" class="sm b">Senha</label><input id="e-senha" class="inp" type="password" autocomplete="current-password" required>
    <button type="submit" class="btn btn-navy btn-g">Entrar</button>
    <div class="sm" id="entrar-msg" role="status" style="text-align:center">${esc(S.entrarMsg)}</div>
    <div class="entrar-links"><button type="button" class="btn-texto" data-act="esqueci">Esqueci a senha</button><span aria-hidden="true">·</span><button type="button" class="btn-texto" data-act="primeiro">Primeiro acesso</button></div>
  </form>${ENTRAR_PE}</div>`;
}
/* primeiro acesso: a própria pessoa cria a senha; a conta só abre o app se o e-mail estiver na lista da sala */
function vPrimeiro() {
  return `<div class="entrar-fundo"><form class="entrar-caixa" id="primeiro-form" aria-label="Primeiro acesso">
    ${entrarMarca('Painel da equipe', 'Primeiro acesso', `Use o e-mail que o responsável da ${esc(MARCA)} pôs no painel e crie a sua senha. Ela é só sua: não mande para ninguém.`)}
    <label for="p-mail" class="sm b">E-mail</label><input id="p-mail" class="inp" type="email" autocomplete="username" required>
    <label for="p-senha" class="sm b">Crie a senha (mínimo 8 caracteres)</label><input id="p-senha" class="inp" type="password" minlength="8" autocomplete="new-password" required>
    <label for="p-senha2" class="sm b">Repita a senha</label><input id="p-senha2" class="inp" type="password" minlength="8" autocomplete="new-password" required>
    <button type="submit" class="btn btn-navy btn-g">Criar o meu acesso</button>
    <div class="sm" id="primeiro-msg" role="status" style="text-align:center"></div>
    <div class="entrar-links"><button type="button" class="btn-texto" data-act="primeiro-volta">Já tenho senha: entrar</button></div>
  </form>${ENTRAR_PE}</div>`;
}
/* conta de demonstração (sem banco): a mesma porta do app de verdade, para mostrar na venda.
   Cada pessoa entra como ela mesma, para mostrar as camadas: o dono vê a Gestão; o comercial, o dia a dia.
   As agências, os agentes e as conversas são inventados. */
const DEMO_CHAVE = 'perazzo_demo_dentro', DEMO_QUEM = 'perazzo_demo_quem';
const DEMO_PESSOAS = [
  { id: 'rodrigo', nome: 'Rodrigo', papel: 'dono', faz: 'dono', ve: 'Vê tudo, inclusive a Gestão: relatórios, equipe e acessos.' },
  { id: 'igor', nome: 'Igor', papel: 'corretor', faz: 'comercial', ve: 'Conversas, Leads B2B e serviços. Sem a Gestão.' },
];
function demoPessoa() {
  let id = '';
  try { id = localStorage.getItem(DEMO_QUEM) || (localStorage.getItem(DEMO_CHAVE) === '1' ? 'rodrigo' : ''); } catch (e) { id = demoPessoa.mem || ''; }
  return DEMO_PESSOAS.find(x => x.id === (id || demoPessoa.mem)) || { id: '', nome: '', papel: '', faz: '' };
}
function demoDentro() { return !!demoPessoa().id; }
function vEntrarDemo() {
  return `<div class="entrar-fundo"><div class="entrar-caixa entrar-demo" role="group" aria-label="Conta de demonstração">
    ${entrarMarca('Demonstração', 'Painel da equipe', `As agências, os agentes e as conversas daqui são inventados. No painel de verdade, cada pessoa entra com o próprio e-mail e a própria senha. Aqui, escolha quem você quer ser:`)}
    <div class="demo-pessoas">${DEMO_PESSOAS.map(x => `<button type="button" class="demo-pessoa" data-act="demo-entrar" data-v="${x.id}">${av(x.nome)}<span><b>${esc(x.nome)} <small>· ${esc(x.faz)}</small></b><span class="sm demo-ve">${esc(x.ve)}</span></span><i class="demo-seta" aria-hidden="true">›</i></button>`).join('')}</div>
  </div>${ENTRAR_PE}</div>`;
}
function vSenhaNova() {
  return `<div class="entrar-fundo"><form class="entrar-caixa" id="senha-form" aria-label="Criar senha nova">
    ${entrarMarca('Painel da equipe', 'Crie a sua senha nova', '')}
    <label for="s-nova" class="sm b">Senha nova (mínimo 8 caracteres)</label><input id="s-nova" class="inp" type="password" minlength="8" autocomplete="new-password" required>
    <button type="submit" class="btn btn-navy btn-g">Salvar e entrar</button>
    <div class="sm" id="senha-msg" role="status" style="text-align:center"></div>
  </form>${ENTRAR_PE}</div>`;
}
function vNaoDona() {
  return `${faixaCel()}<div class="topo"><h1>Painel da ${esc(MARCA)}</h1></div><div class="box"><b>Esta conta ainda não tem acesso ao painel da ${esc(MARCA)}.</b><div class="sm">${authEmail() ? 'Você entrou como ' + esc(authEmail()) + '. ' : ''}Peça ao responsável da ${esc(MARCA)} para pôr este e-mail em Equipe → Quem entra no app. Depois, é só entrar de novo.</div><button type="button" class="btn btn-line btn-p" data-act="sair">Sair desta conta</button></div>`;
}
function vSoGestor(titulo) {
  return `${faixaCel()}<div class="topo"><h1>${esc(titulo)}</h1></div><div class="box"><b>Só quem gere a ${esc(MARCA)} vê a ${esc(titulo)}.</b><div class="sm">Os relatórios e a equipe ficam com o dono e com quem ele põe como gerente. As conversas, os Leads B2B e os serviços estão no menu.</div></div>`;
}
/* quem é esta conta nesta sala: 'admin' (o estúdio), 'dono', 'corretor' ou nada */
async function confereDona() {
  if (!REAL() || !LOGADO() || WZ.dona !== null || confereDona.indo) return;
  confereDona.indo = true;
  try {
    await authEnsure();
    /* quem chega pelo link de confirmação do e-mail ainda não tem os dados da conta na sessão */
    if (!authUser() && authToken()) {
      const u = await comPrazo(SUPA_URL + '/auth/v1/user', { headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + authToken() } });
      if (u.status === 401) { authSave(null); return; }
      if (u.ok && SESSION) { SESSION.user = await u.json(); authSave(SESSION); }
    }
    const r = await supaFetch('rpc/meu_acesso', { method: 'POST', body: '{}' });
    if (r.status === 401) { authSave(null); return; }
    if (r.ok) {
      const papel = await r.json().catch(() => null);
      WZ.papel = typeof papel === 'string' ? papel : '';
      /* a gerência (21/11/2026): o corretor com acessos.gerente vê e mexe na Equipe e vê a Gestão. Ele continua
         'corretor' (o cofre segue deixando responder pelo app). Sala sem a função pode_equipe = só o dono, como antes. */
      WZ.gere = false;
      if (WZ.papel === 'corretor') {
        const g = await supaFetch('rpc/pode_equipe', { method: 'POST', body: '{}' }).catch(() => null);
        WZ.gere = !!(g && g.ok && (await g.json().catch(() => false)) === true);
      }
    } else {
      /* sala sem a lista de acesso (SQL antigo): vale só a dona, como antes */
      const c0 = await supaFetch('app_config?id=eq.1&select=owner_uid');
      const c = c0.ok ? await c0.json() : [];
      WZ.papel = c[0] && authUser() && c[0].owner_uid === authUser().id ? 'admin' : '';
    }
    WZ.dona = !!WZ.papel;
    /* quem tem acesso: a conta passa a lembrar onde fica este app (o Entrar do site usa) */
    if (WZ.dona && typeof authLembraApp === 'function') authLembraApp({ sala: APP_CONFIG.sala, nome: APP_CONFIG.nome, url: appHome() }).catch(() => {});
  } catch (e) { confereDona.falhou = true; /* sem rede: tenta de novo em 3 s, sem martelar o banco */ }
  finally {
    confereDona.indo = false;
    if (confereDona.falhou) { confereDona.falhou = false; setTimeout(render, 3000); } else render();
  }
}

/* ---------- o tema: claro (padrão, a marca) ou escuro (opcional, guardado só neste aparelho) ---------- */
function temaAtual() { try { return localStorage.getItem('perazzo_tema') === 'escuro' ? 'escuro' : 'claro'; } catch (e) { return temaAtual.mem || 'claro'; } }
function temaAplica() { document.documentElement.dataset.tema = temaAtual(); const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = temaAtual() === 'escuro' ? '#0B1526' : '#14243F'; }
function temaTroca() { const v = temaAtual() === 'escuro' ? 'claro' : 'escuro'; temaAtual.mem = v; try { localStorage.setItem('perazzo_tema', v); } catch (e) {} temaAplica(); }
const temaBotao = cls => `<button type="button" class="tema-btn ${cls || ''}" data-act="tema" aria-pressed="${temaAtual() === 'escuro'}" title="Tema escuro">${svg(ICO.tema)}<span>${temaAtual() === 'escuro' ? 'Tema claro' : 'Tema escuro'}</span></button>`;

/* ---------- menu lateral e barra do celular ---------- */
function contagens() {
  const leads = (REAL() ? LD.lista : (typeof wzDemo === 'function' ? (WZ_EXEMPLO || (WZ_EXEMPLO = wzDemo())).ped : [])).filter(p => p.status === 'novo').length;
  return { whats: typeof wzNaoLidas === 'function' ? wzNaoLidas() : 0, leads, cerebro: typeof cbNovas === 'function' ? cbNovas() : 0 };
}
function renderLado() {
  const r = rota(), n = contagens();
  const quem = REAL() && LOGADO() ? (authEmail() || '') + (WZ.gere && WZ.papel === 'corretor' ? ' · gerente' : ({ dono: ' · dono', corretor: ' · equipe' }[WZ.papel] || '')) : (REAL() ? '' : demoPessoa().nome + ' · ' + demoPessoa().faz + ' · demonstração');
  $('lado').innerHTML = `
    <a class="marca" href="#/inicio" aria-label="${esc(MARCA)}, início">${LOGO}</a>
    <div class="conta"><span class="conta-rot">Painel da equipe</span><b>${esc((typeof APP_CONFIG !== 'undefined' && APP_CONFIG.nome) || MARCA)}</b><span class="online"><i aria-hidden="true"></i>${esc(ROBO)} atendendo · 24 h</span></div>
    ${typeof asLinhaLado === 'function' && !(typeof pgJunta === 'function' && pgJunta()) ? asLinhaLado() : ''}
    ${typeof pgLinhaLado === 'function' ? pgLinhaLado() : ''}
    <nav class="menu" aria-label="Menu">${menuVisivel().map(([id, l]) => `<a class="mi ${menuOn(id, r.tela) ? 'on' : ''} ${id === SO_GESTOR[0] ? 'mi-gestao' : ''}" href="#/${id}" ${menuOn(id, r.tela) ? 'aria-current="page"' : ''}>${svg(ICO[id])}<span>${l}</span>${n[id] ? `<span class="n">${n[id]}</span>` : ''}</a>`).join('')}</nav>
    <div class="rodape">O ${esc(ROBO)} responde 24 h pelo número da ${esc(MARCA)}. Quem responde aqui assume a conversa; ele volta quando você devolver.</div>
    ${SITE ? `<a class="mi site" href="${esc(SITE)}" target="_blank" rel="noopener">${svg(ICO.site)}<span>Ver o site</span></a>` : ''}
    ${temaBotao('mi')}
    <div class="quem"><span class="sm">${esc(quem)}</span>${REAL() && LOGADO() ? `<button type="button" class="btn btn-line btn-p" data-act="sair">${svg(ICO.sair)}Sair</button>` : (REAL() ? '' : `<button type="button" class="btn btn-line btn-p" data-act="demo-sair">${svg(ICO.sair)}Trocar de pessoa</button>`)}</div>`;
  $('barra-cel').innerHTML = menuVisivel().map(([id, l, c]) => `<a href="#/${id}" class="${menuOn(id, r.tela) ? 'on' : ''}" ${menuOn(id, r.tela) ? 'aria-current="page"' : ''}>${svg(ICO[id])}<span>${c || l}</span>${n[id] ? `<span class="n-cel">${n[id]}</span>` : ''}</a>`).join('');
}
function faixaCel() {
  return `<div class="demo-faixa"><a href="#/inicio" class="faixa-marca" aria-label="${esc(MARCA)}, início">${LOGO_CEL}</a><span class="faixa-acoes">${temaBotao('so-icone')}${REAL() && LOGADO() ? '<button type="button" class="btn btn-line btn-p" data-act="sair">Sair</button>' : (REAL() ? '' : `<button type="button" class="btn btn-line btn-p" data-act="demo-sair" aria-label="Trocar de pessoa (agora: ${esc(demoPessoa().nome)})">${esc(demoPessoa().nome.split(' ')[0])} · trocar</button>`)}</span></div>`;
}

/* ---------- o lead B2B: o que o chat do site, o WhatsApp e o Instagram anotam na tabela pedidos ----------
   O chat do site (cofre, site-chat.js) grava: origem 'site', tipo 'contato', rotulo 'Lead B2B do site', nome,
   telefone (o WhatsApp do agente, só dígitos), email, mensagem (a conversa, "Agente: …" / "Assistente: …") e
   extra = { Agência, Instagram, Etiquetas ("transfer, grupo…"), Oportunidade, Resumo (o Resumo Perazzo, em texto) }.
   O robô do WhatsApp e do Instagram grava origem 'robo-whatsapp' / 'robo-instagram'. */
const LD_ORIGENS = [['site', 'Site'], ['whats', 'WhatsApp'], ['insta', 'Instagram']];
function ldOrigem(p) {
  const o = String((p && p.origem) || '').toLowerCase();
  if (o === 'site' || /site|chat/.test(o)) return ['site', 'Site'];
  if (/insta/.test(o)) return ['insta', 'Instagram'];
  if (/whats|robo/.test(o)) return ['whats', 'WhatsApp'];
  if (o === 'sistema') return ['sistema', 'Aviso do sistema'];
  return ['outro', o ? o : 'Outro'];
}
const ldEx = (p, ...k) => { const e = (p && p.extra) || {}; for (const x of k) if (e[x] != null && e[x] !== '' && typeof e[x] !== 'object') return String(e[x]); return ''; };
const ldAgencia = p => ldEx(p, 'Agência', 'Agencia', 'agencia') || (p && p.agencia) || '';
const ldInsta = p => (ldEx(p, 'Instagram', 'instagram') || (p && p.instagram) || '').replace(/^@+/, '');
/* as etiquetas chegam do Resumo Perazzo sem acento ("ocasiao especial"): na tela, com acento */
const LD_ETQ_NOME = { 'ocasiao especial': 'ocasião especial', familia: 'família', 'orcamento limitado': 'orçamento limitado', 'fora do cardapio': 'fora do cardápio', 'primeira viagem': 'primeira viagem' };
function ldEtiquetas(p) {
  const e = (p && p.extra) || {}, v = e.Etiquetas != null ? e.Etiquetas : e.etiquetas;
  return (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map(x => String(x).trim()).filter(Boolean).map(x => LD_ETQ_NOME[x.toLowerCase()] || x).slice(0, 8);
}
/* o Resumo Perazzo em texto ("Demanda: …", "Serviços Perazzo:" + "• …") vira linhas com rótulo e listas */
function ldResumoHtml(t) {
  const out = []; let lista = null;
  const fecha = () => { if (lista) { out.push('<ul>' + lista.join('') + '</ul>'); lista = null; } };
  for (const l0 of String(t || '').split('\n')) {
    const l = l0.trim(); if (!l) continue;
    const item = /^[•\-*]\s*(.+)$/.exec(l);
    if (item) { (lista = lista || []).push('<li>' + esc(item[1]) + '</li>'); continue; }
    fecha();
    const kv = /^([^:]{2,40}):\s*(.*)$/.exec(l);
    if (kv && kv[2]) out.push(`<p><b>${esc(kv[1])}</b> ${esc(kv[2])}</p>`);
    else if (kv) out.push(`<h4>${esc(kv[1])}</h4>`);
    else out.push(`<p>${esc(l)}</p>`);
  }
  fecha();
  return out.join('');
}
const ldResumo = p => ldEx(p, 'Resumo', 'resumo');
/* a primeira linha útil do Resumo Perazzo ("Demanda: …"), para a prévia */
function ldDemanda(p) {
  const r = ldResumo(p), m = /Demanda:\s*(.+)/.exec(r);
  return m ? m[1].trim() : (r.split('\n')[0] || '').trim();
}
const ldNome = p => p.nome || (typeof wzNum === 'function' ? wzNum(p.telefone) : p.telefone) || 'Sem nome';
/* a etapa que o painel mostra: 'visita marcada' (do app da Milla) vira Em contato */
const ldEtapa = p => p.status === 'visita marcada' ? 'em atendimento' : (WZ_STATUS.some(x => x[0] === p.status) ? p.status : 'novo');
const ldTemConversa = p => !!(p.telefone && typeof WZ !== 'undefined' && (WZ.lista || []).some(c => c.numero === p.telefone));
/* a conversa guardada no lead: cada linha "Agente: …" / "Assistente: …" vira um balão */
function ldConversaHtml(t) {
  const linhas = String(t || '').split('\n'), bal = [];
  for (const l of linhas) {
    const m = /^(Agente|Cliente|Assistente|Equipe|Perazzo)\s*:\s?(.*)$/i.exec(l);
    if (m) bal.push({ quem: m[1], tx: m[2] });
    else if (bal.length) bal[bal.length - 1].tx += '\n' + l;
    else bal.push({ quem: '', tx: l });
  }
  return `<div class="ld-conversa">${bal.filter(b => b.tx.trim()).map(b => {
    const robo = /assistente|perazzo|equipe/i.test(b.quem);
    return `<div class="ld-bal ${robo ? 'ld-bal-robo' : ''}">${b.quem ? `<span class="ld-bal-quem">${esc(/assistente/i.test(b.quem) ? ROBO : b.quem)}</span>` : ''}<span>${esc(b.tx.trim()).replace(/\n/g, '<br>')}</span></div>`;
  }).join('')}</div>`;
}
const ldOrigemTag = p => { const [o, t] = ldOrigem(p); return `<span class="origem origem-${o}">${esc(t)}</span>`; };
const ldEtiquetasHtml = (p, max) => { const l = ldEtiquetas(p); return l.length ? `<span class="etiquetas">${l.slice(0, max || 8).map(e => `<span class="etq">${esc(e)}</span>`).join('')}</span>` : ''; };

/* ---------- INÍCIO: o que precisa da equipe agora ---------- */
const IN = { carregando: false };
function saudacao() { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite'; }
const hoje = iso => iso && new Date(iso).toDateString() === new Date().toDateString();
async function inCarregar() {
  if (IN.carregando) return;
  IN.carregando = true;
  try { await Promise.all([typeof wzCarregar === 'function' ? wzCarregar('') : null, ldCarregar()]); } finally { IN.carregando = false; }
}
function vInicio() {
  const conv = (typeof WZ !== 'undefined' && WZ.lista) || [];
  const leads = (LD.lista || []).filter(p => ldOrigem(p)[0] !== 'sistema');
  const pausado = c => typeof wzPausado === 'function' && wzPausado(c);
  const novos = leads.filter(p => p.status === 'novo');
  const kpis = [
    ['Conversas hoje', conv.filter(c => hoje(c.ultimaEm)).length, 'no WhatsApp da ' + MARCA, '#/whats'],
    ['Leads novos', novos.length, 'agentes esperando a equipe', '#/leads'],
    ['Cotações em aberto', leads.filter(p => p.status === 'proposta').length, 'enviadas, sem resposta final', '#/leads'],
    ['Com a equipe', conv.filter(pausado).length, 'o ' + ROBO + ' fica quieto nelas', '#/whats'],
  ];
  const ORDEM_T = { quente: 0, morno: 1, frio: 2 };
  const precisa = novos.slice().sort((a, b) => ORDEM_T[tempDe(a)] - ORDEM_T[tempDe(b)]).slice(0, 6).map(p => {
    const eq = eqDoLead(p), ag = ldAgencia(p), dem = ldDemanda(p) || p.mensagem || '';
    return `<article class="pc">
      ${av(ldNome(p), 'pc-av')}
      <div class="pc-tx"><div class="pc-l1"><b>${esc(ldNome(p))}</b>${ag ? `<span class="pc-ag">${esc(ag)}</span>` : ''}${tempTag(p)}</div>
        ${dem ? `<p>${esc(dem)}</p>` : ''}
        <span class="pc-l3">${ldOrigemTag(p)}${ldEtiquetasHtml(p, 3)}<span class="sm">${esc(quandoLead(p.criadoEm))}${eq ? ' · ' + esc(eq.t) : ''}</span></span></div>
      ${ldTemConversa(p) ? `<a class="btn btn-navy btn-p" href="#/whats/${esc(p.telefone)}">Abrir a conversa</a>` : `<a class="btn btn-line btn-p" href="#/leads">Ver o lead</a>`}
    </article>`;
  }).join('');
  const ultimas = conv.slice(0, 5).map(c => `<a class="ult" href="#/whats/${esc(c.numero)}">${av(wzNome(c) || '?')}<span class="ult-tx"><b>${esc(wzNome(c))}</b><span class="sm">${esc((c.ultimaDir === 'robo' ? ROBO + ': ' : c.ultimaDir === 'equipe' ? 'Equipe: ' : '') + (c.ultima || ''))}</span></span><span class="ult-dir"><span class="sm num">${esc(wzQuando(c.ultimaEm))}</span>${c.naoLidas ? `<span class="wz-n">${c.naoLidas}</span>` : ''}</span></a>`).join('');
  const carregando = REAL() && (!LD.carregou || !(typeof WZ !== 'undefined' && WZ.carregou));
  const nomeDemo = REAL() || !demoPessoa().nome ? '' : ', ' + esc(demoPessoa().nome.split(' ')[0]);
  return `${faixaCel()}
    <header class="ini-topo"><div><span class="olho">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1>${saudacao()}${nomeDemo}.</h1><p class="lead-tx">O ${esc(ROBO)} atende os agentes de viagem no site, no WhatsApp e no Instagram da ${esc(MARCA)}. Aqui está o que chegou e o que precisa de você.</p>${REAL() ? '' : '<p class="sm">Demonstração: agências e conversas inventadas.</p>'}</div>
      <a class="btn btn-line" href="#/whats">${svg(ICO.whats)}Ver as conversas</a></header>
    <section class="kpis" aria-label="Resumo">${kpis.map(([t, v, s, h], i) => `<a class="kpi ${i === 1 && v ? 'quente' : ''}" href="${h}"><span class="kpi-rot">${esc(t)}</span><b class="num">${carregando ? '–' : v}</b><span class="sm">${esc(s)}</span></a>`).join('')}</section>
    <div class="ini-grade">
      <section class="bloco" aria-labelledby="t-precisa"><div class="bloco-cab"><h2 id="t-precisa">Precisa de você</h2><a class="sm" href="#/leads">Todos os leads</a></div>
        <div class="pcs">${carregando ? '<div class="sm vazio">Carregando…</div>' : (precisa || `<div class="vazio vazio-bonito"><span class="vazio-ico" aria-hidden="true">${SIMBOLO()}</span><b>Tudo em dia.</b><span class="sm">Quando um agente pedir uma cotação no site, no WhatsApp ou no Instagram, o lead aparece aqui.</span></div>`)}</div></section>
      <section class="bloco" aria-labelledby="t-ult"><div class="bloco-cab"><h2 id="t-ult">Últimas conversas</h2><a class="sm" href="#/whats">Abrir o WhatsApp</a></div>
        <div class="ults">${carregando ? '<div class="sm vazio">Carregando…</div>' : (ultimas || `<div class="vazio vazio-bonito"><span class="vazio-ico" aria-hidden="true">${svg(ICO.whats)}</span><b>Nenhuma conversa ainda.</b><span class="sm">Quando alguém escrever para o número da ${esc(MARCA)}, aparece aqui.</span></div>`)}</div></section>
    </div>`;
}

/* ---------- LEADS B2B: os agentes que o Assistente anotou ---------- */
async function ldCarregar() {
  if (!REAL()) { WZ_EXEMPLO = WZ_EXEMPLO || wzDemo(); LD.lista = WZ_EXEMPLO.ped; LD.carregou = true; return; }
  if (!LOGADO() || LD.buscando) return;
  LD.buscando = true;
  try {
    await authEnsure();
    const r = await supaFetch('pedidos?select=id,data,created_at&order=created_at.desc&limit=500');
    if (r.status === 401) { authSave(null); throw new Error('sessao'); }
    if (!r.ok) throw new Error('banco ' + r.status);
    LD.lista = (await r.json()).map(x => Object.assign({ criadoEm: x.created_at }, x.data || {}, { id: x.id }));
    LD.erro = ''; LD.carregou = true;
  } catch (e) { LD.erro = 'Não consegui ler os leads agora. Tente de novo em alguns segundos.'; }
  finally { LD.buscando = false; }
}
function quandoLead(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
const LD_PASSO = 40;
function vLeads() {
  const f = S.leadFiltro, o = S.leadOrigem;
  const todos = LD.lista;
  const daOrigem = todos.filter(p => !o || ldOrigem(p)[0] === o);
  const l = daOrigem.filter(p => f === 'todos' || (f === 'abertos' && LEAD_ABERTO(p.status)) || ldEtapa(p) === f || (String(f).startsWith('t:') && LEAD_ABERTO(p.status) && tempDe(p) === f.slice(2)));
  const conta = st => daOrigem.filter(p => ldEtapa(p) === st).length;
  /* as etapas em fila, como um funil deitado: cada uma filtra */
  const etapas = WZ_STATUS.map(([v, t], i) => `<button type="button" class="etapa etapa-${i} ${f === v ? 'on' : ''}" data-act="ld-filtro" data-v="${esc(v)}" aria-pressed="${f === v}"><span class="etapa-n num">${conta(v)}</span><span class="etapa-t">${esc(t)}</span></button>`).join('');
  const chips = [['abertos', 'Em aberto', daOrigem.filter(p => LEAD_ABERTO(p.status)).length], ['todos', 'Todos', daOrigem.length]];
  const chipsT = WZ_TEMPS.map(([t, n]) => ['t:' + t, n + 's', daOrigem.filter(p => LEAD_ABERTO(p.status) && tempDe(p) === t).length, t]);
  const origens = [['', 'Todas as origens', todos.length], ...LD_ORIGENS.map(([v, t]) => [v, t, todos.filter(p => ldOrigem(p)[0] === v).length])];
  const max = S.leadMax || LD_PASSO;
  const linha = p => {
    const nome = ldNome(p), ag = ldAgencia(p), ig = ldInsta(p), res = ldResumo(p), op = ldEx(p, 'Oportunidade', 'oportunidade');
    const tel = String(p.telefone || '').replace(/\D/g, ''), eq = eqDoLead(p);
    const sistema = ldOrigem(p)[0] === 'sistema';
    const outros = Object.entries(p.extra || {}).filter(([k, v]) => v && typeof v !== 'object' && !/^(agência|agencia|instagram|etiquetas|resumo|oportunidade|conversa)$/i.test(k)).map(([k, v]) => `${k}: ${v}`).join(' · ');
    return `<article class="ld ${sistema ? 'ld-sistema' : ''} ${S.leadFoco === p.id ? 'ld-foco' : ''}" data-ld="${esc(p.id)}">
      <div class="ld-cab">${av(nome)}<div class="ld-quem"><b>${esc(nome)}</b>${ag ? `<span class="ld-ag">${esc(ag)}</span>` : (sistema ? '' : `<span class="ld-ag sm">${esc(p.rotulo || 'Lead')}</span>`)}</div>
        <div class="ld-meta">${ldOrigemTag(p)}<span class="sm num">${esc(quandoLead(p.criadoEm))}</span></div></div>
      ${sistema ? '' : `<div class="ld-contatos">${p.email ? `<a href="mailto:${esc(p.email)}">${svg(ICO.mail)}<span>${esc(p.email)}</span></a>` : ''}${tel ? `<a href="https://wa.me/${esc(tel)}" target="_blank" rel="noopener">${svg(ICO.whats)}<span>${esc(typeof wzNum === 'function' ? wzNum(tel) : tel)}</span></a>` : ''}${ig ? `<a href="https://instagram.com/${esc(encodeURIComponent(ig))}" target="_blank" rel="noopener">${svg(ICO.insta)}<span>@${esc(ig)}</span></a>` : ''}</div>`}
      ${ldEtiquetasHtml(p) || op ? `<div class="ld-etq">${ldEtiquetasHtml(p)}${op ? `<span class="oport">${esc(op)}</span>` : ''}</div>` : ''}
      ${outros ? `<div class="sm ld-outros">${esc(outros)}</div>` : ''}
      ${res ? `<details class="ld-det ld-resumo"><summary><span class="ld-det-t">Resumo Perazzo</span><span class="ld-det-prev">${esc(ldDemanda(p))}</span></summary><div class="ld-resumo-tx">${ldResumoHtml(res)}</div></details>` : ''}
      ${p.mensagem ? `<details class="ld-det"><summary><span class="ld-det-t">${sistema ? 'Mensagem' : 'Conversa'}</span>${sistema ? `<span class="ld-det-prev">${esc(String(p.mensagem).split('\n')[0])}</span>` : ''}</summary>${ldConversaHtml(p.mensagem)}</details>` : ''}
      ${eq ? `<div class="sm eq-lead ${eq.sc}">${esc(eq.t)}</div>` : ''}
      <div class="ld-pe"><label class="ld-sel"><span class="sm">Etapa</span><select class="inp wz-st" data-act="ld-status" data-id="${esc(p.id)}" aria-label="Etapa do lead de ${esc(nome)}">${WZ_STATUS.map(([v, t]) => `<option value="${v}" ${ldEtapa(p) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="ld-sel"><span class="sm">Calor</span>${tempSelect(p, 'ld-temp')}</label>
        <span class="ld-acoes">${ldTemConversa(p) ? `<a class="btn btn-navy btn-p" href="#/whats/${esc(p.telefone)}">Abrir a conversa</a>` : (tel && !sistema ? `<a class="btn btn-line btn-p" href="https://wa.me/${esc(tel)}" target="_blank" rel="noopener">Chamar no WhatsApp</a>` : '')}</span></div>
    </article>`;
  };
  const vazio = todos.length
    ? `<div class="vazio vazio-bonito"><span class="vazio-ico" aria-hidden="true">${svg(ICO.leads)}</span><b>Nenhum lead neste filtro.</b><span class="sm">Troque a etapa ou a origem lá em cima.</span></div>`
    : `<div class="vazio vazio-bonito"><span class="vazio-ico" aria-hidden="true">${SIMBOLO()}</span><b>Nenhum lead ainda.</b><span class="sm">Quando um agente de viagem se cadastrar no chat do site ou pedir uma cotação no WhatsApp ou no Instagram, o lead aparece aqui, com o Resumo Perazzo.</span></div>`;
  return `${faixaCel()}<div class="topo"><div><span class="olho">Agentes de viagem</span><h1>Leads B2B</h1><p class="sm topo-sub">${REAL() ? 'Do chat do site, do WhatsApp e do Instagram. Mude a etapa conforme a conversa anda.' : 'Demonstração: agências e agentes inventados, dos últimos seis meses.'}</p></div></div>
    <div class="etapas" role="group" aria-label="Etapas">${etapas}</div>
    <div class="ld-filtros"><div class="chips">${chips.map(([v, t, q]) => `<button type="button" class="chip ${f === v ? 'on' : ''}" data-act="ld-filtro" data-v="${esc(v)}">${t} <span class="n">${q}</span></button>`).join('')}${chipsT.map(([v, t, q, c]) => `<button type="button" class="chip chip-${c} ${f === v ? 'on' : ''}" data-act="ld-filtro" data-v="${esc(v)}"><span class="bolinha" aria-hidden="true"></span>${t} <span class="n">${q}</span></button>`).join('')}</div>
      <label class="ld-origem-sel"><span class="oculto">Origem</span><select class="inp" data-act="ld-origem" aria-label="Origem dos leads">${origens.map(([v, t, q]) => `<option value="${v}" ${o === v ? 'selected' : ''}>${t} (${q})</option>`).join('')}</select></label></div>
    ${LD.erro ? `<div class="wz-aviso sm">${esc(LD.erro)}</div>` : ''}
    <div class="lead-lista">${!LD.carregou ? '<div class="sm">Carregando os leads…</div>' : (l.slice(0, max).map(linha).join('') || vazio)}</div>
    ${LD.carregou && l.length > max ? `<button type="button" class="btn btn-line ld-mais" data-act="ld-mais">Mostrar mais ${Math.min(LD_PASSO, l.length - max)} de ${l.length - max}</button>` : ''}`;
}

/* ---------- EQUIPE: quem recebe o aviso de cada lead no WhatsApp ----------
   Quando o Assistente anota um lead, o cofre (aviso-equipe.js) manda para cada pessoa desta lista,
   saindo do número da empresa, o lead com os botões Confirmar / Outro horário / Eu assumo.
   A lista mora na sala: itens · equipe_wa, uma linha por número (só a dona grava — RLS). */
const EQ_ACAO = { confirmado: 'confirmou', outro: 'pediu outro horário', assumido: 'assumiu a conversa' };
function eqDoLead(p) {
  const e = p && p.equipe;
  if (!e) return null;
  if (e.resposta) return { sc: 'ok', t: `${e.resposta.por} ${EQ_ACAO[e.resposta.acao] || e.resposta.acao}${e.resposta.clienteAvisado === false ? ' · o agente não foi avisado pelo ' + ROBO + ' (passou de 24 h): fale direto' : ''}` };
  if (e.modo === 'rodizio') {
    if (e.esgotou) return { sc: 'warn', t: 'Ninguém respondeu: ' + (e.avisados || []).join(', ') + ' foram avisadas' };
    if (e.vez) {
      const dp = e.prazo ? new Date(e.prazo) : null, mesmoDia = dp && dp.toDateString() === new Date().toDateString();
      const hora = dp ? (mesmoDia ? '' : dp.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') + ' ') + dp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
      const prod = (EQ_PRODUTOS.find(x => x[0] === e.produto) || [, ''])[1];
      return { sc: '', t: `Vez de ${e.vez}${prod ? ' (' + prod.toLowerCase() + ')' : ''}${e.doDono ? ' · já atendeu este cliente' : ''}${hora ? ' · passa às ' + hora + ' se ninguém tocar' : ''}${(e.passouDe || []).length ? ' · passou de ' + e.passouDe.join(', ') : ''}` };
    }
  }
  if ((e.avisados || []).length) return { sc: '', t: 'Aviso no WhatsApp: ' + e.avisados.join(', ') + ' · esperando alguém tocar' };
  if ((e.falhou || []).length) return { sc: 'warn', t: 'O aviso não saiu: ' + (e.falhou[0].porque || 'erro') };
  return null;
}
/* FOLGA: quem está de folga não recebe lead novo.
   De folga = ativo: false na linha dela (itens · equipe_wa). O cofre (aviso-equipe.js, equipeDe) já pula quem tem
   ativo false: ela não entra na vez do rodízio nem no "todos de uma vez". Ela continua na lista;
   um toque em "Voltou da folga" devolve. Toda gravação da pessoa passa por eqDados, para a folga não sumir quando se
   mexe nos dias. */
const eqDados = (x, muda) => { const y = Object.assign({}, x, muda || {});
  return { nome: y.nome, numero: y.numero, ...(y.produtos ? { produtos: y.produtos } : {}), ...(Array.isArray(y.dias) && y.dias.length && y.dias.length < 7 ? { dias: y.dias } : {}),
    ...(y.folga ? { ativo: false, folgaDesde: y.folgaDesde || new Date().toISOString() } : {}) }; };
const eqDiaFolga = x => { const d = x.folgaDesde ? new Date(x.folgaDesde) : null; return d && !isNaN(d) ? d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''; };
/* o WhatsApp da pessoa, só dígitos com o país: "+33 6 12 34 56 78" fica 33612345678; um número do Brasil sem o +55 ganha o 55 */
const eqNum = v => { const t = String(v || '').trim(); let d = t.replace(/\D/g, ''); if (/^00/.test(t)) d = d.slice(2); else if (!/^\+/.test(t) && (d.length === 10 || d.length === 11)) d = '55' + d; return d.length >= 11 && d.length <= 15 ? d : ''; };
async function eqCarregar() {
  if (!REAL()) { if (!EQ.carregou) { EQ.lista = DEMO_EQUIPE.map(x => Object.assign({}, x)); EQ.cfg = { modo: 'rodizio', prazoMin: 10, fds: 'segura' }; } EQ.carregou = true; return; }
  if (!LOGADO() || EQ.buscando) return;
  EQ.buscando = true;
  try {
    await authEnsure();
    const r = await supaFetch('itens?colecao=eq.equipe_wa&apagado=eq.false&select=id,dados&order=atualizado_em.asc&limit=20');
    if (r.status === 401) { authSave(null); throw new Error('sessao'); }
    if (!r.ok) throw new Error('banco ' + r.status);
    EQ.lista = (await r.json()).map(x => ({ nome: (x.dados && x.dados.nome) || 'Equipe', numero: (x.dados && x.dados.numero) || x.id, ...(x.dados && Array.isArray(x.dados.produtos) ? { produtos: x.dados.produtos } : {}),
      ...(x.dados && Array.isArray(x.dados.dias) && x.dados.dias.length ? { dias: x.dados.dias } : {}),
      ...(x.dados && x.dados.ativo === false ? { folga: true, folgaDesde: x.dados.folgaDesde || '' } : {}) }));
    try {
      const c = await supaFetch('itens?colecao=eq.equipe_cfg&id=eq.cfg&apagado=eq.false&select=dados');
      const l = c.ok ? await c.json() : [];
      /* EQ.cfgResto (19/11/2026): o que a tela não mostra (repasse: false = fila estrita; acompanhar = nenhum lead parado)
         precisa voltar intacto quando o dono muda o modo ou o prazo; antes, gravar aqui apagava os dois */
      if (l[0] && l[0].dados) { EQ.cfgResto = Object.assign({}, l[0].dados); EQ.cfg = { modo: l[0].dados.modo === 'rodizio' ? 'rodizio' : 'todos', prazoMin: +l[0].dados.prazoMin || 10, fds: l[0].dados.fds === 'igual' ? 'igual' : 'segura' }; }
    } catch (x) { /* sem a configuração: avisa todos, como antes */ }
    EQ.erro = ''; EQ.carregou = true;
  } catch (e) { EQ.erro = 'Não consegui ler a equipe agora. Tente de novo em alguns segundos.'; }
  finally { EQ.buscando = false; }
}
/* ---------- QUEM ENTRA NO APP ----------
   A lista mora na sala: acessos (e-mail, nome, papel). Só quem gere vê e muda (RLS).
   A pessoa cria a própria senha em "Primeiro acesso": aqui não existe campo de senha. */
const acMail = v => String(v || '').trim().toLowerCase();
const acOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
async function acCarregar() {
  if (!REAL()) { if (!AC.carregou) AC.lista = [{ email: 'rodrigo@exemplo.com', nome: 'Rodrigo', papel: 'dono' }, { email: 'igor@exemplo.com', nome: 'Igor', papel: 'corretor' }]; AC.carregou = true; return; }
  if (!LOGADO()) return;
  try {
    await authEnsure();
    let r = await supaFetch('acessos?select=email,nome,papel,gerente&order=criado_em.asc&limit=50');
    AC.temGerente = r.status !== 400;
    /* sala sem a coluna da gerência (antes do SQL de 21/11/2026): a lista de sempre */
    if (r.status === 400) r = await supaFetch('acessos?select=email,nome,papel&order=criado_em.asc&limit=50');
    if (r.status === 404) { AC.semTabela = true; AC.carregou = true; return; }
    if (!r.ok) throw new Error('banco ' + r.status);
    AC.lista = await r.json(); AC.erro = ''; AC.semTabela = false; AC.carregou = true;
  } catch (e) { AC.erro = 'Não consegui ler quem entra no app agora. Tente de novo em alguns segundos.'; }
}
function acConvite(x) {
  return `Oi, ${x.nome || ''}! O seu acesso ao painel da ${MARCA} está liberado.\n1. Abra ${appHome()}\n2. Toque em "Primeiro acesso: criar a minha senha"\n3. Use este e-mail: ${x.email}\n4. Crie a sua senha.\n5. Vai chegar um e-mail de "Ti Arts", em inglês ("Confirm your email address"): abra neste mesmo celular e toque em "Confirm email address".\nA senha é só sua: não mande para ninguém.`;
}
/* o WhatsApp da pessoa, se ela também está na lista de avisos com o mesmo primeiro nome */
function acWhats(x) {
  const pn = s => String(s || '').trim().split(/\s+/)[0].toLowerCase();
  const eq = EQ.lista.find(y => pn(y.nome) && pn(y.nome) === pn(x.nome));
  return eq ? eq.numero : '';
}
function vAcessos() {
  if (AC.semTabela) return `<div class="box ac-box"><div class="sm">A lista de acesso ainda não foi ligada nesta conta. Fale com o studio Ti Artes.</div></div>`;
  const papel = x => (PAPEIS.find(p => p[0] === (x.papel === 'corretor' && x.gerente ? 'gerente' : x.papel)) || PAPEIS[0])[1];
  const gere = x => AC.temGerente && REAL() && x.papel === 'corretor'
    ? `<button type="button" class="btn btn-line btn-p" data-act="ac-gerente" data-e="${esc(x.email)}" aria-pressed="${x.gerente ? 'true' : 'false'}">${x.gerente ? 'Tirar a gerência' : 'Dar a gerência'}</button>` : '';
  const linha = x => {
    const wa = acWhats(x);
    return `<div class="lead eq-linha">${av(x.nome || x.email)}<span class="lt"><b>${esc(x.nome || x.email)}</b><span class="sm">${esc(x.email)} · ${esc(papel(x))}</span></span>
    <span class="lr ac-acoes">${gere(x)}${wa ? `<a class="btn btn-line btn-p" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(acConvite(x))}" target="_blank" rel="noopener">Mandar o convite</a>` : ''}<button type="button" class="btn btn-line btn-p" data-act="ac-copiar" data-e="${esc(x.email)}">Copiar o convite</button><button type="button" class="btn btn-line btn-p" data-act="ac-tirar" data-e="${esc(x.email)}" aria-label="Tirar o acesso de ${esc(x.nome || x.email)}">Tirar</button></span></div>`;
  };
  return `<div class="box ac-box">
      <div class="sm">Cada pessoa entra com o próprio e-mail e cria a própria senha em "Primeiro acesso", na tela de entrar. Ninguém passa senha para ninguém. ${REAL() ? '' : 'Demonstração: a lista não é gravada.'}</div>
    </div>
    ${AC.erro ? `<div class="wz-aviso sm">${esc(AC.erro)}</div>` : ''}
    <div class="lead-lista">${!AC.carregou ? '<div class="sm">Carregando…</div>' : (AC.lista.map(linha).join('') || '<div class="box sm">Ninguém da equipe entra no app ainda.</div>')}</div>
    <form class="box eq-form" id="ac-form" aria-label="Dar acesso ao app">
      <label class="sm b" for="ac-nome">Nome</label><input id="ac-nome" class="inp" maxlength="40" placeholder="Ex.: Camille" autocomplete="off" required>
      <label class="sm b" for="ac-mail">E-mail da pessoa</label><input id="ac-mail" class="inp" type="email" maxlength="120" placeholder="nome@email.com" autocomplete="off" required>
      <label class="sm b" for="ac-papel">O que pode fazer</label><select id="ac-papel" class="inp">${PAPEIS.map(([v, t, d]) => `<option value="${v}">${t}: ${d}</option>`).join('')}</select>
      <button type="submit" class="btn btn-navy" ${AC.salvando ? 'disabled' : ''}>Dar acesso</button>
    </form>`;
}
function vEquipe() {
  const cheia = EQ.lista.length >= EQ_MAX;
  const rz = EQ.cfg.modo === 'rodizio';
  const prods = x => `<span class="eq-prods" role="group" aria-label="O que ${esc(x.nome)} atende">${EQ_PRODUTOS.map(([v, t]) => `<button type="button" class="chip ${eqProds(x).includes(v) ? 'on' : ''}" data-act="eq-prod" data-n="${esc(x.numero)}" data-p="${v}" aria-pressed="${eqProds(x).includes(v)}">${t}</button>`).join('')}</span>`;
  const folga = x => x.folga ? `<span class="sm eq-folga">De folga${eqDiaFolga(x) ? ' desde ' + eqDiaFolga(x) : ''}: não recebe lead novo</span>` : '';
  const dias = x => `<span class="eq-dias" role="group" aria-label="Dias em que ${esc(x.nome)} recebe lead novo"><span class="sm">Dias</span>${EQ_DIAS.map(([d, t]) => `<button type="button" class="chip ${eqDias(x).includes(d) ? 'on' : ''}" data-act="eq-dia" data-n="${esc(x.numero)}" data-d="${d}" aria-pressed="${eqDias(x).includes(d)}">${t}</button>`).join('')}</span>`;
  const linha = x => `<div class="lead eq-linha ${x.folga ? 'eq-de-folga' : ''}">${av(x.nome)}<span class="lt"><b>${esc(x.nome)}</b><span class="sm">${esc(typeof wzNum === 'function' ? wzNum(x.numero) : x.numero)}</span>${folga(x)}${rz ? prods(x) : ''}${dias(x)}</span>
    <span class="lr eq-acoes"><button type="button" class="btn btn-line btn-p eq-folga-btn ${x.folga ? 'on' : ''}" data-act="eq-folga" data-n="${esc(x.numero)}" aria-pressed="${x.folga ? 'true' : 'false'}" aria-label="${x.folga ? esc(x.nome) + ' voltou da folga' : 'Pôr ' + esc(x.nome) + ' de folga'}">${x.folga ? 'Voltou da folga' : 'De folga'}</button><button type="button" class="btn btn-line btn-p" data-act="eq-tirar" data-n="${esc(x.numero)}" aria-label="Tirar ${esc(x.nome)} da lista">Tirar</button></span></div>`;
  const todasFolga = EQ.carregou && EQ.lista.length > 0 && EQ.lista.every(x => x.folga);
  return `${faixaCel()}<div class="topo"><div><h1>Equipe <small>· quem recebe os avisos e quem entra no app</small></h1>${REAL() ? '' : '<div class="sm" style="margin-top:4px">Demonstração: a lista não é gravada.</div>'}</div></div>
    <h2 class="ac-tit">Quem recebe o aviso de cada pedido</h2>
    <div class="box eq-modo-box">
      <div class="b">Como avisar a equipe</div>
      <div class="eq-modo" role="group" aria-label="Como avisar a equipe">
        <button type="button" data-act="eq-modo" data-v="todos" aria-pressed="${!rz}" class="${rz ? '' : 'on'}">Todos de uma vez</button>
        <button type="button" data-act="eq-modo" data-v="rodizio" aria-pressed="${rz}" class="${rz ? 'on' : ''}">Rodízio, uma por vez</button>
      </div>
      ${rz ? `<div class="sm">A vez gira entre as pessoas da lista. Só a da vez recebe o aviso; se ela não tocar em <select class="inp wz-st" data-act="eq-prazo" aria-label="Prazo para tocar">${[5, 10, 15, 30].map(m => `<option value="${m}" ${EQ.cfg.prazoMin === m ? 'selected' : ''}>${m} min</option>`).join('')}</select>, passa para a próxima. À noite, o prazo começa às 9h. No fim de semana, <select class="inp wz-st" data-act="eq-fds" aria-label="Fim de semana"><option value="segura" ${EQ.cfg.fds !== 'igual' ? 'selected' : ''}>o aviso chega, mas só passa adiante na segunda às 9h</option><option value="igual" ${EQ.cfg.fds === 'igual' ? 'selected' : ''}>gira igual aos outros dias</option></select>. Quem não respondeu perde a vez, e o agente que volta fica com quem já atendeu.</div>` : '<div class="sm">Todo lead chega para todas as pessoas da lista; vale o primeiro toque.</div>'}
    </div>
    <div class="box">
      <div>Quando o ${esc(ROBO)} anota um lead (um pedido de cotação, um cadastro no chat do site), ${rz ? 'a pessoa da vez' : 'cada pessoa desta lista'} recebe no WhatsApp dela, saindo do número da ${esc(MARCA)}, o lead com 3 botões:</div>
      <div class="eq-botoes"><span><b>Confirmar</b> o agente recebe a confirmação na hora.</span><span><b>Outro horário</b> o ${esc(ROBO)} pede outros dias ao agente.</span><span><b>Eu assumo</b> o ${esc(ROBO)} fica quieto na conversa e você recebe o link para falar com o agente.</span></div>
      <div class="sm">Vale o primeiro toque: quem tocar depois fica sabendo quem já respondeu. Até ${EQ_MAX} pessoas.</div>
      <div class="sm">Folga: toque em <b>De folga</b> no nome da pessoa e ela não recebe lead novo${rz ? ' (a vez passa para a próxima pessoa)' : ''}. Na volta, toque em <b>Voltou da folga</b>.</div>
      <div class="sm">Dias: marque os dias em que cada pessoa recebe lead novo. Fora dos dias dela, é como a folga. Num dia sem ninguém marcado, recebe quem trabalha no dia seguinte.</div>
    </div>
    ${EQ.erro ? `<div class="wz-aviso sm">${esc(EQ.erro)}</div>` : ''}
    ${todasFolga ? '<div class="wz-aviso sm">Toda a equipe está de folga: os leads ficam só aqui no painel, em Leads B2B, sem aviso no WhatsApp.</div>' : ''}
    <div class="lead-lista">${!EQ.carregou ? '<div class="sm">Carregando a equipe…</div>' : (EQ.lista.map(linha).join('') || '<div class="box sm">Ninguém na lista ainda: os leads só aparecem aqui no painel, em Leads B2B.</div>')}</div>
    ${cheia ? '' : `<form class="box eq-form" id="eq-form" aria-label="Pôr alguém na equipe">
      <label class="sm b" for="eq-nome">Nome</label><input id="eq-nome" class="inp" maxlength="40" placeholder="Ex.: Camille" autocomplete="off" required>
      <label class="sm b" for="eq-num">WhatsApp com o código do país</label><input id="eq-num" class="inp" inputmode="tel" placeholder="+33 6 12 34 56 78" autocomplete="off" required>
      <button type="submit" class="btn btn-navy" ${EQ.salvando ? 'disabled' : ''}>Pôr na equipe</button>
    </form>`}
    <h2 class="ac-tit">Quem entra no app</h2>
    ${DONO() ? vAcessos() : '<div class="box ac-box"><div class="sm">Quem entra no app fica com o dono. Para dar ou tirar o acesso de alguém ao app, fale com ele.</div></div>'}
    <div class="sm eq-nota">A Meta aprova a mensagem de aviso uma vez só, em minutos até 1 dia. Enquanto isso, o aviso só chega para quem mandou qualquer mensagem ao número da ${esc(MARCA)} nas últimas 24 h. Quem escreve ao número da ${esc(MARCA)} é atendido como agente: é assim que dá para testar sozinho, pedindo uma cotação.</div>`;
}
/* uma linha da tabela itens da sala (colecao, id, dados, apagado), gravada por cima da que existir.
   Apagar = apagado: true (quem lê filtra apagado = false). Sem banco (demonstração), não grava nada e diz que deu certo. */
async function itGrava(colecao, id, dados, apagado) {
  if (!REAL()) return true;
  try {
    await authEnsure();
    const r = await supaFetch('itens?on_conflict=colecao,id', { method: 'POST', body: JSON.stringify({ colecao, id, dados, apagado: !!apagado }), headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
    return r.ok;
  } catch (e) { return false; }
}
const eqGravaCfg = () => itGrava('equipe_cfg', 'cfg', Object.assign({}, EQ.cfgResto || {}, { modo: EQ.cfg.modo, prazoMin: EQ.cfg.prazoMin, fds: EQ.cfg.fds }), false);
const eqGrava = (numero, dados, apagado) => itGrava('equipe_wa', numero, dados, apagado);

/* ---------- cliques e formulários ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el || el.dataset.act.startsWith('wz-')) return;
  const a = el.dataset.act, v = el.dataset.v;
  if (a === 'ir') { e.preventDefault(); ir(el.dataset.h); return; }
  if (a === 'ld-filtro') { S.leadFiltro = v; S.leadMax = 0; render(); return; }
  if (a === 'ld-mais') { S.leadMax = (S.leadMax || LD_PASSO) + LD_PASSO; render(); return; }
  if (a === 'tema') { temaTroca(); renderLado(); const f = document.querySelector('.demo-faixa .tema-btn'); if (f) f.outerHTML = temaBotao('so-icone'); return; }
  if (a === 'eq-modo') {
    const antes = EQ.cfg.modo; EQ.cfg.modo = v === 'rodizio' ? 'rodizio' : 'todos';
    const ok = await eqGravaCfg(); if (!ok) EQ.cfg.modo = antes;
    toast(!ok ? 'Não gravou. Tente de novo.' : EQ.cfg.modo === 'rodizio' ? 'Rodízio ligado: o próximo pedido vai só para a pessoa da vez.' : 'Todos de uma vez: o próximo pedido chega para toda a equipe.'); render(); return;
  }
  if (a === 'eq-prod') {
    const x = EQ.lista.find(y => y.numero === el.dataset.n); if (!x) return;
    const atual = eqProds(x), p = el.dataset.p, novo = atual.includes(p) ? atual.filter(y => y !== p) : [...atual, p];
    if (!novo.length) { toast('Cada pessoa precisa atender pelo menos um produto.'); return; }
    const antes = x.produtos; x.produtos = EQ_PRODUTOS.map(y => y[0]).filter(y => novo.includes(y));
    const ok = await eqGrava(x.numero, eqDados(x), false);
    if (!ok) x.produtos = antes;
    toast(ok ? x.nome + ' atende: ' + x.produtos.map(y => (EQ_PRODUTOS.find(z => z[0] === y) || [, y])[1].toLowerCase()).join(', ') + '.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'eq-dia') {
    const x = EQ.lista.find(y => y.numero === el.dataset.n); if (!x) return;
    const d = Number(el.dataset.d), atual = eqDias(x), novo = atual.includes(d) ? atual.filter(y => y !== d) : [...atual, d];
    if (!novo.length) { toast('Cada pessoa precisa de pelo menos um dia.'); return; }
    const antes = x.dias; x.dias = novo.length >= 7 ? undefined : EQ_DIAS.map(y => y[0]).filter(y => novo.includes(y));
    el.disabled = true;
    const ok = await eqGrava(x.numero, eqDados(x), false);
    if (!ok) x.dias = antes;
    toast(ok ? x.nome + ' recebe lead novo: ' + eqDiasTxt(eqDias(x)) + '.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'eq-folga') {
    const x = EQ.lista.find(y => y.numero === el.dataset.n); if (!x) return;
    const vai = !x.folga, desde = vai ? new Date().toISOString() : '';
    el.disabled = true;
    const ok = await eqGrava(x.numero, eqDados(x, { folga: vai, folgaDesde: desde }), false);
    if (ok) { x.folga = vai; x.folgaDesde = desde; }
    const rz = EQ.cfg.modo === 'rodizio';
    toast(!ok ? 'Não gravou. Tente de novo.' : vai ? x.nome + ' está de folga: não recebe lead novo' + (rz ? '; a vez passa para a próxima pessoa.' : '.') : x.nome + ' voltou da folga' + (rz ? ' e entra de novo no rodízio.' : ' e volta a receber os avisos.'));
    render(); return;
  }
  if (a === 'eq-tirar') {
    const x = EQ.lista.find(y => y.numero === el.dataset.n); if (!x) return;
    if (!confirm('Tirar ' + x.nome + ' da equipe? Esse número deixa de receber o aviso dos pedidos.')) return;
    el.disabled = true;
    const ok = await eqGrava(x.numero, eqDados(x), true);
    if (ok) EQ.lista = EQ.lista.filter(y => y !== x);
    toast(ok ? x.nome + ' saiu da equipe.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'primeiro') { S.primeiro = true; render(); return; }
  if (a === 'primeiro-volta') { S.primeiro = false; render(); return; }
  if (a === 'ac-copiar') {
    const x = AC.lista.find(y => y.email === el.dataset.e); if (!x) return;
    const t = acConvite(x);
    try { await navigator.clipboard.writeText(t); toast('Convite copiado: cole no WhatsApp de ' + (x.nome || x.email) + '.'); }
    catch (e) { window.prompt('Copie o convite:', t); }
    return;
  }
  if (a === 'ac-gerente') {
    const x = AC.lista.find(y => y.email === el.dataset.e); if (!x || !DONO()) return;
    const vira = !x.gerente;
    if (!confirm(vira ? (x.nome || x.email) + ' passa a ver e mexer na Equipe e a ver a Gestão. Quem entra no app e a assinatura continuam só com o dono. Dar a gerência?' : 'Tirar a gerência de ' + (x.nome || x.email) + '? Ela continua entrando no app, sem a Equipe e a Gestão.')) return;
    el.disabled = true;
    let ok = false;
    try { await authEnsure(); const r = await supaFetch('acessos?email=eq.' + encodeURIComponent(x.email), { method: 'PATCH', body: JSON.stringify({ gerente: vira }), headers: { Prefer: 'return=minimal' } }); ok = r.ok; } catch (e) { ok = false; }
    if (ok) x.gerente = vira;
    toast(ok ? (vira ? (x.nome || x.email) + ' agora é gerente: na próxima vez que abrir o app, vê a Equipe e a Gestão.' : (x.nome || x.email) + ' não é mais gerente.') : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'ac-tirar') {
    const x = AC.lista.find(y => y.email === el.dataset.e); if (!x) return;
    if (!confirm('Tirar o acesso de ' + (x.nome || x.email) + '? Essa pessoa deixa de entrar no app na hora.')) return;
    el.disabled = true;
    let ok = true;
    if (REAL()) { try { await authEnsure(); const r = await supaFetch('acessos?email=eq.' + encodeURIComponent(x.email), { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); ok = r.ok; } catch (e) { ok = false; } }
    if (ok) AC.lista = AC.lista.filter(y => y !== x);
    toast(ok ? (x.nome || x.email) + ' não entra mais no app.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'demo-entrar') { const id = DEMO_PESSOAS.some(x => x.id === v) ? v : 'rodrigo'; demoPessoa.mem = id; try { localStorage.setItem(DEMO_QUEM, id); localStorage.setItem(DEMO_CHAVE, '1'); } catch (x) {} S.rotaAnterior = ''; location.hash = '#/inicio'; render(); return; }
  if (a === 'demo-sair') { demoPessoa.mem = ''; try { localStorage.removeItem(DEMO_QUEM); localStorage.removeItem(DEMO_CHAVE); } catch (x) {} render(); return; }
  if (a === 'sair') { await authSignOut(); WZ.dona = null; WZ.papel = ''; WZ.gere = false; if (typeof AS !== 'undefined') Object.assign(AS, { dados: null, carregou: false, semFuncao: false, erro: '' }); if (typeof PG !== 'undefined') Object.assign(PG, { dados: null, carregou: false, buscando: false, erro: '', proibido: false, confirmando: false, indo: false, salvando: false, msg: '', msgCor: '', msgFica: false }); AC.carregou = false; AC.lista = []; EQ.carregou = false; if (typeof cbZera === 'function') cbZera(); WZ.lista = []; WZ.carregou = false; LD.lista = []; LD.carregou = false; S.entrarMsg = ''; render(); return; }
  if (a === 'esqueci') {
    const email = ($('e-mail') && $('e-mail').value.trim()) || '';
    if (!email) { $('entrar-msg').textContent = 'Escreva o seu e-mail acima e toque de novo em "Esqueci a senha".'; return; }
    el.disabled = true;
    const r = await authReset(email);
    el.disabled = false;
    $('entrar-msg').textContent = r.ok ? 'Pronto: chegou um e-mail com o link para criar a senha nova. Abra o link neste mesmo aparelho.' : (r.error || 'Não consegui mandar agora. Tente de novo.');
  }
});
document.addEventListener('change', async e => {
  if (e.target.dataset.act === 'ld-origem') { S.leadOrigem = e.target.value; S.leadMax = 0; render(); return; }
  if (e.target.dataset.act === 'eq-fds') {
    const antes = EQ.cfg.fds; EQ.cfg.fds = e.target.value === 'igual' ? 'igual' : 'segura';
    const ok = await eqGravaCfg(); if (!ok) EQ.cfg.fds = antes;
    toast(!ok ? 'Não gravou. Tente de novo.' : EQ.cfg.fds === 'igual' ? 'No fim de semana o rodízio gira igual aos outros dias.' : 'No fim de semana o aviso chega, mas só passa adiante na segunda às 9h.'); render(); return;
  }
  if (e.target.dataset.act === 'eq-prazo') {
    const antes = EQ.cfg.prazoMin; EQ.cfg.prazoMin = +e.target.value || 10;
    const ok = await eqGravaCfg(); if (!ok) EQ.cfg.prazoMin = antes;
    toast(ok ? 'Prazo para tocar: ' + EQ.cfg.prazoMin + ' minutos.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  const act = e.target.dataset.act;
  if (act !== 'ld-status' && act !== 'ld-temp') return;
  const campo = act === 'ld-temp' ? 'temperatura' : 'status';
  const id = e.target.dataset.id, status = e.target.value;
  const p = LD.lista.find(x => x.id === id); if (!p) return;
  const antes = p[campo], antesEm = p.statusEm; p[campo] = status;
  if (campo === 'status') p.statusEm = new Date().toISOString();
  let ok = true;
  if (REAL()) {
    const dados = Object.assign({}, p); delete dados.id; delete dados.criadoEm;
    try { const r = await supaFetch('pedidos?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ data: dados }), headers: { Prefer: 'return=minimal' } }); ok = r.ok; } catch (x) { ok = false; }
  }
  if (!ok) { p[campo] = antes; if (campo === 'status') p.statusEm = antesEm; }
  toast(!ok ? 'Não gravou. Tente de novo.' : campo === 'temperatura' ? 'Lead ' + tempNome(status).toLowerCase() + '.' : 'Etapa do lead: ' + (WZ_STATUS.find(s => s[0] === status) || [, status])[1] + '.');
  render();
});
document.addEventListener('submit', async e => {
  if (e.target.id === 'eq-form') {
    e.preventDefault();
    const nome = $('eq-nome').value.trim().slice(0, 40), numero = eqNum($('eq-num').value);
    if (!nome) { toast('Escreva o nome.'); return; }
    if (!numero) { toast('O WhatsApp precisa do código do país: +33 6 12 34 56 78 ou +55 11 99999-9999.'); $('eq-num').focus(); return; }
    if (EQ.lista.some(x => x.numero.slice(-8) === numero.slice(-8))) { toast('Esse número já está na equipe.'); return; }
    EQ.salvando = true;
    const ok = await eqGrava(numero, { nome, numero, criadoEm: new Date().toISOString() }, false);
    EQ.salvando = false;
    if (ok) EQ.lista.push({ nome, numero });
    toast(ok ? nome + ' entrou na equipe: o próximo lead já chega nesse WhatsApp.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (e.target.id === 'ac-form') {
    e.preventDefault();
    const nome = $('ac-nome').value.trim().slice(0, 40), email = acMail($('ac-mail').value), papel = $('ac-papel').value === 'dono' ? 'dono' : 'corretor';
    const gerente = $('ac-papel').value === 'gerente' && !!AC.temGerente;
    if (!nome) { toast('Escreva o nome.'); return; }
    if (!acOk(email)) { toast('Confira o e-mail: nome@email.com'); $('ac-mail').focus(); return; }
    if (AC.lista.some(x => x.email === email)) { toast('Esse e-mail já entra no app.'); return; }
    AC.salvando = true;
    let ok = true;
    if (REAL()) { try { await authEnsure(); const r = await supaFetch('acessos', { method: 'POST', body: JSON.stringify(gerente ? { email, nome, papel, gerente } : { email, nome, papel }), headers: { Prefer: 'return=minimal' } }); ok = r.ok; } catch (x) { ok = false; } }
    AC.salvando = false;
    if (ok) AC.lista.push({ email, nome, papel, gerente });
    toast(ok ? nome + ' pode entrar. Mande o convite: a pessoa cria a própria senha em "Primeiro acesso".' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (e.target.id === 'primeiro-form') {
    e.preventDefault();
    const msg = $('primeiro-msg'), email = acMail($('p-mail').value), s1 = $('p-senha').value, s2 = $('p-senha2').value;
    if (!acOk(email)) { msg.textContent = 'Confira o e-mail.'; return; }
    if (s1.length < 8) { msg.textContent = 'A senha precisa de pelo menos 8 caracteres.'; return; }
    if (s1 !== s2) { msg.textContent = 'As duas senhas não são iguais.'; return; }
    msg.textContent = 'Criando…';
    const r = await authSignUp(email, s1);
    if (!r.ok) { msg.textContent = /already|registered|exist/i.test(r.error || '') ? 'Esse e-mail já tem conta. Volte e use "Esqueci a senha" para criar uma senha nova.' : (r.error || 'Não consegui criar agora. Tente de novo.'); return; }
    if (r.logged) { S.primeiro = false; WZ.dona = null; render(); return; }
    msg.textContent = 'Pronto. Chegou um e-mail de "Ti Arts", em inglês ("Confirm your email address"): abra neste mesmo aparelho e toque em "Confirm email address". Se não chegar em 2 minutos, olhe o spam ou use "Esqueci a senha" com o mesmo e-mail.';
    return;
  }
  if (e.target.id === 'entrar-form') {
    e.preventDefault();
    const msg = $('entrar-msg'); msg.textContent = 'Entrando…';
    const r = await authSignIn($('e-mail').value.trim(), $('e-senha').value);
    if (!r || !r.ok) { msg.textContent = (r && r.error) || 'E-mail ou senha não conferem.'; return; }
    WZ.dona = null; WZ.carregou = false; WZ.erro = ''; LD.carregou = false; S.entrarMsg = ''; render(); return;
  }
  if (e.target.id === 'senha-form') {
    e.preventDefault();
    const msg = $('senha-msg'); msg.textContent = 'Salvando…';
    const r = await authSetPassword($('s-nova').value);
    if (!r.ok) { msg.textContent = r.error || 'Não consegui salvar. Peça um link novo em "Esqueci a senha".'; return; }
    S.senhaNova = false; WZ.dona = null; toast('Senha nova salva.'); render();
  }
});

/* ---------- render ---------- */
function render() {
  const real = REAL(), logado = LOGADO();
  const porta = S.senhaNova ? vSenhaNova() : (real && !logado ? (S.primeiro ? vPrimeiro() : vEntrar()) : (!real && !demoDentro() ? vEntrarDemo() : ''));
  document.body.classList.toggle('entrar', !!porta);
  if (porta) { $('meio').innerHTML = porta; $('lado').innerHTML = ''; $('barra-cel').innerHTML = ''; document.title = MARCA + ' · painel · entrar'; return; }
  if (real && WZ.dona === null) { confereDona(); $('meio').innerHTML = '<div class="sm" style="padding:24px">Conferindo a conta…</div>'; renderLado(); return; }
  const r = rota();
  const chave = r.tela + '/' + r.param;
  if (chave !== S.rotaAnterior) {
    S.rotaAnterior = chave; window.scrollTo(0, 0);
    if (r.tela !== 'leads') S.leadFoco = '';
    if (r.tela === 'leads') Promise.all([ldCarregar(), typeof wzCarregar === 'function' && !WZ.carregou ? wzCarregar('') : null]).then(() => { if (rota().tela === 'leads') render(); });
    if (r.tela === 'inicio') inCarregar().then(() => { if (rota().tela === 'inicio') render(); });
    if (r.tela === 'equipe' && GESTOR()) Promise.all([eqCarregar(), DONO() ? acCarregar() : null]).then(() => { if (rota().tela === 'equipe') render(); });
    if (r.tela === 'cerebro' && typeof cbEntrou === 'function') cbEntrou().then(() => { if (rota().tela === 'cerebro') render(); });
    if (r.tela === 'gestao' && GESTOR()) ldCarregar().then(() => { if (rota().tela === 'gestao') render(); });
    if (r.tela === 'assinatura' && VE_CONTA()) asCarregar(true).then(() => { if (rota().tela === 'assinatura') render(); });
    /* plano e pagamento (pagamento.js): lê de novo ao entrar; na volta do Stripe (#/pagamento/s-…) confirma uma vez */
    if (r.tela === 'pagamento' && typeof pgEntrou === 'function') pgEntrou(r.param).then(() => { if (rota().tela === 'pagamento') render(); });
  }
  /* a linha da assinatura no menu: carrega uma vez para o dono e a gerência */
  if (VE_CONTA() && !AS.carregou && !AS.buscando && !(real && WZ.dona !== true)) asCarregar().then(render);
  /* plano e pagamento (pagamento.js), para a linha no menu e os Créditos de IA do Início: o estúdio, o dono e a gerência, com `pagamento: true` */
  if (typeof PG !== 'undefined' && PG_PODE() && !PG.carregou && !PG.buscando && !PG.confirmando && !(real && WZ.dona !== true)) pgCarregar().then(render);
  /* a bolinha das oportunidades novas no menu (cerebro.js): lê uma vez, logo que a conta é conferida */
  if (typeof cbPreCarrega === 'function') cbPreCarrega();
  let html;
  if (real && WZ.dona === false) html = vNaoDona();
  else if (r.tela === 'inicio') html = vInicio();
  else if (r.tela === 'leads') html = vLeads();
  else if (r.tela === 'servicos') html = vServicos();
  else if (r.tela === 'cerebro') html = typeof vCerebro === 'function' ? vCerebro(r.param) : faixaCel() + '<div class="box sm">O Cérebro não abriu. Recarregue a página.</div>';
  else if (r.tela === 'equipe') html = GESTOR() ? vEquipe() : vSoGestor('Equipe');
  else if (r.tela === 'gestao') html = GESTOR() ? vRelatorios() : vSoGestor('Gestão');
  else if (r.tela === 'assinatura') html = vAssinatura();
  else if (r.tela === 'pagamento') html = typeof vPagamento === 'function' ? vPagamento() : vSoGestor('Plano e pagamento');
  else html = vWhats(r.param);
  /* o que entra logo abaixo da faixa do celular: o aviso da mensalidade no Início e a linha da assinatura na Gestão */
  const cel = r.tela === 'gestao' && VE_CONTA() ? (typeof pgJunta === 'function' && pgJunta() ? '' : asLinhaCel()) + (typeof pgLinhaCel === 'function' ? pgLinhaCel() : '') : '';
  const extra = !(real && WZ.dona === false) ? (r.tela === 'inicio' ? (typeof pgNoCartao === 'function' && pgNoCartao() ? '' : asFaixa()) + (typeof pgCartao === 'function' ? pgCartao() : '') : cel ? '<div class="so-cel as-cel-wrap">' + cel + '</div>' : '') : '';
  if (extra) { const fx = faixaCel(); html = html.includes(fx) ? html.replace(fx, fx + extra) : extra + html; }
  $('meio').innerHTML = html;
  if (r.tela === 'assinatura') asPinta();
  if (r.tela === 'cerebro' && typeof cbFiltraBusca === 'function') cbFiltraBusca();
  /* veio de "Ver o lead" no Cérebro: rola até o lead, uma vez */
  if (r.tela === 'leads' && S.leadFoco && !S.leadFocoRolou) { const f = document.querySelector('[data-ld="' + CSS.escape(S.leadFoco) + '"]'); if (f) { S.leadFocoRolou = true; f.scrollIntoView({ block: 'center' }); } }
  if (r.tela === 'gestao' && GESTOR() && typeof rlAnima === 'function') rlAnima();
  renderLado();
  document.body.classList.toggle('tela-whats', r.tela === 'whats');
  document.body.classList.toggle('tela-inicio', r.tela === 'inicio');
  if (r.tela === 'whats' && !(real && WZ.dona === false)) wzLiga();
  document.title = MARCA + ' · ' + ({ inicio: 'Início', whats: 'WhatsApp', leads: 'Leads B2B', servicos: 'Serviços', cerebro: 'Cérebro', gestao: 'Gestão', equipe: 'Equipe', assinatura: 'Sua assinatura', pagamento: 'Plano e pagamento' }[r.tela]);
}
window.addEventListener('hashchange', render);

/* o link do e-mail de "Esqueci a senha" volta para cá com a sessão no endereço */
(function inicio() {
  temaAplica();
  const volta = typeof authFromHash === 'function' ? authFromHash() : null;
  if (volta && volta.tipo === 'recovery') S.senhaNova = true;
  if (volta && volta.tipo === 'signup') setTimeout(() => toast('E-mail confirmado: bem-vindo ao painel da ' + MARCA + '.'), 400);
  if (volta && volta.erro) S.entrarMsg = 'O link do e-mail não valeu (' + volta.erro + '). Peça outro em "Esqueci a senha".';
  if (!REAL()) { WZ_EXEMPLO = WZ_EXEMPLO || wzDemo(); LD.lista = WZ_EXEMPLO.ped; LD.carregou = true; }
  render();
  carregarServicos('2026-11-30').then(() => render());
})();
