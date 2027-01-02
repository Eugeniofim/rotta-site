/* ============================================================
   PAINEL — INSTRUTORES E PROFESSORES
   ============================================================ */
function vInstrutor(){
  const t = UI.tab.instrutor;
  if (t === 'agenda') return `<div class="pagehead"><div><h1>Agenda</h1><p>A grade do Espaço com as suas aulas em destaque.</p></div></div>${vGrade(UI.who.instrutor)}${vMinhasSubs()}`;
  if (t === 'alunos') return vInstrAlunos();
  if (t === 'mes') return vMeuMes();
  return vInstrHoje();
}
function aulasDeHoje(pid){ return aulasDoDia(S, HOJE_ISO, pid, true); }   /* com as canceladas, para a professora ver "não teve aula" */
function estimativaMes(pid, mes=MES_ATUAL){
  const r = repassesEquipe(S, mes).find(x => x.id === pid);
  return r ? r.total : 0;
}
function vInstrHoje(){
  const pid = UI.who.instrutor, p = PESSOA[pid];
  const minhasT = turmasDoInstr(pid).map(t => t.id);
  const doMes = Object.values(S.aulas).filter(a => mesDe(a.d) === MES_ATUAL && a.instr === pid);
  let previstas = 0, feitas = 0;
  for (let d = pd([`${MES_ATUAL}-01`, CHAMADA_DESDE].sort().pop()); iso(d) <= fimDoMes(MES_ATUAL); d = addD(d,1)) aulasDoDia(S, iso(d), pid).forEach(x => { previstas++; if (x.au && x.au.feita) feitas++; });
  let ocup = 0, cap = 0;
  doMes.filter(a => a.feita).forEach(a => { const n = matriculadosNaTurma(S, a.turma).length || 1; cap += n; ocup += Math.min(n, S.presencas.filter(x => x.s === a.id && x.a).length); });
  const vis = alunosVisiveis(S, pid), fs = vis.map(a => ({a, f:freqStatus(S,a)}));
  const emDia = fs.filter(x => x.f.st === 'ok').length;
  const arcos = [
    {lab:`Aulas dadas em ${nomeMes(MES_ATUAL).toLowerCase()}`, val:`${feitas} de ${previstas}`, pct: previstas ? feitas/previstas : 0},
    {lab:'Presença média nas suas aulas', val:`${cap?Math.round(ocup/cap*100):0}%`, pct: cap ? ocup/cap : 0},
    {lab:'Seus alunos em dia com a frequência', val:`${emDia} de ${vis.length}`, pct: vis.length ? emDia/vis.length : 0},
  ];
  const hoje = aulasDeHoje(pid);
  const atrasadas = chamadasPorFazer(S, pid).filter(x => x.d !== HOJE_ISO);
  const pedidos = pedidosPara(pid);
  const atencao = fs.filter(x => x.f.st !== 'ok').sort((a,b) => (b.f.dias||99) - (a.f.dias||99));
  const prox = (() => { for (let i=1;i<15;i++){ const d = addD(HOJE,i); if (semAula(iso(d))) continue; const ts = TURMAS.filter(t => t.dia === d.getDay() && t.instr === pid && vale(t, iso(d))).sort((a,b)=>a.h.localeCompare(b.h)); if (ts.length) return {d, t:ts[0]}; } })();
  const feriados = proximosSemAula(14).filter(f => TURMAS.some(t => t.instr === pid && t.dia === pd(f.d).getDay()));
  return `
  <div class="pagehead anim-in"><div><h1>${saudacao()}, ${p.nome}</h1><p>${dataLonga(HOJE_ISO).replace(/^./, c => c.toUpperCase())} · ${p.atvs.map(a => ATIV[a].curto).join(', ')}</p></div></div>
  <section class="hero anim-in">
    ${solArcos(arcos, brl0(estimativaMes(pid)), 'seu mês até agora')}
    <div class="legend"><h2>Seu ${nomeMes(MES_ATUAL).toLowerCase()}</h2><p class="lead">Estimativa do seu repasse, somando todas as suas atividades. O valor final sai no fechamento.</p>${legendaArcos(arcos)}</div>
  </section>
  <div class="split">
    <div class="card"><div class="card-h"><h3>Suas aulas de hoje</h3><span class="sub">${DIAS_L[HOJE.getDay()]}, ${dataBR(HOJE_ISO)}</span></div>
      <div class="list">${hoje.length ? hoje.map(({t,au,sub,sid}) => {
        const n = au && au.feita ? S.presencas.filter(x => x.s === au.id).length : 0, comecou = jaComecou(t, HOJE_ISO);
        const estado = au && au.cancelada ? `<button class="pill neu" data-act="chamada" data-v="${sid}" style="border:0;cursor:pointer">${ic('calendar-x')}Não teve aula</button>` : au && au.feita ? `<button class="pill ok" data-act="chamada" data-v="${sid}" style="border:0;cursor:pointer">${ic('check')}${au.vazia?'Aula vazia':n+' presentes'}</button>` : `<button class="btn ${comecou ? 'sol' : 'sec'} sm" data-act="chamada" data-v="${sid}">${ic('list-checks','sm')}${comecou ? 'Fazer chamada' : 'Lista da turma'}</button>`;
        return `<div class="li"><span class="ico-b" style="color:${ATIV[t.atv].hex}">${ic(ATIV[t.atv].icon)}</span><div class="main-c"><span class="t">${nomeTurma(t)} · ${t.h}${eraTxt(t) ? ` <span class="pill warn" style="font-size:11px">mudou: era ${escapeH(eraTxt(t))}</span>` : ''}</span><span class="s">${t.sala} · ${t.aluno ? (alunoPor(S,t.aluno) || {nome:'aluno'}).nome : matriculadosNaTurma(S,t.id).length+' matriculados'}${!(au && au.cancelada) && vaoTxt(sid) ? ' · ' + vaoTxt(sid) : ''}${sub && PESSOA[t.instr] ? ` · você cobre ${PESSOA[t.instr].nome}` : ''}${comecou && !(au && (au.feita || au.cancelada)) && pedeChamada(t) ? ' · <b style="color:var(--sol-ink)">chamada pendente</b>' : ''}</span></div><div class="end">${estado}</div></div>`; }).join('')
        : `<p class="muted">${semAula(HOJE_ISO) ? `Hoje é feriado (${semAula(HOJE_ISO).nome}): sem aula.` : 'Hoje você não tem aulas.'}${prox ? ` A próxima é ${nomeTurma(prox.t)} ${DIAS_L[prox.d.getDay()].toLowerCase()} às ${prox.t.h}.` : ''}</p>`}</div>
      ${atrasadas.length ? `<div class="eyebrow" style="margin:16px 0 6px">Ficaram sem chamada</div><div class="list" id="semChamada">${atrasadas.map(x => `<div class="li"><span class="ico-b" style="color:${ATIV[x.t.atv].hex}">${ic(ATIV[x.t.atv].icon)}</span><div class="main-c"><span class="t">${nomeTurma(x.t)} · ${DIAS[pd(x.d).getDay()]} ${dataBR(x.d)} · ${x.t.h}</span><span class="s">${x.t.sala} · marque quem veio para a aula contar no seu mês</span></div><div class="end"><button class="btn sol sm" data-act="chamada" data-v="${x.sid}">${ic('list-checks','sm')}Fazer chamada</button></div></div>`).join('')}</div>` : ''}
      ${feriados.map(f => `<div class="alert pri" style="margin-top:10px"><span class="ib">${ic('calendar-x')}</span><div><div class="t">${DIAS_L[pd(f.d).getDay()]}, ${dataBR(f.d)}: ${escapeH(f.nome)}</div><div class="s">Sem aula. Saiu da agenda sozinho e seus alunos recebem o aviso dois dias antes.</div></div></div>`).join('')}
    </div>
    <div class="card"><div class="card-h"><h3>Pedidos de troca</h3><span class="sub">${pedidos.length ? 'Alguém precisa de você' : 'Nenhum aberto'}</span></div>
      ${pedidos.map(s => `<div class="alert warn" style="margin-bottom:10px"><span class="ib">${ic('repeat')}</span><div style="flex:1;min-width:0"><div class="t">${PESSOA[s.de].nome} pede troca: ${nomeTurma(TURMA[s.turma])} ${DIAS_L[pd(s.d).getDay()].toLowerCase()} ${dataBR(s.d)} às ${TURMA[s.turma].h}</div><div class="s">"${escapeH(s.motivo)}"</div><div class="row wrap" style="margin-top:10px"><button class="btn pri sm" data-act="aceitarSub" data-v="${s.id}">${ic('check','sm')}Eu cubro</button><button class="btn sec sm" data-act="recusarSub" data-v="${s.id}">Não posso</button></div></div></div>`).join('') || `<p class="muted small">Quando outra instrutora pedir troca numa atividade que você dá, o pedido aparece aqui. Para pedir uma troca, toque numa aula sua na Agenda.</p>`}
      <button class="btn sec sm" data-act="trocaPorDia">${ic('repeat','sm')}Pedir troca de uma aula minha</button>
    </div>
  </div>
  ${cardConfirmacoes(pid)}
  <div class="card"><div class="card-h"><div><h3>Alunos que pedem atenção</h3><span class="sub">Amarelo: mais de uma semana sem vir · Vermelho: mais de uma semana e meia</span></div><button class="btn ghost sm" data-act="tab" data-v="alunos">Ver todos${ic('chevron-right','sm')}</button></div>
    <div class="list">${atencao.map(({a,f}) => `<div class="li tap" data-act="verAlunoI" data-v="${a.id}" role="button" tabindex="0">${av(a.nome)}<div class="main-c"><span class="t">${escapeH(a.nome)}</span><span class="s">${matsVisiveis(a, pid).map(nomePlano).join(' + ')}</span></div><div class="end">${pillFreq(f)}${pontosSemanas(a.id,6)}</div></div>`).join('') || '<p class="muted">Todos vindo direitinho.</p>'}</div>
  </div>`;
}
function vInstrAlunos(){
  const pid = UI.who.instrutor, vis = alunosVisiveis(S, pid).map(a => ({a, f:freqStatus(S,a)}));
  const cnt = k => vis.filter(x => k === 'todos' || x.f.st === k).length;
  const lista = vis.filter(x => UI.instrFiltro === 'todos' || x.f.st === UI.instrFiltro).sort((x,y) => ({bad:0,warn:1,ok:2}[x.f.st] - {bad:0,warn:1,ok:2}[y.f.st]) || x.a.nome.localeCompare(y.a.nome));
  return `<div class="pagehead"><div><h1>Alunos</h1><p>Quem você vê aqui: alunos das turmas de ${PESSOA[pid].atvs.filter(a=>ATIV[a].vis==='todos').map(a=>ATIV[a].curto).join(', ') || '—'} e os particulares que escolheram você.</p></div></div>
  <div class="card">
    <div class="chips" style="margin-bottom:8px">${[['todos','Todos'],['ok','Em dia'],['warn','Atenção'],['bad','Faltando']].map(([k,l]) => `<button class="chip ${UI.instrFiltro===k?'on':''}" data-act="instrFiltro" data-v="${k}">${k!=='todos'?`<i class="fdot ${k}"></i>`:''}${l} <span class="n">${cnt(k)}</span></button>`).join('')}</div>
    <div class="list">${lista.map(({a,f}) => `<div class="li tap" data-act="verAlunoI" data-v="${a.id}" role="button" tabindex="0">${av(a.nome)}<div class="main-c"><span class="t">${escapeH(a.nome)}</span><span class="s">${matsVisiveis(a, pid).map(m => `${nomePlano(m)} · ${turmasDaMat(m).filter(t => TURMA[t]).map(t => `${DIAS[TURMA[t].dia]} ${TURMA[t].h}`).join(', ')}`).join(' + ')}</span></div><div class="end">${pillFreq(f)}${pontosSemanas(a.id)}</div></div>`).join('')}</div>
  </div>`;
}
function vMinhasSubs(){
  const pid = UI.who.instrutor, minhas = S.subs.filter(s => TURMA[s.turma] && (s.de === pid || s.para === pid));   /* v37: troca de aula tirada não quebra a tela */
  if (!minhas.length) return '';
  return `<div class="card"><div class="card-h"><h3>Suas trocas</h3></div><div class="list">${minhas.slice().reverse().map(s => `<div class="li"><span class="ico-b">${ic('repeat')}</span><div class="main-c"><span class="t">${nomeTurma(TURMA[s.turma])} · ${DIAS[pd(s.d).getDay()]} ${dataBR(s.d)} ${TURMA[s.turma].h}</span><span class="s">${s.de===pid ? (s.para ? `${PESSOA[s.para].nome} vai cobrir` : 'Esperando alguém aceitar') : `Você cobre ${PESSOA[s.de].nome}`}</span></div><div class="end">${s.status==='aberto'?`<span class="pill warn">Aguardando</span>${s.de === pid ? `<button class="btn ghost sm" data-act="cancelarSub" data-v="${s.id}">${ic('x','sm')}Cancelar pedido</button>` : ''}`:`<span class="pill ok">${ic('check')}Combinado</span>`}</div></div>`).join('')}</div></div>`;
}
function vMeuMes(){
  const pid = UI.who.instrutor, mes = UI.meuMes, fy = fechamentoYoga(S, mes), r = repassesEquipe(S, mes).find(x => x.id === pid);
  const ly = fy.linhas.find(l => l.id === pid);
  const pago = r && r.pago;
  const hist = mesesRecentes(4, [...Object.keys(FECH_PLANILHA), '2026-08','2026-09','2026-10']).map(m => ({m, v:(repassesEquipe(S,m).find(x => x.id === pid)||{total:0}).total}));
  const mx = Math.max(1, ...hist.map(h => h.v));
  return `<div class="pagehead"><div><h1>Meu mês</h1><p>Seu repasse, aula por aula. Sem mistério e sem planilha.</p></div></div>
  ${chipsFech(mes, 'meuMes')}
  <div class="split">
    <div class="card pad-lg">
      <div class="eyebrow">${nomeMes(mes)} · ${mes===MES_ATUAL ? 'estimativa até hoje' : fy.fonte==='planilha' ? 'valores da planilha' : 'fechado'}</div>
      <div style="font-family:var(--f-display);font-size:44px;font-weight:750;letter-spacing:-.03em;line-height:1.1;margin:6px 0 4px" class="num">${brl(r ? r.total : 0)}</div>
      <div class="row wrap" style="margin-bottom:14px">${pago ? `<span class="pill ok">${ic('check')}Pago em ${dataBR(pago.d)}</span>` : fy.fonte==='planilha' ? '<span class="pill neu">Fechado na planilha</span>' : `<span class="pill warn">${ic('clock')}A receber no dia 5</span>`}</div>
      ${ly && ly.aulas ? `<div class="eyebrow" style="margin-bottom:4px">Yoga em turma · ${ly.aulas} aulas dadas</div>
      <div class="list">
        ${['2x','1x','3x','4x','avulsa','wellhub','gogood'].filter(k => ly.c[k]).map(k => `<div class="li"><div class="main-c"><span class="t">${ly.c[k]} presenças de alunos ${k==='avulsa'?'avulsos':ehPlataforma(k)?'do '+PLANOS_YOGA[k].plataforma:k}</span><span class="s">${k === 'avulsa' && ly.avExtra ? `cada uma vale ${brl(fy.taxas[k])} · quem pagou menos (casal) vale proporcional` : `cada uma vale ${brl(fy.taxas[k])}`}${k === 'avulsa' ? ' · férias e pacote também' : ''}</span></div><b class="num">${brl(ly.c[k]*fy.taxas[k] + (k === 'avulsa' ? ly.avExtra || 0 : 0))}</b></div>`).join('')}
        ${ly.c.vazia ? `<div class="li"><div class="main-c"><span class="t">${ly.c.vazia} ${ly.c.vazia===1?'aula vazia':'aulas vazias'}</span><span class="s">ninguém veio · vale ${brl(fy.aulaVazia)}</span></div><b class="num">${brl(ly.c.vazia*fy.aulaVazia)}</b></div>` : ''}
        ${ly.c.vaziaF ? `<div class="li"><div class="main-c"><span class="t">${ly.c.vaziaF} ${ly.c.vaziaF===1?'aula vazia':'aulas vazias'} nas férias</span><span class="s">ninguém veio · vale ${brl(fy.aulaVaziaF)} · o Espaço paga</span></div><b class="num">${brl(ly.vaziaFerias)}</b></div>` : ''}
        <div class="li"><div class="main-c"><span class="t">Ajuste do mês</span><span class="s">${fy.excedente>=0?'sobra':'falta'} de ${brl(Math.abs(fy.excedente))} ÷ ${fy.totalAulas} aulas = ${brl(fy.porAula)} por aula × ${ly.aulas}</span></div><b class="num" style="color:${ly.ajuste<0?'var(--bad)':'var(--ok)'}">${brl(ly.ajuste)}</b></div>
      </div>` : ''}
      ${r ? `<div class="eyebrow" style="margin:14px 0 4px">Total por atividade</div><div class="list">${r.itens.map(i => `<div class="li"><div class="main-c"><span class="t">${i.lab}</span></div><b class="num">${brl(i.v)}</b></div>`).join('')}</div>` : '<p class="muted">Sem repasse neste mês.</p>'}
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><div class="card-h"><h3>Como o valor é calculado</h3></div>
        ${PESSOA[pid].atvs.every(k => ['aquarela','musicalizacao','violao'].includes(k)) ? `<ol class="small" style="margin:0;padding-left:18px;display:grid;gap:8px;color:var(--ink-2)"><li>Cada aluno seu vale ${Math.round((S.regras.pct[PESSOA[pid].atvs[0]] ?? .7)*100)}% da mensalidade dele, no mês em que ele paga.</li></ol>` : `<ol class="small" style="margin:0;padding-left:18px;display:grid;gap:8px;color:var(--ink-2)">
          <li>Cada aluno presente vale ${Math.round(fy.pctYoga*100)}% do plano dele dividido pelas aulas do mês. Aluno 2x: ${brl(fy.taxas['2x'])} por presença.</li>
          <li>Se ninguém vem, a aula vale ${brl(fy.aulaVazia)}${fy.fonte === 'app' && fy.aulaVaziaF !== fy.aulaVazia ? ` (nas férias, ${brl(fy.aulaVaziaF)}, pagos pelo Espaço)` : ''}.</li>
          <li>Aluno avulso, de férias ou de pacote vale como aula avulsa: ${brl(fy.taxas.avulsa)}, mesmo quando pagou mais.</li>
          <li>No fim do mês, o app compara com ${Math.round(fy.pctYoga*100)}% das mensalidades de yoga. A sobra (ou a falta) é dividida igualmente por aula dada.</li>
          <li>Particulares, gestantes, meditação e outras atividades entram com a sua porcentagem.</li>
        </ol>`}</div>
      <div class="card"><div class="card-h"><h3>Seus meses</h3></div>
        <div class="hbar">${hist.map(h => `<span>${nomeMes(h.m)}${FECH_PLANILHA[h.m]?' <span class="tag real">planilha</span>':''}</span><b class="num">${brl(h.v)}</b><div class="track"><span style="width:${RM?Math.max(0,h.v/mx*100):0}%;background:var(--chart-in)" data-w="${Math.max(0,Math.round(h.v/mx*100))}"></span></div>`).join('')}</div></div>
    </div>
  </div>`;
}

/* ---------- chamada ---------- */
let CHAMADA = null;
function folhaChamada(sid){
  const [d, tid] = sid.split('_'), t = TURMA[tid];
  const au = S.aulas[sid] || {id:sid, d, turma:tid, instr:t.instr, feita:false};
  const mats = t.aluno ? [alunoPor(S, t.aluno)] : matriculadosNaTurma(S, tid);
  const ja = S.presencas.filter(p => p.s === sid);
  CHAMADA = {sid, presentes:new Set(ja.filter(p => p.a).map(p => p.a)), extras:ja.filter(p => p.a && !mats.find(m => m.id === p.a)).map(p => p.a), visitantes:ja.filter(p => !p.a).map(p => { const {s, a, ...v} = p; return {...v, nome:v.nome || 'Visitante', t:v.t || 'avulsa'}; })};   /* v34: guarda tudo (balcão, pacote, id do pagamento) */
  desenharChamada();
}
function desenharChamada(){
  const {sid} = CHAMADA, [d, tid] = sid.split('_'), t = TURMA[tid], tm = (aulaComMudanca(S, sid) || {t}).t;   /* tm: com o horário/casa mudados só neste dia */
  const mats = t.aluno ? [alunoPor(S, t.aluno)] : matriculadosNaTurma(S, tid);
  const extras = CHAMADA.extras.map(id => alunoPor(S,id));
  const vem = vaoNaAula(S, sid).map(id => alunoPor(S, id)).filter(a => a && !saiu(a) && !mats.includes(a) && !extras.includes(a));   /* tocou em "Vou" vindo de outra turma */
  const lista = [...mats, ...vem, ...extras];
  const disse = a => { const v = vouDe(S, sid, a.id); return v === true ? `<span class="vou-tag">${ic('check','sm')}disse que vem</span>` : v === false ? '<span class="vou-tag nao">avisou que não vem</span>' : ''; };
  const n = CHAMADA.presentes.size + CHAMADA.visitantes.length;
  const aberta = turmaAberta(t), pctA = (S.regras.pct || {})[t.atv] ?? .7, fy = FAMILIA_YOGA.includes(t.atv), tipos = fy ? [['avulsa','Aula avulsa'],['wellhub','Wellhub'],['gogood','GoGood']] : [['avulsa','Aula avulsa']];   /* v34: visita em toda chamada; Wellhub e GoGood só na família da yoga */
  const vxDia = valoresDoDia(t.atv, d), pkDia = pacotesAulas(t.atv);   /* v33: férias, casal… · v34: pacote por aulas */
  const balc = pagosNoBalcao(t.atv, CHAMADA.visitantes, sid), pacs = pacotesComSaldo(t.atv, sid, CHAMADA.visitantes).filter(x => !CHAMADA.visitantes.some(v => v.pkPg === x.p.id));   /* v39: quem já está na lista desta aula não se repete no quadro */
  const visTxt = v => v.t === 'experimental' ? `${v.tipo === 'visita' ? 'Visita' : 'Experimental'} · sem cobrança` : `${(tipos.find(x => x[0] === v.t) || [0, v.t === 'wellhub' ? 'Wellhub' : v.t === 'gogood' ? 'GoGood' : tipoAvTxt(v.tipo)])[1]}${v.t === 'avulsa' && v.tipo && v.tipo !== 'avulsa' ? ' · ' + tipoAvTxt(v.tipo).toLowerCase() : ''}${v.valor > 0 ? ` · ${v.prNome && !/^aula avulsa$/i.test(v.prNome) ? escapeH(v.prNome) + ' ' : v.prNome ? '' : 'valor especial '}${brl(v.pkCompra ? v.pkCompra.valor : v.valor)}${v.n > 1 ? ` (${v.n} pessoas)` : ''}` : ''}${v.tel ? ' · ' + escapeH(v.tel) : ''}${v.t === 'avulsa' ? (v.pago === 'pacote' ? ' · usou o pacote' : v.pago && v.pago !== 'depois' ? ` · pagou${v.balcao ? ' no balcão' : ''} (${PAGO_TXT[v.pago] || v.pago})` : ' · <b style="color:var(--warn)">paga depois</b>') : ''}`;
  const tx = t.atv === 'yoga' ? taxasYoga(S.regras.planos, S.regras.pct.yoga) : {avulsa:pctA * valorAvulsa(t.atv), wellhub:pctA * (S.regras.planos.wellhub || 0), gogood:pctA * (S.regras.planos.gogood || 0)};
  /* yoga, gestantes e meditação: qualquer aluno de yoga, gestantes ou meditação pode vir; nas outras, os da atividade */
  const outros = (aberta ? S.alunos.filter(a => !saiu(a) && a.mats.some(m => m.status !== 'cancelado' && FAMILIA_YOGA.includes(m.atv)))
    : alunosVisiveis(S, UI.role === 'instrutor' && UI.who.instrutor ? UI.who.instrutor : t.instr).filter(a => a.mats.some(m => m.atv === t.atv)))
    .filter(a => !lista.includes(a)).sort((x, y) => x.nome.localeCompare(y.nome));
  const plano = a => { const m = a.mats.find(x => x.atv === t.atv) || a.mats.find(x => FAMILIA_YOGA.includes(x.atv)); if (!m) return ''; const p = ehPlataforma(m.plano) ? PLANOS_YOGA[m.plano].plataforma : m.plano ? `plano ${m.plano}` : ATIV[m.atv].curto; return m.atv !== t.atv && !ehPlataforma(m.plano) ? `${ATIV[m.atv].curto}${m.plano ? ' ' + m.plano : ''}` : p; };
  const auC = S.aulas[sid], canc = !!(auC && auC.cancelada), part = t.atv === 'particular';
  abrirFolha(`${folhaCab(`Chamada · ${nomeTurma(t)}`, `${DIAS_L[pd(d).getDay()]}, ${dataBR(d)} às ${tm.h} · ${tm.sala}${eraTxt(tm) ? ` (mudou: era ${eraTxt(tm)})` : ''}. Toque em quem veio.`)}
  <div class="stack">
    ${canc ? `<div class="alert pri"><span class="ib">${ic('calendar-x')}</span><div style="flex:1"><div class="t">Marcada como "não teve aula"</div><div class="s">${auC.cancPor ? `Por ${escapeH(auC.cancPor)}${auC.cancEm ? ' em ' + dataBR(auC.cancEm) : ''}. ` : ''}Não conta como aula dada nem como aula vazia. Se a aula aconteceu, é só fazer a chamada.</div></div><button class="btn sec sm" data-act="voltarAula" data-v="${sid}" data-x="chamada">${ic('undo-2','sm')}Desfazer</button></div>` : ''}
    ${n === 0 ? `<button class="vazia-btn" data-act="salvarChamada" data-v="vazia"><span class="ico-b">${ic('circle-slash')}</span><span><b>Ninguém veio · aula vazia</b><small>${t.atv === 'yoga' ? `a aula aconteceu e vale ${brl(diaDeFerias(S, d) ? vaziaFeriasValor(S) : S.regras.aulaVazia)} para você` : part ? 'o aluno faltou sem avisar: a aula conta' : 'registra que a aula aconteceu sem ninguém'}</small></span></button>` : ''}
    ${n === 0 && !canc ? `<button class="vazia-btn nao-teve" data-act="naoTeveAula" data-v="${sid}"><span class="ico-b">${ic('calendar-x')}</span><span><b>Não teve aula</b><small>${part ? 'o aluno avisou antes: a aula não conta' : 'aula cancelada com aviso: não conta como aula dada nem como aula vazia'}</small></span></button>` : ''}
    <div class="rollgrid">${lista.map(a => `<button class="roll ${CHAMADA.presentes.has(a.id)?'on':''}" data-act="marcar" data-v="${a.id}" aria-pressed="${CHAMADA.presentes.has(a.id)}">${av(a.nome)}<span class="col" style="gap:0"><span class="nm">${escapeH(a.nome.split(' ').slice(0,2).join(' '))}</span><span class="pl">${plano(a)}</span>${disse(a)}</span><span class="ck">${ic('check')}</span></button>`).join('')}</div>
    ${balc.length || pacs.length ? `<div class="visit-box balcao-box" style="background:var(--pri-soft);border-color:var(--pri)"><b>${ic('ticket','sm')} Do balcão: toque em quem veio</b><div class="chips" style="flex-wrap:wrap">${balc.map(p => `<button class="chip" style="white-space:normal;height:auto;min-height:36px;padding:6px 14px;text-align:left" data-act="visitBalcao" data-v="${p.id}">${ic('plus','sm')}<span>${escapeH(p.nome)} · ${p.tipo && p.tipo !== 'avulsa' ? tipoAvTxt(p.tipo).toLowerCase() + ' ' : ''}${p.metodo === 'gratis' ? 'sem cobrança' : p.metodo === 'depois' ? `paga depois ${brl(p.aReceber || 0)}` : brl(p.valor)}</span></button>`).join('')}${pacs.map(x => `<button class="chip" style="white-space:normal;height:auto;min-height:36px;padding:6px 14px;text-align:left" data-act="visitPacote" data-v="${x.p.id}">${ic('ticket','sm')}${escapeH(x.p.nome)} · ${escapeH(x.p.pkNome || 'pacote')} (${x.usadas} de ${x.p.aulas} usadas)</button>`).join('')}</div><span class="tiny muted">Pagou no balcão, tem pacote ou veio de visita. Quem você tocar entra na lista de visitantes, mais abaixo.</span></div>` : ''}
    ${outros.length ? `<details ${CHAMADA.extrasAberto ? 'open' : ''} ontoggle="CHAMADA.extrasAberto = this.open"><summary class="small strong" style="cursor:pointer;color:var(--pri)">Veio alguém de outra turma? (${outros.length})</summary><div class="chips" style="flex-wrap:wrap;margin-top:10px">${outros.map(a => `<button class="chip" data-act="addExtra" data-v="${a.id}">${ic('plus','sm')}${escapeH(a.nome)}</button>`).join('')}</div></details>` : ''}
    <div class="visit-box"><div class="row" style="justify-content:space-between"><b>${ic('user-plus','sm')} Aula avulsa ou visitante</b><span class="tiny muted">quem não está na lista</span></div><span class="tiny muted">Você recebe: ${tipos.map(([k, l]) => `${l} ${brl(tx[k])}`).join(' · ')}${vxDia.map(v => ` · ${escapeH(v.nome)} ${brl(Math.min(pctA * v.valor / (v.pessoas || 1), tx.avulsa))}${v.pessoas > 1 ? ' por pessoa' : ''}`).join('')}${pkDia.map(p => ` · ${escapeH(p.nome)} ${brl(t.atv === 'yoga' ? Math.min(pctA * p.valor / p.aulas, tx.avulsa) : pctA * p.valor / p.aulas)} por aula`).join('')}</span>
      ${CHAMADA.visitantes.length ? `<div class="list">${CHAMADA.visitantes.map((v, i) => `<div class="li" style="padding:8px 4px">${av(v.nome)}<div class="main-c"><span class="t">${escapeH(v.nome)}</span><span class="s">${visTxt(v)}</span></div><button class="iconbtn" data-act="visitDel" data-v="${i}" aria-label="Tirar ${escapeH(v.nome)}">${ic('x')}</button></div>`).join('')}</div>` : ''}
      <div class="grid g2"><div class="field" style="margin:0"><label for="visNome">Nome</label><input class="inp" id="visNome" placeholder="Ex.: Joana Lima" autocomplete="off"></div>
        <div class="field" style="margin:0"><label for="visTel">WhatsApp (opcional)</label><input class="inp num" id="visTel" type="tel" inputmode="tel" placeholder="(41) 9 0000-0000"></div></div>
      ${tipos.length > 1 ? `<div class="optgrid">${tipos.map(([k, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="visTipo" data-v="${k}">${l}</button>`).join('')}</div>` : ''}<input type="hidden" id="visTipo" value="avulsa">
      ${vxDia.length || pkDia.length ? `<div class="field" style="margin:0"><label>Aula avulsa: qual valor?</label><div class="optgrid">${[['', `Aula avulsa<br><b class="num">${brl(valorAvulsa(t.atv))}</b>`], ...vxDia.map(v => [v.id, `${escapeH(v.nome)}<br><b class="num">${valorExtraTxt(v)}</b>`]), ...pkDia.map(p => ['pk:' + p.id, `${escapeH(p.nome)}<br><b class="num">${brl(p.valor)} · ${p.aulas} aulas</b>`])].map(([k, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="visPreco" data-v="${k}">${l}</button>`).join('')}</div><input type="hidden" id="visPreco" value=""><span class="help">Casal ou dupla: escreva os dois nomes no mesmo campo.</span></div>` : ''}
      <div class="field" style="margin:0"><label>Aula avulsa: pagou como?</label><div class="optgrid">${[['pix','Pix'],['dinheiro','Dinheiro'],['cartao','Cartão'],['depois','Paga depois']].map(([k, l], i) => `<button type="button" class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-grp="visPago" data-v="${k}">${l}</button>`).join('')}</div><input type="hidden" id="visPago" value="pix">${fy ? '<span class="help">Wellhub e GoGood: quem paga é a plataforma.</span>' : ''}</div>
      <button class="btn sec sm" data-act="visitAdd" style="justify-self:start">${ic('user-plus','sm')}Adicionar visitante</button></div>
    <div class="sheet-foot">${n === 0 ? `<button class="btn sec" data-act="salvarChamada" data-v="vazia">Ninguém veio · aula vazia</button>` : `<button class="btn sec" data-act="fechar">Cancelar</button>`}<button class="btn pri" data-act="salvarChamada" ${n===0?'disabled':''}>${ic('check')}Salvar chamada${n?` (${n})`:''}</button></div>
  </div>`, {wide:true});
}
function folhaMinhaTurma(tid){
  const t = TURMA[tid], prox = [];
  for (let i = 0; prox.length < 4 && i < 60; i++){ const d = addD(HOJE, i); if (d.getDay() === t.dia && vale(t, iso(d))) prox.push(iso(d)); }
  const passadas = [];
  for (let i = 0; passadas.length < 3 && i < 70; i++){ const di = iso(addD(HOJE, -i)); if (pd(di).getDay() !== t.dia || !jaComecou(t, di)) continue; const x = aulasDoDia(S, di).find(y => y.t.id === tid); if (x) passadas.push(x); }
  abrirFolha(`${folhaCab(`${nomeTurma(t)} · ${DIAS_L[t.dia]} ${t.h}`, `${t.sala} · ${t.aluno ? (alunoPor(S,t.aluno) || {nome:'aluno'}).nome : matriculadosNaTurma(S,tid).length + ' matriculados'}`)}
  <div class="stack">
    <div><div class="eyebrow" style="margin-bottom:6px">Próximas aulas</div><div class="list">${prox.map(d => { const f = semAula(d); if (f) return `<div class="li" style="opacity:.7"><div class="main-c"><span class="t">${DIAS_L[pd(d).getDay()]}, ${dataBR(d)}</span><span class="s">${ic('calendar-x','sm')} ${escapeH(f.nome)} · sem aula</span></div></div>`; const sid = `${d}_${tid}`; if (aulaCancelada(S, sid)) return `<div class="li" style="opacity:.75"><div class="main-c"><span class="t">${DIAS_L[pd(d).getDay()]}, ${dataBR(d)}</span><span class="s">${ic('calendar-x','sm')} Não vai ter aula</span></div><button class="btn ghost sm" data-act="voltarAula" data-v="${sid}" data-x="turma">${ic('undo-2','sm')}Vai ter</button></div>`;
      const s = S.subs.find(x => x.turma === tid && x.d === d); return `<div class="li"><div class="main-c"><span class="t">${DIAS_L[pd(d).getDay()]}, ${dataBR(d)}</span><span class="s">${s ? (s.status==='aberto' ? 'Troca pedida · aguardando' : `${PESSOA[s.para].nome} vai cobrir`) : 'Com você'}</span></div><div class="row" style="gap:6px">${s ? (s.status === 'aberto' && s.de === UI.who.instrutor ? `<button class="btn ghost sm" data-act="cancelarSub" data-v="${s.id}" data-x="turma">${ic('x','sm')}Cancelar pedido</button>` : '') : `<button class="btn sec sm" data-act="pedirSub" data-v="${tid}" data-d="${d}">${ic('repeat','sm')}Pedir troca</button>`}<button class="btn ghost sm" data-act="cancelarAula" data-v="${sid}">${ic('calendar-x','sm')}Não vai ter</button></div></div>`; }).join('')}</div></div>
    <div><div class="eyebrow" style="margin-bottom:6px">Últimas chamadas</div><div class="list">${passadas.map(x => { const a = x.au, ok = !!(a && a.feita); return `<div class="li"><div class="main-c"><span class="t">${DIAS[pd(x.d).getDay()]} ${dataBR(x.d)}${x.d === HOJE_ISO ? ' · hoje' : ''}</span><span class="s">${ok ? (a.vazia ? 'Aula vazia' : S.presencas.filter(p => p.s === x.sid).length + ' presentes') : 'Chamada pendente'}${x.sub && PESSOA[x.quem] ? ` · dada por ${PESSOA[x.quem].nome}` : ''}</span></div><button class="btn ${ok?'sec':'sol'} sm" data-act="chamada" data-v="${x.sid}">${ok?'Corrigir':'Fazer chamada'}</button></div>`; }).join('') || '<p class="muted small">Nenhuma ainda.</p>'}</div></div>
  </div>`);
}
function folhaPedirSub(tid, d){
  const t = TURMA[tid], quem = EQUIPE.filter(p => p.id !== UI.who.instrutor && p.atvs.includes(t.atv));
  abrirFolha(`${folhaCab('Pedir troca de aula', `${nomeTurma(t)} · ${DIAS_L[pd(d).getDay()]}, ${dataBR(d)} às ${t.h}`)}
  <form class="stack" id="fSub" data-t="${tid}" data-d="${d}">
    <div class="field"><label>Para quem</label><div class="optgrid"><button type="button" class="opt on" data-act="opt" data-grp="sPara" data-v="">${ic('users')}Qualquer pessoa de ${ATIV[t.atv].curto}</button>${quem.map(p => `<button type="button" class="opt" data-act="opt" data-grp="sPara" data-v="${p.id}">${av(p.nome)}${p.nome}</button>`).join('')}</div><input type="hidden" id="sPara" value=""></div>
    <div class="field"><label for="sMot">Motivo (aparece para quem vai cobrir)</label><textarea class="inp" id="sMot" placeholder="Ex.: consulta médica"></textarea></div>
    <p class="small muted">Quem aceitar recebe por esta aula. A administração acompanha tudo.</p>
    <div class="sheet-foot"><button type="button" class="btn sec" data-act="fechar">Cancelar</button><button class="btn pri" type="submit">${ic('repeat')}Enviar pedido</button></div>
  </form>`);
}

/* ---------- aula que não acontece (avisada antes) ----------
   "Não teve aula": sai da agenda de todo mundo e das contas. Não é aula dada, não é aula vazia, não é falta do aluno.
   Diferente de "Ninguém veio": essa a aula aconteceu (e no yoga vale a aula vazia). */
function cancelarAulaDia(sid){
  const [d, tid] = sid.split('_'), t = TURMA[tid]; if (!t) return false;
  if ((S.fechados || {})[mesDe(d)]){ avisar(`${nomeMes(mesDe(d))} já foi fechado. Peça para a administração reabrir.`, 'circle-alert'); return false; }
  const x = aulasDoDia(S, d, null, true).find(y => y.t.id === tid);
  const au = S.aulas[sid] || (S.aulas[sid] = {id:sid, d, turma:tid, instr: x ? x.quem : t.instr, sub: x ? !!x.sub : false});
  au.cancelada = true; au.feita = false; au.vazia = false; au.cancPor = quemNome(); au.cancEm = HOJE_ISO;
  S.presencas = S.presencas.filter(p => p.s !== sid);
  S.pagamentos.filter(p => p.avulsa && p.s === sid && !p.balcao && !p.cancelado).forEach(tirarPagAvulsa);   /* v34: o que foi pago no balcão fica */
  return true;
}
function voltarAulaDia(sid){
  const au = S.aulas[sid]; if (!au) return false;
  if ((S.fechados || {})[mesDe(au.d)]){ avisar(`${nomeMes(mesDe(au.d))} já foi fechado. Peça para a administração reabrir.`, 'circle-alert'); return false; }
  delete au.cancelada; delete au.cancPor; delete au.cancEm; return true;
}
/* quem recebe o aviso de que a aula não vai ter: os alunos da turma (ou o aluno da particular) */
function alunosDaAula(t){ return t.aluno ? [alunoPor(S, t.aluno)].filter(a => a && !saiu(a)) : matriculadosNaTurma(S, t.id); }
function folhaCancelarAula(sid){
  const [d, tid] = sid.split('_'), t = TURMA[tid]; if (!t) return;
  const als = alunosDaAula(t), futura = d > HOJE_ISO || (d === HOJE_ISO && !jaComecou(t, d)), part = t.atv === 'particular';
  const quem = (aulasDoDia(S, d, null, true).find(y => y.t.id === tid) || {}).quem || t.instr;
  abrirFolha(`${folhaCab('Não vai ter esta aula?', `${escapeH(nomeTurma(t))} · ${DIAS_L[pd(d).getDay()]}, ${dataBR(d)} às ${t.h} · ${escapeH((PESSOA[quem] || {nome:''}).nome)}`)}
  <div class="stack">
    <p class="small">Só esta aula sai da agenda. As outras semanas continuam iguais. Ela <b>não conta</b> como aula dada nem como aula vazia${part ? ', e a particular não é cobrada' : ''}.</p>
    ${part ? '<p class="small muted">Se o aluno não avisou e não veio, não cancele: faça a chamada com "Ninguém veio". Aí a aula conta.</p>' : ''}
    ${futura && als.length ? `<label class="row" style="gap:10px;align-items:flex-start"><input type="checkbox" id="cancAvisar" ${part ? '' : 'checked'} style="margin-top:3px"><span class="small"><b>Avisar ${als.length === 1 ? escapeH(als[0].nome.split(' ')[0]) : `os ${als.length} alunos da turma`}</b><br><span class="muted">pelo aviso no celular e e-mail (quem ligou os avisos)</span></span></label>` : ''}
    <div class="sheet-foot"><button class="btn sec" data-act="fechar">Voltar</button><button class="btn pri" data-act="confirmarCancelar" data-v="${sid}">${ic('calendar-x')}Não vai ter aula</button></div>
  </div>`);
}
/* aviso para os alunos da aula cancelada: vai pelo carteiro como um aviso escrito */
function avisarCancelada(sid){
  const [d, tid] = sid.split('_'), t = TURMA[tid], als = alunosDaAula(t); if (!als.length) return 0;
  const quando = d === HOJE_ISO ? 'hoje' : `${DIAS_L[pd(d).getDay()].toLowerCase()}, ${dataBR(d)},`;
  const texto = `Oi, {nome}! A aula de ${ATIV[t.atv].curto.toLowerCase()} de ${quando} às ${t.h} não vai acontecer. As outras aulas continuam normais. Qualquer dúvida, fale com o Espaço.`;
  (S.avisosLivres = S.avisosLivres || []).unshift({id:'al' + novoId(), d:HOJE_ISO, h:`${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}`, titulo:'Aula cancelada', texto, alvo:'aula:' + sid, para:`${nomeTurma(t)} ${dataBR(d)}`, canais:['push','email'], alcance:als.length, agendado:false, quando:'', alvos:{alunos:als.map(a => a.id), equipe:[]}});
  S.caixa = S.caixa || {};
  als.forEach(a => (S.caixa['a:' + a.id] = S.caixa['a:' + a.id] || []).unshift({t:'Aula cancelada', s:texto.replace('{nome}', a.nome.split(' ')[0]).slice(0, 140), icon:'calendar-x'}));
  return als.length;
}

/* ============================================================
   v30 — LÁPIS NA AGENDA DO DIA (administração): mudar só aquela aula
   horário, casa ou quem dá; "não vai ter" continua aqui dentro
   ============================================================ */
function folhaEditarAula(sid){
  const x = aulaComMudanca(S, sid); if (!x) return;
  const t0 = TURMA[x.t.id], d = x.d, au = x.au || {}, futura = d > HOJE_ISO || (d === HOJE_ISO && !jaComecou(x.t, d));
  const als = alunosDaAula(t0), equipe = EQUIPE.filter(p => p.ativo !== false && ((p.atvs || []).includes(t0.atv) || p.id === x.quem));
  if (x.cancelada){
    abrirFolha(`${folhaCab('Editar esta aula', `${escapeH(nomeTurma(t0))} · ${DIAS_L[pd(d).getDay()]}, ${dataBR(d)}`)}
    <div class="stack"><div class="alert pri"><span class="ib">${ic('calendar-x')}</span><div><div class="t">Marcada como "não vai ter aula"</div><div class="s">${au.cancPor ? `Por ${escapeH(au.cancPor)}. ` : ''}Se a aula vai acontecer, toque em "Vai ter".</div></div></div>
      <div class="sheet-foot"><button class="btn sec" data-act="fechar">Fechar</button><button class="btn pri" data-act="voltarAula" data-v="${sid}" data-x="editar">${ic('undo-2')}Vai ter</button></div></div>`);
    return;
  }
  abrirFolha(`${folhaCab('Editar esta aula', `${escapeH(nomeTurma(t0))} · ${DIAS_L[pd(d).getDay()]}, ${dataBR(d)}. Muda só este dia: as outras semanas continuam iguais.`)}
  <form class="stack" id="fEditarAula" data-sid="${sid}">
    <div class="grid g2">
      <div class="field"><label for="eaHora">Horário</label><input class="inp num" id="eaHora" type="time" value="${x.t.h}" required>${x.t.hOrig ? `<span class="help">Na grade: ${x.t.hOrig}</span>` : ''}</div>
      <div class="field"><label for="eaInstr">Quem dá a aula</label><select class="inp" id="eaInstr">${equipe.map(p => `<option value="${p.id}" ${p.id === x.quem ? 'selected' : ''}>${escapeH(p.nome)}${p.id === t0.instr ? ' (da turma)' : ''}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>Casa</label><div class="optgrid">${salasLista(x.t.sala).map(s => `<button type="button" class="opt ${x.t.sala === s ? 'on' : ''}" data-act="opt" data-grp="eaSala" data-v="${escapeH(s)}">${ic('house')}<span>${escapeH(s)}</span></button>`).join('')}</div><input type="hidden" id="eaSala" value="${escapeH(x.t.sala || '')}"></div>
    ${futura && als.length ? `<label class="row" style="gap:10px;align-items:flex-start"><input type="checkbox" id="eaAvisar" checked style="margin-top:3px"><span class="small"><b>Avisar ${als.length === 1 ? escapeH(als[0].nome.split(' ')[0]) : `os ${als.length} alunos`} e a professora</b><br><span class="muted">Vai no celular e no e-mail de quem tem.</span></span></label>` : ''}
    ${x.mudou ? `<button type="button" class="btn ghost sm" data-act="aulaNormal" data-v="${sid}" style="justify-self:start">${ic('undo-2','sm')}Voltar ao horário da grade</button>` : ''}
    <p class="tiny muted" style="margin:0">Para mudar todas as semanas, use o lápis da grade em "Semana".</p>
    <div class="sheet-foot" style="flex-wrap:wrap"><button type="button" class="btn ghost" data-act="cancelarAula" data-v="${sid}">${ic('calendar-x','sm')}Não vai ter aula</button><span style="flex:1"></span><button type="button" class="btn sec" data-act="fechar">Cancelar</button><button class="btn pri" type="submit">${ic('check')}Salvar</button></div>
  </form>`);
}
function salvarEditarAula(f){
  const sid = f.dataset.sid, x = aulaComMudanca(S, sid); if (!x) return;
  const t0 = TURMA[x.t.id], d = x.d;
  if ((S.fechados || {})[mesDe(d)]){ avisar(`${nomeMes(mesDe(d))} já foi fechado. Reabra o mês para mudar esta aula.`, 'circle-alert'); return; }
  const h = ($('#eaHora').value || '').slice(0, 5), instr = $('#eaInstr').value, sala = ($('#eaSala').value || '').trim();
  if (!/^\d{2}:\d{2}$/.test(h)){ avisar('Escolha o horário', 'circle-alert'); return; }
  const antes = {h:x.t.h, quem:x.quem, sala:x.t.sala};
  const mudou = [h !== antes.h ? `às ${h}` : '', sala && sala !== antes.sala ? `na ${sala}` : '', instr && instr !== antes.quem ? `com ${(PESSOA[instr] || {nome:''}).nome}` : ''].filter(Boolean);
  if (!mudou.length){ fecharFolha(); avisar('Nada mudou', 'info'); return; }
  const au = S.aulas[sid] || (S.aulas[sid] = {id:sid, d, turma:t0.id});
  if (h !== t0.h) au.h = h; else delete au.h;
  if (sala && sala !== t0.sala) au.sala = sala; else if (sala) delete au.sala;
  if (instr && instr !== antes.quem){
    if (instr === x.quemGrade && !au.feita){ delete au.instr; delete au.sub; }
    else { au.instr = instr; au.sub = instr !== t0.instr; }
  }
  au.mudou = !!(au.h || au.sala || (au.instr && au.instr !== x.quemGrade));
  if (au.mudou){ au.mudouPor = quemNome(); au.mudouEm = HOJE_ISO; } else { delete au.mudou; delete au.mudouPor; delete au.mudouEm; }
  let n = 0;
  if (mudou.length && $('#eaAvisar')?.checked) n = avisarMudanca(sid, mudou, [instr, antes.quem]);
  salvar(); fecharFolha(); reRender();
  avisar(`Aula de ${dataBR(d)} ${mudou.join(', ')}${n ? ` · ${n} ${n === 1 ? 'aluno avisado' : 'alunos avisados'}` : ''}`, 'check');
}
function aulaNormal(sid){
  const au = S.aulas[sid]; if (!au) return;
  if ((S.fechados || {})[mesDe(au.d)]){ avisar(`${nomeMes(mesDe(au.d))} já foi fechado.`, 'circle-alert'); return; }
  delete au.h; delete au.sala; if (!au.feita){ delete au.instr; delete au.sub; } delete au.mudou; delete au.mudouPor; delete au.mudouEm;
  salvar(); fecharFolha(); reRender(); avisar('A aula voltou ao horário da grade', 'undo-2');
}
/* aviso da mudança: alunos da aula + a professora nova e a de antes */
function avisarMudanca(sid, mudou, profs){
  const x = aulaComMudanca(S, sid), t0 = TURMA[x.t.id], d = x.d, als = alunosDaAula(t0);
  const quando = d === HOJE_ISO ? 'hoje' : `${DIAS_L[pd(d).getDay()].toLowerCase()}, ${dataBR(d)},`;
  const texto = `Oi, {nome}! A aula de ${ATIV[t0.atv].curto.toLowerCase()} de ${quando} vai ser ${mudou.join(', ')}. As outras aulas continuam normais.`;
  const equipe = [...new Set(profs.filter(p => p && PESSOA[p]))];
  (S.avisosLivres = S.avisosLivres || []).unshift({id:'al' + novoId(), d:HOJE_ISO, h:`${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}`, titulo:'Aula mudou', texto, alvo:'aula:' + sid, para:`${nomeTurma(t0)} ${dataBR(d)}`, canais:['push','email'], alcance:als.length + equipe.length, agendado:false, quando:'', alvos:{alunos:als.map(a => a.id), equipe}});
  S.caixa = S.caixa || {};
  als.forEach(a => (S.caixa['a:' + a.id] = S.caixa['a:' + a.id] || []).unshift({t:'Aula mudou', s:texto.replace('{nome}', a.nome.split(' ')[0]).slice(0, 140), icon:'calendar-clock'}));
  equipe.forEach(p => (S.caixa['i:' + p] = S.caixa['i:' + p] || []).unshift({t:'Aula mudou', s:texto.replace('{nome}', (PESSOA[p].nome || '').split(' ')[0]).slice(0, 140), icon:'calendar-clock'}));
  return als.length;
}

/* "Vou" dos alunos: a professora vê no Hoje e na chamada */
const nomesCurtos = ids => ids.map(id => (alunoPor(S, id) || {nome:'Aluno'}).nome.split(' ')[0]);
function vaoTxt(sid){ const v = vaoNaAula(S, sid); return v.length ? `<b class="vou-txt">${ic('check','sm')}${v.length === 1 ? nomesCurtos(v)[0] + ' vai' : v.length + ' vão vir'}</b>` : ''; }
/* próximas confirmações (7 dias) nas aulas de quem dá */
function proximasConfirmacoes(pid){
  const fim = iso(addD(HOJE, 7));
  return listaVou(S).filter(r => r.vai && r.d >= HOJE_ISO && r.d <= fim).map(r => ({r, x:aulaComMudanca(S, r.sid)}))
    .filter(({x}) => x && !x.cancelada && (!pid || x.quem === pid) && !(x.d === HOJE_ISO && jaComecou(x.t, x.d)))
    .sort((a, b) => (a.x.d + a.x.t.h).localeCompare(b.x.d + b.x.t.h));
}
function cardConfirmacoes(pid){
  const l = proximasConfirmacoes(pid); if (!l.length) return '';
  const grupos = {}; l.forEach(({r, x}) => { (grupos[x.sid] = grupos[x.sid] || {x, ids:[]}).ids.push(r.a); });
  return `<div class="card"><div class="card-h"><div><h3>Quem disse que vem</h3><span class="sub">Alunos que tocaram em "Vou" nas próximas aulas</span></div></div>
    <div class="list">${Object.values(grupos).map(({x, ids}) => `<div class="li"><span class="ico-b" style="background:var(--ok-bg);color:var(--ok)">${ic('check')}</span><div class="main-c"><span class="t">${escapeH(nomeTurma(x.t))} · ${x.d === HOJE_ISO ? 'hoje' : DIAS_L[pd(x.d).getDay()].toLowerCase() + ' ' + dataBR(x.d)} às ${x.t.h}</span><span class="s">${escapeH(nomesCurtos(ids).join(', '))}</span></div><span class="pill ok">${ids.length}</span></div>`).join('')}</div></div>`;
}
