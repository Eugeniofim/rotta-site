/* =====================================================
   CÉREBRO (01/12/2026) — o que o Assistente sabe para recomendar e o que ele marca para a equipe.
   O robô do cofre (_comum/cerebro.js) lê três coleções da sala e grava a quarta:
     itens · locais         restaurantes, atrações e parceiros que a casa recomenda (buscar_locais)
     itens · prioridades    o que a equipe quer empurrar agora: vale com ativo e hoje entre de e até (obter_prioridades)
     itens · links          os links oficiais (trens, metrô, Disney, museus), sempre https:// (obter_link_oficial)
     itens · oportunidades  o que o robô marca na conversa (marcar_oportunidade); a equipe muda o status
   Uma linha por registro (colecao, id, dados, apagado). Apagar = apagado: true, como no resto do app; o robô só lê
   apagado = false e pula quem tem ativo: false. Desligar (ativo: false) é a pausa: o registro fica, o robô não usa.
   RLS da sala: a equipe lê e grava; só quem gere (o dono, a gerência e o estúdio) apaga. Por isso o Apagar só
   aparece para quem gere (GESTOR, no app.js).
   Sem banco: a demonstração, com lugares e sites de verdade de Paris e oportunidades inventadas; nada é gravado.
   ===================================================== */
'use strict';

const CB_COLS = ['oportunidades', 'locais', 'prioridades', 'links'];
const CB_ABAS = [['oportunidades', 'Oportunidades'], ['locais', 'Locais'], ['prioridades', 'Prioridades'], ['links', 'Links oficiais']];
const CB = { oportunidades: [], locais: [], prioridades: [], links: [], carregou: {}, buscando: {}, erros: {}, demo: false, opFiltro: 'abertas', catFiltro: '', busca: '' };
/* os tipos que o robô grava (TIPOS_OPORTUNIDADE do cofre), sem acento no banco e com acento na tela */
const CB_TIPOS = { 'lua de mel': 'Lua de mel', aniversario: 'Aniversário', 'pedido de casamento': 'Pedido de casamento', grupo: 'Grupo', 'evento privado': 'Evento privado', privatizacao: 'Privatização', 'fora do cardapio': 'Fora do cardápio', outro: 'Outro' };
const CB_STATUS = [['nova', 'Nova', 'Novas'], ['em contato', 'Em contato', 'Em contato'], ['fechada', 'Fechada', 'Fechadas'], ['descartada', 'Descartada', 'Descartadas']];
const CB_CATEGORIAS = ['restaurante', 'doceria', 'espetáculo', 'museu', 'compras', 'parceiro'];
const CB_OCASIOES = ['lua de mel', 'aniversário', 'família', 'primeira viagem', 'negócios', 'grupo'];
const CB_CIDADES = ['Paris', 'Versalhes', 'Giverny', 'Reims', 'Épernay', 'Disneyland Paris'];
const CB_ICO = {
  oportunidades: 'M12 3l2.2 5.6 5.8.7-4.4 3.9 1.3 5.8L12 16l-4.9 3 1.3-5.8L4 9.3l5.8-.7z',
  locais: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  prioridades: 'M5 21V4M5 4h11l-2 4 2 4H5',
  links: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  mais: 'M12 5v14M5 12h14',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
};
const CB_NOME = { locais: ['local', 'Local'], prioridades: ['prioridade', 'Prioridade'], links: ['link oficial', 'Link oficial'] };

/* ---------- peças ---------- */
const cbSem = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const cbLista = v => (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map(x => String(x).trim()).filter(Boolean);
const cbAtivo = x => !!x && x.ativo !== false;
const cbId = col => ({ locais: 'lc_', prioridades: 'pr_', links: 'lk_' }[col] || 'cb_') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/* hoje em Paris, como o robô (hojeIso do cofre): é por esta data que a prioridade vale ou não */
function cbHoje(agora) {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora || new Date()); }
  catch (e) { return (agora || new Date()).toISOString().slice(0, 10); }
}
const cbData = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || '')); if (!m) return ''; return m[3] + '/' + m[2] + (m[1] === cbHoje().slice(0, 4) ? '' : '/' + m[1]); };
const cbDias = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
/* a validade de uma prioridade: as mesmas contas do robô (prioridadesValendo) */
function cbValidade(p, hoje) {
  hoje = hoje || cbHoje();
  if (!cbAtivo(p)) return ['desligada', 'Desligada'];
  if (p.de && String(p.de) > hoje) return ['futura', 'Ainda não começou'];
  if (p.ate && String(p.ate) < hoje) return ['vencida', 'Vencida'];
  return ['valendo', 'Valendo'];
}
function cbPeriodo(p, hoje) {
  hoje = hoje || cbHoje();
  const base = p.de && p.ate ? `de ${cbData(p.de)} a ${cbData(p.ate)}` : p.de ? `a partir de ${cbData(p.de)}` : p.ate ? `até ${cbData(p.ate)}` : 'sem prazo';
  const v = cbValidade(p, hoje)[0];
  let mais = '';
  if (v === 'futura') { const n = cbDias(hoje, p.de); mais = n === 1 ? 'começa amanhã' : `começa em ${n} dias`; }
  else if (v === 'valendo' && p.ate) { const n = cbDias(hoje, p.ate); mais = n === 0 ? 'termina hoje' : n === 1 ? 'termina amanhã' : `termina em ${n} dias`; }
  else if (v === 'vencida') mais = 'o ' + ROBO + ' já não usa';
  return base + (mais ? ' · ' + mais : '');
}
const cbStatus = o => (CB_STATUS.some(s => s[0] === (o && o.status)) ? o.status : 'nova');
const cbStatusSlug = s => s.replace(/\s+/g, '-');
function cbCanal(o) {
  const c = cbSem(o && o.canal);
  if (/whats|qr/.test(c)) return ['whats', 'WhatsApp'];
  if (/insta/.test(c)) return ['insta', 'Instagram'];
  if (/site|chat/.test(c)) return ['site', 'Site'];
  return ['outro', c || 'Conversa'];
}
/* quantas oportunidades novas (a bolinha no menu e na aba) */
function cbNovas() { cbDemoLiga(); return CB.oportunidades.filter(o => cbStatus(o) === 'nova').length; }

/* ---------- demonstração (sem banco) ----------
   Os lugares e os sites são de verdade (públicos); a casa não disse que recomenda nenhum deles: é só para mostrar.
   O parceiro é inventado. As oportunidades usam os agentes inventados da demonstração (whats.js, wzDemo). */
function cbDemoLiga() {
  if (REAL() || CB.demo) return;
  const dia = n => cbHoje(new Date(Date.now() + n * 864e5)), h = min => new Date(Date.now() - min * 60000).toISOString();
  CB.locais = [
    { id: 'lc_demo1', nome: 'Le Jules Verne', cidade: 'Paris', categoria: 'restaurante', ocasioes: ['lua de mel', 'aniversário'], descricao: 'No 2º andar da Torre Eiffel, com a cidade inteira na janela. Para o jantar que o casal vai lembrar.', endereco: 'Torre Eiffel, Avenue Gustave Eiffel', link: 'https://www.restaurants-toureiffel.com', reserva: 'Concierge Plus', ativo: true },
    { id: 'lc_demo2', nome: 'Ladurée Champs-Élysées', cidade: 'Paris', categoria: 'doceria', ocasioes: ['primeira viagem', 'família'], descricao: 'Os macarons clássicos no salão de chá da avenida. Bom para a pausa no city tour.', endereco: '75 Avenue des Champs-Élysées', link: 'https://www.laduree.com', reserva: 'Sem reserva: fila curta de manhã', ativo: true },
    { id: 'lc_demo3', nome: 'Moulin Rouge', cidade: 'Paris', categoria: 'espetáculo', ocasioes: ['aniversário', 'grupo'], descricao: 'O cabaré mais famoso de Paris. Combina com o Paris by Night: o motorista espera na saída.', endereco: '82 Boulevard de Clichy', link: 'https://www.moulinrouge.fr', reserva: 'Concierge Plus, com antecedência', ativo: true },
    { id: 'lc_demo4', nome: 'Museu do Louvre', cidade: 'Paris', categoria: 'museu', ocasioes: ['primeira viagem', 'família'], descricao: 'Ingresso com horário marcado pelo site oficial; o motorista deixa na Pirâmide.', endereco: 'Rue de Rivoli', link: 'https://www.louvre.fr', reserva: 'Ingresso no site oficial', ativo: true },
    { id: 'lc_demo5', nome: 'Galeries Lafayette Haussmann', cidade: 'Paris', categoria: 'compras', ocasioes: ['primeira viagem', 'grupo'], descricao: 'A cúpula e o terraço com vista de graça. Motorista à disposição ajuda com as sacolas.', endereco: '40 Boulevard Haussmann', link: 'https://haussmann.galerieslafayette.com', reserva: '', ativo: true },
    { id: 'lc_demo6', nome: 'Pierre Hermé Bonaparte', cidade: 'Paris', categoria: 'doceria', ocasioes: ['lua de mel'], descricao: 'O Ispahan para levar ao hotel. Em Saint-Germain.', endereco: '72 Rue Bonaparte', link: 'https://www.pierreherme.com', reserva: '', ativo: true },
    { id: 'lc_demo7', nome: 'Atelier Lumière (fotógrafo parceiro)', cidade: 'Paris', categoria: 'parceiro', ocasioes: ['lua de mel', 'pedido de casamento'], descricao: 'Ensaio de 1 h no Trocadéro ao nascer do sol. Parceiro de exemplo, inventado para a demonstração.', endereco: '', link: '', reserva: 'Pela equipe Perazzo', ativo: false },
  ];
  CB.prioridades = [
    { id: 'pr_demo1', texto: 'Paris by Night nas noites de dezembro: as luzes de Natal da Champs-Élysées e das Galeries Lafayette.', servico: 'Paris by Night', de: dia(-10), ate: dia(30), ativo: true },
    { id: 'pr_demo2', texto: 'Grupo de 8 pessoas ou mais: sugerir o motorista à disposição com van, em vez de dois carros.', servico: 'Motorista à disposição', de: '', ate: '', ativo: true },
    { id: 'pr_demo3', texto: 'Giverny abre na primavera: puxar o passeio para quem viaja em abril e maio.', servico: 'Giverny', de: dia(45), ate: dia(150), ativo: true },
    { id: 'pr_demo4', texto: 'Meet & Greet com Sky Concierge para executivos que chegam em Le Bourget.', servico: 'Meet & Greet', de: dia(-40), ate: dia(-6), ativo: true },
    { id: 'pr_demo5', texto: 'Champagne na época da colheita: Reims e Épernay com degustação.', servico: 'Champagne', de: '', ate: '', ativo: false },
  ];
  CB.links = [
    { id: 'lk_demo1', tema: 'Trens na França (SNCF)', palavras: 'trem, tgv, sncf, estação, gare', url: 'https://www.sncf-connect.com', obs: 'Bilhetes de TGV e trens regionais.', ativo: true },
    { id: 'lk_demo2', tema: 'Metrô e RER de Paris', palavras: 'metrô, metro, rer, ratp, ônibus', url: 'https://www.ratp.fr', obs: '', ativo: true },
    { id: 'lk_demo3', tema: 'Disneyland Paris', palavras: 'disney, parque, mickey', url: 'https://www.disneylandparis.com', obs: 'Ingressos e horários dos parques.', ativo: true },
    { id: 'lk_demo4', tema: 'Museu do Louvre', palavras: 'louvre, museu, mona lisa', url: 'https://www.louvre.fr', obs: 'Ingresso com horário marcado.', ativo: true },
    { id: 'lk_demo5', tema: 'Palácio de Versalhes', palavras: 'versalhes, versailles, palácio, castelo', url: 'https://www.chateauversailles.fr', obs: '', ativo: true },
    { id: 'lk_demo6', tema: 'Aeroportos de Paris (CDG e Orly)', palavras: 'aeroporto, cdg, orly, voo, chegada', url: 'https://www.parisaeroport.fr', obs: 'Situação dos voos e terminais.', ativo: false },
  ];
  CB.oportunidades = [
    { id: 'op_demo1', tipo: 'lua de mel', descricao: 'Casal em lua de mel chega ao CDG em 14/02 às 7h10. A agente pediu "algum mimo de lua de mel" no hotel.', canal: 'whatsapp', de: '5511900000101', quem: 'Fernanda Lima', quando: h(9), status: 'nova' },
    { id: 'op_demo2', tipo: 'privatizacao', descricao: 'Agência quer privatizar um bistrô no Marais para 30 pessoas: jantar de incentivo em outubro.', canal: 'instagram', de: '17841400000000001', quem: 'Luiza Ramos', quando: h(70), status: 'nova' },
    { id: 'op_demo3', tipo: 'aniversario', descricao: 'Uma das crianças da família faz 10 anos durante a viagem, em junho. A agente perguntou por um bolo no passeio de Versalhes.', canal: 'whatsapp', de: '5531900000103', quem: 'Juliana Prado', quando: h(191), status: 'nova' },
    { id: 'op_demo4', tipo: 'pedido de casamento', descricao: 'Pedido de casamento na Torre Eiffel em setembro, com carro para a noite e jantar depois.', canal: 'site', de: 'site_7f3a', quem: 'Henrique Bastos', quando: h(258), status: 'em contato' },
    { id: 'op_demo5', tipo: 'grupo', descricao: 'Grupo de 12 em Champagne no dia 9 de maio, com degustação, saindo perto da Ópera.', canal: 'whatsapp', de: '5521900000102', quem: 'Marcos Teixeira', quando: h(80), status: 'em contato' },
    { id: 'op_demo6', tipo: 'fora do cardapio', descricao: 'Pediu helicóptero de Paris até Reims para os 8 executivos.', canal: 'site', de: 'site_91c2', quem: 'Beatriz Cardoso', quando: h(36), status: 'descartada' },
    { id: 'op_demo7', tipo: 'evento privado', descricao: 'Jantar privado para o executivo e 6 clientes depois da chegada em Le Bourget.', canal: 'whatsapp', de: '5511900000105', quem: 'Carolina Mendes', quando: h(1500), status: 'fechada' },
  ];
  CB.demo = true;
  CB_COLS.forEach(c => { CB.carregou[c] = true; });
}

/* ---------- banco ---------- */
async function cbCarregar(cols) {
  cols = cols || CB_COLS;
  if (!REAL()) { cbDemoLiga(); return; }
  if (!LOGADO()) return;
  try { await authEnsure(); } catch (e) { return; }
  await Promise.all(cols.filter(c => !CB.buscando[c]).map(async c => {
    CB.buscando[c] = true;
    try {
      const r = await supaFetch(`itens?colecao=eq.${c}&apagado=eq.false&select=id,dados&order=atualizado_em.desc&limit=500`);
      if (r.status === 401) { authSave(null); throw new Error('sessao'); }
      if (!r.ok) throw new Error('banco ' + r.status);
      CB[c] = (await r.json()).map(x => Object.assign({}, x.dados || {}, { id: x.id }));
      CB.carregou[c] = true; delete CB.erros[c];
    } catch (e) { CB.erros[c] = true; }
    finally { CB.buscando[c] = false; }
  }));
}
/* ao entrar no Cérebro: as quatro coleções, e os leads e as conversas para ligar cada oportunidade ao lead */
function cbEntrou() {
  CB.busca = '';
  return Promise.all([cbCarregar(CB_COLS), typeof ldCarregar === 'function' && !LD.carregou ? ldCarregar() : null,
    typeof wzCarregar === 'function' && typeof WZ !== 'undefined' && !WZ.carregou ? wzCarregar('') : null]);
}
/* a bolinha do menu: lê as oportunidades uma vez, logo que a conta é conferida */
function cbPreCarrega() {
  if (!REAL() || CB.preCarregou || CB.carregou.oportunidades || typeof WZ === 'undefined' || WZ.dona !== true) return;
  CB.preCarregou = true;
  cbCarregar(['oportunidades']).then(() => { if (typeof renderLado === 'function') renderLado(); });
}
function cbZera() { CB_COLS.forEach(c => { CB[c] = []; CB.carregou[c] = false; CB.buscando[c] = false; }); CB.erros = {}; CB.preCarregou = false; CB.demo = false; }
/* grava o registro inteiro (o id vai dentro de dados também, como o robô grava) */
const cbGrava = (col, x, apagado) => itGrava(col, x.id, Object.assign({}, x), !!apagado);

/* ---------- a oportunidade e o lead: pelo número (os 8 últimos dígitos) ou, sem número, pelo nome ---------- */
function cbLead(o) {
  const leads = ((typeof LD !== 'undefined' && LD.lista) || []).filter(p => ldOrigem(p)[0] !== 'sistema');
  const d = String((o && o.de) || '').replace(/\D/g, '');
  let p = d.length >= 10 && d.length <= 15 ? leads.find(x => { const t = String(x.telefone || '').replace(/\D/g, ''); return t.length >= 8 && t.slice(-8) === d.slice(-8); }) : null;
  if (!p && cbSem(o && o.quem)) p = leads.find(x => cbSem(x.nome) === cbSem(o.quem));
  return p || null;
}
function cbConversa(o, p) {
  const l = (typeof WZ !== 'undefined' && WZ.lista) || [];
  const d = String((o && o.de) || '').replace(/\D/g, '');
  const nums = [p && p.telefone, cbCanal(o)[0] === 'whats' && d.length >= 10 && d.length <= 15 ? d : ''].map(n => String(n || '').replace(/\D/g, '')).filter(n => n.length >= 8);
  const c = l.find(c => nums.some(n => String(c.numero || '').slice(-8) === n.slice(-8)));
  return c ? c.numero : '';
}

/* ---------- a tela ---------- */
const cbVazio = (ico, titulo, texto, botao) => `<div class="vazio vazio-bonito cb-vazio"><span class="vazio-ico" aria-hidden="true">${svg(ico)}</span><b>${titulo}</b><span class="sm">${texto}</span>${botao || ''}</div>`;
const cbChave = (col, x, nome) => `<button type="button" class="cb-chave" role="switch" aria-checked="${cbAtivo(x)}" data-act="cb-ativo" data-col="${col}" data-id="${esc(x.id)}" aria-label="${esc(nome)}: ${cbAtivo(x) ? 'no ar, tocar para desligar' : 'desligado, tocar para ligar'}"><i aria-hidden="true"></i><span>${cbAtivo(x) ? 'No ar' : 'Desligado'}</span></button>`;
const cbAcoes = (col, x, nome) => `<span class="cb-acoes"><button type="button" class="btn btn-line btn-p" data-act="cb-editar" data-col="${col}" data-id="${esc(x.id)}" aria-label="Editar ${esc(nome)}">Editar</button>${GESTOR() ? `<button type="button" class="btn btn-line btn-p cb-apagar" data-act="cb-apagar" data-col="${col}" data-id="${esc(x.id)}" aria-label="Apagar ${esc(nome)}">Apagar</button>` : ''}</span>`;
const cbNovoBtn = (col, t, cls) => `<button type="button" class="btn btn-navy ${cls || ''}" data-act="cb-novo" data-col="${col}">${svg(CB_ICO.mais)}${t}</button>`;
const cbBuscaHtml = (ph) => `<label class="cb-busca">${svg(CB_ICO.busca)}<span class="oculto">Procurar</span><input class="inp" type="search" data-act="cb-busca" placeholder="${esc(ph)}" value="${esc(CB.busca)}" autocomplete="off"></label>`;
const cbBuscaDe = (...v) => esc(cbSem(v.flat().join(' ')));
const cbHost = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return u; } };

function vCerebro(param) {
  cbDemoLiga();
  const aba = CB_ABAS.some(a => a[0] === param) ? param : 'oportunidades', hoje = cbHoje();
  const carregando = REAL() && !CB.carregou[aba];
  const abertas = CB.oportunidades.filter(o => ['nova', 'em contato'].includes(cbStatus(o))).length, novas = cbNovas();
  const sub = {
    oportunidades: `${abertas} em aberto`,
    locais: `${CB.locais.filter(cbAtivo).length} no ar`,
    prioridades: `${CB.prioridades.filter(p => cbValidade(p, hoje)[0] === 'valendo').length} valendo hoje`,
    links: `${CB.links.filter(cbAtivo).length} no ar`,
  };
  const abas = `<nav class="cb-abas" aria-label="Partes do Cérebro">${CB_ABAS.map(([id, t]) => `<a href="#/cerebro/${id}" class="cb-aba ${aba === id ? 'on' : ''}" data-aba="${id}" ${aba === id ? 'aria-current="page"' : ''}>
      <span class="cb-aba-ico" aria-hidden="true">${svg(CB_ICO[id])}</span><span class="cb-aba-tx"><span class="cb-aba-t">${t}</span><span class="cb-aba-s">${REAL() && !CB.carregou[id] ? '…' : sub[id]}</span></span>
      ${id === 'oportunidades' && novas ? `<span class="cb-badge" aria-label="${novas} ${novas === 1 ? 'nova' : 'novas'}">${novas}</span>` : ''}</a>`).join('')}</nav>`;
  const topo = `${faixaCel()}<div class="topo"><div><span class="olho">O que o ${esc(ROBO)} sabe</span><h1>Cérebro</h1>
    <p class="cb-intro">O ${esc(ROBO)} só recomenda o que está aqui. Se um lugar, uma prioridade ou um link não estiver no Cérebro, ele não inventa: diz ao agente que a equipe confirma.</p>
    ${REAL() ? '' : '<p class="sm">Demonstração: lugares e sites de verdade, agentes inventados. Nada do que você mudar aqui é gravado.</p>'}</div></div>`;
  const erro = CB.erros[aba] ? `<div class="wz-aviso sm cb-aviso">Não consegui ler esta parte do Cérebro agora. Tente de novo em alguns segundos.</div>` : '';
  const corpo = carregando ? '<div class="sm">Carregando…</div>' : ({ oportunidades: cbVOps, locais: cbVLocais, prioridades: cbVPrioridades, links: cbVLinks }[aba])(hoje);
  return `${topo}${abas}${erro}<section class="cb-corpo" aria-label="${esc((CB_ABAS.find(a => a[0] === aba) || [, ''])[1])}">${corpo}</section>`;
}

function cbVOps() {
  const l = CB.oportunidades.slice().sort((a, b) => String(b.quando || '').localeCompare(String(a.quando || '')));
  const f = CB.opFiltro;
  const conta = v => l.filter(o => cbStatus(o) === v).length;
  const filtros = [['abertas', 'Em aberto', l.filter(o => ['nova', 'em contato'].includes(cbStatus(o))).length], ...CB_STATUS.map(([v, , p]) => [v, p, conta(v)]), ['todas', 'Todas', l.length]];
  const vis = l.filter(o => f === 'todas' || (f === 'abertas' ? ['nova', 'em contato'].includes(cbStatus(o)) : cbStatus(o) === f));
  const card = (o, i) => {
    const st = cbStatus(o), [cn, ct] = cbCanal(o), p = cbLead(o), conv = cbConversa(o, p), ag = p ? ldAgencia(p) : '';
    const tipo = CB_TIPOS[cbSem(o.tipo)] || (o.tipo ? o.tipo : 'Outro');
    return `<article class="cb-op cb-op-${cbStatusSlug(st)}" data-id="${esc(o.id)}" style="--i:${i}">
      <div class="cb-op-cab"><span class="cb-tipo">${svg(CB_ICO.oportunidades)}${esc(tipo)}</span><span class="cb-st cb-st-${cbStatusSlug(st)}">${esc((CB_STATUS.find(s => s[0] === st) || [, st])[1])}</span><span class="sm num cb-quando">${esc(quandoLead(o.quando))}</span></div>
      <p class="cb-op-tx">${esc(o.descricao || 'Sem descrição.')}</p>
      <div class="cb-op-quem"><span class="origem origem-${cn}">${esc(ct)}</span>${o.quem ? `<span class="sm">com <b>${esc(o.quem)}</b>${ag ? ' · ' + esc(ag) : ''}</span>` : ''}${p ? '' : '<span class="sm cb-sem-lead">sem lead ligado</span>'}</div>
      <div class="cb-op-pe"><div class="cb-seg" role="group" aria-label="Situação da oportunidade">${CB_STATUS.map(([v, t]) => `<button type="button" class="${st === v ? 'on' : ''}" data-act="cb-op-status" data-id="${esc(o.id)}" data-v="${esc(v)}" aria-pressed="${st === v}">${t}</button>`).join('')}</div>
        <span class="cb-acoes">${conv ? `<a class="btn btn-navy btn-p" href="#/whats/${esc(conv)}">Abrir a conversa</a>` : ''}${p ? `<button type="button" class="btn btn-line btn-p" data-act="cb-ver-lead" data-id="${esc(p.id)}">Ver o lead</button>` : ''}</span></div>
    </article>`;
  };
  const vazio = l.length
    ? cbVazio(CB_ICO.oportunidades, 'Nada neste filtro.', 'Troque o filtro lá em cima para ver as outras oportunidades.')
    : cbVazio(CB_ICO.oportunidades, 'Nenhuma oportunidade ainda.', `Quando um agente falar de lua de mel, aniversário, pedido de casamento, grupo, evento privado ou de algo fora do cardápio, o ${esc(ROBO)} marca aqui para a equipe tratar.`);
  return `<div class="cb-cab"><p class="sm cb-ajuda">O ${esc(ROBO)} marca aqui o que percebe na conversa e vai além do cardápio. Mude a situação conforme a equipe trata; quando dá para achar o lead, o botão leva direto a ele.</p></div>
    <div class="chips cb-filtros" role="group" aria-label="Filtrar oportunidades">${filtros.map(([v, t, q]) => `<button type="button" class="chip ${f === v ? 'on' : ''}" data-act="cb-op-filtro" data-v="${esc(v)}" aria-pressed="${f === v}">${t} <span class="n">${q}</span></button>`).join('')}</div>
    <div class="cb-ops">${vis.map(card).join('') || vazio}</div>`;
}

function cbVLocais() {
  const l = CB.locais.slice().sort((a, b) => (cbAtivo(b) - cbAtivo(a)) || cbSem(a.cidade).localeCompare(cbSem(b.cidade)) || cbSem(a.nome).localeCompare(cbSem(b.nome)));
  if (!l.length) return cbVazio(CB_ICO.locais, 'Nenhum local cadastrado.', `Sem locais, o ${esc(ROBO)} não recomenda restaurante nem atração: diz que a equipe confirma. Cadastre os lugares que a casa indica.`, cbNovoBtn('locais', 'Cadastrar o primeiro local'));
  const cats = [...new Set(l.map(x => cbSem(x.categoria)).filter(Boolean))];
  const cf = cats.includes(CB.catFiltro) ? CB.catFiltro : '';
  const vis = l.filter(x => !cf || cbSem(x.categoria) === cf);
  const card = (x, i) => `<article class="cb-card ${cbAtivo(x) ? '' : 'cb-off'}" data-busca="${cbBuscaDe(x.nome, x.cidade, x.categoria, cbLista(x.ocasioes), x.descricao, x.endereco, x.reserva)}" style="--i:${i}">
      <div class="cb-card-cab">${x.categoria ? `<span class="cb-cat">${esc(x.categoria)}</span>` : '<span></span>'}${cbChave('locais', x, x.nome)}</div>
      <h3 class="cb-nome">${esc(x.nome || 'Sem nome')}</h3>
      ${x.cidade || x.endereco ? `<span class="cb-onde">${svg(CB_ICO.locais)}<span>${esc([x.cidade, x.endereco].filter(Boolean).join(' · '))}</span></span>` : ''}
      ${x.descricao ? `<p class="cb-desc">${esc(x.descricao)}</p>` : ''}
      ${cbLista(x.ocasioes).length ? `<span class="etiquetas">${cbLista(x.ocasioes).map(o => `<span class="etq">${esc(o)}</span>`).join('')}</span>` : ''}
      ${x.reserva ? `<div class="cb-linha"><span>Reserva</span>${esc(x.reserva)}</div>` : ''}
      ${cbAtivo(x) ? '' : `<div class="sm cb-off-nota">Desligado: o ${esc(ROBO)} não recomenda.</div>`}
      <div class="cb-card-pe">${x.link ? `<a class="cb-link" href="${esc(x.link)}" target="_blank" rel="noopener">${esc(cbHost(x.link))} ↗</a>` : '<span></span>'}${cbAcoes('locais', x, x.nome)}</div>
    </article>`;
  return `<div class="cb-cab"><p class="sm cb-ajuda">Restaurantes, atrações e parceiros que a casa recomenda. O ${esc(ROBO)} só indica lugares desta lista, e só os que estão no ar.</p>${cbNovoBtn('locais', 'Novo local')}</div>
    <div class="cb-barra">${cbBuscaHtml('Procurar por nome, cidade, ocasião…')}<div class="chips" role="group" aria-label="Categoria">${[['', 'Todas', l.length], ...cats.map(c => [c, c, l.filter(x => cbSem(x.categoria) === c).length])].map(([v, t, q]) => `<button type="button" class="chip ${cf === v ? 'on' : ''}" data-act="cb-cat" data-v="${esc(v)}" aria-pressed="${cf === v}">${esc(t)} <span class="n">${q}</span></button>`).join('')}</div></div>
    <div class="cb-cards">${vis.map(card).join('')}</div>
    <div class="cb-nada-busca" hidden>${cbVazio(CB_ICO.busca, 'Nada com esse nome.', 'Tente outra palavra, ou cadastre o lugar.')}</div>`;
}

function cbVPrioridades(hoje) {
  const ORD = { valendo: 0, futura: 1, vencida: 2, desligada: 3 };
  const l = CB.prioridades.slice().sort((a, b) => ORD[cbValidade(a, hoje)[0]] - ORD[cbValidade(b, hoje)[0]] || String(a.de || '').localeCompare(String(b.de || '')));
  if (!l.length) return cbVazio(CB_ICO.prioridades, 'Nenhuma prioridade agora.', `Sem prioridade, o ${esc(ROBO)} recomenda só pelo pedido do agente. Cadastre o que a equipe quer empurrar, com começo e fim se quiser.`, cbNovoBtn('prioridades', 'Cadastrar a primeira prioridade'));
  const conta = v => l.filter(p => cbValidade(p, hoje)[0] === v).length;
  const resumo = [['valendo', 'valendo', 'valendo'], ['futura', 'ainda não começou', 'ainda não começaram'], ['vencida', 'vencida', 'vencidas'], ['desligada', 'desligada', 'desligadas']].filter(([v]) => conta(v)).map(([v, t, ts]) => `<span class="cb-r cb-v-${v}"><b class="num">${conta(v)}</b> ${conta(v) > 1 ? ts : t}</span>`).join('');
  const card = (p, i) => {
    const [v, t] = cbValidade(p, hoje);
    return `<article class="cb-pr cb-pr-${v}" style="--i:${i}">
      <div class="cb-pr-cab"><span class="cb-validade cb-v-${v}">${t}</span>${cbChave('prioridades', p, (p.texto || '').slice(0, 40))}</div>
      <p class="cb-pr-tx">${esc(p.texto || '')}</p>
      <div class="cb-pr-meta">${p.servico ? `<span class="etq">${esc(p.servico)}</span>` : ''}<span class="sm">${esc(cbPeriodo(p, hoje))}</span></div>
      <div class="cb-card-pe"><span></span>${cbAcoes('prioridades', p, (p.texto || '').slice(0, 40))}</div>
    </article>`;
  };
  return `<div class="cb-cab"><p class="sm cb-ajuda">O que a equipe quer empurrar agora. O ${esc(ROBO)} usa só as que estão valendo hoje (${esc(cbData(hoje))}, hora de Paris) para escolher o que recomendar primeiro, e nunca diz ao agente que é uma prioridade.</p>${cbNovoBtn('prioridades', 'Nova prioridade')}</div>
    <div class="cb-resumo">${resumo}</div>
    <div class="cb-prs">${l.map(card).join('')}</div>`;
}

function cbVLinks() {
  const l = CB.links.slice().sort((a, b) => (cbAtivo(b) - cbAtivo(a)) || cbSem(a.tema).localeCompare(cbSem(b.tema)));
  if (!l.length) return cbVazio(CB_ICO.links, 'Nenhum link oficial.', `Sem link aqui, o ${esc(ROBO)} não manda endereço nenhum. Cadastre os sites oficiais de trens, metrô, Disney e museus.`, cbNovoBtn('links', 'Cadastrar o primeiro link'));
  const linha = (x, i) => `<article class="cb-lk ${cbAtivo(x) ? '' : 'cb-off'}" data-busca="${cbBuscaDe(x.tema, x.palavras, x.url, x.obs)}" style="--i:${i}">
      <span class="cb-lk-ico" aria-hidden="true">${svg(CB_ICO.links)}</span>
      <div class="cb-lk-tx"><b>${esc(x.tema || 'Sem tema')}</b>
        ${x.url ? `<a class="cb-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(cbHost(x.url))} ↗</a>` : ''}
        ${x.obs ? `<span class="sm">${esc(x.obs)}</span>` : ''}
        ${cbLista(x.palavras).length ? `<span class="etiquetas" aria-label="Palavras que chamam este link">${cbLista(x.palavras).map(o => `<span class="etq">${esc(o)}</span>`).join('')}</span>` : ''}</div>
      <div class="cb-lk-dir">${cbChave('links', x, x.tema)}${cbAcoes('links', x, x.tema)}</div>
    </article>`;
  return `<div class="cb-cab"><p class="sm cb-ajuda">Os sites oficiais que o ${esc(ROBO)} pode mandar ao agente. Ele acha o link pelo tema e pelas palavras; sem link aqui, não inventa endereço.</p>${cbNovoBtn('links', 'Novo link')}</div>
    <div class="cb-barra">${cbBuscaHtml('Procurar por tema ou palavra…')}</div>
    <div class="cb-lks">${l.map(linha).join('')}</div>
    <div class="cb-nada-busca" hidden>${cbVazio(CB_ICO.busca, 'Nada com essa palavra.', 'Tente outra, ou cadastre o link.')}</div>`;
}

/* ---------- a folha de cadastro (o #modal do index.html) ---------- */
function cbFolha(col, id) {
  const x = id ? CB[col].find(y => y.id === id) : null;
  if (id && !x) return;
  const v = x || { ativo: true }, [nome, Nome] = CB_NOME[col];
  const campo = (rot, html, dica) => `<div class="cb-campo"><span class="sm b">${rot}</span>${html}${dica ? `<span class="sm cb-dica">${dica}</span>` : ''}</div>`;
  const inp = (fid, val, attrs) => `<input id="${fid}" class="inp" value="${esc(val || '')}" autocomplete="off" ${attrs || ''}>`;
  const lab = (fid, rot, html, dica) => `<div class="cb-campo"><label class="sm b" for="${fid}">${rot}</label>${html}${dica ? `<span class="sm cb-dica">${dica}</span>` : ''}</div>`;
  let campos = '';
  if (col === 'locais') {
    const oc = cbLista(v.ocasioes), outras = oc.filter(o => !CB_OCASIOES.includes(cbSem(o)) && !CB_OCASIOES.some(c => cbSem(c) === cbSem(o)));
    const cidades = [...new Set([...CB_CIDADES, ...CB.locais.map(y => y.cidade).filter(Boolean)])];
    const cats = [...new Set([...CB_CATEGORIAS, ...CB.locais.map(y => cbSem(y.categoria)).filter(Boolean)])];
    campos = lab('cb-f-nome', 'Nome *', inp('cb-f-nome', v.nome, 'maxlength="80" required placeholder="Ex.: Le Jules Verne"'))
      + `<div class="cb-dupla">${lab('cb-f-cidade', 'Cidade', inp('cb-f-cidade', v.cidade || (x ? '' : 'Paris'), 'maxlength="60" list="cb-l-cidades"') + `<datalist id="cb-l-cidades">${cidades.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`)}
        ${lab('cb-f-cat', 'Categoria', inp('cb-f-cat', v.categoria, 'maxlength="40" list="cb-l-cats" placeholder="restaurante, museu…"') + `<datalist id="cb-l-cats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`)}</div>`
      + campo('Ocasiões', `<div class="chips cb-ocs" role="group" aria-label="Ocasiões">${CB_OCASIOES.map(o => { const on = oc.some(y => cbSem(y) === cbSem(o)); return `<button type="button" class="chip ${on ? 'on' : ''}" data-act="cb-f-oc" data-v="${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`; }).join('')}</div>
        <input id="cb-f-oc-mais" class="inp" value="${esc(outras.join(', '))}" maxlength="120" autocomplete="off" placeholder="Outras, separadas por vírgula" aria-label="Outras ocasiões">`, `O ${esc(ROBO)} indica o lugar quando o pedido combina com a ocasião. Sem ocasião marcada, vale para todas.`)
      + lab('cb-f-desc', 'Por que recomendar', `<textarea id="cb-f-desc" class="inp" rows="3" maxlength="600" placeholder="O que faz este lugar valer a pena; é o que o ${esc(ROBO)} conta ao agente.">${esc(v.descricao || '')}</textarea>`)
      + lab('cb-f-end', 'Endereço', inp('cb-f-end', v.endereco, 'maxlength="160" placeholder="Ex.: 75 Avenue des Champs-Élysées"'))
      + `<div class="cb-dupla">${lab('cb-f-link', 'Site', inp('cb-f-link', v.link, 'maxlength="300" inputmode="url" placeholder="https://"'))}
        ${lab('cb-f-res', 'Como reservar', inp('cb-f-res', v.reserva, 'maxlength="120" placeholder="Ex.: Concierge Plus"'))}</div>`;
  } else if (col === 'prioridades') {
    const svs = typeof svTodos === 'function' ? [...new Set(svTodos().map(s => s.nome).filter(Boolean))] : [];
    campos = lab('cb-f-texto', 'O que empurrar *', `<textarea id="cb-f-texto" class="inp" rows="3" maxlength="300" required placeholder="Ex.: Paris by Night nas noites de dezembro, com as luzes de Natal.">${esc(v.texto || '')}</textarea>`)
      + lab('cb-f-sv', 'Serviço', inp('cb-f-sv', v.servico, 'maxlength="80" list="cb-l-svs" placeholder="Ex.: Paris by Night"') + `<datalist id="cb-l-svs">${svs.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`)
      + `<div class="cb-dupla">${lab('cb-f-de', 'Começa em', inp('cb-f-de', v.de, 'type="date"'), 'Vazio = já vale.')}${lab('cb-f-ate', 'Termina em', inp('cb-f-ate', v.ate, 'type="date"'), 'Vazio = sem fim.')}</div>`;
  } else {
    campos = lab('cb-f-tema', 'Tema *', inp('cb-f-tema', v.tema, 'maxlength="80" required placeholder="Ex.: Metrô e RER de Paris"'))
      + lab('cb-f-url', 'Endereço oficial *', inp('cb-f-url', v.url, 'maxlength="300" required inputmode="url" placeholder="https://www.ratp.fr"'), 'Só o site oficial, começando com https://.')
      + lab('cb-f-pal', 'Palavras que chamam este link', inp('cb-f-pal', cbLista(v.palavras).join(', '), 'maxlength="200" placeholder="metrô, rer, ratp, ônibus"'), 'Separadas por vírgula. É por elas que o ' + esc(ROBO) + ' acha o link quando o agente pergunta.')
      + lab('cb-f-obs', 'Observação', `<textarea id="cb-f-obs" class="inp" rows="2" maxlength="300" placeholder="Ex.: ingresso com horário marcado">${esc(v.obs || '')}</textarea>`);
  }
  const m = $('modal');
  m.innerHTML = `<form class="cb-folha" id="cb-form" data-col="${col}" data-id="${esc(id || '')}" role="dialog" aria-modal="true" aria-labelledby="cb-folha-t" novalidate>
    <div class="cb-folha-cab"><div><span class="olho">Cérebro · ${esc(CB_ABAS.find(a => a[0] === col)[1])}</span><h2 id="cb-folha-t">${x ? 'Editar ' + nome : (col === 'prioridades' ? 'Nova ' : 'Novo ') + nome}</h2></div><button type="button" class="cb-x" data-act="cb-fechar" aria-label="Fechar">×</button></div>
    <div class="cb-campos">${campos}</div>
    <label class="cb-ativo-campo"><input type="checkbox" id="cb-f-ativo" ${cbAtivo(v) ? 'checked' : ''}><span><b>No ar</b><span class="sm">O ${esc(ROBO)} usa ${col === 'prioridades' ? 'esta prioridade enquanto ela valer' : col === 'locais' ? 'este local nas recomendações' : 'este link nas respostas'}. Desligue para pausar sem apagar.</span></span></label>
    <div class="sm cb-folha-msg" id="cb-f-msg" role="status"></div>
    <div class="cb-folha-pe"><button type="button" class="btn btn-line" data-act="cb-fechar">Cancelar</button><button type="submit" class="btn btn-navy">${x ? 'Salvar' : 'Cadastrar ' + (col === 'prioridades' ? 'a ' : 'o ') + nome}</button></div>
  </form>`;
  m.hidden = false; document.body.classList.add('com-folha');
  CB.folhaVolta = document.activeElement;
  setTimeout(() => { const f = m.querySelector('input:not([type=checkbox]), textarea'); if (f) f.focus(); }, 30);
}
function cbFecha() {
  const m = $('modal'); if (m.hidden) return;
  m.hidden = true; m.innerHTML = ''; document.body.classList.remove('com-folha');
  if (CB.folhaVolta && document.body.contains(CB.folhaVolta)) CB.folhaVolta.focus();
}
/* o endereço: "www.ratp.fr" ganha o https://; só https quando o link é oficial */
function cbUrl(t, soHttps) {
  t = String(t || '').trim();
  if (!t) return { url: '' };
  if (!/^[a-z]+:\/\//i.test(t) && /^[\w-]+(\.[\w-]+)+(\/|$)/i.test(t)) t = 'https://' + t;
  if (soHttps && !/^https:\/\//i.test(t)) return { erro: 'O link oficial precisa começar com https://' };
  if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(t)) return { erro: 'Confira o endereço: https://www.exemplo.com' };
  return { url: t };
}
const cbVal = fid => { const e = $(fid); return e ? String(e.value || '').trim() : ''; };
function cbLeForm(col) {
  const ativo = !!($('cb-f-ativo') && $('cb-f-ativo').checked);
  if (col === 'locais') {
    const nome = cbVal('cb-f-nome').slice(0, 80);
    if (!nome) return { erro: 'Escreva o nome do lugar.', campo: 'cb-f-nome' };
    const u = cbUrl(cbVal('cb-f-link'), false);
    if (u.erro) return { erro: u.erro, campo: 'cb-f-link' };
    const oc = [...document.querySelectorAll('.cb-ocs .chip.on')].map(b => b.dataset.v).concat(cbLista(cbVal('cb-f-oc-mais')).map(o => o.toLowerCase()));
    return { dados: { nome, cidade: cbVal('cb-f-cidade').slice(0, 60), categoria: cbVal('cb-f-cat').toLowerCase().slice(0, 40), ocasioes: [...new Set(oc)].slice(0, 12),
      descricao: cbVal('cb-f-desc').slice(0, 600), endereco: cbVal('cb-f-end').slice(0, 160), link: u.url, reserva: cbVal('cb-f-res').slice(0, 120), ativo } };
  }
  if (col === 'prioridades') {
    const texto = cbVal('cb-f-texto').slice(0, 300), de = cbVal('cb-f-de'), ate = cbVal('cb-f-ate'), dt = /^\d{4}-\d{2}-\d{2}$/;
    if (!texto) return { erro: 'Escreva o que a equipe quer empurrar.', campo: 'cb-f-texto' };
    if ((de && !dt.test(de)) || (ate && !dt.test(ate))) return { erro: 'Confira as datas.', campo: de && !dt.test(de) ? 'cb-f-de' : 'cb-f-ate' };
    if (de && ate && de > ate) return { erro: 'A data de fim vem antes do começo.', campo: 'cb-f-ate' };
    return { dados: { texto, servico: cbVal('cb-f-sv').slice(0, 80), de, ate, ativo } };
  }
  const tema = cbVal('cb-f-tema').slice(0, 80);
  if (!tema) return { erro: 'Escreva o tema do link.', campo: 'cb-f-tema' };
  const u = cbUrl(cbVal('cb-f-url'), true);
  if (!u.url) return { erro: u.erro || 'Cole o endereço oficial, com https://', campo: 'cb-f-url' };
  return { dados: { tema, palavras: [...new Set(cbLista(cbVal('cb-f-pal')).map(p => p.toLowerCase()))].join(', ').slice(0, 200), url: u.url, obs: cbVal('cb-f-obs').slice(0, 300), ativo } };
}
function cbFrase(col, x, novo) {
  const n = x.nome || x.tema || 'Prioridade';
  if (col === 'prioridades') {
    const v = cbValidade(x)[0];
    return (novo ? 'Prioridade cadastrada' : 'Prioridade salva') + ({ valendo: `: o ${ROBO} já usa.`, futura: ': começa a valer em ' + cbData(x.de) + '.', vencida: ', mas a data já passou: o ' + ROBO + ' não usa.', desligada: ', desligada: o ' + ROBO + ' não usa até você ligar.' }[v]);
  }
  if (!cbAtivo(x)) return n + (novo ? ' cadastrado' : ' salvo') + ', desligado: o ' + ROBO + ' não usa até você ligar.';
  return n + (novo ? ' cadastrado' : ' salvo') + (col === 'locais' ? ': o ' + ROBO + ' já pode recomendar.' : ': o ' + ROBO + ' já pode mandar.');
}

/* ---------- cliques ---------- */
document.addEventListener('click', async e => {
  if (e.target.id === 'modal') { cbFecha(); return; }
  const el = e.target.closest('[data-act^="cb-"]'); if (!el) return;
  const a = el.dataset.act, col = el.dataset.col, id = el.dataset.id;
  if (a === 'cb-fechar') { cbFecha(); return; }
  if (a === 'cb-novo') { cbFolha(col, ''); return; }
  if (a === 'cb-editar') { cbFolha(col, id); return; }
  if (a === 'cb-f-oc') { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); return; }
  if (a === 'cb-op-filtro') { CB.opFiltro = el.dataset.v; render(); return; }
  if (a === 'cb-cat') { CB.catFiltro = el.dataset.v; render(); cbFiltraBusca(); return; }
  if (a === 'cb-ver-lead') {
    const i = LD.lista.findIndex(p => p.id === id); if (i < 0) return;
    S.leadFiltro = 'todos'; S.leadOrigem = ''; S.leadMax = Math.max(LD_PASSO, Math.ceil((i + 1) / LD_PASSO) * LD_PASSO); S.leadFoco = id; S.leadFocoRolou = false;
    ir('#/leads'); return;
  }
  if (a === 'cb-op-status') {
    const o = CB.oportunidades.find(y => y.id === id), v = el.dataset.v; if (!o || cbStatus(o) === v) return;
    const antes = { status: o.status, statusEm: o.statusEm };
    o.status = v; o.statusEm = new Date().toISOString();
    el.disabled = true;
    const ok = await cbGrava('oportunidades', o, false);
    if (!ok) Object.assign(o, antes);
    toast(ok ? 'Oportunidade: ' + (CB_STATUS.find(s => s[0] === v) || [, v])[1].toLowerCase() + '.' : 'Não gravou. Tente de novo.'); render(); return;
  }
  if (a === 'cb-ativo') {
    const x = (CB[col] || []).find(y => y.id === id); if (!x) return;
    const antes = x.ativo, liga = !cbAtivo(x);
    x.ativo = liga; el.disabled = true;
    const ok = await cbGrava(col, x, false);
    if (!ok) x.ativo = antes;
    const n = x.nome || x.tema || 'A prioridade';
    let t = 'Não gravou. Tente de novo.';
    if (ok && col === 'prioridades') { const v = cbValidade(x)[0]; t = !liga ? 'Prioridade desligada: o ' + ROBO + ' não usa mais.' : v === 'valendo' ? 'Prioridade ligada: o ' + ROBO + ' já usa.' : v === 'futura' ? 'Prioridade ligada: começa a valer em ' + cbData(x.de) + '.' : 'Prioridade ligada, mas a data já passou: edite o fim para ela valer.'; }
    else if (ok) t = liga ? n + ' no ar: o ' + ROBO + ' já usa.' : n + ' desligado: o ' + ROBO + ' não usa mais.';
    toast(t); render(); return;
  }
  if (a === 'cb-apagar') {
    if (!GESTOR()) return;
    const x = (CB[col] || []).find(y => y.id === id); if (!x) return;
    const n = x.nome || x.tema || ('a prioridade "' + String(x.texto || '').slice(0, 50) + '"');
    if (!confirm('Apagar ' + n + '? O ' + ROBO + ' deixa de usar na hora. Para só pausar, use o botão "No ar".')) return;
    el.disabled = true;
    const ok = await cbGrava(col, x, true);
    if (ok) CB[col] = CB[col].filter(y => y !== x);
    toast(ok ? 'Apagado: ' + (x.nome || x.tema || 'a prioridade') + '.' : 'Não apagou. Tente de novo.'); render(); return;
  }
});
/* procurar: esconde os cartões sem render, para o campo não perder o foco */
function cbFiltraBusca() {
  const q = cbSem(CB.busca), cs = document.querySelectorAll('.cb-cards [data-busca], .cb-lks [data-busca]');
  let vis = 0;
  cs.forEach(c => { const v = !q || c.dataset.busca.includes(q); c.hidden = !v; if (v) vis++; });
  const n = document.querySelector('.cb-nada-busca'); if (n) n.hidden = !(cs.length && !vis);
}
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.act === 'cb-busca') { CB.busca = e.target.value; cbFiltraBusca(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden && $('cb-form')) cbFecha(); });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'cb-form') return;
  e.preventDefault();
  const f = e.target, col = f.dataset.col, id = f.dataset.id, msg = $('cb-f-msg');
  const lido = cbLeForm(col);
  if (lido.erro) { msg.textContent = lido.erro; msg.classList.add('erro'); if ($(lido.campo)) $(lido.campo).focus(); return; }
  const antes = id ? CB[col].find(y => y.id === id) : null;
  /* o que a tela não mostra fica como estava (um campo que o robô ou outra versão gravou) */
  const x = Object.assign({}, antes || {}, lido.dados, { id: id || cbId(col) });
  const bt = f.querySelector('button[type=submit]'); bt.disabled = true; msg.classList.remove('erro'); msg.textContent = 'Salvando…';
  const ok = await cbGrava(col, x, false);
  if (!ok) { bt.disabled = false; msg.classList.add('erro'); msg.textContent = 'Não gravou. Tente de novo.'; return; }
  if (antes) CB[col] = CB[col].map(y => (y === antes ? x : y)); else CB[col].unshift(x);
  cbFecha(); toast(cbFrase(col, x, !antes)); render(); cbFiltraBusca();
});
