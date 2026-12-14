/* =====================================================
   GESTÃO (16/11/2026) — a camada de quem gere a imobiliária.

   Pedidos dele: "CRM simples e sofisticado com camadas efetivas… gráficos mensais
   mostrando o que está aumentando… relatórios com gráficos… nada supérfluo" e, no mesmo
   dia, "atualize o menu Gestão… bem robusto, moderno, gráficos motion 3d, cheio de
   análises… inclusive de rendimento dos corretores para pontuá-los no futuro".

   As camadas do app:
     todo mundo da equipe   Início (o que é para agora), WhatsApp, Leads, Imóveis
     quem gere (dono)       + Equipe (avisos e acessos) e Gestão (este arquivo)
   O Início fala de HOJE; a Gestão fala do PERÍODO e da tendência.

   De onde vem: só dos leads que a Milla anota (pedidos), os mesmos da tela Leads (LD.lista,
   os 500 mais recentes). Nada novo no banco. O que cada lead já traz:
     criadoEm, status (+ statusEm desde 16/11), temperatura, origem, imovelRef, produto;
     (14/12/2026) e de onde a pessoa veio sai das mensagens do WhatsApp: ver "DE ONDE VEIO" abaixo;
     equipe = { avisados[], passouDe[] (perdeu a vez no rodízio), esgotou, em,
                resposta: { acao: confirmado|outro|assumido, por, em } }   (aviso-equipe.js do cofre)

   A PONTUAÇÃO da equipe (0 a 100) junta quatro partes, cada uma de 0 a 100:
     Resposta  30  dos avisos que eram DA VEZ dela, quantos ela respondeu (no "todos de uma vez"
                   só um responde: não responder lá não conta contra ninguém)
     Rapidez   20  metade das respostas em até 3 min = 100; em 1 h ou mais = 0
     Conversão 35  fechados contra o que a MÉDIA da equipe fecharia nos mesmos produtos
                   (igual à média = 60; 1,67 vez a média ou mais = 100). Assim quem atende
                   venda não perde de quem atende temporada, que fecha mais por natureza.
                   Com menos de 3 leads decididos vale 60, a média: 1 de 1 não diz nada.
     Cuidado   15  dos leads dela em aberto, quantos andaram nos últimos 7 dias
   Rapidez sem tempo registrado sai da conta (o peso se divide entre as outras). Só ganha nota quem
   respondeu a pelo menos 5 avisos no período: com menos, a nota mentiria.

   Gráficos à mão (HTML e SVG, sem biblioteca). Cores dos produtos em ordem fixa, validadas no
   fundo escuro (validate_palette da skill dataviz). O texto nunca usa a cor da série; cada
   gráfico tem legenda ou rótulo, e os números exatos ficam a um toque (dica ou tabela).
   Movimento: cada bloco se monta quando aparece na tela, uma vez só; quem pediu menos
   movimento no aparelho vê tudo pronto.
   ===================================================== */
'use strict';

/* ordem fixa = cor fixa: um produto nunca troca de cor */
const RL_PRODUTOS = [['venda', 'Venda'], ['aluguel', 'Locação'], ['temporada', 'Temporada'], ['captacao', 'Captação']];
const RL_MESES = 6;
const RL_MES_NOME = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const RL_MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const RL_DIA = 86400000;
const RL_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const RL_SEMANA_LONGA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
const RL_PERIODOS = [['mes', 'Este mês'], ['30', '30 dias'], ['90', '90 dias'], ['180', '6 meses']];
/* DE ONDE VEIO (14/12/2026, o Thiago, da Ponta d'a Areia: "informar nos relatórios de onde veio o lead, se veio do
   Google, se veio da Meta, se veio do Instagram"). Nada novo no banco: a mensagem que a pessoa manda já traz a pista.
     anúncio da Meta   a 1ª mensagem chega com o anúncio junto (dados.anuncio, meta.js do cofre). O link diz onde a pessoa
                       tocou: instagram.com = Instagram; fb.me ou facebook.com = Facebook (o mesmo anúncio chega com os dois);
     site do cliente   a etiqueta que o Thiago pôs no Tag Manager escreve a frase no botão de WhatsApp: "Vim pelo anúncio do
                       Google" ou "Vim pelo site da Ponta d'Areia" (antes dela era "Olá! Gostaria de mais informações.");
     portal            o texto pronto do portal ("vi no Chaves na Mão") ou o link dele;
     o que ela disse   a Milla anota em "Veio de" quando a pessoa conta (Google, indicação, placa…).
   Vale a última pista forte de antes do lead. Sem nenhuma, "WhatsApp, sem pista": é melhor dizer que não sabe do que inventar. */
const RL_ORIGENS = [['ad-ig', 'Anúncio no Instagram', 'Meta'], ['ad-fb', 'Anúncio no Facebook', 'Meta'], ['ad-meta', 'Anúncio da Meta', 'Meta'],
  ['ad-google', 'Anúncio no Google', 'Google'], ['google', 'Google', ''], ['instagram', 'Instagram', 'Perfil ou mensagem'], ['facebook', 'Facebook', 'Página'],
  ['chaves', 'Chaves na Mão', 'Portal'], ['vivareal', 'Viva Real', 'Portal'], ['zap', 'Zap Imóveis', 'Portal'], ['olx', 'OLX', 'Portal'], ['imovelweb', 'Imovelweb', 'Portal'],
  ['site', 'Site', 'Busca ou direto'], ['indicacao', 'Indicação', ''], ['placa', 'Placa', ''], ['outro', 'Outros', ''], ['whatsapp', 'WhatsApp, sem pista', 'Chamou direto']];
const RL_PORTAIS = [['chaves', /chaves\s*na\s*m[ãa]o/i, 'chavesnamao.com'], ['vivareal', /viva\s*real/i, 'vivareal.com'], ['zap', /zap\s*im[óo]veis/i, 'zapimoveis.com'], ['olx', /\bolx\b/i, 'olx.com'], ['imovelweb', /im[óo]vel\s*web/i, 'imovelweb.com']];
const RL_VEIO = { por: new Map(), em: 0, buscando: false, erro: false };
const RL_MIN_NOTA = 5;
const RL_PESOS = { Resposta: 30, Rapidez: 20, 'Conversão': 35, Cuidado: 15 };
const RL = {
  per: (() => { try { const v = localStorage.getItem('milla_rl_per'); return RL_PERIODOS.some(p => p[0] === v) ? v : 'mes'; } catch (_) { return 'mes'; } })(),
  visto: new Set(), ultimo: null,
};

/* ---------- de que produto, de onde e em que pé está o lead ---------- */
function rlProduto(p) {
  const txt = [p.rotulo, p.extra && (p.extra.Pedido || p.extra.pedido), p.mensagem].filter(Boolean).join(' ').toLowerCase();
  if (/anunciar|captar|captação|quer vender|vender (o|a|um|uma|meu|minha)|avaliar (o|a|meu|minha)|colocar (pra|para) (alugar|vender)/.test(txt)) return 'captacao';
  const ep = p.equipe && p.equipe.produto;
  const im = p.imovelRef && typeof porRef === 'function' ? porRef(p.imovelRef) : null;
  if (im && ['venda', 'aluguel', 'temporada'].includes(im.transacao)) return im.transacao;
  if (['venda', 'aluguel', 'temporada'].includes(ep)) return ep;
  if (/temporada|diária|diarias|réveillon|reveillon|natal|carnaval|feriado|reserva/.test(txt)) return 'temporada';
  if (/alug|locação|locacao|anual/.test(txt)) return 'aluguel';
  if (/compr|venda|financ|proposta/.test(txt)) return 'venda';
  return 'outro';
}
/* a pista de uma mensagem da pessoa; null = não diz nada */
function rlPista(d) {
  const a = d && d.anuncio;
  if (a) return /instagram\.com/i.test(a.link || '') ? 'ad-ig' : /fb\.me|facebook\.com|fb\.com/i.test(a.link || '') ? 'ad-fb' : 'ad-meta';
  const t = String((d && d.texto) || '').trim();
  /* "Vim pelo…": a frase do site, ou a pessoa contando. Vem antes do portal porque o nome do imóvel vai junto no texto */
  const vim = /\bvim pel[oa] ([^.,:;!?\n]{0,40})/i.exec(t), dito = vim ? rlVeioDe(vim[1]) : '';
  if (dito && dito !== 'outro' && dito !== 'ad-meta') return dito;
  /* só "no Chaves na Mão" ou o link: "casa chaves na mão", sozinho, é jeito de falar de imóvel pronto */
  const portal = RL_PORTAIS.find(([, r, link]) => t.toLowerCase().includes(link) || new RegExp('\\bn[oa] ' + r.source, 'i').test(t)); if (portal) return portal[0];
  return /^ol[áa]! gostaria de mais informa[çc][õo]es\.?$/i.test(t) ? 'site' : null;
}
/* o que a Milla anotou em "Veio de" (quando a pessoa contou, ou o anúncio) */
function rlVeioDe(v) {
  const t = String(v || '').toLowerCase(); if (!t.trim()) return '';
  const portal = RL_PORTAIS.find(([, r]) => r.test(t)); if (portal) return portal[0];
  if (/an[úu]ncio|impulsionad|patrocinad/.test(t)) return /google/.test(t) ? 'ad-google' : /insta/.test(t) ? 'ad-ig' : /face/.test(t) ? 'ad-fb' : 'ad-meta';
  if (/google/.test(t)) return 'google';
  if (/insta/.test(t)) return 'instagram';
  if (/facebook|\bface\b/.test(t)) return 'facebook';
  if (/indica|amig|parente|conhecid/.test(t)) return 'indicacao';
  if (/placa|faixa|outdoor/.test(t)) return 'placa';
  if (/\bsite\b/.test(t)) return 'site';
  return /whats/.test(t) ? '' : 'outro';
}
const rlFim8 = n => String(n || '').replace(/\D/g, '').slice(-8);
function rlOrigem(p) {
  const n = rlFim8(p.telefone || (p.robo && p.robo.de)), ate = (rlData(p.criadoEm) || new Date()).getTime() + 60000;
  const pistas = n.length === 8 ? (RL_VEIO.por.get(n) || []).filter(x => x.em <= ate) : [];
  if (pistas.length) return pistas[pistas.length - 1].de;
  if (p.anuncio) return rlPista(p);
  const dito = rlVeioDe(p.extra && p.extra['Veio de']); if (dito) return dito;
  const o = String(p.origem || '').toLowerCase();
  if (/instagram/.test(o)) return 'instagram';
  if (/whats|waqr/.test(o)) return 'whatsapp';
  if (/site|form/.test(o)) return 'site';
  return 'outro';
}
/* lê as mensagens com pista (só lê; a equipe já pode ver todas na tela WhatsApp) e redesenha a Gestão */
async function rlLePistas() {
  if (!REAL() || !LOGADO() || RL_VEIO.buscando || Date.now() - RL_VEIO.em < 120000) return;
  RL_VEIO.buscando = true;
  try {
    const porT = new Map(), base = 'itens?colecao=eq.whats_msgs&apagado=eq.false&dados->>dir=eq.cliente&select=id,n:dados->>numero,quando:dados->>quando,texto:dados->>texto,anuncio:dados->anuncio&order=atualizado_em.desc,id.desc&limit=1000';
    const filtros = ['dados->anuncio=not.is.null'].concat(['vim pel', 'gostaria de mais informa', 'chaves*na*m', 'viva*real', 'zap*im', 'olx', 'im*vel*web'].map(x => 'dados->>texto=ilike.' + encodeURIComponent('*' + x + '*')));
    await Promise.all(filtros.map(async f => {
      for (let pag = 0; pag < 5; pag++) { const l = await wzLer(base + '&offset=' + pag * 1000 + '&' + f); for (const d of l) porT.set(d.id, d); if (l.length < 1000) break; }
    }));
    const por = new Map();
    for (const d of porT.values()) {
      const de = rlPista(d), n = rlFim8(d.n), em = rlData(d.quando); if (!de || n.length !== 8 || !em) continue;
      if (!por.has(n)) por.set(n, []);
      por.get(n).push({ em: em.getTime(), de });
    }
    for (const l of por.values()) l.sort((a, b) => a.em - b.em);
    RL_VEIO.por = por; RL_VEIO.erro = false;
  } catch (_) { RL_VEIO.erro = true; }
  finally { RL_VEIO.em = Date.now(); RL_VEIO.buscando = false; }
  if (typeof rota === 'function' && rota().tela === 'gestao') render();
}
const rlData = iso => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d : null; };
const rlFechado = p => p.status === 'atendido';
const rlDecidido = p => p.status === 'atendido' || p.status === 'perdido';
/* a equipe pegou: alguém tocou no aviso, ou o status já saiu de Novo */
const rlPegou = p => !!(p.equipe && p.equipe.resposta && p.equipe.resposta.por) || (!!p.status && p.status !== 'novo');
const rlNegociou = p => ['visita marcada', 'proposta', 'atendido'].includes(p.status);
/* quando o lead foi decidido: o statusEm; sem ele (antes de 16/11), o dia em que chegou */
const rlDecididoEm = p => rlData(p.statusEm) || rlData(p.criadoEm);
/* fora do expediente: antes das 8 h ou depois das 18 h, sábado depois do meio-dia, domingo */
function rlForaExp(d) {
  const dia = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  if (dia === 0) return true;
  if (dia === 6) return !(h >= 8 && h < 12);
  return !(h >= 8 && h < 18);
}
/* quanto a equipe levou para responder ao aviso, em minutos */
function rlRespMin(p) {
  const e = p.equipe, r = e && e.resposta;
  const a = rlData(e && e.em) || rlData(p.criadoEm), b = rlData(r && r.em);
  if (!a || !b) return null;
  const m = (b - a) / 60000;
  return m >= 0 && m < 7 * 24 * 60 ? m : null;
}
function rlMediana(l) {
  if (!l.length) return null;
  const o = l.slice().sort((a, b) => a - b), k = Math.floor(o.length / 2);
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
}
function rlMinutos(m) {
  if (m == null) return '–';
  if (m < 1) return 'menos de 1 min';
  if (m < 60) return Math.round(m) + ' min';
  const h = Math.floor(m / 60), r = Math.round(m % 60);
  return h + ' h' + (r ? ' ' + r : '');
}
const rlNum = v => Number(v || 0).toLocaleString('pt-BR');
const rlPct = v => v == null ? '–' : Math.round(v) + '%';
const rlCl = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- os períodos ---------- */
function rlMesesLista() {
  const agora = new Date(), l = [];
  for (let i = RL_MESES - 1; i >= 0; i--) {
    const ini = new Date(agora.getFullYear(), agora.getMonth() - i, 1), fim = new Date(agora.getFullYear(), agora.getMonth() - i + 1, 1);
    l.push({ ini, fim, nome: RL_MES_NOME[ini.getMonth()], longo: RL_MES_LONGO[ini.getMonth()], atual: i === 0 });
  }
  return l;
}
/* o mês até hoje contra o mesmo pedaço do mês passado (dia 1 até o mesmo dia e hora) */
function rlPeriodos() {
  const agora = new Date(), ini = new Date(agora.getFullYear(), agora.getMonth(), 1), iniAnt = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const fimAnt = new Date(Math.min(iniAnt.getTime() + (agora - ini), ini.getTime()));
  return { agora, ini, iniAnt, fimAnt, dia: agora.getDate(), mes: RL_MES_LONGO[agora.getMonth()], mesAnt: RL_MES_LONGO[iniAnt.getMonth()], mesAntCurto: RL_MES_NOME[iniAnt.getMonth()] };
}
/* a janela escolhida no filtro e a de antes, do mesmo tamanho, para comparar */
function rlJanela(per) {
  const P = rlPeriodos();
  if (per === 'mes') return { a: P.ini, b: P.agora, a0: P.iniAnt, b0: P.fimAnt, nome: 'de 1 a ' + P.dia + ' de ' + P.mes, antes: '1–' + P.dia + ' de ' + P.mesAntCurto, dias: Math.max(1, (P.agora - P.ini) / RL_DIA), mes: true };
  const n = +per, b = P.agora, a = new Date(b - n * RL_DIA), a0 = new Date(b - 2 * n * RL_DIA);
  const nome = n === 180 ? '6 meses' : n + ' dias';
  return { a, b, a0, b0: a, nome: 'nos últimos ' + nome, antes: 'os ' + nome + ' antes', dias: n, mes: false };
}
const rlEntre = (d, a, b) => d && d >= a && d < b;

/* ---------- as contas ---------- */
function rlContas(per) {
  const todos = (LD.lista || []).map(p => Object.assign({ _prod: rlProduto(p), _em: rlData(p.criadoEm), _orig: rlOrigem(p) }, p)).filter(p => p._em);
  const meses = rlMesesLista(), P = rlPeriodos(), J = rlJanela(per), agoraMs = P.agora.getTime();
  const prods = RL_PRODUTOS.map(x => x[0]).concat(todos.some(p => p._prod === 'outro') ? ['outro'] : []);
  const porMes = (filtro, data) => meses.map(m => {
    const c = { total: 0 }; prods.forEach(k => { c[k] = 0; });
    todos.forEach(p => { const d = data(p); if (filtro(p) && rlEntre(d, m.ini, m.fim)) { c[p._prod]++; c.total++; } });
    return c;
  });
  const chegaram = porMes(() => true, p => p._em);
  const fechados = porMes(rlFechado, rlDecididoEm);
  /* o que está subindo: o mês até hoje contra o mesmo pedaço do mês passado, por produto */
  const conta = (filtro, data, a, b) => todos.filter(p => filtro(p) && rlEntre(data(p), a, b)).length;
  const subida = prods.filter(k => k !== 'outro').map(k => {
    const agora = conta(p => p._prod === k, p => p._em, P.ini, P.agora), antes = conta(p => p._prod === k, p => p._em, P.iniAnt, P.fimAnt);
    return { k, agora, antes, dif: agora - antes, pct: antes ? Math.round((agora - antes) / antes * 100) : null };
  }).filter(x => x.agora || x.antes).sort((a, b) => (b.pct == null ? 1e9 : b.pct) - (a.pct == null ? 1e9 : a.pct) || b.dif - a.dif);

  /* a janela do filtro e a de antes */
  const jan = todos.filter(p => rlEntre(p._em, J.a, J.b)), ant = todos.filter(p => rlEntre(p._em, J.a0, J.b0));
  const decJ = todos.filter(p => rlDecidido(p) && rlEntre(rlDecididoEm(p), J.a, J.b)), decA = todos.filter(p => rlDecidido(p) && rlEntre(rlDecididoEm(p), J.a0, J.b0));
  const fechJ = decJ.filter(rlFechado).length, fechA = decA.filter(rlFechado).length;
  const taxa = decJ.length ? fechJ / decJ.length * 100 : null, taxaA = decA.length ? fechA / decA.length * 100 : null;
  const resp = rlMediana(jan.map(rlRespMin).filter(v => v != null)), respA = rlMediana(ant.map(rlRespMin).filter(v => v != null));
  const fora = jan.filter(p => rlForaExp(p._em)).length;
  const foraPct = jan.length ? fora / jan.length * 100 : null, foraA = ant.length ? ant.filter(p => rlForaExp(p._em)).length / ant.length * 100 : null;
  /* no ritmo de agora, quantos leads o mês fecha (só depois de uns dias, senão é chute) */
  let prev = null, prevAnt = null;
  if (J.mes) {
    const fim = new Date(P.ini.getFullYear(), P.ini.getMonth() + 1, 1), frac = (P.agora - P.ini) / (fim - P.ini);
    if (frac >= 0.12) prev = Math.round(jan.length / frac);
    prevAnt = todos.filter(p => rlEntre(p._em, P.iniAnt, P.ini)).length;
  }
  /* o funil do período */
  const funil = [
    ['Chegaram', 'todos os leads que a Milla anotou', jan.length],
    ['A equipe pegou', 'alguém tocou no aviso ou mudou o status', jan.filter(rlPegou).length],
    ['Visita ou proposta', 'chegaram a visita marcada, proposta ou fechado', jan.filter(rlNegociou).length],
    ['Fechados', 'destes, já marcados como Fechado', jan.filter(rlFechado).length],
  ];
  /* o que precisa de alguém agora (vale o hoje, não o filtro) */
  const abertos = todos.filter(p => LEAD_ABERTO(p.status));
  const ultimoMov = p => (rlData(p.statusEm) || p._em).getTime();
  const atencao = {
    parados: abertos.filter(p => agoraMs - ultimoMov(p) > 7 * RL_DIA).length,
    novosVelhos: abertos.filter(p => p.status === 'novo' && agoraMs - p._em.getTime() > RL_DIA).length,
    quentes: abertos.filter(p => p.temperatura === 'quente').length,
    semDono: abertos.filter(p => p.equipe && p.equipe.esgotou).length,
  };

  /* a equipe, pessoa por pessoa, no período */
  const taxaProd = {};
  prods.forEach(k => { const d = jan.filter(p => p._prod === k && rlDecidido(p)); taxaProd[k] = d.length ? d.filter(rlFechado).length / d.length : null; });
  const pessoas = new Map();
  const pessoa = n => {
    n = String(n || '').trim(); if (!n) return null;
    let x = pessoas.get(n);
    if (!x) { x = { nome: n, avisos: 0, respondeu: 0, perdeu: 0, tempos: [], acoes: { confirmado: 0, outro: 0, assumido: 0 }, fechados: 0, decididos: 0, esperado: 0, abertos: 0, parados: 0, prods: {} }; pessoas.set(n, x); }
    return x;
  };
  jan.forEach(p => {
    const e = p.equipe || {};
    (e.avisados || []).forEach(n => { const x = pessoa(n); if (x) x.avisos++; });
    (e.passouDe || []).forEach(n => { const x = pessoa(n); if (x) x.perdeu++; });
    const r = e.resposta, x = r && pessoa(r.por);
    if (!x) return;
    x.respondeu++;
    const t = rlRespMin(p); if (t != null) x.tempos.push(t);
    if (x.acoes[r.acao] != null) x.acoes[r.acao]++;
    x.prods[p._prod] = (x.prods[p._prod] || 0) + 1;
    if (rlDecidido(p)) { x.decididos++; if (rlFechado(p)) x.fechados++; if (taxaProd[p._prod] != null) x.esperado += taxaProd[p._prod]; }
    else if (LEAD_ABERTO(p.status)) { x.abertos++; if (agoraMs - ultimoMov(p) > 7 * RL_DIA) x.parados++; }
  });
  const equipe = [...pessoas.values()].map(x => Object.assign(x, rlNota(x)))
    .sort((a, b) => (b.nota == null ? -1 : b.nota) - (a.nota == null ? -1 : a.nota) || b.respondeu - a.respondeu || b.avisos - a.avisos);
  const respostas = equipe.reduce((s, x) => s + x.respondeu, 0);

  /* quando chegam: dia da semana × faixa de 3 horas. Com pouco lead no filtro, os 6 meses */
  const d180 = new Date(agoraMs - 180 * RL_DIA);
  const heatSeis = jan.length < 25;
  const baseHeat = heatSeis ? todos.filter(p => rlEntre(p._em, d180, P.agora)) : jan;
  const heat = Array.from({ length: 7 }, () => Array(8).fill(0));
  baseHeat.forEach(p => { heat[(p._em.getDay() + 6) % 7][Math.floor(p._em.getHours() / 3)]++; });

  const somar = (l, chave) => { const m = new Map(); l.forEach(p => { const c = chave(p); if (c) m.set(c, (m.get(c) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const origem = somar(jan, p => p._orig);
  const temp = [['quente', 'Quentes'], ['morno', 'Mornos'], ['frio', 'Frios']].map(([k, n]) => [k, n, abertos.filter(p => p.temperatura === k).length]);
  const semTemp = abertos.filter(p => !['quente', 'morno', 'frio'].includes(p.temperatura)).length;
  const imoveis = somar(jan, p => p.imovelRef || '').slice(0, 5);
  const balnearios = somar(jan, p => { const im = p.imovelRef && typeof porRef === 'function' ? porRef(p.imovelRef) : null; return (im && im.bairro) || (p.extra && (p.extra['Balneário'] || p.extra.Bairro || p.extra.bairro)) || ''; }).slice(0, 6);
  const semData = todos.some(p => rlFechado(p) && !p.statusEm);
  return { todos, meses, P, J, prods, chegaram, fechados, subida, jan, ant, fechJ, fechA, taxa, taxaA, decJ: decJ.length, resp, respA, fora, foraPct, foraA, prev, prevAnt,
    funil, atencao, abertos: abertos.length, equipe, respostas, heat, heatSeis, heatTotal: baseHeat.length, origem, temp, semTemp, imoveis, balnearios, semData };
}

/* a nota de uma pessoa: as quatro partes e a média pesada (ver o topo do arquivo) */
function rlNota(x) {
  const comp = [];
  const turnos = x.respondeu + x.perdeu;
  if (turnos) comp.push(['Resposta', x.respondeu / turnos * 100, `respondeu ${x.respondeu} de ${turnos} ${turnos === 1 ? 'aviso' : 'avisos'} que eram da vez dela`]);
  const t = rlMediana(x.tempos);
  if (t != null) comp.push(['Rapidez', rlCl((60 - t) / 57 * 100, 0, 100), 'metade das respostas em ' + rlMinutos(t)]);
  if (x.decididos >= 3 && x.esperado > 0.05) comp.push(['Conversão', rlCl(x.fechados / x.esperado * 60, 0, 100), `fechou ${x.fechados} de ${x.decididos}; a média da equipe nos mesmos produtos fecharia ${x.esperado.toFixed(1).replace('.', ',')}`]);
  else comp.push(['Conversão', 60, `${x.decididos ? 'só ' + x.decididos + (x.decididos === 1 ? ' lead decidido' : ' leads decididos') : 'nenhum lead decidido'} ainda: conta como a média da equipe`]);
  comp.push(['Cuidado', x.abertos ? (1 - x.parados / x.abertos) * 100 : 100, x.abertos ? (x.parados ? `${x.parados} de ${x.abertos} em aberto parados há mais de 7 dias` : `os ${x.abertos} em aberto andaram nos últimos 7 dias`) : 'nenhum lead parado']);
  const peso = comp.reduce((s, c) => s + RL_PESOS[c[0]], 0);
  const nota = x.respondeu >= RL_MIN_NOTA && peso ? Math.round(comp.reduce((s, c) => s + RL_PESOS[c[0]] * c[1], 0) / peso) : null;
  return { nota, comp, tempo: t };
}

/* ---------- peças de desenho ---------- */
const RL_NOME = k => k === 'outro' ? 'Outros' : (RL_PRODUTOS.find(x => x[0] === k) || [, k])[1];
/* o eixo: linhas a cada passo redondo (1, 2 ou 5 vezes uma potência de 10), 2 ou 3 passos até o topo */
function rlEixo(m) {
  const alvo = Math.max(1, m / 3), p = Math.pow(10, Math.floor(Math.log10(alvo)));
  const passo = [1, 2, 5, 10].map(f => f * p).find(v => v >= alvo);
  const n = m <= passo * 2 ? 2 : 3;
  return { teto: passo * n, linhas: Array.from({ length: n + 1 }, (_, i) => passo * (n - i)) };
}
/* a comparação com o período de antes: seta, quanto e se é bom (verde) ou ruim (vermelho) */
function rlVar(agora, antes, J, op) {
  op = op || {};
  const neutro = t => `<span class="rl-var">${esc(t)}</span>`;
  if (agora == null) return neutro(op.vazio || 'sem dado no período');
  if (antes == null) return neutro('sem dado em ' + J.antes + ' para comparar');
  let dif, txt;
  if (op.pp) {
    dif = Math.round(agora - antes);
    if (!dif) return `<span class="rl-var"><i aria-hidden="true">=</i> igual a ${esc(J.antes)} (${rlPct(antes)})</span>`;
    txt = (dif > 0 ? '+' : '−') + Math.abs(dif) + (Math.abs(dif) === 1 ? ' ponto' : ' pontos') + ' sobre ' + J.antes + ' (' + rlPct(antes) + ')';
  } else if (op.tempo) {
    dif = agora - antes;
    if (Math.abs(dif) < 1) return `<span class="rl-var"><i aria-hidden="true">=</i> igual a ${esc(J.antes)}</span>`;
    txt = (dif < 0 ? 'mais rápido que ' : 'mais devagar que ') + J.antes + ' (' + rlMinutos(antes) + ')';
  } else {
    if (!antes && !agora) return neutro('igual a ' + J.antes);
    if (!antes) return `<span class="rl-var sobe"><i aria-hidden="true">▲</i> nenhum em ${esc(J.antes)}</span>`;
    dif = Math.round((agora - antes) / antes * 100);
    if (!dif) return `<span class="rl-var"><i aria-hidden="true">=</i> igual a ${esc(J.antes)} (${rlNum(antes)})</span>`;
    txt = (dif > 0 ? '+' : '−') + Math.abs(dif) + '% sobre ' + J.antes + ' (' + rlNum(antes) + ')';
  }
  const bom = op.tempo ? dif < 0 : dif > 0;
  return `<span class="rl-var ${bom ? 'sobe' : 'desce'}"><i aria-hidden="true">${dif > 0 ? '▲' : '▼'}</i> ${esc(txt)}</span>`;
}
/* o número que conta de 0 até ele quando aparece (data-conta); o texto já nasce certo */
const rlConta = (v, suf) => `<b class="num" data-conta="${Math.round(v)}" data-suf="${esc(suf || '')}">${rlNum(Math.round(v))}${esc(suf || '')}</b>`;
/* um bloco que se monta quando aparece */
const rlSec = (id, titulo, sub, corpo, extra) => `<section class="bloco rl-anima" id="rl-${id}" aria-labelledby="rl-t-${id}">
  <div class="bloco-cab"><div><h2 id="rl-t-${id}">${esc(titulo)}</h2>${sub ? `<div class="sm rl-sub">${esc(sub)}</div>` : ''}</div>${extra || ''}</div>${corpo}</section>`;

/* colunas empilhadas por mês: legenda acima, total no topo, dica ao passar o dedo, tabela embaixo */
function rlColunas(id, titulo, sub, meses, contas, prods, P) {
  const { teto, linhas } = rlEixo(Math.max(1, ...contas.map(c => c.total)));
  const usados = prods.filter(k => contas.some(c => c[k]));
  const col = (m, c, i) => {
    const rot = m.nome + (m.atual ? '*' : '');
    const dica = [m.longo + (m.atual ? ' (até hoje)' : ''), rlNum(c.total) + ' ' + (id === 'fechados' ? (c.total === 1 ? 'fechado' : 'fechados') : (c.total === 1 ? 'lead' : 'leads'))].concat(usados.filter(k => c[k]).map(k => RL_NOME(k) + ': ' + rlNum(c[k]))).join('|');
    const alt = c.total / teto * 100;
    return `<div class="rl-col" tabindex="0" data-tip="${esc(dica)}" aria-label="${esc(dica.split('|').join(', '))}">
      <div class="rl-area"><div class="rl-pilha" style="height:${alt.toFixed(2)}%;--d:${(i * 0.08).toFixed(2)}s">${c.total ? `<span class="rl-tot num">${rlNum(c.total)}</span>` : ''}${usados.filter(k => c[k]).map(k => `<i class="s-${k}" style="flex-grow:${c[k]}"></i>`).join('')}</div></div>
      <span class="rl-mes">${esc(rot)}</span></div>`;
  };
  const tabela = `<details class="rl-tab"><summary>Ver os números em tabela</summary><div class="rl-tab-rolo"><table><thead><tr><th scope="col">Mês</th>${usados.map(k => `<th scope="col">${esc(RL_NOME(k))}</th>`).join('')}<th scope="col">Total</th></tr></thead><tbody>${meses.map((m, i) => `<tr><th scope="row">${esc(m.longo)}${m.atual ? ' (até hoje)' : ''}</th>${usados.map(k => `<td class="num">${rlNum(contas[i][k])}</td>`).join('')}<td class="num b">${rlNum(contas[i].total)}</td></tr>`).join('')}</tbody></table></div></details>`;
  return rlSec(id, titulo, sub, `<div class="rl-corpo">
      ${usados.length > 1 ? `<ul class="rl-legenda" aria-label="Legenda">${usados.map(k => `<li><i class="s-${k}" aria-hidden="true"></i>${esc(RL_NOME(k))}</li>`).join('')}</ul>` : ''}
      <div class="rl-plot">
        <div class="rl-grade" aria-hidden="true">${linhas.map(v => `<span style="bottom:${(v / teto * 100).toFixed(2)}%"><b class="num">${rlNum(v)}</b></span>`).join('')}</div>
        <div class="rl-cols">${meses.map((m, i) => col(m, contas[i], i)).join('')}</div>
      </div>
      <div class="sm rl-nota">* ${esc(P.mes)} até hoje (dia ${P.dia}).${id === 'fechados' ? ' Conta no mês em que o lead virou Fechado.' : ''}</div>
      ${tabela}
    </div>`);
}
/* barras deitadas de uma série só (o título diz o que é): valor na ponta */
function rlBarras(itens) {
  const max = Math.max(1, ...itens.map(x => x.v));
  return `<ul class="rl-barras">${itens.map((x, i) => `<li>
      ${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}
      <span class="rl-b-tx"><b>${esc(x.rot)}</b>${x.sub ? `<span class="sm">${esc(x.sub)}</span>` : ''}</span>
      <span class="rl-b-trilho"><i class="${esc(x.cls || '')}" style="width:${(x.v / max * 100).toFixed(1)}%;--d:${(i * 0.07).toFixed(2)}s"></i><span class="num">${rlNum(x.v)}</span></span></li>`).join('')}</ul>`;
}
/* o anel da nota (SVG): a volta enche até a nota */
function rlAnel(nota, tam) {
  tam = tam || 64;
  const r = tam / 2 - 6, c = 2 * Math.PI * r, cls = nota == null ? '' : nota >= 75 ? 'bom' : nota >= 50 ? 'medio' : 'baixo';
  const alvo = nota == null ? c : c * (1 - nota / 100);
  return `<span class="rl-anel ${cls}" style="width:${tam}px;height:${tam}px">
    <svg viewBox="0 0 ${tam} ${tam}" aria-hidden="true"><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="rl-anel-fundo"/><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="rl-anel-cor" style="stroke-dasharray:${c.toFixed(1)};--c:${c.toFixed(1)};--alvo:${alvo.toFixed(1)}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/></svg>
    <b class="num">${nota == null ? '–' : nota}</b></span>`;
}
/* um degrau do pódio, desenhado em SVG com frente, topo e lado (o 3D) */
function rlDegrau(lugar, alt) {
  const W = 132, D = 16, w = W - D;
  const cor = { 1: ['#FFD27A', '#FFB52E', '#B97E10'], 2: ['#E3E9F0', '#AEB9C6', '#738194'], 3: ['#F0B48A', '#C9773F', '#8A4C22'] }[lugar];
  const g = 'rl-g' + lugar;
  return `<svg class="rl-degrau" viewBox="0 0 ${W} ${alt + D}" width="${W}" height="${alt + D}" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor[1]}"/><stop offset="1" stop-color="${cor[2]}"/></linearGradient></defs>
    <polygon points="0,${D} ${w},${D} ${W},0 ${D},0" fill="${cor[0]}"/>
    <polygon points="${w},${D} ${W},0 ${W},${alt} ${w},${alt + D}" fill="${cor[2]}" opacity=".85"/>
    <rect x="0" y="${D}" width="${w}" height="${alt}" fill="url(#${g})"/>
    <rect x="0" y="${D}" width="${w}" height="3" fill="#fff" opacity=".28"/>
    <text x="${w / 2}" y="${D + Math.min(alt - 14, 46)}" text-anchor="middle" class="rl-degrau-n">${lugar}º</text>
  </svg>`;
}

/* ---------- a tela ---------- */
function vRelatorios() {
  const filtro = `<div class="chips rl-filtro" role="group" aria-label="Período">${RL_PERIODOS.map(([v, t]) => `<button type="button" class="chip ${RL.per === v ? 'on' : ''}" data-act="rl-per" data-v="${v}" aria-pressed="${RL.per === v}">${esc(t)}</button>`).join('')}</div>`;
  const topo = `${faixaCel()}<div class="topo rl-topo"><div><h1>Gestão <small>· como a ${esc(MARCA)} está indo</small></h1>${REAL() ? '' : '<div class="sm" style="margin-top:4px">Demonstração: seis meses de leads de exemplo.</div>'}</div>${filtro}</div>`;
  if (typeof rota === 'function' && rota().param === 'origem') return vOrigem(filtro);
  if (!LD.carregou) return `${topo}<div class="sm">Carregando os números…</div>`;
  if (LD.erro) return `${topo}<div class="wz-aviso sm">${esc(LD.erro)}</div>`;
  rlLePistas();
  const R = rlContas(RL.per), P = R.P, J = R.J;
  RL.ultimo = R;
  if (!R.todos.length) return `${topo}<div class="box vazio"><b>A Gestão aparece com os primeiros leads.</b><span class="sm">Cada visita, reserva ou proposta que a Milla anota entra aqui: os números do período, o funil, a equipe, os meses, quando os leads chegam e os imóveis mais pedidos.</span></div>`;

  /* 1. os seis números */
  const tiles = [
    ['Leads', rlConta(R.jan.length), rlVar(R.jan.length, R.ant.length, J)],
    ['Fechados', rlConta(R.fechJ), rlVar(R.fechJ, R.fechA, J)],
    ['Taxa de fechamento', R.taxa == null ? '<b class="num">–</b>' : rlConta(R.taxa, '%'), R.taxa == null ? '<span class="rl-var">nenhum lead decidido no período</span>' : rlVar(R.taxa, R.taxaA, J, { pp: true })],
    ['A equipe responde em', `<b class="num rl-txt">${esc(rlMinutos(R.resp))}</b>`, R.resp == null ? '<span class="rl-var">ninguém tocou num aviso no período</span>' : rlVar(R.resp, R.respA, J, { tempo: true })],
    ['Fora do expediente', R.foraPct == null ? '<b class="num">–</b>' : rlConta(R.foraPct, '%'), R.foraPct == null ? '<span class="rl-var">sem leads no período</span>' : `<span class="rl-var">${rlNum(R.fora)} ${R.fora === 1 ? 'lead chegou' : 'leads chegaram'} à noite, cedo ou no fim de semana, e a Milla respondeu na hora</span>`],
    J.mes
      ? ['Previsão do mês', R.prev == null ? '<b class="num">–</b>' : rlConta(R.prev), R.prev == null ? '<span class="rl-var">sai depois dos primeiros dias do mês</span>' : `<span class="rl-var ${R.prev >= R.prevAnt ? 'sobe' : 'desce'}"><i aria-hidden="true">${R.prev >= R.prevAnt ? '▲' : '▼'}</i> leads no ritmo de agora; ${esc(P.mesAnt)} teve ${rlNum(R.prevAnt)}</span>`]
      : ['Leads por dia', `<b class="num rl-txt">${(R.jan.length / J.dias).toFixed(1).replace('.', ',')}</b>`, `<span class="rl-var">média ${esc(J.nome)}</span>`],
  ];
  const kpis = `<section class="kpis rl-kpis rl-anima" id="rl-kpis" aria-label="O período em números">${tiles.map(([t, v, s], i) => `<div class="kpi rl-kpi rl-tilt" style="--d:${(i * 0.06).toFixed(2)}s"><span class="kpi-rot">${esc(t)}</span>${v}${s}</div>`).join('')}</section>`;

  /* 2. o funil e o que precisa de alguém */
  const f0 = Math.max(1, R.funil[0][2]);
  const funil = rlSec('funil', 'O caminho do lead', 'Dos leads que chegaram ' + J.nome + ', quantos avançaram',
    `<ol class="rl-funil">${R.funil.map(([rot, sub, v], i) => {
      const passo = i ? (R.funil[i - 1][2] ? Math.round(v / R.funil[i - 1][2] * 100) + '% do passo anterior' : '') : '';
      return `<li style="--w:${Math.max(v ? 4 : 0, v / f0 * 100).toFixed(1)}%;--d:${(i * 0.14).toFixed(2)}s;--tom:${1 - i * 0.16}">
        <span class="rl-f-rot"><b>${esc(rot)}</b><span class="sm">${esc(sub)}</span></span>
        <span class="rl-f-barra"><i></i></span>
        <span class="rl-f-num">${rlConta(v)}<span class="sm">${i ? esc(passo) : '100%'}</span></span></li>`;
    }).join('')}</ol>`);
  const A = R.atencao;
  const at = [
    ['parados', A.parados, 'em aberto sem andar há mais de 7 dias', 'Mude o status em Leads quando avançar: os números ficam certos.'],
    ['novos', A.novosVelhos, 'ainda em Novo há mais de 24 h', 'Alguém precisa pegar.'],
    ['quentes', A.quentes, 'quentes em aberto', 'Os mais perto de fechar.'],
  ].concat(A.semDono ? [['ninguem', A.semDono, 'avisos que ninguém respondeu', 'O rodízio deu a volta sem resposta.']] : []);
  const atencao = rlSec('atencao', 'Precisa de alguém', 'Agora, nos ' + rlNum(R.abertos) + ' leads em aberto',
    `<ul class="rl-at">${at.map(([k, v, t, s]) => `<li class="rl-at-${k} ${v ? '' : 'zero'}"><a href="#/leads"><b class="num">${rlNum(v)}</b><span><span class="rl-at-t">${esc(t)}</span><span class="sm">${esc(v ? s : 'Nada aqui.')}</span></span></a></li>`).join('')}</ul>`,
    '<a class="sm rl-cab-link" href="#/leads">Leads</a>');

  /* 3. a equipe */
  const comNota = R.equipe.filter(x => x.nota != null);
  let equipeHtml;
  if (!R.equipe.length || !R.respostas) {
    equipeHtml = `<div class="rl-corpo"><div class="vazio rl-eq-vazio"><b>A pontuação começa quando a equipe responder aos avisos da Milla.</b><span class="sm">Cada pedido chega para a pessoa da vez no WhatsApp, com os botões Confirmar, Outro horário e Eu assumo. O toque mostra quem pegou e em quanto tempo; o status em Leads mostra quem fechou.${R.equipe.length ? ' Já foram avisados ' + esc(R.equipe.map(x => x.nome + ' (' + x.avisos + ')').join(', ')) + '.' : ''}</span></div></div>`;
  } else {
    const top = comNota.slice(0, 3);
    const ordem = top.length === 3 ? [top[1], top[0], top[2]] : top;
    const lugarDe = x => top.indexOf(x) + 1;
    const ALT = { 1: 118, 2: 86, 3: 62 };
    const podio = top.length ? `<div class="rl-podio" aria-label="Os primeiros da pontuação">${ordem.map(x => { const l = lugarDe(x); return `<div class="rl-deg" style="--d:${({ 1: .5, 2: .3, 3: .15 })[l]}s">
        <div class="rl-deg-quem">${av(x.nome)}<b>${esc(x.nome)}</b><span class="num rl-deg-nota">${x.nota}<small> pontos</small></span></div>
        ${rlDegrau(l, ALT[l])}</div>`; }).join('')}</div>` : '';
    const card = (x, i) => {
      const lugar = x.nota != null ? comNota.indexOf(x) + 1 : 0;
      const prods = Object.entries(x.prods).sort((a, b) => b[1] - a[1]).map(([k]) => RL_NOME(k)).slice(0, 3).join(' · ');
      const num = [
        ['Avisos', rlNum(x.avisos)], ['Respondeu', rlNum(x.respondeu)], ['Tempo', rlMinutos(x.tempo)],
        ['Perdeu a vez', rlNum(x.perdeu)], ['Fechados', rlNum(x.fechados)], ['Conversão', x.decididos ? Math.round(x.fechados / x.decididos * 100) + '%' : '–'],
      ];
      return `<li class="rl-pc ${lugar && lugar <= 3 ? 'top' + lugar : ''}" style="--d:${(i * 0.08).toFixed(2)}s">
        <div class="rl-pc-cab">${lugar ? `<span class="rl-lugar num">${lugar}º</span>` : ''}${av(x.nome)}<span class="rl-pc-nome"><b>${esc(x.nome)}</b><span class="sm">${esc(prods || 'sem produto ainda')}</span></span>${rlAnel(x.nota)}</div>
        <dl class="rl-pc-num">${num.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd class="num">${esc(v)}</dd></div>`).join('')}</dl>
        ${x.nota == null ? `<div class="sm rl-pc-pouco">Nota a partir de ${RL_MIN_NOTA} respostas no período (tem ${x.respondeu}).</div>` : `<ul class="rl-comp" aria-label="De onde vem a nota">${x.comp.map(([n, v, d], k) => `<li title="${esc(d)}"><span class="rl-comp-n">${esc(n)}<small>peso ${RL_PESOS[n]}</small></span><span class="rl-comp-t"><i style="width:${v.toFixed(0)}%;--d:${(0.3 + k * 0.08).toFixed(2)}s"></i></span><span class="num">${Math.round(v)}</span></li>`).join('')}</ul>`}
      </li>`;
    };
    const tabela = `<details class="rl-tab rl-eq-tab"><summary>Ver a equipe em tabela</summary><div class="rl-tab-rolo"><table class="rl-eq"><thead><tr><th scope="col">Pessoa</th><th scope="col">Pontos</th><th scope="col">Avisos</th><th scope="col">Respondeu</th><th scope="col">Perdeu a vez</th><th scope="col">Tempo</th><th scope="col">Fechados</th><th scope="col">Decididos</th><th scope="col">Em aberto</th><th scope="col">Parados</th></tr></thead><tbody>${R.equipe.map(x => `<tr><th scope="row">${esc(x.nome)}</th><td class="num b">${x.nota == null ? '–' : x.nota}</td><td class="num">${rlNum(x.avisos)}</td><td class="num">${rlNum(x.respondeu)}</td><td class="num">${rlNum(x.perdeu)}</td><td class="num">${esc(rlMinutos(x.tempo))}</td><td class="num">${rlNum(x.fechados)}</td><td class="num">${rlNum(x.decididos)}</td><td class="num">${rlNum(x.abertos)}</td><td class="num">${rlNum(x.parados)}</td></tr>`).join('')}</tbody></table></div></details>`;
    const como = `<details class="rl-tab rl-como"><summary>Como a pontuação é feita</summary><div class="sm rl-como-tx">
      <p>De 0 a 100, juntando quatro partes com pesos:</p>
      <ul><li><b>Resposta (30):</b> dos avisos que eram da vez da pessoa, quantos ela respondeu. No "todos de uma vez" só um responde, então lá ninguém perde ponto.</li>
      <li><b>Rapidez (20):</b> metade das respostas em até 3 minutos vale 100; em 1 hora ou mais, 0.</li>
      <li><b>Conversão (35):</b> os fechados contra o que a média da equipe fecharia nos mesmos produtos. Igual à média vale 60. Assim quem atende venda não perde para quem atende temporada. Com menos de 3 leads decididos, vale a média.</li>
      <li><b>Cuidado (15):</b> dos leads em aberto da pessoa, quantos andaram nos últimos 7 dias.</li></ul>
      <p>Só ganha nota quem respondeu a ${RL_MIN_NOTA} avisos ou mais no período. Mude o período lá em cima para comparar meses.</p></div></details>`;
    equipeHtml = `<div class="rl-corpo rl-eq-corpo">${podio}<ol class="rl-pcs">${R.equipe.map(card).join('')}</ol>${tabela}${como}</div>`;
  }
  const equipe = rlSec('equipe', 'Desempenho da equipe', 'Quem pegou os leads ' + J.nome + ', em quanto tempo e quanto fechou', equipeHtml,
    R.respostas ? '<button type="button" class="btn btn-line btn-p rl-csv" data-act="rl-csv">Baixar planilha</button>' : '');

  /* 4. os meses */
  const meses = `<div class="rl-grade2">
      ${rlColunas('leads', 'Leads por mês', 'Tudo o que a Milla anotou: visitas, reservas, propostas e quem quer anunciar', R.meses, R.chegaram, R.prods, P)}
      ${rlColunas('fechados', 'Negócios fechados por mês', 'Leads que a equipe marcou como Fechado', R.meses, R.fechados, R.prods, P)}
    </div>`;
  const sobe = R.subida.map(x => {
    const s = x.pct == null ? 'sobe' : x.pct > 0 ? 'sobe' : x.pct < 0 ? 'desce' : '';
    const seta = s === 'sobe' ? '▲' : s === 'desce' ? '▼' : '=';
    const quanto = x.pct == null ? 'novo: nenhum no mesmo período de ' + P.mesAnt : (x.pct > 0 ? '+' : x.pct < 0 ? '−' : '') + Math.abs(x.pct) + '% sobre o mesmo período de ' + P.mesAnt + ' (' + rlNum(x.antes) + ')';
    return `<li><i class="s-${x.k}" aria-hidden="true"></i><span><b>${esc(RL_NOME(x.k))}</b> · ${rlNum(x.agora)} ${x.agora === 1 ? 'lead' : 'leads'} de 1 a ${P.dia} de ${esc(P.mes)}</span><span class="rl-var ${s}"><i aria-hidden="true">${seta}</i> ${esc(quanto)}</span></li>`;
  }).join('');
  const subindo = sobe ? rlSec('sobe', 'O que está subindo', `Leads de 1 a ${P.dia} de ${P.mes}, por produto, contra o mesmo pedaço de ${P.mesAnt}`, `<ul class="rl-sobe">${sobe}</ul>`) : '';

  /* 5. quando chegam, de onde vêm e a temperatura */
  const hmax = Math.max(1, ...R.heat.flat());
  const exp = (lin, col) => (lin < 5 && col >= 3 && col <= 5) || (lin === 5 && col === 3);
  const heat = rlSec('quando', 'Quando os leads chegam', (R.heatSeis ? 'Últimos 6 meses (poucos leads no período escolhido)' : 'Leads ' + J.nome) + ', por dia e horário. O contorno marca o horário comercial.',
    `<div class="rl-corpo"><div class="rl-heat" role="img" aria-label="${esc('Mapa de quando os leads chegam: o horário com mais leads é ' + (() => { let m = [0, 0]; R.heat.forEach((l, i) => l.forEach((v, j) => { if (v > R.heat[m[0]][m[1]]) m = [i, j]; })); return RL_SEMANA_LONGA[m[0]] + ' das ' + m[1] * 3 + ' às ' + (m[1] * 3 + 3) + ' h'; })())}">
      <span></span>${Array.from({ length: 8 }, (_, j) => `<span class="rl-h-hora num">${j * 3}h</span>`).join('')}
      ${R.heat.map((l, i) => `<span class="rl-h-dia">${RL_SEMANA[i]}</span>${l.map((v, j) => `<span class="rl-cel ${exp(i, j) ? 'exp' : ''} ${v / hmax > .55 ? 'forte' : ''}" tabindex="0" style="--a:${(v / hmax).toFixed(3)};--d:${((i + j) * 0.025).toFixed(3)}s" data-tip="${esc(RL_SEMANA_LONGA[i] + ', ' + j * 3 + 'h–' + (j * 3 + 3) + 'h|' + v + (v === 1 ? ' lead' : ' leads'))}">${v || ''}</span>`).join('')}`).join('')}
    </div>
    <div class="rl-h-leg sm"><span>menos</span><i aria-hidden="true"></i><span>mais</span><span class="rl-h-exp">horário comercial</span></div>
    <div class="sm rl-nota">${R.foraPct == null ? '' : `${rlPct(R.foraPct)} dos leads ${esc(J.nome)} chegaram fora do expediente. Sem a Milla, eles esperariam até a manhã seguinte.`}</div></div>`);
  const lendo = REAL() && !RL_VEIO.em, totO = R.origem.reduce((s, [, v]) => s + v, 0);
  const orig = R.origem.map(([k, v]) => { const o = RL_ORIGENS.find(x => x[0] === k) || [k, k, '']; return { rot: o[1], sub: [rlPct(v / Math.max(1, totO) * 100), o[2]].filter(Boolean).join(' · '), v, cls: 'rl-unica' }; });
  const origem = rlSec('origem', 'De onde vêm', 'Leads ' + J.nome + ', por onde a pessoa chegou', lendo ? '<div class="vazio"><span class="sm">Lendo as conversas…</span></div>'
    : orig.length ? rlBarras(orig) + (RL_VEIO.erro ? '<div class="sm rl-nota">Não consegui ler as conversas agora. Aqui está só o que a Milla anotou.</div>' : '') : '<div class="vazio"><span class="sm">Sem leads no período.</span></div>', '<a class="sm rl-cab-link" href="#/gestao/origem">Relatório</a>');
  const tmp = R.temp.map(([k, n, v]) => ({ rot: n, v, cls: 'rl-t-' + k })).concat(R.semTemp ? [{ rot: 'Sem temperatura', v: R.semTemp, cls: 'rl-unica' }] : []);
  const temperatura = rlSec('temp', 'Temperatura', 'Os ' + rlNum(R.abertos) + ' leads em aberto agora', R.abertos ? rlBarras(tmp) : '<div class="vazio"><span class="sm">Nenhum lead em aberto.</span></div>');

  /* 6. imóveis e balneários */
  const imv = R.imoveis.map(([ref, v]) => { const im = typeof porRef === 'function' ? porRef(ref) : null; return { rot: 'Ref. ' + ref, sub: im ? tituloCurto(im) + ' · ' + precoIm(im) : '', v, img: im ? capa(im) : '', cls: 'rl-unica' }; });
  const bal = R.balnearios.map(([b, v]) => ({ rot: b, v, cls: 'rl-unica' }));

  return `${topo}
    ${kpis}
    ${roChamada(R)}
    <div class="rl-grade2 rl-g-funil">${funil}${atencao}</div>
    ${equipe}
    ${meses}
    ${subindo}
    <div class="rl-grade2">${heat}<div class="rl-pilha2">${origem}${temperatura}</div></div>
    <div class="rl-grade2">
      ${rlSec('imv', 'Imóveis mais pedidos', 'Leads ' + J.nome, imv.length ? rlBarras(imv) : '<div class="vazio"><span class="sm">Nenhum lead com imóvel no período.</span></div>', '<a class="sm rl-cab-link" href="#/imoveis">Imóveis</a>')}
      ${rlSec('bal', 'Balneários mais procurados', 'Leads ' + J.nome + ', pelo balneário do imóvel', bal.length ? rlBarras(bal) : '<div class="vazio"><span class="sm">Ainda sem balneário nos leads do período.</span></div>')}
    </div>
    <div class="sm rl-pe">Os números saem dos leads que a Milla anota${LD.lista.length >= 500 ? ' (os 500 mais recentes)' : ''}. ${R.semData ? 'Os fechados de antes de 16/11/2026 contam no mês em que o lead chegou. ' : ''}Para um lead contar como venda, locação ou temporada, vale o imóvel dele; sem imóvel, o que o cliente pediu. Fechado e perdido vêm do status que a equipe marca em Leads.</div>`;
}

/* ---------- o movimento: cada bloco se monta quando aparece, uma vez só ---------- */
const RL_CALMO = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
function rlContaAnima(raiz) {
  if (RL_CALMO()) return;
  raiz.querySelectorAll('[data-conta]').forEach(el => {
    const alvo = +el.dataset.conta, suf = el.dataset.suf || '', t0 = performance.now(), dur = 1100;
    if (!alvo) return;
    const passo = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = rlNum(Math.round(alvo * e)) + suf;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}
function rlAnima() {
  const blocos = [...document.querySelectorAll('.rl-anima')];
  const chave = el => RL.per + ':' + el.id;
  const mostra = (el, anima) => {
    if (!anima) el.classList.add('ja');
    el.classList.add('vis');
    if (anima) rlContaAnima(el);
    RL.visto.add(chave(el));
  };
  if (RL_CALMO() || !('IntersectionObserver' in window)) { blocos.forEach(el => mostra(el, false)); return; }
  if (rlAnima.obs) rlAnima.obs.disconnect();
  rlAnima.obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    rlAnima.obs.unobserve(e.target);
    /* duas voltas de quadro: o estado de antes precisa ser desenhado para a transição acontecer */
    requestAnimationFrame(() => requestAnimationFrame(() => mostra(e.target, true)));
  }), { threshold: 0.18 });
  blocos.forEach(el => { if (RL.visto.has(chave(el))) mostra(el, false); else rlAnima.obs.observe(el); });
}

/* o cartão inclina um pouco na direção do mouse (só com mouse, e sem "menos movimento") */
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || RL_CALMO()) return;
  const el = e.target.closest && e.target.closest('.rl-tilt');
  if (rlAnima.tilt && rlAnima.tilt !== el) { rlAnima.tilt.style.transform = ''; rlAnima.tilt = null; }
  if (!el) return;
  const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  el.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-3px)`;
  rlAnima.tilt = el;
}, { passive: true });

/* ---------- cliques: o período e a planilha ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-act^="rl-"]'); if (!el) return;
  if (el.dataset.act === 'rl-per') {
    RL.per = el.dataset.v; try { localStorage.setItem('milla_rl_per', RL.per); } catch (_) {}
    render(); return;
  }
  if (el.dataset.act === 'rl-csv' && RL.ultimo) {
    const R = RL.ultimo, J = R.J;
    const cab = ['Pessoa', 'Pontos', 'Avisos', 'Respondeu', 'Perdeu a vez', 'Tempo (min, metade das respostas)', 'Fechados', 'Decididos', 'Em aberto', 'Parados 7+ dias', 'Resposta', 'Rapidez', 'Conversão', 'Cuidado'];
    const parte = (x, n) => { const c = x.comp.find(c => c[0] === n); return c ? Math.round(c[1]) : ''; };
    const linhas = R.equipe.map(x => [x.nome, x.nota == null ? '' : x.nota, x.avisos, x.respondeu, x.perdeu, x.tempo == null ? '' : Math.round(x.tempo), x.fechados, x.decididos, x.abertos, x.parados, parte(x, 'Resposta'), parte(x, 'Rapidez'), parte(x, 'Conversão'), parte(x, 'Cuidado')]);
    const csv = '﻿' + [['Equipe ' + MARCA + ' · ' + J.nome], cab, ...linhas].map(l => l.map(v => /[;"\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'equipe-' + String(MARCA).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
});

/* ---------- a dica ao passar o dedo (o mesmo no teclado) ---------- */
function rlDica(el) {
  let t = $('rl-dica');
  if (!t) { t = document.createElement('div'); t.id = 'rl-dica'; t.className = 'rl-dica'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t); }
  if (!el) { t.classList.remove('on'); return; }
  const [cab, valor, ...resto] = String(el.dataset.tip || '').split('|');
  t.textContent = '';
  const v = document.createElement('b'); v.textContent = valor || ''; t.appendChild(v);
  const c = document.createElement('span'); c.className = 'rl-dica-cab'; c.textContent = cab || ''; t.appendChild(c);
  resto.forEach(r => {
    const [nome, n] = r.split(': '), k = (RL_PRODUTOS.find(x => x[1] === nome) || ['outro'])[0], canal = el.closest('.ro-plot') && RO_CANAIS.find(c => c.nome === nome);
    const l = document.createElement('span'); l.className = 'rl-dica-l';
    const i = document.createElement('i'); i.className = canal ? 'c-' + canal.k : 's-' + k; l.appendChild(i);
    const nn = document.createElement('b'); nn.textContent = n || ''; l.appendChild(nn);
    l.appendChild(document.createTextNode(' ' + (nome || ''))); t.appendChild(l);
  });
  /* em cima da barra; sem lugar em cima, ao lado dela */
  const alvo = el.querySelector('.rl-pilha') || el, r = alvo.getBoundingClientRect(), w = t.offsetWidth || 170, h = t.offsetHeight || 90;
  let x = r.left + r.width / 2 - w / 2, y = r.top - h - (el.classList.contains('rl-cel') ? 10 : 26);
  if (y < 8) { y = Math.max(8, r.top); x = r.right + 12; if (x + w > window.innerWidth - 8) x = r.left - w - 12; }
  t.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x)) + 'px';
  t.style.top = Math.min(window.innerHeight - h - 8, y) + 'px';
  t.classList.add('on');
}
const RL_DICA_ALVO = '.rl-col, .rl-cel';
document.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest(RL_DICA_ALVO); rlDica(el || null); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest(RL_DICA_ALVO); rlDica(el || null); });
document.addEventListener('focusout', () => rlDica(null));
window.addEventListener('scroll', () => rlDica(null), { passive: true });

/* =====================================================
   O RELATÓRIO DE ORIGEM (14/12/2026) — #/gestao/origem
   Pedido dele: "criar lá dentro o relatório onde a gente veja da onde veio o cliente, pelo Google… explicando
   lá dentro, para sair um relatório certinho. Deixa bem bonito."
   Uma tela só disso, com a explicação junto, e o mesmo relatório em PDF (A4) e em planilha.
   Nada novo no banco: os mesmos leads da Gestão e a mesma leitura das conversas (ver "DE ONDE VEIO", lá em cima).
   Os canais têm ordem e cor fixas, validadas para daltônicos no fundo escuro e no papel (dataviz): um canal nunca
   troca de cor, e "sem pista" é sempre o cinza. O estilo mora aqui e o PDF em arte/pdf/ (jsPDF 2.5.1, licença MIT, e as
   letras da marca, OFL), que só é baixado quando alguém abre este relatório.
   ===================================================== */
const RO_CANAIS = [
  { k: 'instagram', nome: 'Instagram', de: ['ad-ig', 'instagram'], cor: '#e24d8b', papel: '#d6457f', como: 'Tocou no anúncio do Instagram: a Meta manda o anúncio junto com a primeira mensagem. Ou escreveu pelo Instagram, ou contou que veio de lá.' },
  { k: 'facebook', nome: 'Facebook e Meta', de: ['ad-fb', 'facebook', 'ad-meta'], cor: '#338ced', papel: '#257de0', como: 'Tocou no anúncio do Facebook, que também chega junto com a mensagem. Se a Meta não diz em qual dos dois a pessoa tocou, conta aqui.' },
  { k: 'google', nome: 'Google', de: ['ad-google', 'google'], cor: '#d28e05', papel: '#b97a00', como: 'Clicou no anúncio do Google e chamou pelo botão do site, que escreve "Vim pelo anúncio do Google". Ou contou que achou no Google.' },
  { k: 'portais', nome: 'Portais', de: ['chaves', 'vivareal', 'zap', 'olx', 'imovelweb'], cor: '#9887ef', papel: '#6a4ce2', como: 'A mensagem pronta do portal diz de onde é: Chaves na Mão, Viva Real, Zap, OLX ou Imovelweb.' },
  { k: 'site', nome: 'Site', de: ['site'], cor: '#00a888', papel: '#008f74', como: 'Chamou pelo botão do site sem ter clicado em anúncio. Quem achou o site numa busca comum do Google conta aqui.' },
  { k: 'outros', nome: 'Indicação e outros', de: ['indicacao', 'placa', 'outro'], cor: '#e76624', papel: '#c9521a', como: 'A pessoa contou para a Milla: indicação de alguém, placa na rua ou outro caminho.' },
  { k: 'sem', nome: 'Sem pista', de: ['whatsapp'], cor: '#7d8b9b', papel: '#7a8592', como: 'Chamou direto no WhatsApp e não disse como chegou. Fica aqui para o relatório não inventar origem.' },
];
const RO = { canal: '', mostra: 15, pdf: null, ocupado: false };
const roCanal = de => RO_CANAIS.find(c => c.de.includes(de)) || RO_CANAIS[5];
const roPago = p => String(p._orig).startsWith('ad-');
const roOrigem = de => (RL_ORIGENS.find(o => o[0] === de) || [de, de])[1];
const roDia = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const roQuantos = (n, um, varios) => rlNum(n) + ' ' + (n === 1 ? um : varios);
const roNome = p => p.nome || (typeof wzNum === 'function' ? wzNum(p.telefone) : p.telefone) || 'Sem nome';
const roStatus = p => ((typeof WZ_STATUS !== 'undefined' && WZ_STATUS.find(s => s[0] === (p.status || 'novo'))) || ['', p.status || 'Novo'])[1];

/* as contas do relatório: em cima das da Gestão, para os dois dizerem sempre o mesmo número */
function roContas(per) {
  const R = rlContas(per), J = R.J, total = R.jan.length;
  const primeiro = R.todos.reduce((m, p) => !m || p._em < m ? p._em : m, null);
  /* só compara com o período de antes se os leads guardados cobrem aquele período inteiro */
  const compara = !!primeiro && primeiro.getTime() <= J.a0.getTime() + RL_DIA;
  const canais = RO_CANAIS.map(c => {
    const l = R.jan.filter(p => roCanal(p._orig) === c), dec = l.filter(rlDecidido).length, fech = l.filter(rlFechado).length;
    const det = new Map(); l.forEach(p => det.set(p._orig, (det.get(p._orig) || 0) + 1));
    const prods = {}; l.forEach(p => { prods[p._prod] = (prods[p._prod] || 0) + 1; });
    return Object.assign({}, c, { v: l.length, pct: total ? l.length / total * 100 : 0, antes: R.ant.filter(p => roCanal(p._orig) === c).length,
      det: [...det.entries()].sort((a, b) => b[1] - a[1]), quentes: l.filter(p => p.temperatura === 'quente').length, andou: l.filter(rlNegociou).length, fech, dec, prods });
  });
  const meses = R.meses.filter(m => primeiro && m.fim > primeiro);
  const porMes = meses.map(m => { const c = { total: 0 }; RO_CANAIS.forEach(x => { c[x.k] = 0; }); R.todos.forEach(p => { if (rlEntre(p._em, m.ini, m.fim)) { c[roCanal(p._orig).k]++; c.total++; } }); return c; });
  const sem = canais.find(c => c.k === 'sem').v, pagos = R.jan.filter(roPago).length;
  const prods = R.prods.filter(k => R.jan.some(p => p._prod === k));
  return { R, J, total, primeiro, compara, canais, meses, porMes, sem, conhecidos: total - sem, pagos, fech: canais.reduce((s, c) => s + c.fech, 0), prods };
}
/* o que os números dizem, em frases. Com pouco lead não tira conclusão */
function roFrases(O) {
  const J = O.J, vivos = O.canais.filter(c => c.v && c.k !== 'sem').sort((a, b) => b.v - a.v), f = [];
  const abre = `${J.nome.charAt(0).toUpperCase() + J.nome.slice(1)}, ${O.total === 1 ? 'chegou 1 lead' : 'chegaram ' + rlNum(O.total) + ' leads'}.`;
  const empate = vivos.length > 1 && vivos[0].v === vivos[1].v;
  const principal = !vivos.length ? 'Ninguém deu pista de onde veio.' : empate ? `${vivos[0].nome} e ${vivos[1].nome} empataram na frente, com ${rlNum(vivos[0].v)} cada.` : `Quem mais trouxe: ${vivos[0].nome}, com ${rlNum(vivos[0].v)} (${rlPct(vivos[0].pct)}).`;
  if (O.total < 10) f.push('Ainda são poucos leads no período para comparar os canais. Escolha um período maior lá em cima.');
  else {
    if (O.pagos) f.push(`${roQuantos(O.pagos, 'lead veio', 'leads vieram')} de anúncio pago (Instagram, Facebook ou Google): ${rlPct(O.pagos / O.total * 100)} do total.`);
    if (O.compara) {
      const sobe = vivos.filter(c => c.v >= 5 && c.v > c.antes).sort((a, b) => (b.v - b.antes) - (a.v - a.antes))[0];
      if (sobe) f.push(`O que mais cresceu: ${sobe.nome}, de ${rlNum(sobe.antes)} para ${rlNum(sobe.v)}, comparando com ${J.antes}.`);
    }
    const fecha = O.canais.filter(c => c.k !== 'sem' && c.v >= 5 && c.fech >= 2).sort((a, b) => b.fech / b.v - a.fech / a.v)[0];
    if (fecha) f.push(`O que mais fecha: ${fecha.nome}, ${rlNum(fecha.fech)} de ${rlNum(fecha.v)} (${rlPct(fecha.fech / fecha.v * 100)}).`);
    if (O.sem / O.total >= 0.3) f.push(`${rlPct(O.sem / O.total * 100)} chamaram direto, sem pista. Vale a equipe perguntar "como você chegou até a gente?".`);
  }
  return { abre, principal, f };
}
const roMudou = (c, O) => !O.compara ? '' : c.v === c.antes ? `<span class="rl-var"><i aria-hidden="true">=</i> igual a antes</span>` : `<span class="rl-var ${c.v > c.antes ? 'sobe' : 'desce'}"><i aria-hidden="true">${c.v > c.antes ? '▲' : '▼'}</i> ${c.v > c.antes ? 'subiu, ' : 'caiu, '}${c.antes === 1 ? 'era 1' : 'eram ' + rlNum(c.antes)}</span>`;
const roFaixa = (O, cls) => `<div class="ro-faixa ${cls || ''}" role="img" aria-label="${esc(O.canais.filter(c => c.v).map(c => c.nome + ': ' + rlPct(c.pct)).join(', '))}">${O.canais.filter(c => c.v).map(c => `<i class="c-${c.k}" style="flex-grow:${c.v}" title="${esc(c.nome + ': ' + rlNum(c.v) + ' (' + rlPct(c.pct) + ')')}"></i>`).join('')}</div>`;

/* a chamada na Gestão: a faixa dos canais e o botão que abre o relatório */
function roChamada(R) {
  if (!R.jan.length) return '';
  const O = roContas(RL.per), top = O.canais.filter(c => c.v).sort((a, b) => b.v - a.v).slice(0, 4);
  return `<a class="ro-chamada" href="#/gestao/origem"><span class="ro-ch-tx"><b>De onde vêm os clientes</b><span class="sm">${esc(top.map(c => c.nome + ' ' + rlPct(c.pct)).join(' · '))}</span></span>${roFaixa(O, 'fina')}<span class="ro-ch-bt">Abrir o relatório</span></a>`;
}

function vOrigem(filtro) {
  const topo = `${faixaCel()}<a class="ro-volta" href="#/gestao"><span aria-hidden="true">‹</span> Gestão</a>
    <div class="topo rl-topo ro-topo"><div><h1>De onde vêm os clientes</h1><div class="sm ro-sub">${esc(MARCA)}${REAL() ? '' : ' · demonstração, com leads de exemplo'}</div></div>${filtro}</div>`;
  if (!LD.carregou) return `${topo}<div class="sm">Carregando os números…</div>`;
  if (LD.erro) return `${topo}<div class="wz-aviso sm">${esc(LD.erro)}</div>`;
  rlLePistas();
  if (REAL() && !RL_VEIO.em) return `${topo}<div class="box vazio"><span class="sm">Lendo as conversas para saber de onde cada um veio…</span></div>`;
  const O = roContas(RL.per), J = O.J, T = roFrases(O);
  RO.ultimo = O; roPreparaPdf();
  if (!O.total) return `${topo}<div class="box vazio"><b>Nenhum lead ${esc(J.nome)}.</b><span class="sm">Escolha um período maior lá em cima.</span></div>`;
  const erro = RL_VEIO.erro ? '<div class="wz-aviso sm">Não consegui ler as conversas agora, então parte dos leads aparece como "Sem pista". Abra de novo em alguns minutos.</div>' : '';

  /* 1. a resposta em uma frase, a faixa e os botões */
  const abre = `<section class="ro-abre" aria-label="Resumo"><p class="ro-frase">${esc(T.abre)} <b>${esc(T.principal)}</b></p>${roFaixa(O)}
    <ul class="rl-legenda">${O.canais.filter(c => c.v).map(c => `<li><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)} <b class="num">${rlPct(c.pct)}</b></li>`).join('')}</ul>
    ${T.f.length ? `<ul class="ro-diz">${T.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <div class="ro-botoes"><button type="button" class="btn btn-navy" data-act="rl-ro-pdf" ${RO.ocupado ? 'disabled' : ''}>${RO.ocupado ? 'Montando o PDF…' : 'Salvar em PDF'}</button><button type="button" class="btn btn-line" data-act="rl-ro-csv">Baixar planilha</button></div></section>`;

  /* 2. os quatro números */
  const tiles = [
    ['Leads', rlConta(O.total), O.compara ? rlVar(O.total, O.R.ant.length, J).replace('igual a os', 'igual aos') : `<span class="rl-var">${esc(J.nome)}</span>`],
    ['Origem conhecida', rlConta(O.conhecidos / O.total * 100, '%'), `<span class="rl-var">${rlNum(O.conhecidos)} de ${rlNum(O.total)} deram pista</span>`],
    ['Vieram de anúncio', rlConta(O.pagos), `<span class="rl-var">${rlPct(O.pagos / O.total * 100)} do total, anúncio pago</span>`],
    ['Já fecharam', rlConta(O.fech), `<span class="rl-var">destes ${rlNum(O.total)}, marcados como Fechado</span>`],
  ];
  const kpis = `<section class="kpis rl-anima" id="rl-ro-kpis" aria-label="O período em números">${tiles.map(([t, v, s], i) => `<div class="kpi rl-kpi" style="--d:${(i * 0.06).toFixed(2)}s"><span class="kpi-rot">${esc(t)}</span>${v}${s}</div>`).join('')}</section>`;

  /* 3. quanto cada canal trouxe (tocar mostra os clientes dele) */
  const max = Math.max(1, ...O.canais.map(c => c.v));
  const ordem = O.canais.filter(c => c.v && c.k !== 'sem').sort((a, b) => b.v - a.v).concat(O.canais.filter(c => c.v && c.k === 'sem'));
  const canais = rlSec('ro-canais', 'Quanto cada canal trouxe', O.compara ? 'Comparado com ' + J.antes : `Sem comparação: os leads guardados começam em ${roDia(O.primeiro)}`,
    `<ul class="ro-canais">${ordem.map((c, i) => `<li><button type="button" data-act="rl-ro-canal" data-v="${c.k}" aria-label="${esc(`${c.nome}: ${roQuantos(c.v, 'lead', 'leads')}, ${rlPct(c.pct)}. Ver os clientes`)}">
      <span class="ro-c-nome"><i class="c-${c.k}" aria-hidden="true"></i><span><b>${esc(c.nome)}</b><span class="sm">${esc(c.k === 'sem' ? 'chamou direto no WhatsApp' : c.k === 'site' ? 'botão do site, sem anúncio' : c.det.map(([d, n]) => roOrigem(d) + ' ' + rlNum(n)).join(' · '))}</span></span></span>
      <span class="rl-b-trilho"><i class="c-${c.k}" style="width:${(c.v / max * 100).toFixed(1)}%;--d:${(i * 0.07).toFixed(2)}s"></i></span>
      <span class="ro-c-num"><b class="num">${rlNum(c.v)}</b><span class="num">${rlPct(c.pct)}</span>${roMudou(c, O)}</span></button></li>`).join('')}</ul>`);

  /* 4. mês a mês */
  const usados = RO_CANAIS.filter(c => O.porMes.some(m => m[c.k])), { teto, linhas } = rlEixo(Math.max(1, ...O.porMes.map(c => c.total)));
  const col = (m, c, i) => { const dica = [m.longo + (m.atual ? ' (até hoje)' : ''), roQuantos(c.total, 'lead', 'leads')].concat(usados.filter(x => c[x.k]).map(x => x.nome + ': ' + rlNum(c[x.k]))).join('|');
    return `<div class="rl-col" tabindex="0" data-tip="${esc(dica)}" aria-label="${esc(dica.split('|').join(', '))}"><div class="rl-area"><div class="rl-pilha" style="height:${(c.total / teto * 100).toFixed(2)}%;--d:${(i * 0.08).toFixed(2)}s">${c.total ? `<span class="rl-tot num">${rlNum(c.total)}</span>` : ''}${usados.filter(x => c[x.k]).map(x => `<i class="c-${x.k}" style="flex-grow:${c[x.k]}"></i>`).join('')}</div></div><span class="rl-mes">${esc(m.nome + (m.atual ? '*' : ''))}</span></div>`; };
  const meses = rlSec('ro-meses', 'Mês a mês', 'Quantos leads cada canal trouxe. Não muda com o período escolhido', `<div class="rl-corpo">
      <ul class="rl-legenda" aria-label="Legenda">${usados.map(c => `<li><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)}</li>`).join('')}</ul>
      <div class="rl-plot ro-plot"><div class="rl-grade" aria-hidden="true">${linhas.map(v => `<span style="bottom:${(v / teto * 100).toFixed(2)}%"><b class="num">${rlNum(v)}</b></span>`).join('')}</div><div class="rl-cols">${O.meses.map((m, i) => col(m, O.porMes[i], i)).join('')}</div></div>
      <div class="sm rl-nota">* ${esc(O.R.P.mes)} até hoje (dia ${O.R.P.dia}). Os leads guardados começam em ${roDia(O.primeiro)}.</div>
      <details class="rl-tab"><summary>Ver os números em tabela</summary><div class="rl-tab-rolo"><table class="ro-tab ro-lisa"><thead><tr><th scope="col">Canal</th>${O.meses.map(m => `<th scope="col">${esc(m.nome)}</th>`).join('')}</tr></thead><tbody>${usados.map(c => `<tr><th scope="row">${esc(c.nome)}</th>${O.porMes.map(m => `<td class="num">${rlNum(m[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details></div>`);

  /* 5. o que cada canal rendeu, e 6. o que procuram */
  const rendeu = rlSec('ro-rendeu', 'O que virou negócio', 'Até onde foram os leads de cada canal ' + J.nome, `<div class="rl-tab-rolo"><table class="ro-tab"><thead><tr><th scope="col">Canal</th><th scope="col">Leads</th><th scope="col">Quentes</th><th scope="col">Visita ou proposta</th><th scope="col">Fechados</th></tr></thead><tbody>
      ${ordem.map(c => `<tr><th scope="row"><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)}</th><td class="num">${rlNum(c.v)}</td><td class="num">${rlNum(c.quentes)}</td><td class="num">${rlNum(c.andou)}</td><td class="num"><b>${rlNum(c.fech)}</b>${c.fech ? `<small>${rlPct(c.fech / c.v * 100)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <div class="sm rl-nota ro-pe-tab">"Visita ou proposta" já inclui os fechados. Para contar aqui, a equipe precisa mudar o status em Leads.</div>`);
  const mx = Math.max(1, ...ordem.flatMap(c => O.prods.map(k => c.prods[k] || 0)));
  const procura = rlSec('ro-procura', 'O que cada canal procura', 'Leads ' + J.nome + '. Quanto mais forte a cor, mais gente', `<div class="rl-tab-rolo"><table class="ro-tab ro-mapa"><thead><tr><th scope="col">Canal</th>${O.prods.map(k => `<th scope="col">${esc(RL_NOME(k))}</th>`).join('')}</tr></thead><tbody>
      ${ordem.map(c => `<tr><th scope="row"><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)}</th>${O.prods.map(k => { const v = c.prods[k] || 0; return `<td><span class="num ${v / mx > .55 ? 'forte' : ''}" style="--a:${(v / mx).toFixed(3)}">${v ? rlNum(v) : '–'}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`);

  /* 7. cliente por cliente */
  const conta = k => O.canais.find(c => c.k === k).v, filtroC = RO.canal && conta(RO.canal) ? RO.canal : '';
  const lista = O.R.jan.filter(p => !filtroC || roCanal(p._orig).k === filtroC).sort((a, b) => b._em - a._em), vis = lista.slice(0, RO.mostra);
  const clientes = `<section class="bloco" id="ro-clientes" aria-labelledby="ro-t-clientes"><div class="bloco-cab"><div><h2 id="ro-t-clientes">Cliente por cliente</h2><div class="sm rl-sub">Quem chegou ${esc(J.nome)}, do mais novo ao mais antigo</div></div></div>
    <div class="chips ro-chips" role="group" aria-label="Canal"><button type="button" class="chip ${filtroC ? '' : 'on'}" data-act="rl-ro-canal" data-v="" aria-pressed="${!filtroC}">Todos <span class="n">${rlNum(O.total)}</span></button>${ordem.map(c => `<button type="button" class="chip ${filtroC === c.k ? 'on' : ''}" data-act="rl-ro-canal" data-v="${c.k}" aria-pressed="${filtroC === c.k}"><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)} <span class="n">${rlNum(c.v)}</span></button>`).join('')}</div>
    <ul class="ro-lista">${vis.map(p => { const c = roCanal(p._orig), dentro = `<span class="ro-l-quem"><b>${esc(roNome(p))}</b><span class="sm">${esc([RL_NOME(p._prod), p.imovelRef ? 'Ref. ' + p.imovelRef : ''].filter(Boolean).join(' · '))}</span></span><span class="ro-l-de"><i class="c-${c.k}" aria-hidden="true"></i>${esc(roOrigem(p._orig))}</span><span class="ro-l-st sm">${esc(roStatus(p))}</span><span class="ro-l-dia num">${roDia(p._em)}</span>`;
      return `<li>${p.telefone ? `<a href="#/whats/${esc(p.telefone)}" title="Abrir a conversa">${dentro}</a>` : `<div>${dentro}</div>`}</li>`; }).join('')}</ul>
    ${lista.length > vis.length ? `<div class="ro-mais"><button type="button" class="btn btn-line btn-p" data-act="rl-ro-mais">Mostrar mais ${rlNum(Math.min(30, lista.length - vis.length))} de ${rlNum(lista.length - vis.length)}</button></div>` : ''}</section>`;

  /* 8. a explicação */
  const como = `<section class="bloco" aria-labelledby="ro-t-como"><div class="bloco-cab"><div><h2 id="ro-t-como">Como o relatório sabe de onde veio</h2><div class="sm rl-sub">A Milla lê a pista que chega junto com a conversa. Ninguém precisa preencher nada</div></div></div>
    <dl class="ro-como">${RO_CANAIS.map(c => `<div><dt><i class="c-${c.k}" aria-hidden="true"></i>${esc(c.nome)}</dt><dd>${esc(c.como)}</dd></div>`).join('')}</dl>
    <div class="ro-regras sm"><p>Se a pessoa deixou mais de uma pista, vale a última antes de virar lead.</p><p>O anúncio do Google só aparece separado desde que o botão do site passou a escrever a frase. Antes disso, esses clientes estão em Site ou Sem pista.</p><p>Lead é cada pedido que a Milla anota. A mesma pessoa pode pedir mais de uma vez${LD.lista.length >= 500 ? '. O app guarda aqui os 500 mais recentes' : ''}.</p></div></section>`;

  return `${topo}${erro}${abre}${kpis}${canais}${meses}<div class="rl-grade2">${rendeu}${procura}</div>${clientes}${como}`;
}

/* ---------- o PDF: A4, fundo branco, as letras da marca ---------- */
const RO_LETRAS = [['Titulo', 'bold', 'BricolageGrotesque-Bold'], ['Texto', 'normal', 'InstrumentSans-Regular'], ['Texto', 'bold', 'InstrumentSans-Bold']];
function roPreparaPdf() {
  if (RO.pdf) return RO.pdf;
  RO.pdf = (async () => {
    if (!window.jspdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'arte/pdf/jspdf.umd.min.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('pdf')); }; document.head.appendChild(s); });
    return Promise.all(RO_LETRAS.map(async ([familia, peso, arq]) => {
      const r = await fetch('arte/pdf/' + arq + '.ttf'); if (!r.ok) throw new Error('letra');
      const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
      return [familia, peso, arq + '.ttf', btoa(s)];
    }));
  })();
  RO.pdf.catch(() => { RO.pdf = null; });
  return RO.pdf;
}
function roDesenhaPdf(O, letras) {
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), W = 210, H = 297, M = 16, L = W - 2 * M, J = O.J, T = roFrases(O);
  letras.forEach(([f, p, arq, dados]) => { doc.addFileToVFS(arq, dados); doc.addFont(arq, f, p, 'Identity-H'); });
  const NOITE = '#070C12', TX = '#18222D', DIM = '#55606D', FR = '#7A8592', LN = '#E3E7EB', AMBAR = '#FFB52E';
  let y = 0;
  const tx = (s, x, yy, o) => { o = o || {}; doc.setFont(o.f || 'Texto', o.b || o.f === 'Titulo' ? 'bold' : 'normal'); doc.setFontSize(o.t || 9.5); doc.setTextColor(o.c || TX); doc.text(o.l ? doc.splitTextToSize(String(s), o.l) : String(s), x, yy, { align: o.a || 'left', lineHeightFactor: 1.35 }); };
  const alto = (s, l, t, f) => { doc.setFont(f || 'Texto', f ? 'bold' : 'normal'); doc.setFontSize(t); return doc.splitTextToSize(String(s), l).length * t * 0.3528 * 1.35; };
  const caixa = (x, yy, w, h, c, r) => { if (w <= 0 || h <= 0) return; doc.setFillColor(c); r = Math.min(r || 0, w / 2, h / 2); r ? doc.roundedRect(x, yy, w, h, r, r, 'F') : doc.rect(x, yy, w, h, 'F'); };
  const risco = (x1, yy, x2, c) => { doc.setDrawColor(c || LN); doc.setLineWidth(0.2); doc.line(x1, yy, x2, yy); };
  const corta = (s, l, t, b) => { s = String(s); doc.setFont('Texto', b ? 'bold' : 'normal'); doc.setFontSize(t); if (doc.getTextWidth(s) <= l) return s; while (s.length > 1 && doc.getTextWidth(s + '…') > l) s = s.slice(0, -1); return s.trim() + '…'; };
  const simbolo = (x, yy, k) => { const q = (a, b, w, h, c) => { doc.setFillColor(c); doc.roundedRect(x + a * k, yy + b * k, w * k, h * k, 4 * k, 4 * k, 'F'); }; q(8, 8, 38.5, 33.5, '#F6F3EC'); q(8, 48.5, 38.5, 33.5, '#F6F3EC'); q(53.5, 48.5, 38.5, 33.5, '#F6F3EC'); q(53.5, 8, 38.5, 33.5, AMBAR); doc.setFillColor('#F6F3EC'); doc.triangle(x + 8 * k, yy + 76 * k, x + 8 * k, yy + 92 * k, x + 27 * k, yy + 81 * k, 'F'); };
  const titulo = (t, s) => { tx(t, M, y, { f: 'Titulo', t: 13.5 }); if (s) tx(s, M, y + 5, { t: 8.5, c: FR }); y += s ? 11 : 7; };
  const cabe = h => { if (y + h > H - 18) { doc.addPage(); y = 20; } };

  /* a capa: faixa escura com o nome e o período */
  caixa(-1, -1, W + 2, 48, NOITE); simbolo(M, 12.4, 0.085);
  tx('Milla', M + 10.5, 18.3, { f: 'Titulo', t: 14, c: '#F6F3EC' }); tx(MARCA, W - M, 18, { t: 9.5, c: '#C9CDD2', a: 'right' });
  tx('De onde vêm os clientes', M, 33, { f: 'Titulo', t: 23, c: '#F6F3EC' });
  tx(`${J.nome.charAt(0).toUpperCase() + J.nome.slice(1)} (${roDia(J.a)} a ${roDia(J.b)}/${J.b.getFullYear()})`, M, 40.5, { t: 10, c: AMBAR });
  y = 58;
  const fr = T.abre + ' ' + T.principal; tx(fr, M, y, { f: 'Titulo', t: 14, l: L }); y += alto(fr, L, 14, 'Titulo') + 1;
  /* a faixa dos canais */
  let x = M; const vivos = O.canais.filter(c => c.v), util = L - (vivos.length - 1) * 0.7;
  vivos.forEach(c => { const w = util * c.v / O.total; caixa(x, y, w, 7, c.papel, 0.8); x += w + 0.7; }); y += 12;
  x = M; vivos.forEach(c => { const s = `${c.nome} ${rlPct(c.pct)}`; doc.setFont('Texto', 'normal'); doc.setFontSize(8.5); const w = doc.getTextWidth(s) + 8; if (x + w > W - M) { x = M; y += 5; } caixa(x, y - 2.3, 2.6, 2.6, c.papel, 0.5); tx(s, x + 3.8, y, { t: 8.5, c: DIM }); x += w; }); y += 8;
  T.f.forEach(s => { caixa(M, y - 2, 1.3, 1.3, AMBAR, 0.65); tx(s, M + 4, y, { t: 9.5, c: DIM, l: L - 4 }); y += alto(s, L - 4, 9.5) + 1; });
  y += 3;
  /* os quatro números */
  const num = [['Leads', rlNum(O.total), J.nome], ['Origem conhecida', rlPct(O.conhecidos / O.total * 100), `${rlNum(O.conhecidos)} de ${rlNum(O.total)} deram pista`], ['Vieram de anúncio', rlNum(O.pagos), rlPct(O.pagos / O.total * 100) + ' do total'], ['Já fecharam', rlNum(O.fech), 'marcados como Fechado']], cw = (L - 9) / 4;
  num.forEach(([t, v, s], i) => { const cx = M + i * (cw + 3); caixa(cx, y, cw, 25, '#F5F6F8', 2.5); tx(t, cx + 4, y + 6.2, { t: 8, c: DIM }); tx(v, cx + 4, y + 15.5, { f: 'Titulo', t: 20 }); tx(corta(s, cw - 7, 7.5), cx + 4, y + 21, { t: 7.5, c: FR }); });
  y += 37;

  /* quanto cada canal trouxe */
  const ordem = O.canais.filter(c => c.v && c.k !== 'sem').sort((a, b) => b.v - a.v).concat(O.canais.filter(c => c.v && c.k === 'sem')), mx = Math.max(1, ...ordem.map(c => c.v));
  cabe(14 + ordem.length * 11); titulo('Quanto cada canal trouxe', O.compara ? 'Comparado com ' + J.antes : `Sem comparação: os leads guardados começam em ${roDia(O.primeiro)}`);
  ordem.forEach(c => {
    tx(c.nome, M, y + 3, { b: true, t: 9.5 }); tx(corta(c.k === 'sem' ? 'chamou direto no WhatsApp' : c.k === 'site' ? 'botão do site, sem anúncio' : c.det.map(([d, n]) => roOrigem(d) + ' ' + rlNum(n)).join(' · '), 66, 7.5), M, y + 6.8, { t: 7.5, c: FR });
    const bw = 58; caixa(M + 70, y + 1, Math.max(0.8, bw * c.v / mx), 4.6, c.papel, 0.8);
    tx(rlNum(c.v), M + 139, y + 4.6, { b: true, t: 10.5, a: 'right' }); tx(rlPct(c.pct), M + 151, y + 4.6, { t: 9.5, c: DIM, a: 'right' });
    if (O.compara) { const d = c.v - c.antes; if (d) { const up = d > 0, ty = y + 4.2; doc.setFillColor(up ? '#0B7A43' : '#B93A2B'); up ? doc.triangle(M + 157, ty, M + 159.4, ty, M + 158.2, ty - 2, 'F') : doc.triangle(M + 157, ty - 2, M + 159.4, ty - 2, M + 158.2, ty, 'F'); } tx(d ? (c.antes === 1 ? 'era 1' : 'eram ' + rlNum(c.antes)) : 'igual', M + 161.5, y + 4.6, { t: 8, c: DIM }); }
    y += 10.5;
  });
  y += 9;

  /* mês a mês */
  const usados = RO_CANAIS.filter(c => O.porMes.some(m => m[c.k])), { teto, linhas } = rlEixo(Math.max(1, ...O.porMes.map(c => c.total))), gh = 46;
  cabe(gh + 32); titulo('Mês a mês', `Leads por canal. ${O.R.P.mes.charAt(0).toUpperCase() + O.R.P.mes.slice(1)} vai até o dia ${O.R.P.dia}; os leads guardados começam em ${roDia(O.primeiro)}`);
  x = M; usados.forEach(c => { doc.setFont('Texto', 'normal'); doc.setFontSize(8); const w = doc.getTextWidth(c.nome) + 8; if (x + w > W - M) { x = M; y += 4.5; } caixa(x, y - 2.2, 2.5, 2.5, c.papel, 0.5); tx(c.nome, x + 3.7, y, { t: 8, c: DIM }); x += w; }); y += 8;
  const base = y + gh; linhas.forEach(v => { const ly = base - gh * v / teto; risco(M + 9, ly, W - M); tx(rlNum(v), M + 6.5, ly + 1, { t: 7.5, c: FR, a: 'right' }); });
  const passo = (L - 9) / O.meses.length;
  O.meses.forEach((m, i) => { const c = O.porMes[i], cx = M + 9 + passo * (i + 0.5), lg = Math.min(12, passo * 0.5); let yy = base;
    usados.filter(u => c[u.k]).forEach(u => { const h = gh * c[u.k] / teto; caixa(cx - lg / 2, yy - h, lg, Math.max(0.4, h - 0.5), u.papel, 0.5); yy -= h; });
    if (c.total) tx(rlNum(c.total), cx, yy - 1.8, { b: true, t: 8.5, a: 'center' }); tx(m.nome + (m.atual ? '*' : ''), cx, base + 5, { t: 8.5, c: DIM, a: 'center' }); });
  y = base + 18;

  /* as duas tabelas */
  const tabela = (cab, linhasT, larg, mapa) => {
    const x0 = W - M - larg * (cab.length - 1); tx(cab[0], M, y, { t: 8, c: FR }); cab.slice(1).forEach((c, i) => tx(c, x0 + larg * (i + 1) - (mapa ? larg / 2 : 0), y, { t: 8, c: FR, a: mapa ? 'center' : 'right' })); y += 2.5; risco(M, y, W - M, '#C5CCD3');
    linhasT.forEach(l => { caixa(M, y + 2.5, 2.5, 2.5, l.cor, 0.5); tx(l.nome, M + 4.5, y + 4.8, { b: true, t: 9 });
      l.v.forEach((v, i) => { const cx = x0 + larg * i; if (mapa) { const a = l.n[i] / mapa; if (l.n[i]) caixa(cx + 0.6, y + 0.7, larg - 1.2, 6, '#' + [255 - 0 * a, 246 - (246 - 181) * a, 227 - (227 - 46) * a].map(q => Math.round(q).toString(16).padStart(2, '0')).join(''), 1); tx(v, cx + larg / 2, y + 4.8, { t: 9, a: 'center', c: l.n[i] ? TX : FR }); } else tx(v, cx + larg, y + 4.8, { t: 9, a: 'right' }); });
      y += 7.4; risco(M, y, W - M); });
  };
  cabe(24 + ordem.length * 7.4); titulo('O que virou negócio', 'Até onde foram os leads de cada canal. "Visita ou proposta" já inclui os fechados');
  tabela(['Canal', 'Leads', 'Quentes', 'Visita ou proposta', 'Fechados'], ordem.map(c => ({ nome: c.nome, cor: c.papel, v: [rlNum(c.v), rlNum(c.quentes), rlNum(c.andou), rlNum(c.fech) + (c.fech ? ` (${rlPct(c.fech / c.v * 100)})` : '')] })), 30); y += 12;
  cabe(24 + ordem.length * 7.4); titulo('O que cada canal procura', 'Quantos leads pediram cada coisa');
  tabela(['Canal'].concat(O.prods.map(RL_NOME)), ordem.map(c => ({ nome: c.nome, cor: c.papel, n: O.prods.map(k => c.prods[k] || 0), v: O.prods.map(k => c.prods[k] ? rlNum(c.prods[k]) : '–') })), 26, Math.max(1, ...ordem.flatMap(c => O.prods.map(k => c.prods[k] || 0)))); y += 12;

  /* a explicação */
  cabe(60); titulo('Como o relatório sabe de onde veio', 'A Milla lê a pista que chega junto com a conversa');
  RO_CANAIS.forEach(c => { const h = alto(c.como, L - 44, 8.5) + 2.2; cabe(h); caixa(M, y - 2.2, 2.5, 2.5, c.papel, 0.5); tx(c.nome, M + 4.5, y, { b: true, t: 8.5 }); tx(c.como, M + 44, y, { t: 8.5, c: DIM, l: L - 44 }); y += h; });
  y += 2; ['Se a pessoa deixou mais de uma pista, vale a última antes de virar lead.', 'O anúncio do Google só aparece separado desde que o botão do site passou a escrever a frase. Antes disso, esses clientes estão em Site ou Sem pista.', 'Lead é cada pedido que a Milla anota. A mesma pessoa pode pedir mais de uma vez.'].forEach(s => { const h = alto(s, L, 8.5) + 0.8; cabe(h); tx(s, M, y, { t: 8.5, c: FR, l: L }); y += h; });

  const n = doc.getNumberOfPages(), agora = new Date();
  for (let i = 1; i <= n; i++) { doc.setPage(i); risco(M, H - 13, W - M); tx(`Feito em ${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · Milla, por studio Ti Artes`, M, H - 8.5, { t: 7.5, c: FR }); tx(`${i} de ${n}`, W - M, H - 8.5, { t: 7.5, c: FR, a: 'right' }); }
  doc.setProperties({ title: 'De onde vêm os clientes · ' + MARCA, author: 'Milla · studio Ti Artes' });
  return doc;
}
const roArquivo = fim => 'origem-dos-clientes-' + String(MARCA).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + new Date().toLocaleDateString('sv-SE') + fim;
async function roSalvaPdf() {
  if (RO.ocupado || !RO.ultimo) return;
  RO.ocupado = true; render();
  try {
    const doc = roDesenhaPdf(RO.ultimo, await roPreparaPdf()), nome = roArquivo('.pdf');
    /* no celular abre o compartilhar (WhatsApp, Arquivos, e-mail); no computador baixa */
    let foi = false;
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare) {
      const arq = new File([doc.output('blob')], nome, { type: 'application/pdf' });
      if (navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq] }); foi = true; } catch (e) { foi = !!e && e.name === 'AbortError'; } }
    }
    if (!foi) { doc.save(nome); toast('PDF salvo.'); }
  } catch (_) { toast('Não consegui montar o PDF agora. Confira a internet e tente de novo.'); }
  finally { RO.ocupado = false; render(); }
}
/* a planilha: um lead por linha. O nome vem de fora (perfil do WhatsApp): se começar com = + - @, vai como texto */
function roPlanilha() {
  const O = RO.ultimo; if (!O) return;
  const cel = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const linhas = O.R.jan.slice().sort((a, b) => b._em - a._em).map(p => [p._em.toLocaleDateString('pt-BR'), p._em.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), roNome(p), p.telefone || '', roCanal(p._orig).nome, roOrigem(p._orig), RL_NOME(p._prod), p.imovelRef || '', roStatus(p), p.temperatura || '', (p.equipe && p.equipe.resposta && p.equipe.resposta.por) || '']);
  const csv = '﻿' + [['De onde vêm os clientes · ' + MARCA + ' · ' + O.J.nome], ['Data', 'Hora', 'Cliente', 'Telefone', 'Canal', 'De onde veio', 'Procura', 'Imóvel', 'Status', 'Temperatura', 'Quem atendeu']].concat(linhas).map(l => l.map(cel).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = roArquivo('.csv');
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-act^="rl-ro-"]'); if (!el) return;
  const a = el.dataset.act, noGrafico = !!el.closest('.ro-canais');
  if (a === 'rl-ro-pdf') { roSalvaPdf(); return; }
  if (a === 'rl-ro-csv') { roPlanilha(); return; }
  if (a === 'rl-ro-mais') { RO.mostra += 30; render(); return; }
  if (a === 'rl-ro-canal') {
    RO.canal = el.dataset.v; RO.mostra = 15; render();
    const s = $('ro-clientes'); if (noGrafico && s) s.scrollIntoView({ behavior: RL_CALMO() ? 'auto' : 'smooth', block: 'start' });
  }
});

/* o estilo do relatório (fica aqui para a Gestão andar num arquivo só) */
(function roEstilo() {
  const s = document.createElement('style'); s.id = 'ro-estilo';
  s.textContent = RO_CANAIS.map(c => `.c-${c.k}{background:${c.cor}!important}`).join('') + `
.ro-chamada{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:20px;align-items:center;padding:16px 20px;border-radius:20px;background:linear-gradient(120deg,rgba(255,181,46,.10),transparent 55%),var(--sup);border:1px solid var(--ambar-borda);color:var(--texto);transition:background .2s var(--ease)}
.ro-chamada:hover{color:var(--texto);background-color:var(--sup2)}
.ro-ch-tx{display:flex;flex-direction:column;gap:3px;min-width:0}.ro-ch-tx b{font:700 18px/1.2 var(--f-titulo);letter-spacing:-.015em}
.ro-ch-bt{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:12px 12px 12px 4px;background:var(--ambar);color:var(--noite);font-weight:600;font-size:14px;white-space:nowrap}
.ro-faixa{display:flex;gap:2px;height:22px}.ro-faixa i{display:block;flex-basis:0;min-width:3px;border-radius:3px}.ro-faixa i:first-child{border-radius:8px 3px 3px 8px}.ro-faixa i:last-child{border-radius:3px 8px 8px 3px}.ro-faixa i:only-child{border-radius:8px}.ro-faixa.fina{height:12px}
.ro-volta{display:inline-flex;align-items:center;gap:6px;min-height:36px;font-weight:600;font-size:14px;justify-self:start;align-self:flex-start}.ro-volta span{font-size:20px;line-height:1}
.ro-topo{margin-top:-8px}.ro-sub{margin-top:5px}
.ro-abre{display:flex;flex-direction:column;gap:16px;padding:26px 28px;border-radius:24px 24px 24px 8px;background:radial-gradient(700px 260px at 12% -20%,rgba(255,181,46,.14),transparent 70%),var(--sup);border:1px solid var(--linha2)}
.ro-frase{font:500 25px/1.32 var(--f-titulo);letter-spacing:-.02em;color:var(--dim);max-width:30em;text-wrap:pretty}.ro-frase b{color:var(--texto);font-weight:700}
.ro-abre .rl-legenda b{color:var(--texto);font-weight:600}
.ro-diz{list-style:none;margin:0;padding:14px 0 0;border-top:1px solid var(--linha);display:grid;gap:8px;color:var(--dim);font-size:15px;max-width:52em}.ro-diz li{position:relative;padding-left:18px}.ro-diz li::before{content:"";position:absolute;left:0;top:.58em;width:7px;height:7px;border-radius:2px;background:var(--ambar)}
.ro-botoes{display:flex;flex-wrap:wrap;gap:10px}
.ro-canais{list-style:none;margin:0;padding:8px}.ro-canais button{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) 236px;gap:18px;align-items:center;width:100%;padding:11px 12px;border:0;border-radius:12px;background:transparent;text-align:left}.ro-canais button:hover{background:rgba(246,243,236,.045)}
.ro-c-nome{display:flex;align-items:flex-start;gap:11px;min-width:0}.ro-c-nome>i{flex:none;width:12px;height:12px;border-radius:3px;margin-top:5px}.ro-c-nome>span{display:flex;flex-direction:column;min-width:0}.ro-c-nome b{font-size:15px}.ro-c-nome .sm{font-size:12.5px;color:var(--fraco)}
.ro-c-num{display:grid;grid-template-columns:44px 46px minmax(0,1fr);gap:8px;align-items:baseline;text-align:right;color:var(--dim);font-size:14px}.ro-c-num b{font:700 20px/1 var(--f-titulo);color:var(--texto)}.ro-c-num .rl-var{text-align:left;padding-left:8px;white-space:nowrap}
.ro-plot{height:250px}.ro-plot .rl-pilha{width:min(46px,62%)}
.ro-tab{width:100%;border-collapse:collapse;font-size:14px}.ro-tab th,.ro-tab td{padding:11px 10px;text-align:right;border-bottom:1px solid var(--linha)}.ro-tab tr:last-child th,.ro-tab tr:last-child td{border-bottom:0}.ro-tab thead th{font:500 12px/1.3 var(--f-texto);color:var(--fraco);vertical-align:bottom}.ro-tab th:first-child{text-align:left;padding-left:20px}.ro-tab td:last-child,.ro-tab th:last-child{padding-right:20px}.ro-tab tbody th{font-weight:600}.ro-tab tbody th{position:relative;padding-left:40px!important}.ro-tab th i{position:absolute;left:20px;top:50%;margin-top:-5.5px;width:11px;height:11px;border-radius:3px}.ro-tab small{display:block;font-size:11.5px;color:var(--fraco);font-weight:400}
.ro-lisa th:first-child{padding-left:0!important}.ro-pe-tab{padding:10px 20px 16px;border-top:1px solid var(--linha)}
.ro-mapa td{padding:4px 3px;text-align:center}.ro-mapa td:last-child{padding-right:17px}.ro-mapa thead th:not(:first-child){text-align:center}.ro-mapa td span{display:grid;place-items:center;min-height:36px;min-width:44px;border-radius:8px;background:rgba(255,181,46,calc(.04 + var(--a) * .9));color:var(--dim);font-weight:600}.ro-mapa td span.forte{color:var(--noite)}
.ro-chips{padding:14px 20px 4px}.ro-chips .chip i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}
.ro-lista{list-style:none;margin:0;padding:6px 8px 8px}.ro-lista li>*{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 130px 52px;gap:14px;align-items:center;padding:10px 12px;border-radius:12px;color:var(--texto)}.ro-lista a:hover{background:rgba(246,243,236,.045);color:var(--texto)}
.ro-l-quem{display:flex;flex-direction:column;min-width:0}.ro-l-quem b{font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ro-l-quem .sm{font-size:12.5px;color:var(--fraco)}.ro-l-de{display:flex;align-items:center;gap:9px;font-size:14px}.ro-l-de i{flex:none;width:11px;height:11px;border-radius:3px}.ro-l-dia{text-align:right;font-size:13px;color:var(--fraco)}
.ro-mais{padding:4px 20px 18px}
.ro-como{margin:0;padding:6px 20px}.ro-como div{display:grid;grid-template-columns:190px minmax(0,1fr);gap:18px;padding:13px 0;border-bottom:1px solid var(--linha)}.ro-como dt{display:flex;align-items:center;gap:10px;font-weight:600;align-self:start}.ro-como dt i{flex:none;width:12px;height:12px;border-radius:3px}.ro-como dd{margin:0;color:var(--dim);font-size:14.5px;max-width:46em}
.ro-regras{display:grid;gap:7px;padding:14px 20px 20px;color:var(--fraco);max-width:52em}
@media (max-width:760px){
.ro-chamada{grid-template-columns:minmax(0,1fr);gap:12px;padding:16px}.ro-ch-bt{justify-content:center;min-height:44px}
.ro-abre{padding:20px 18px}.ro-frase{font-size:21px}.ro-botoes .btn{flex:1 1 140px;justify-content:center}
.ro-canais{padding:6px 4px}.ro-canais button{grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:12px}.ro-canais .rl-b-trilho{grid-column:1/-1;order:3}.ro-c-num{grid-template-columns:auto auto;justify-content:end}.ro-c-num .rl-var{grid-column:1/-1;text-align:right;padding:0}
.ro-tab{font-size:13.5px}.ro-tab th,.ro-tab td{padding:10px 7px}.ro-tab th:first-child{padding-left:14px}.ro-tab tbody th{padding-left:33px!important}.ro-tab th i{left:14px}.ro-tab td:last-child,.ro-tab th:last-child{padding-right:14px}.ro-mapa td{padding:3px 2px}.ro-mapa td:last-child{padding-right:10px}.ro-mapa thead th{font-size:11.5px;padding-left:3px;padding-right:3px}.ro-mapa thead th:last-child{padding-right:10px}.ro-mapa td span{min-width:38px}
.ro-chips{padding:14px 14px 4px}.ro-lista{padding:4px}.ro-lista li>*{grid-template-columns:minmax(0,1fr) auto;gap:5px 12px}.ro-l-dia{grid-column:2;grid-row:1}.ro-l-de{grid-column:1;font-size:13px}.ro-l-st{text-align:right}
.ro-como{padding:4px 16px}.ro-como div{grid-template-columns:minmax(0,1fr);gap:5px}.ro-regras{padding:12px 16px 18px}}`;
  document.head.appendChild(s);
})();
