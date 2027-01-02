/* ---------- v34: aula avulsa, experimental ou visita em qualquer atividade (pedido da Dessa para as férias) ----------
   No balcão: sem ficha e sem matrícula. Não vira aluno, não cria mensalidade nem aviso de cobrança.
   Vira um pagamento {avulsa, balcao, atv, instr, tipo, …}; com a aula escolhida, a pessoa já aparece na chamada daquela aula.
   A professora recebe a % dela sobre o que a pessoa pagou (yoga: na presença; as outras atividades: no repasse do mês).
   v35: na yoga, nunca mais que a avulsa normal (férias e pacote de férias: 70% de R$ 45; a sobra fica com o Espaço).
   Pacote por número de aulas (ex.: 5 aulas de férias): o pagamento guarda {pk, aulas}; cada aula usada é uma presença com pkPg. */

const TIPOS_AV = [['avulsa', 'Aula avulsa'], ['experimental', 'Experimental'], ['visita', 'Visita']];
const tipoAvTxt = k => (TIPOS_AV.find(x => x[0] === k) || TIPOS_AV[0])[1];
const PAGO_TXT = {pix:'Pix', dinheiro:'dinheiro', cartao:'cartão', pacote:'pacote', depois:'paga depois', gratis:'sem cobrança'};
/* v39: a presença não tem id; o banco usa o texto dela como id. Cópias iguais são a mesma linha do banco */
const chavePres = p => hashTxt(JSON.stringify(p));
const fechadoMes = m => !!m && !!(S.fechados || {})[m];
const AV_TXT_GRATIS = 'Sem cobrança: R$ 0. Não entra no recebido, no balanço nem no repasse.', AV_TXT_PK = 'Usa uma aula do pacote: não cobra de novo.';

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
/* v39: aula que já passou (ou outro dia): a lista mostra as aulas daquele dia. Mês fechado não entra */
const rotDia = d => d === HOJE_ISO ? 'Hoje' : d === iso(addD(HOJE, -1)) ? 'Ontem' : d === iso(addD(HOJE, 1)) ? 'Amanhã' : `${DIAS[pd(d).getDay()]} ${dataBR(d)}`;
function aulaDoSid(sid){
  if (!sid) return null;
  const d = sid.slice(0, 10), t = TURMA[sid.slice(11)];
  return aulasDoDia(S, d, null, true).find(x => x.sid === sid) || (t ? {sid, d, t, quem:(S.aulas[sid] || {}).instr || t.instr} : null);
}
function opcoesAula(atv, sel, dia){
  const fech = !!dia && fechadoMes(mesDe(dia));
  const lista = dia ? (fech ? [] : aulasDoDia(S, dia).filter(x => x.t.atv === atv)) : aulasParaAvulsa(atv);
  const x0 = sel && !lista.some(x => x.sid === sel) ? aulaDoSid(sel) : null;
  const ops = [['', `${ic('calendar-clock','sm')} Ainda não sabe`], ...[...(x0 ? [x0] : []), ...lista].map(x => [x.sid, `${rotDia(x.d)} · ${x.t.h}<br><span class="tiny muted">${escapeH(nomeTurma(x.t))}${PESSOA[x.quem] ? ' · ' + escapeH(PESSOA[x.quem].nome) : ''}</span>`])];
  const on = ops.some(o => o[0] === sel) ? sel : '';
  return {on, html:ops.map(([v, l]) => `<button type="button" class="opt ${v === on ? 'on' : ''}" data-act="opt" data-grp="avAula" data-v="${v}"><span>${l}</span></button>`).join(''),
    txt:!dia ? '' : fech ? `${nomeMes(mesDe(dia))} já foi fechado: reabra o mês para usar uma aula desse dia.` : lista.length ? `Aulas de ${escapeH(ATIV[atv].curto)} em ${dataBR(dia)}.` : `Nenhuma aula de ${escapeH(ATIV[atv].curto)} em ${dataBR(dia)}.`};
}
function campoAula(atv, sel){
  const o = opcoesAula(atv, sel, '');
  return `<div class="field"><label>Qual aula (opcional)</label><div class="optgrid" id="avAulas">${o.html}</div><input type="hidden" id="avAula" value="${o.on}">
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><label for="avDia" class="small">Aula que já passou ou outro dia</label><input class="inp" type="date" id="avDia" data-act-in="avDia" data-atv="${atv}" min="${iso(addD(HOJE, -31))}" max="${iso(addD(HOJE, 60))}" style="max-width:190px;flex:1 1 150px"></div>
      <span class="help" id="avDiaTxt">Com a aula escolhida, a pessoa já aparece na chamada. Sem aula, aparece na chamada de ${escapeH(ATIV[atv].curto)} para a professora tocar quando vier.</span></div>`;
}
function avDiaMudou(el){
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(el.value) ? el.value : '', h = $('#avAula'), o = opcoesAula(el.dataset.atv, h ? h.value : '', dia), g = $('#avAulas'), t = $('#avDiaTxt'), f = $('#avInstrF');
  if (g) g.innerHTML = o.html; if (h) h.value = o.on; if (t && o.txt) t.innerHTML = o.txt; if (f) f.hidden = !!o.on;
}

/* ---------- a folha do balcão (v39: também para corrigir um registro: ed) ---------- */
function folhaAvulsa(atv, aid, ed, manter){
  /* manter: só quando a folha aberta se redesenha (troca de atividade), para não perder o que já foi digitado.
     Abrir de novo começa limpo (o conteúdo da folha anterior fica no DOM depois de fechar). */
  const a = aid ? alunoPor(S, aid) : null, vivo = !!manter && !!$('#fAvulsa');
  const atvs = Object.keys(ATIV).filter(k => k !== 'particular' || EQUIPE.some(p => p.atvs.includes(k)));
  const k = atv || '', pac = !!(ed && ed.kind === 'pacote'), diaOps = ed && ed.sid ? ed.sid.slice(0, 10) : HOJE_ISO;
  UI.av = {atv:k, aid:a ? a.id : '', ed:ed || null, diaOps};
  const nome = vivo && $('#avNome') ? $('#avNome').value : ed ? ed.nome : '', tel = vivo && $('#avTel') ? $('#avTel').value : ed ? ed.tel || '' : '';
  const ops = k ? precosAvulsa(k, diaOps) : [], quem = k ? EQUIPE.filter(p => p.ativo !== false && p.atvs.includes(k)) : [];
  /* corrigir: o valor que a pessoa pagou volta marcado (ou em "outro valor") */
  let kSel = '', outroIni = '';
  if (ed && k){ const m = pac ? null : ops.find(o => ed.pr && o.vx && o.vx.id === ed.pr) || ops.find(o => !o.pk && Math.abs(o.valor - ed.valor) < .01 && (o.n || 1) === (ed.n || 1));
    if (m) kSel = m.k; else { kSel = null; outroIni = ed.valor > 0 ? (+ed.valor).toFixed(2).replace('.', ',') : ''; } }
  const tipoSel = ed ? ed.tipo : 'avulsa', formaSel = ed ? ed.forma : 'pix', semValor = formaSel === 'gratis' || String(formaSel).startsWith('pk:');
  const formas = pac ? [['pix','Pix'],['dinheiro','Dinheiro'],['cartao','Cartão']] : [['pix','Pix'],['dinheiro','Dinheiro'],['cartao','Cartão'],['depois','Paga depois'],['gratis','Sem cobrança'], ...(ed && k ? pacotesParaVisita(k, ed) : [])];
  const titulo = ed ? `Corrigir · ${escapeH(String(ed.nome || '').length > 24 ? String(ed.nome).split(' ')[0] : ed.nome || '')}` : a ? `Aula avulsa · ${escapeH(a.nome.split(' ')[0])}` : 'Aula avulsa, experimental ou visita';
  const sub = ed ? (pac ? 'Pacote pago no balcão. As aulas já usadas continuam valendo.' : 'Presença e pagamento mudam juntos.') : 'Sem ficha e sem matrícula. Não cria mensalidade nem aviso de cobrança.';
  abrirFolha(`${folhaCab(titulo, sub)}
  <form class="stack" id="fAvulsa">
    ${a || pac ? '' : `<div class="field"><label>Atividade</label><div class="optgrid">${atvs.map(x => `<button type="button" class="opt ${x === k ? 'on' : ''}" data-act="avAtv" data-v="${x}">${ic(ATIV[x].icon)}<span>${escapeH(ATIV[x].curto)}</span></button>`).join('')}</div></div>`}
    ${a ? `<p class="small" style="margin:0">${av(a.nome)} <b>${escapeH(a.nome)}</b> · ${escapeH(ATIV[k].curto)}</p>` : `<div class="grid g2"><div class="field" style="margin:0"><label for="avNome">Nome</label><input class="inp" id="avNome" required autocomplete="off" placeholder="Ex.: Joana Lima" value="${escapeH(nome)}"></div>
      <div class="field" style="margin:0"><label for="avTel">WhatsApp (opcional)</label><input class="inp num" id="avTel" type="tel" inputmode="tel" placeholder="(41) 9 0000-0000" value="${escapeH(tel)}"></div></div>`}
    ${!k ? `<p class="small muted" style="margin:0">Escolha a atividade para ver os valores e as próximas aulas.</p>` : `
    ${pac ? '' : `<div class="field"><label>É</label><div class="optgrid">${TIPOS_AV.map(([v, l]) => `<button type="button" class="opt ${v === tipoSel ? 'on' : ''}" data-act="opt" data-grp="avTipo" data-v="${v}">${l}</button>`).join('')}</div><input type="hidden" id="avTipo" value="${tipoSel}"></div>`}
    <div class="field" id="avValorF" ${semValor ? 'hidden' : ''}><label>${pac ? 'Valor pago pelo pacote' : 'Valor'}</label>${pac ? '' : `<div class="optgrid">${ops.map(o => `<button type="button" class="opt ${o.k === kSel ? 'on' : ''}" data-act="opt" data-grp="avPreco" data-v="${o.k}"><span>${escapeH(o.nome)}<br><b class="num">${precoTxt(o)}</b></span></button>`).join('')}</div>`}<input type="hidden" id="avPreco" value="${kSel === null ? '' : kSel}">
      <div class="row" style="gap:8px;margin-top:8px"><label for="avOutro" class="small" style="white-space:nowrap">${pac ? 'Valor' : 'Ou outro valor'}</label><input class="inp money num" id="avOutro" inputmode="decimal" placeholder="R$ 0,00" value="${pac ? (+ed.valor).toFixed(2).replace('.', ',') : outroIni}" style="max-width:190px;flex:1 1 150px"></div>
      ${pac ? '' : `<span class="help">Casal ou dupla: escreva os dois nomes no mesmo campo. A professora recebe ${Math.round(((S.regras.pct || {})[k] ?? .7) * 100)}% do que a pessoa pagar.</span>`}</div>
    <p class="small muted" id="avSemValorTxt" style="margin:0" ${semValor ? '' : 'hidden'}>${formaSel === 'gratis' ? AV_TXT_GRATIS : AV_TXT_PK}</p>
    ${pac ? '' : campoAula(k, ed ? ed.sid : '')}
    ${!pac && quem.length > 1 ? `<div class="field" id="avInstrF" ${ed && ed.sid ? 'hidden' : ''}><label>Com quem (se ainda não sabe a aula)</label><div class="optgrid">${quem.map(p => `<button type="button" class="opt ${ed && ed.instr === p.id ? 'on' : ''}" data-act="opt" data-grp="avInstr" data-v="${p.id}">${escapeH(p.nome)}</button>`).join('')}</div><input type="hidden" id="avInstr" value="${ed && ed.instr ? ed.instr : ''}"></div>` : ''}
    <div class="field"><label>Pagou como</label><div class="optgrid">${formas.map(([v, l]) => `<button type="button" class="opt ${v === formaSel ? 'on' : ''}" data-act="opt" data-grp="avPago" data-v="${v}"><span>${l}</span></button>`).join('')}</div><input type="hidden" id="avPago" value="${formaSel}">
      ${pac ? '' : `<span class="help">Paga depois ou sem cobrança: pode deixar sem aula. A pessoa aparece na chamada de ${escapeH(ATIV[k].curto)} para a professora tocar quando vier.</span>`}</div>`}
    ${ed ? `<div class="alert warn" id="veConf" hidden style="flex-wrap:wrap"><span class="ib">${ic('trash-2')}</span><div style="flex:1;min-width:180px"><div class="t">Apagar de vez?</div><div class="s">${pac ? 'O pacote sai da lista e das contas.' : 'Sai a presença e o pagamento dela. O valor sai do recebido, do balanço e do repasse.'}</div></div><div class="row" style="gap:8px;width:100%;justify-content:flex-end"><button type="button" class="btn sec sm" data-act="visitaApagar" data-x="nao">Não</button><button type="button" class="btn pri sm" data-act="visitaApagar" data-x="sim">${ic('trash-2','sm')}Sim, apagar</button></div></div>` : ''}
    <div class="sheet-foot">${ed ? `<button type="button" class="btn ghost" data-act="visitaApagar">${ic('trash-2','sm')}Apagar</button>` : ''}<button type="button" class="btn sec" data-act="${a ? 'verAluno' : 'fechar'}" ${a ? `data-v="${a.id}"` : ''}>${a ? 'Voltar' : 'Cancelar'}</button><button class="btn pri" type="submit" ${k ? '' : 'disabled'}>${ic('check')}${ed ? 'Salvar' : 'Registrar'}</button></div>
  </form>`);
}
function salvarAvulsa(){
  const st = UI.av || {}, atv = st.atv; if (!atv || !ATIV[atv]) return;
  if (st.ed){ salvarVisita(); return; }   /* v39: corrigir um registro */
  const a = st.aid ? alunoPor(S, st.aid) : null;
  const nome = a ? a.nome : ($('#avNome').value || '').trim(), tel = a ? '' : ($('#avTel').value || '').trim();
  if (!nome){ $('#avNome').focus(); avisar('Escreva o nome de quem vem', 'circle-alert'); return; }
  const tipo = $('#avTipo').value || 'avulsa', sid = $('#avAula').value || '', pago = $('#avPago').value || 'pix', outro = num($('#avOutro').value);
  const dia = sid ? sid.slice(0, 10) : HOJE_ISO, ops = [...precosAvulsa(atv, dia), ...precosAvulsa(atv, st.diaOps || HOJE_ISO)], op = ops.find(o => o.k === $('#avPreco').value) || ops[0];   /* v39: o valor escolhido vale mesmo numa aula de outro período */
  const gratis = pago === 'gratis', pk = !gratis && !(outro > 0) && op.pk ? op.pk : null;
  const valor = gratis ? 0 : outro > 0 ? r2(outro) : op.valor;
  const semAula = !sid && (pago === 'depois' || gratis);   /* v39: sem cobrança e paga depois também sem aula (fica registrado no balcão) */
  if (pk && pago === 'depois'){ avisar('Pacote: registre quando a pessoa pagar', 'circle-alert'); return; }
  if (!gratis && !(valor > 0)){ avisar('Escolha o valor', 'circle-alert'); return; }
  const x = sid ? aulaDoSid(sid) : null, eq = EQUIPE.filter(p => p.ativo !== false && p.atvs.includes(atv));
  const instr = x ? x.quem : ($('#avInstr') && $('#avInstr').value) || (eq.length === 1 ? eq[0].id : '');
  if (!x && !semAula && EXTRAS_YOGA.includes(atv) && !instr){ avisar('Escolha com quem vai ser a aula', 'circle-alert'); return; }
  const mes = mesDe(dia);
  if (fechadoMes(mes)){ avisar(`${nomeMes(mes)} já foi fechado. Reabra o mês para registrar.`, 'circle-alert'); return; }
  const quemE = a ? {aid:a.id} : tel ? {tel} : {};
  let pgId = null;
  if ((valor > 0 && pago !== 'depois') || semAula){
    pgId = 'pg' + novoId();
    S.pagamentos.push({id:pgId, avulsa:true, balcao:true, tipo, nome, ...quemE, ...(sid ? {s:sid} : {}), atv, ...(instr ? {instr} : {}), mes, valor:semAula ? 0 : valor, ...(semAula && pago === 'depois' ? {aReceber:valor} : {}), d:HOJE_ISO, metodo:pago,
      ...(pk ? {pk:pk.id, pkNome:pk.nome, aulas:+pk.aulas} : op.vx && !(outro > 0) && !gratis ? {pr:op.vx.id, prNome:op.vx.nome, n:op.n} : {})});
  }
  if (sid){
    const vAula = pk ? r2(valor / pk.aulas) : valor;
    S.presencas.push({s:sid, a:null, nome, t:gratis ? 'experimental' : 'avulsa', tipo, balcao:true, ...quemE, ...(gratis ? {} : {pago}),
      ...(vAula > 0 ? {valor:vAula, n:op.vx && !(outro > 0) ? op.n : 1, prNome:pk ? `${pk.nome} · aula 1 de ${pk.aulas}` : op.vx && !(outro > 0) ? op.vx.nome : outro > 0 ? 'outro valor' : tipoAvTxt(tipo)} : {}),
      ...(pgId ? {pg:pgId} : {}), ...(pk && pgId ? {pkPg:pgId} : {})});
  }
  salvar(); fecharFolha(); reRender();
  avisar(`${nome.split(' ')[0]}: ${tipoAvTxt(tipo).toLowerCase()} de ${ATIV[atv].curto}${valor > 0 ? ` · ${brl(valor)}${pago === 'depois' ? ' (paga depois)' : ''}` : ' · sem cobrança'}${x ? ` · já está na chamada de ${DIAS[pd(dia).getDay()]} ${x.t.h}` : semAula ? ` · aparece na chamada de ${ATIV[atv].curto} para marcar` : ''}`, 'check');
}

/* ---------- v39: corrigir visitante (Mensalidades → Aulas avulsas e visitas) ----------
   Qualquer linha abre a ficha: nome, WhatsApp, tipo, valor, forma de pagamento e aula (também aula que já passou).
   Presença e pagamento mudam juntos, nos três jeitos de registrar (balcão com aula, chamada da professora, balcão sem aula).
   Cópias iguais da presença são a mesma linha do banco: mudam e saem juntas. O pagamento só sai se nenhuma outra presença usa.
   Salvar a chamada de novo não desfaz: a presença guarda o valor e o id do pagamento (pg), e a chamada só atualiza por eles. */
/* o pagamento da presença (não o do pacote). Antes da v34 a chamada não guardava o id: acha pelo nome */
function pagDaPres(p){
  if (p.pg && p.pg !== p.pkPg) return S.pagamentos.find(y => y.id === p.pg) || null;
  if (p.pg || p.pkPg || p.t !== 'avulsa' || !p.pago || p.pago === 'depois') return null;
  return S.pagamentos.find(x => x.avulsa && !x.pk && !x.cancelado && x.s === p.s && x.nome === p.nome && !S.presencas.some(y => y.pg === x.id)) || null;
}
function visitaDaPres(p){
  const own = pagDaPres(p), t = TURMA[String(p.s).slice(11)], atv = (t && t.atv) || (own && own.atv) || '';
  const forma = p.t === 'experimental' ? 'gratis' : p.pkPg ? 'pk:' + p.pkPg : (!p.pago ? 'depois' : p.pago);
  const valor = own && own.valor > 0 && !p.pkPg ? +own.valor : p.valor > 0 ? +p.valor : own && own.aReceber > 0 ? +own.aReceber : atv ? valorAvulsa(atv) : 0;
  return {kind:'pres', ref:'pr:' + chavePres(p), atv, nome:p.nome || '', tel:p.tel || (own && own.tel) || '', tipo:p.tipo || (p.t === 'experimental' ? 'experimental' : 'avulsa'),
    valor, n:+p.n || (own && +own.n) || 1, pr:p.pr || (own && own.pr) || '', sid:p.s, instr:(own && own.instr) || '', forma};
}
function visitaDoPag(q){
  const atv = q.atv || atvDoPag(q);
  return {kind:q.pk ? 'pacote' : 'pag', ref:'pg:' + q.id, atv, nome:q.nome || '', tel:q.tel || '', tipo:q.tipo || 'avulsa',
    valor:q.metodo === 'depois' ? +q.aReceber || 0 : q.metodo === 'gratis' ? valorAvulsa(atv) : +q.valor || 0, n:+q.n || 1, pr:q.pr || '', sid:'', instr:q.instr || '', forma:q.metodo || 'pix'};
}
function acharVisita(ed){
  if (ed.kind === 'pres'){ const k = ed.ref.slice(3), copias = S.presencas.filter(p => chavePres(p) === k); return copias.length ? {P:copias[0], copias} : null; }
  const q = S.pagamentos.find(x => x.id === ed.ref.slice(3)); return q ? {Q:q, copias:[]} : null;
}
const usosDoPacote = (id, fora) => new Set(S.presencas.filter(p => p.pkPg === id && !(fora || []).includes(p)).map(chavePres)).size;
/* "Pagou como": os pacotes da atividade com aula sobrando (o da pessoa primeiro) */
function pacotesParaVisita(atv, ed){
  const copias = ed.kind === 'pres' ? S.presencas.filter(p => chavePres(p) === ed.ref.slice(3)) : [], meu = q => 'pk:' + q.id === ed.forma;
  const pal = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(w => w.length > 2), dele = pal(ed.nome);   /* só o pacote da própria pessoa: o primeiro nome de um aparece no nome do outro (sobrenome igual não basta) */
  return S.pagamentos.filter(q => q.avulsa && q.pk && q.aulas > 0 && !q.cancelado && atvDoPag(q) === atv).map(q => ({q, u:usosDoPacote(q.id, copias)}))
    .filter(x => { if (meu(x.q)) return true; const dq = pal(x.q.nome); return x.u < x.q.aulas && !!dq.length && !!dele.length && (dele.includes(dq[0]) || dq.includes(dele[0])); })
    .sort((x, y) => meu(y.q) - meu(x.q))
    .slice(0, 6).map(x => ['pk:' + x.q.id, `Pacote · ${escapeH(String(x.q.nome).split(' ').slice(0, 2).join(' '))}<br><span class="tiny muted">${x.u} de ${x.q.aulas} usadas</span>`]);
}
function salvarVisita(){
  const st = UI.av, ed = st.ed, atv = st.atv, R = acharVisita(ed);
  if (!R){ fecharFolha(); reRender(); avisar('Esse registro mudou enquanto você corrigia. Abra de novo.', 'circle-alert'); return; }
  const nome = ($('#avNome').value || '').trim(), tel = ($('#avTel').value || '').trim(), outro = num($('#avOutro').value), forma = $('#avPago').value || 'pix';
  if (!nome){ $('#avNome').focus(); avisar('Escreva o nome', 'circle-alert'); return; }
  if (ed.kind === 'pacote'){ salvarPacoteVisita(R.Q, nome, tel, forma, outro); return; }
  const tipo = $('#avTipo').value || 'avulsa', sid = $('#avAula').value || '', dia = sid ? sid.slice(0, 10) : HOJE_ISO;
  const ops = [...precosAvulsa(atv, dia), ...precosAvulsa(atv, st.diaOps || HOJE_ISO)], op = ops.find(o => o.k === $('#avPreco').value) || ops[0];
  const gratis = forma === 'gratis', dinheiro = ['pix', 'dinheiro', 'cartao'].includes(forma);
  const usaPk = forma.startsWith('pk:') ? S.pagamentos.find(x => x.id === forma.slice(3) && x.pk && !x.cancelado) : null;
  if (forma.startsWith('pk:') && !usaPk){ avisar('Esse pacote não existe mais. Escolha outra forma.', 'circle-alert'); return; }
  if (usaPk && !sid){ avisar('Pacote: escolha a aula em que a pessoa veio', 'circle-alert'); return; }
  const pkCompra = dinheiro && !(outro > 0) && op.pk ? op.pk : null;
  const valor = gratis || usaPk ? 0 : outro > 0 ? r2(outro) : op.valor;
  const n = !gratis && !usaPk && op.vx && !(outro > 0) ? op.n : outro > 0 ? (ed.n || 1) : 1;
  if ((dinheiro || forma === 'depois') && !(valor > 0)){ avisar('Escolha o valor', 'circle-alert'); return; }
  const x = sid ? aulaDoSid(sid) : null;
  if (sid && !x){ avisar('Não achei essa aula. Escolha outra.', 'circle-alert'); return; }
  const eq = EQUIPE.filter(p => p.ativo !== false && p.atvs.includes(atv));
  const instr = x ? x.quem : ($('#avInstr') && $('#avInstr').value) || ed.instr || (eq.length === 1 ? eq[0].id : '');
  if (!x && dinheiro && EXTRAS_YOGA.includes(atv) && !instr){ avisar('Escolha com quem vai ser a aula', 'circle-alert'); return; }
  const own = R.P ? pagDaPres(R.P) : R.Q, mesNovo = sid ? mesDe(dia) : (own && own.mes) || mesDe(HOJE_ISO);
  const fech = [R.P ? mesDe(String(R.P.s).slice(0, 10)) : null, own ? own.mes : null, mesNovo].find(fechadoMes);
  if (fech){ avisar(`${nomeMes(fech)} já foi fechado. Reabra o mês para corrigir.`, 'circle-alert'); return; }
  if (usaPk && usosDoPacote(usaPk.id, R.copias) >= usaPk.aulas){ avisar('Esse pacote já foi todo usado', 'circle-alert'); return; }
  const base = R.P || R.Q, aid = base.aid, balcao = R.P ? !!R.P.balcao : true;
  /* 1) o pagamento: o mesmo registro é atualizado (nunca um segundo) */
  let q = null;
  if (dinheiro || (!sid && (forma === 'depois' || gratis))){
    q = own;
    if (!q){ q = {id:'pg' + novoId(), avulsa:true, d:HOJE_ISO}; S.pagamentos.push(q); }
    if (!sid || balcao) q.balcao = true;
    Object.assign(q, {nome, tipo, atv, mes:mesNovo, metodo:forma, valor:dinheiro ? valor : 0});
    if (forma === 'depois') q.aReceber = valor; else delete q.aReceber;
    if (tel) q.tel = tel; else delete q.tel;
    if (aid) q.aid = aid;
    if (sid){ if (!q.balcao && q.s !== sid) q.d = dia; q.s = sid; } else if (R.P) delete q.s;   /* pago na própria aula: a data é a da aula */
    if (instr) q.instr = instr;
    if (n > 1) q.n = n; else delete q.n;
    if (op.vx && !(outro > 0) && dinheiro){ q.pr = op.vx.id; q.prNome = op.vx.nome; } else { delete q.pr; delete q.prNome; }
    if (pkCompra) Object.assign(q, {pk:pkCompra.id, pkNome:pkCompra.nome, aulas:+pkCompra.aulas}); else { delete q.pk; delete q.pkNome; delete q.aulas; }
    delete q.cancelado; delete q.canceladoEm;
  }
  /* 2) a presença: sai a antiga (com as cópias iguais) e entra a corrigida, na aula escolhida */
  if (R.P) S.presencas = S.presencas.filter(p => !R.copias.includes(p));
  if (sid){
    const pr = {s:sid, a:null, nome, t:gratis ? 'experimental' : 'avulsa', tipo, ...(balcao ? {balcao:true} : {}), ...(aid ? {aid} : {}), ...(tel ? {tel} : {})};
    if (usaPk) Object.assign(pr, {pago:'pacote', pkPg:usaPk.id, valor:r2(usaPk.valor / usaPk.aulas), n:1, prNome:`${usaPk.pkNome || 'Pacote'} · aula ${usosDoPacote(usaPk.id) + 1} de ${usaPk.aulas}`});
    else if (!gratis){
      Object.assign(pr, {pago:forma, valor:pkCompra ? r2(valor / pkCompra.aulas) : valor, n, prNome:pkCompra ? `${pkCompra.nome} · aula 1 de ${pkCompra.aulas}` : op.vx && !(outro > 0) ? op.vx.nome : outro > 0 ? 'outro valor' : tipoAvTxt(tipo)});
      if (op.vx && !(outro > 0)) pr.pr = op.vx.id;
      if (q){ pr.pg = q.id; if (pkCompra) pr.pkPg = q.id; }
    }
    S.presencas.push(pr);
  }
  /* 3) o pagamento antigo que ficou sem uso sai (sem cobrança, paga depois com aula, pacote) */
  if (own && own !== q && !S.presencas.some(p => p.pg === own.id)) S.pagamentos = S.pagamentos.filter(y => y !== own);
  salvar(); fecharFolha(); reRender();
  avisar(`${nome.split(' ')[0]}: corrigido${x ? ` · ${rotDia(x.d)} ${x.t.h}` : ' · aula a escolher'}${gratis ? ' · sem cobrança' : usaPk ? ' · pacote' : forma === 'depois' ? ` · ${brl(valor)} para receber` : ` · ${brl(valor)}`}`, 'check');
}
/* pacote pago no balcão: nome, WhatsApp, valor e forma. As aulas já usadas acompanham (nome e valor por aula) */
function salvarPacoteVisita(Q, nome, tel, forma, outro){
  const valor = outro > 0 ? r2(outro) : +Q.valor, usos = S.presencas.filter(p => p.pkPg === Q.id);
  const fech = [Q.mes, ...usos.map(p => mesDe(String(p.s).slice(0, 10)))].find(fechadoMes);
  if (fech){ avisar(`${nomeMes(fech)} já foi fechado. Reabra o mês para corrigir.`, 'circle-alert'); return; }
  if (!(valor > 0)){ avisar('Escreva o valor do pacote', 'circle-alert'); return; }
  Object.assign(Q, {nome, metodo:['pix', 'dinheiro', 'cartao'].includes(forma) ? forma : 'pix', valor});
  if (tel) Q.tel = tel; else delete Q.tel;
  if (usos.length){ const vA = r2(valor / Q.aulas); S.presencas = S.presencas.map(p => p.pkPg === Q.id ? {...p, nome, valor:vA} : p); }
  salvar(); fecharFolha(); reRender(); avisar(`${nome.split(' ')[0]}: pacote corrigido · ${brl(valor)}`, 'check');
}
function apagarVisita(){
  const ed = UI.av && UI.av.ed, R = ed && acharVisita(ed);
  if (!R){ fecharFolha(); reRender(); avisar('Esse registro já tinha saído', 'circle-alert'); return; }
  if (ed.kind === 'pacote'){ const u = usosDoPacote(R.Q.id); if (u){ avisar(`Esse pacote já tem ${u} ${u === 1 ? 'aula usada' : 'aulas usadas'}. Apague essas aulas antes.`, 'circle-alert'); return; } }
  const own = R.P ? pagDaPres(R.P) : R.Q, fech = [R.P ? mesDe(String(R.P.s).slice(0, 10)) : null, own ? own.mes : null].find(fechadoMes);
  if (fech){ avisar(`${nomeMes(fech)} já foi fechado. Reabra o mês para apagar.`, 'circle-alert'); return; }
  if (R.P) S.presencas = S.presencas.filter(p => !R.copias.includes(p));
  if (own && !S.presencas.some(p => p.pg === own.id)) S.pagamentos = S.pagamentos.filter(y => y !== own);
  salvar(); fecharFolha(); reRender(); avisar(`${String((R.P || R.Q).nome || 'Registro').split(' ')[0]}: apagado`, 'trash-2');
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
  avAtv:(d) => { UI.av = {...(UI.av || {}), atv:d.v}; folhaAvulsa(d.v, UI.av.aid, UI.av.ed, true); },
  /* v39: Mensalidades → toque numa aula avulsa ou visita para corrigir (só a administração) */
  editarVisita:(d) => { if (UI.role !== 'admin') return; const i = d.v.indexOf(':'), k = d.v.slice(0, i), v = d.v.slice(i + 1);
    const p = k === 'pr' ? S.presencas.find(x => chavePres(x) === v) : null, q = k === 'pg' ? S.pagamentos.find(x => x.id === v) : null;
    if (!p && !q){ reRender(); avisar('Não achei esse registro. Ele pode ter mudado agora.', 'circle-alert'); return; }
    const ed = p ? visitaDaPres(p) : visitaDoPag(q); folhaAvulsa(ed.atv, '', ed); },
  visitaApagar:(d) => { if (UI.role !== 'admin' || !UI.av || !UI.av.ed) return; const c = $('#veConf');
    if (d.x === 'sim'){ apagarVisita(); return; }
    if (c){ c.hidden = d.x === 'nao'; const sh = $('#sheet'); if (!c.hidden && sh) sh.scrollTop = sh.scrollHeight; } },
  /* v39: "paga depois" registrado sem aula: recebeu */
  avulsaReceberPg:(d) => { const q = S.pagamentos.find(x => x.id === d.v); if (!q || q.metodo !== 'depois') return;
    if (fechadoMes(q.mes)){ avisar(`${nomeMes(q.mes)} já foi fechado. Reabra o mês para receber.`, 'circle-alert'); return; }
    Object.assign(q, {valor:+q.aReceber || valorAvulsa(q.atv || atvDoPag(q)), metodo:d.x || 'pix', d:HOJE_ISO}); delete q.aReceber;
    salvar(); reRender(); avisar(`${String(q.nome).split(' ')[0]}: recebido ${brl(q.valor)}`, 'check'); },
  /* chamada: quem pagou no balcão ou tem pacote entra na lista com um toque */
  visitBalcao:(d) => { const p = S.pagamentos.find(x => x.id === d.v); if (!p || !CHAMADA) return;
    const g = p.metodo === 'gratis', dep = p.metodo === 'depois';   /* v39: visita sem cobrança e "paga depois" registradas no balcão sem aula */
    CHAMADA.visitantes.push({nome:p.nome, t:g ? 'experimental' : 'avulsa', tipo:p.tipo || 'avulsa', balcao:true, ...(g ? {} : {pago:p.metodo, valor:dep ? +p.aReceber || 0 : p.valor, n:p.n || 1, prNome:p.prNome || (dep ? 'Aula avulsa' : 'pagou no balcão')}), pg:p.id, ...(p.tel ? {tel:p.tel} : {}), ...(p.aid ? {aid:p.aid} : {})});
    const y = $('#sheet').scrollTop; desenharChamada(); $('#sheet').scrollTop = y; },
  visitPacote:(d) => { const p = S.pagamentos.find(x => x.id === d.v); if (!p || !CHAMADA) return;
    const s = pacotesComSaldo(null, CHAMADA.sid, CHAMADA.visitantes).find(x => x.p.id === p.id); if (!s){ avisar('Esse pacote já foi todo usado', 'circle-alert'); return; }
    CHAMADA.visitantes.push({nome:p.nome, t:'avulsa', tipo:'avulsa', pago:'pacote', pkPg:p.id, valor:r2(p.valor / p.aulas), n:1, prNome:`${p.pkNome || 'Pacote'} · aula ${s.usadas + 1} de ${p.aulas}`, ...(p.tel ? {tel:p.tel} : {}), ...(p.aid ? {aid:p.aid} : {})});
    const y = $('#sheet').scrollTop; desenharChamada(); $('#sheet').scrollTop = y; },
};
