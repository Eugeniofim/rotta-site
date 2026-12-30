/* ---------- v34: aula avulsa, experimental ou visita em qualquer atividade (pedido da Dessa para as férias) ----------
   No balcão: sem ficha e sem matrícula. Não vira aluno, não cria mensalidade nem aviso de cobrança.
   Vira um pagamento {avulsa, balcao, atv, instr, tipo, …}; com a aula escolhida, a pessoa já aparece na chamada daquela aula.
   A professora recebe a % dela sobre o que a pessoa pagou (yoga: na presença; as outras atividades: no repasse do mês).
   v35: na yoga, nunca mais que a avulsa normal (férias e pacote de férias: 70% de R$ 45; a sobra fica com o Espaço).
   Pacote por número de aulas (ex.: 5 aulas de férias): o pagamento guarda {pk, aulas}; cada aula usada é uma presença com pkPg. */

const TIPOS_AV = [['avulsa', 'Aula avulsa'], ['experimental', 'Experimental'], ['visita', 'Visita']];
const tipoAvTxt = k => (TIPOS_AV.find(x => x[0] === k) || TIPOS_AV[0])[1];
const PAGO_TXT = {pix:'Pix', dinheiro:'dinheiro', cartao:'cartão', pacote:'pacote', depois:'paga depois'};

/* pacotes por número de aulas (Mensalidades → Regras → Pacotes) */
const ehPacoteAulas = p => !!p && p.tipo === 'aulas' && +p.aulas > 0;
const pareceAulas = p => { const m = /\b(\d{1,2})\s*aulas?\b/i.exec((p && p.nome) || ''); return m && +m[1] >= 2 ? +m[1] : 0; };   /* "5 aulas férias" */
const pacotesAulas = atv => (S.pacotes || []).filter(p => ehPacoteAulas(p) && (!atv || p.atv === atv));
/* quem comprou pacote de aulas e ainda tem aula para usar. semSid: não conta as presenças desta aula (a chamada aberta conta as dela) */
function pacotesComSaldo(atv, semSid, usosAgora){
  return S.pagamentos.filter(p => p.avulsa && p.pk && p.aulas > 0 && !p.cancelado && (!atv || atvDoPag(p) === atv)).map(p => {
    const usadas = S.presencas.filter(x => x.pkPg === p.id && x.s !== semSid).length + (usosAgora ? usosAgora.filter(v => v.pkPg === p.id).length : 0);
    return {p, usadas, resta:p.aulas - usadas};
  }).filter(x => x.resta > 0);
}
/* v38: pagamento de balcão "solto": nenhuma presença ligada a ele. Vale para quem pagou sem escolher a aula e também para quem
   tinha aula escolhida mas saiu daquela chamada (não veio, aula vazia, "não teve aula"). Antes a chamada exigia "sem aula" (!p.s)
   e a pessoa sumia de tudo. semSid: ignora a presença na aula que está aberta agora (a chamada aberta conta as dela). */
const pagBalcaoSolto = (p, semSid) => !!p && p.avulsa && p.balcao && !p.pk && !p.cancelado && !S.presencas.some(x => x.pg === p.id && x.s !== semSid);
/* pagou no balcão e ainda não está em nenhuma chamada: aparece na chamada da atividade para a professora marcar */
function pagosNoBalcao(atv, usosAgora, semSid){
  const desde = iso(addD(HOJE, -30));
  return S.pagamentos.filter(p => pagBalcaoSolto(p, semSid) && p.atv === atv && (p.d || '') >= desde && !(usosAgora || []).some(v => v.pg === p.id));
}
/* os valores da aula avulsa desta atividade naquele dia: o normal, os de férias/casal (yoga) e os pacotes por aulas */
function precosAvulsa(atv, dia){
  return [{k:'', nome:'Aula avulsa', valor:valorAvulsa(atv), n:1},
    ...valoresDoDia(atv, dia).map(v => ({k:'vx:' + v.id, nome:v.nome, valor:+v.valor, n:v.pessoas || 1, vx:v})),
    ...pacotesAulas(atv).map(p => ({k:'pk:' + p.id, nome:p.nome, valor:+p.valor, n:1, pk:p}))];
}
const precoTxt = o => o.pk ? `${brl(o.valor)} · ${o.pk.aulas} aulas` : o.n > 1 ? `${brl(o.valor)} · ${o.n} pessoas` : brl(o.valor);
/* as próximas aulas da atividade (hoje e as duas semanas seguintes), para já deixar a pessoa na chamada */
function aulasParaAvulsa(atv){
  const out = [];
  for (let i = 0; i < 15 && out.length < 12; i++) aulasDoDia(S, iso(addD(HOJE, i))).filter(x => x.t.atv === atv).forEach(x => out.length < 12 && out.push(x));
  return out;
}

/* ---------- a folha do balcão ---------- */
function folhaAvulsa(atv, aid){
  const a = aid ? alunoPor(S, aid) : null;
  const atvs = Object.keys(ATIV).filter(k => k !== 'particular' || EQUIPE.some(p => p.atvs.includes(k)));
  UI.av = {atv:atv || '', aid:a ? a.id : ''};
  const k = UI.av.atv, nome = $('#avNome') ? $('#avNome').value : '', tel = $('#avTel') ? $('#avTel').value : '';
  const ops = k ? precosAvulsa(k, HOJE_ISO) : [], aulas = k ? aulasParaAvulsa(k) : [], quem = k ? EQUIPE.filter(p => p.ativo !== false && p.atvs.includes(k)) : [];
  abrirFolha(`${folhaCab(a ? `Aula avulsa · ${escapeH(a.nome.split(' ')[0])}` : 'Aula avulsa, experimental ou visita', 'Sem ficha e sem matrícula. Não cria mensalidade nem aviso de cobrança.')}
  <form class="stack" id="fAvulsa">
    ${a ? '' : `<div class="field"><label>Atividade</label><div class="optgrid">${atvs.map(x => `<button type="button" class="opt ${x === k ? 'on' : ''}" data-act="avAtv" data-v="${x}">${ic(ATIV[x].icon)}<span>${escapeH(ATIV[x].curto)}</span></button>`).join('')}</div></div>`}
    ${a ? `<p class="small" style="margin:0">${av(a.nome)} <b>${escapeH(a.nome)}</b> · ${escapeH(ATIV[k].curto)}</p>` : `<div class="grid g2"><div class="field" style="margin:0"><label for="avNome">Nome</label><input class="inp" id="avNome" required autocomplete="off" placeholder="Ex.: Joana Lima" value="${escapeH(nome)}"></div>
      <div class="field" style="margin:0"><label for="avTel">WhatsApp (opcional)</label><input class="inp num" id="avTel" type="tel" inputmode="tel" placeholder="(41) 9 0000-0000" value="${escapeH(tel)}"></div></div>`}
    ${!k ? `<p class="small muted" style="margin:0">Escolha a atividade para ver os valores e as próximas aulas.</p>` : `
    <div class="field"><label>É</label><div class="optgrid">${TIPOS_AV.map(([v, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="avTipo" data-v="${v}">${l}</button>`).join('')}</div><input type="hidden" id="avTipo" value="avulsa"></div>
    <div class="field"><label>Valor</label><div class="optgrid">${ops.map((o, i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="avPreco" data-v="${o.k}"><span>${escapeH(o.nome)}<br><b class="num">${precoTxt(o)}</b></span></button>`).join('')}</div><input type="hidden" id="avPreco" value="">
      <div class="row" style="gap:8px;margin-top:8px"><label for="avOutro" class="small" style="white-space:nowrap">Ou outro valor</label><input class="inp money num" id="avOutro" inputmode="decimal" placeholder="R$ 0,00" style="max-width:190px;flex:1 1 150px"></div>
      <span class="help">Casal ou dupla: escreva os dois nomes no mesmo campo. A professora recebe ${Math.round(((S.regras.pct || {})[k] ?? .7) * 100)}% do que a pessoa pagar.</span></div>
    <div class="field"><label>Qual aula (opcional)</label><div class="optgrid">${[['', `${ic('calendar-clock','sm')} Ainda não sabe`], ...aulas.map(x => [x.sid, `${x.d === HOJE_ISO ? 'Hoje' : DIAS[pd(x.d).getDay()] + ' ' + dataBR(x.d)} · ${x.t.h}<br><span class="tiny muted">${escapeH(nomeTurma(x.t))}${PESSOA[x.quem] ? ' · ' + escapeH(PESSOA[x.quem].nome) : ''}</span>`])].map(([v, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="avAula" data-v="${v}"><span>${l}</span></button>`).join('')}</div><input type="hidden" id="avAula" value="">
      <span class="help">Com a aula escolhida, a pessoa já aparece na chamada. Sem aula, aparece em "Já pagou no balcão" na chamada de ${escapeH(ATIV[k].curto)}.</span></div>
    ${quem.length > 1 ? `<div class="field" id="avInstrF"><label>Com quem (se ainda não sabe a aula)</label><div class="optgrid">${quem.map(p => `<button type="button" class="opt" data-act="opt" data-grp="avInstr" data-v="${p.id}">${escapeH(p.nome)}</button>`).join('')}</div><input type="hidden" id="avInstr" value=""></div>` : ''}
    <div class="field"><label>Pagou como</label><div class="optgrid">${[['pix','Pix'],['dinheiro','Dinheiro'],['cartao','Cartão'],['depois','Paga depois'],['gratis','Sem cobrança']].map(([v, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="avPago" data-v="${v}">${l}</button>`).join('')}</div><input type="hidden" id="avPago" value="pix">
      <span class="help">Paga depois ou sem cobrança: escolha a aula, para o app lembrar.</span></div>`}
    <div class="sheet-foot"><button type="button" class="btn sec" data-act="${a ? 'verAluno' : 'fechar'}" ${a ? `data-v="${a.id}"` : ''}>${a ? 'Voltar' : 'Cancelar'}</button><button class="btn pri" type="submit" ${k ? '' : 'disabled'}>${ic('check')}Registrar</button></div>
  </form>`);
}
function salvarAvulsa(){
  const st = UI.av || {}, atv = st.atv; if (!atv || !ATIV[atv]) return;
  const a = st.aid ? alunoPor(S, st.aid) : null;
  const nome = a ? a.nome : ($('#avNome').value || '').trim(), tel = a ? '' : ($('#avTel').value || '').trim();
  if (!nome){ $('#avNome').focus(); avisar('Escreva o nome de quem vem', 'circle-alert'); return; }
  const tipo = $('#avTipo').value || 'avulsa', sid = $('#avAula').value || '', pago = $('#avPago').value || 'pix', outro = num($('#avOutro').value);
  const dia = sid ? sid.slice(0, 10) : HOJE_ISO, ops = precosAvulsa(atv, dia), op = ops.find(o => o.k === $('#avPreco').value) || ops[0];
  const gratis = pago === 'gratis', pk = !gratis && !(outro > 0) && op.pk ? op.pk : null;
  const valor = gratis ? 0 : outro > 0 ? r2(outro) : op.valor;
  if ((pago === 'depois' || gratis) && !sid){ avisar(gratis ? 'Sem cobrança: escolha a aula, para a pessoa aparecer na chamada' : 'Paga depois: escolha a aula, para o app lembrar de receber', 'circle-alert'); return; }
  if (pk && pago === 'depois'){ avisar('Pacote: registre quando a pessoa pagar', 'circle-alert'); return; }
  if (!gratis && !(valor > 0)){ avisar('Escolha o valor', 'circle-alert'); return; }
  const x = sid ? aulasDoDia(S, dia).find(y => y.sid === sid) : null, eq = EQUIPE.filter(p => p.ativo !== false && p.atvs.includes(atv));
  const instr = x ? x.quem : ($('#avInstr') && $('#avInstr').value) || (eq.length === 1 ? eq[0].id : '');
  if (!x && EXTRAS_YOGA.includes(atv) && !instr){ avisar('Escolha com quem vai ser a aula', 'circle-alert'); return; }
  const mes = mesDe(dia);
  if ((S.fechados || {})[mes]){ avisar(`${nomeMes(mes)} já foi fechado. Reabra o mês para registrar.`, 'circle-alert'); return; }
  const quemE = a ? {aid:a.id} : tel ? {tel} : {};
  let pgId = null;
  if (valor > 0 && pago !== 'depois'){
    pgId = 'pg' + novoId();
    S.pagamentos.push({id:pgId, avulsa:true, balcao:true, tipo, nome, ...quemE, ...(sid ? {s:sid} : {}), atv, ...(instr ? {instr} : {}), mes, valor, d:HOJE_ISO, metodo:pago,
      ...(pk ? {pk:pk.id, pkNome:pk.nome, aulas:+pk.aulas} : op.vx && !(outro > 0) ? {pr:op.vx.id, prNome:op.vx.nome, n:op.n} : {})});
  }
  if (sid){
    const vAula = pk ? r2(valor / pk.aulas) : valor;
    S.presencas.push({s:sid, a:null, nome, t:gratis ? 'experimental' : 'avulsa', tipo, balcao:true, ...quemE, ...(gratis ? {} : {pago}),
      ...(vAula > 0 ? {valor:vAula, n:op.vx && !(outro > 0) ? op.n : 1, prNome:pk ? `${pk.nome} · aula 1 de ${pk.aulas}` : op.vx && !(outro > 0) ? op.vx.nome : outro > 0 ? 'outro valor' : tipoAvTxt(tipo)} : {}),
      ...(pgId ? {pg:pgId} : {}), ...(pk && pgId ? {pkPg:pgId} : {})});
  }
  salvar(); fecharFolha(); reRender();
  avisar(`${nome.split(' ')[0]}: ${tipoAvTxt(tipo).toLowerCase()} de ${ATIV[atv].curto}${valor > 0 ? ` · ${brl(valor)}${pago === 'depois' ? ' (paga depois)' : ''}` : ' · sem cobrança'}${x ? ` · já está na chamada de ${DIAS[pd(dia).getDay()]} ${x.t.h}` : ''}`, 'check');
}

/* pagamento da avulsa que sai da chamada: a administração apaga; a professora marca como cancelado (o banco não deixa ela apagar pagamento) */
function tirarPagAvulsa(p){ if (UI.role === 'instrutor') Object.assign(p, {cancelado:true, valor:0, canceladoEm:HOJE_ISO}); else S.pagamentos = S.pagamentos.filter(x => x !== p); }
/* salvar a chamada: cada visitante que pagou na hora tem um pagamento com id fixo (v.pg). Corrigir a chamada atualiza esse pagamento.
   Antes da v34 o app apagava e criava de novo; para a professora o banco recusava o apagar e o pagamento ficava em dobro. */
function pagamentosDaChamada(sid, dia, t, instr){
  const antigos = S.pagamentos.filter(p => p.avulsa && p.s === sid && !p.cancelado), usados = new Set();
  CHAMADA.visitantes.forEach(v => {
    if (v.balcao && v.pg){ usados.add(v.pg);   /* pagou no balcão: não cria pagamento novo */
      const pb = S.pagamentos.find(x => x.id === v.pg);   /* v38: veio em outra aula (ou ainda não tinha aula): o pagamento passa para esta aula */
      if (pb && pb.s !== sid){ pb.s = sid; if (instr && !(S.fechados || {})[pb.mes]) pb.instr = instr; }
      return; }
    if ((v.t || 'avulsa') !== 'avulsa' || !v.pago || v.pago === 'depois' || v.pago === 'pacote') return;
    let p = v.pg ? antigos.find(x => x.id === v.pg) : null;
    if (!p) p = antigos.find(x => !usados.has(x.id) && !x.balcao && !x.pk && x.nome === v.nome && !CHAMADA.visitantes.some(w => w.pg === x.id));   /* de antes da v34 (sem o id): pelo nome */
    const base = {nome:v.nome, metodo:v.pago, atv:t.atv, ...(instr ? {instr} : {})};
    if (p){ Object.assign(p, base); if (!p.pk) p.valor = valorDaAvulsa(v, sid); usados.add(p.id); v.pg = p.id; if (p.pk) v.pkPg = p.id; return; }
    const id = 'pg' + novoId(), pk = v.pkCompra;
    S.pagamentos.push({id, avulsa:true, ...base, s:sid, mes:mesDe(dia), valor:pk ? pk.valor : valorDaAvulsa(v, sid), d:dia, ...(v.tel ? {tel:v.tel} : {}),
      ...(pk ? {pk:pk.id, pkNome:pk.nome, aulas:pk.aulas} : v.pr ? {pr:v.pr, prNome:v.prNome, n:v.n || 1} : {})});
    usados.add(id); v.pg = id; if (pk) v.pkPg = id;
  });
  antigos.filter(p => !usados.has(p.id) && !p.balcao).forEach(tirarPagAvulsa);
}

const ACT_V34 = {
  /* #7: quem pediu a troca (ou a administração) cancela enquanto ninguém aceitou */
  cancelarSub:(d) => { const s = (S.subs || []).find(x => x.id === d.v); if (!s) return;
    if (s.status !== 'aberto'){ avisar('Alguém já aceitou essa troca. Fale com quem vai cobrir.', 'circle-alert'); return; }
    if (UI.role === 'instrutor' && s.de !== UI.who.instrutor) return;
    S.subs = S.subs.filter(x => x !== s); salvar();
    if (d.x === 'turma' && $('#sheet').classList.contains('on')) folhaMinhaTurma(s.turma);
    reRender(); avisar(`Pedido cancelado. A aula de ${dataBR(s.d)} continua com ${UI.role === 'instrutor' ? 'você' : (PESSOA[s.de] || {nome:'quem pediu'}).nome}.`, 'undo-2'); },
  /* #9: lembrete de WhatsApp que não precisa ir */
  zapPular:(d) => { const F = (S.zapFeitos = S.zapFeitos || {}); F[d.v] = `${HOJE_ISO}T${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}|pulado`; salvar(); folhaZap(d.f); reRender(); avisar('Tirado da lista de hoje', 'x'); },
  zapVoltar:(d) => { const F = S.zapFeitos || {}; delete F[d.v]; salvar(); folhaZap(d.f); reRender(); },
  avulsaBalcao:(d) => folhaAvulsa(d.v || '', d.x || ''),
  avAtv:(d) => { UI.av = {...(UI.av || {}), atv:d.v}; folhaAvulsa(d.v, UI.av.aid); },
  /* chamada: quem pagou no balcão ou tem pacote entra na lista com um toque */
  visitBalcao:(d) => { const p = S.pagamentos.find(x => x.id === d.v); if (!p || !CHAMADA) return;
    CHAMADA.visitantes.push({nome:p.nome, t:'avulsa', tipo:p.tipo || 'avulsa', balcao:true, pago:p.metodo, pg:p.id, valor:p.valor, n:p.n || 1, prNome:p.prNome || 'pagou no balcão', ...(p.tel ? {tel:p.tel} : {}), ...(p.aid ? {aid:p.aid} : {})});
    const y = $('#sheet').scrollTop; desenharChamada(); $('#sheet').scrollTop = y; },
  visitPacote:(d) => { const p = S.pagamentos.find(x => x.id === d.v); if (!p || !CHAMADA) return;
    const s = pacotesComSaldo(null, CHAMADA.sid, CHAMADA.visitantes).find(x => x.p.id === p.id); if (!s){ avisar('Esse pacote já foi todo usado', 'circle-alert'); return; }
    CHAMADA.visitantes.push({nome:p.nome, t:'avulsa', tipo:'avulsa', pago:'pacote', pkPg:p.id, valor:r2(p.valor / p.aulas), n:1, prNome:`${p.pkNome || 'Pacote'} · aula ${s.usadas + 1} de ${p.aulas}`, ...(p.tel ? {tel:p.tel} : {}), ...(p.aid ? {aid:p.aid} : {})});
    const y = $('#sheet').scrollTop; desenharChamada(); $('#sheet').scrollTop = y; },
};
