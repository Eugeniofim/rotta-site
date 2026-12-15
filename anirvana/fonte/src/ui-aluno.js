/* ============================================================
   PAINEL — ALUNOS (quando já é aluno)
   ============================================================ */
function vAluno(){
  const t = UI.tab.aluno;
  if (t === 'aulas') return vAlunoAulas();
  if (t === 'plano') return vAlunoPlano();
  if (t === 'historico') return vAlunoHist();
  return vAlunoInicio();
}
function tempoPratica(desde){
  const d = pd(desde); let m = (HOJE.getFullYear()-d.getFullYear())*12 + HOJE.getMonth()-d.getMonth(); if (HOJE.getDate() < d.getDate()) m--;
  const a = Math.floor(m/12), r = m%12;
  if (a && r) return `${a} ${a===1?'ano':'anos'} e ${r} ${r===1?'mês':'meses'}`;
  if (a) return `${a} ${a===1?'ano':'anos'}`;
  return m <= 0 ? 'começou agora' : `${m} ${m===1?'mês':'meses'}`;
}
function proximasAulas(a, n=6){
  const out = [], ativas = a.mats.filter(m => m.status === 'ativo'), tids = ativas.flatMap(turmasDaMat), atvs = ativas.map(m => m.atv);
  for (let i = 0; out.length < n && i < 28; i++){
    const d = addD(HOJE, i);
    if (semAula(iso(d))) continue;                                   /* feriado: a aula sai da agenda */
    const di = iso(d);
    TURMAS.filter(t => (tids.includes(t.id) || (t.periodo && atvs.includes(t.atv))) && t.dia === d.getDay() && vale(t, di)).map(t => aulaComMudanca(S, `${di}_${t.id}`)).filter(Boolean).sort((x,y)=>x.t.h.localeCompare(y.t.h)).forEach(x => {
      const [hh,mm] = x.t.h.split(':').map(Number);                   /* horário, casa e professora já com o que a administração mudou só neste dia */
      if (i === 0 && hh*60+mm <= HOJE.getHours()*60+HOJE.getMinutes()) return;
      out.push({t:x.t, d:di, sid:x.sid, instr:x.quem, cancelada:x.cancelada, mudou:x.mudou});
    });
  }
  return out.slice(0,n);
}
function vAlunoInicio(){
  const a = alunoPor(S, UI.who.aluno);
  const tabs = `<div class="chips" role="tablist">${[['pratica','Minha prática','sprout'], ['grade','Horários','calendar-days'], ['eventos','Eventos','ticket'], ...Object.entries(ATIV).filter(([k]) => k!=='particular').map(([k,x]) => [k, x.curto, x.icon]), ['terapias','Terapias','heart']].map(([k,l,i]) => `<button class="chip ${UI.alunoAtv===k?'on':''}" role="tab" aria-selected="${UI.alunoAtv===k}" data-act="alunoAtv" data-v="${k}">${ic(i,'sm')}${l}</button>`).join('')}</div>`;
  if (UI.alunoAtv === 'eventos') return `<div class="pagehead"><div><h1>Namaskar, ${escapeH(a.nome.split(' ')[0])}</h1><p>Encontros abertos no Espaço.</p></div></div>${tabs}${vEventos(a)}`;
  if (UI.alunoAtv === 'grade') return `<div class="pagehead"><div><h1>Horários</h1><p>A grade da semana de todas as aulas do Espaço.</p></div></div>${tabs}${vGradeAluno(a)}`;
  if (UI.alunoAtv === 'terapias') return `<div class="pagehead"><div><h1>Namaskar, ${escapeH(a.nome.split(' ')[0])}</h1><p>Terapias com hora marcada no Espaço.</p></div></div>${tabs}${vTerapias(a)}`;
  if (UI.alunoAtv !== 'pratica') return `<div class="pagehead"><div><h1>Namaskar, ${escapeH(a.nome.split(' ')[0])}</h1><p>Conheça tudo o que acontece no Espaço.</p></div></div>${tabs}${vAtividadeInfo(a, UI.alunoAtv)}`;
  const pres = presencasDoAluno(S, a.id), doMes = pres.filter(p => mesDe(p.aula.d) === MES_ATUAL).length;
  const mPrin = a.mats[0];
  let previstas = 0; for (let d = pd(MES_ATUAL+'-01'); iso(d) <= HOJE_ISO; d = addD(d,1)) if (!semAula(iso(d))) previstas += a.mats.flatMap(turmasDaMat).filter(t => TURMA[t] && TURMA[t].dia === d.getDay() && !aulaCancelada(S, `${iso(d)}_${t}`)).length;
  const prox = proximaCobranca(S, mPrin), diasPg = diasEntre(HOJE, pd(prox));
  const meses = (() => { const d = pd(a.desde); return (HOJE.getFullYear()-d.getFullYear())*12 + HOJE.getMonth()-d.getMonth(); })();
  const arcos = [
    {lab:`Aulas em ${nomeMes(MES_ATUAL).toLowerCase()}`, val:`${doMes} de ${previstas}`, pct: previstas ? doMes/previstas : 0},
    {lab:'Até o próximo pagamento', val: diasPg <= 0 ? 'hoje' : `${diasPg} ${diasPg===1?'dia':'dias'} · ${dataBR(prox)}`, pct: Math.max(0, 1 - diasPg/30)},
    {lab:'Rumo ao próximo aniversário de prática', val:`${12 - (meses % 12)} ${12-(meses%12)===1?'mês':'meses'}`, pct:(meses % 12)/12},
  ];
  const lista = proximasAulas(a, 5);
  const semanas = (() => { let s = 0; for (let w = 0; w < 30; w++){ const fim = addD(HOJE, -w*7), ini_ = addD(fim, -6); if (pres.some(p => p.aula.d >= iso(ini_) && p.aula.d <= iso(fim))) s++; else if (w>0) break; } return s; })();
  return `
  <div class="pagehead anim-in"><div><h1>Namaskar, ${escapeH(a.nome.split(' ')[0])}</h1><p>${a.mats.map(m => ATIV[m.atv].nome).join(' e ')} no Espaço Anirvana</p></div></div>
  ${tabs}
  <section class="hero anim-in">
    ${(() => { const [c1, c2] = tempoPratica(a.desde).split(' e '); return solArcos(arcos, c1, (c2 ? `e ${c2} ` : '') + 'de prática'); })()}
    <div class="legend"><h2>Sua prática</h2><p class="lead">Você começou em ${dataBR(a.desde)}/${a.desde.slice(0,4)}.</p>${legendaArcos(arcos)}</div>
  </section>
  <div class="grid g4">
    <div class="stat"><span class="k">${ic('check','sm')}Aulas feitas</span><span class="v">${pres.length}</span><span class="d">desde agosto</span></div>
    <div class="stat"><span class="k">${ic('calendar','sm')}Frequência do mês</span><span class="v">${previstas?Math.round(doMes/previstas*100):0}%</span><span class="d">${doMes} de ${previstas} aulas</span></div>
    <div class="stat"><span class="k">${ic('flame','sm')}Semanas seguidas</span><span class="v">${semanas}</span><span class="d">praticando sem falhar</span></div>
  </div>
  ${pontosLigados() ? cardPontos(a) : ''}
  ${(() => { const tids = a.mats.filter(m => m.status === 'ativo').flatMap(turmasDaMat), fs = proximosSemAula(14).filter(f => tids.some(t => TURMA[t] && TURMA[t].dia === pd(f.d).getDay())); return fs.map(f => `<div class="alert pri"><span class="ib">${ic('calendar-x')}</span><div><div class="t">${DIAS_L[pd(f.d).getDay()]}, ${dataBR(f.d)}: ${escapeH(f.nome)}</div><div class="s">Não tem aula nesse dia. Bom descanso!</div></div></div>`).join(''); })()}
  <div class="split">
    <div class="card"><div class="card-h"><h3>Próximas aulas</h3><span class="sub">Avise se vai: ajuda a instrutora a se preparar</span></div>
      <div class="list">${lista.map(x => { const v = vouDe(S, x.sid, a.id); if (x.cancelada) return `<div class="li ag-canc"><span class="ico-b" style="color:${ATIV[x.t.atv].hex}">${ic('calendar-x')}</span><div class="main-c"><span class="t">${nomeTurma(x.t)} · ${x.d===HOJE_ISO?'hoje':DIAS_L[pd(x.d).getDay()].toLowerCase()+' '+dataBR(x.d)} às ${x.t.h}</span><span class="s">${PESSOA[x.instr].nome} · ${x.t.sala}</span></div><span class="pill neu" style="text-decoration:none">Não vai ter aula</span></div>`; return `<div class="li"><span class="ico-b" style="color:${ATIV[x.t.atv].hex}">${ic(ATIV[x.t.atv].icon)}</span><div class="main-c"><span class="t">${nomeTurma(x.t)} · ${x.d===HOJE_ISO?'hoje':DIAS_L[pd(x.d).getDay()].toLowerCase()+' '+dataBR(x.d)} às ${x.t.h}</span><span class="s">${PESSOA[x.instr].nome}${x.instr!==x.t.instr?' (substituindo)':''} · ${x.t.sala}${eraTxt(x.t) ? ` · <b>mudou: era ${eraTxt(x.t)}</b>` : ''}</span></div><div class="row">${v===true?`<span class="pill ok">${ic('check')}Vou</span><button class="btn ghost sm" data-act="vou" data-v="${x.sid}" data-x="0">Mudar</button>`:v===false?`<span class="pill neu">Não vou</span><button class="btn ghost sm" data-act="vou" data-v="${x.sid}" data-x="1">Mudar</button>`:`<button class="btn sec sm" data-act="vou" data-v="${x.sid}" data-x="1">Vou</button><button class="btn ghost sm" data-act="vou" data-v="${x.sid}" data-x="0">Não vou</button>`}</div></div>`; }).join('')}</div></div>
    ${cardPlanoResumo(a)}
  </div>
  ${cardContato()}`;
}
function cardContato(){
  /* cada contato abre o lugar certo: WhatsApp, e-mail, Google Maps, Instagram */
  const mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Espaço Anirvana, ${ESPACO.endereco}, Pontal do Sul, Pontal do Paraná - PR`);
  const item = (href, icon, t, s, copia) => `<div class="li contato"><a class="contato-a" href="${href}" target="_blank" rel="noopener"><span class="ico-b">${ic(icon)}</span><div class="main-c"><span class="t">${t}</span><span class="s">${s}</span></div>${ic('arrow-up-right','sm')}</a>${copia ? `<button class="iconbtn" data-act="copiar" data-v="${escapeH(copia)}" aria-label="Copiar">${ic('copy','sm')}</button>` : ''}</div>`;
  return `<div class="card"><div class="card-h"><h3>Espaço Anirvana</h3><span class="sub">${ESPACO.cidade}</span></div>
    <div class="grid g3">
      ${item(`https://wa.me/${ESPACO.whats}?text=${encodeURIComponent('Oi! Vim pelo app do Espaço Anirvana.')}`, 'message-circle', `<span class="num">${ESPACO.tel}</span>`, 'WhatsApp · toque para conversar', ESPACO.tel)}
      ${item(`mailto:${ESPACO.email}`, 'mail', `<span style="overflow-wrap:anywhere">${ESPACO.email}</span>`, 'E-mail · toque para escrever', ESPACO.email)}
      ${item(mapa, 'map-pin', ESPACO.endereco, `${ESPACO.cidade} · abrir no Google Maps`, `${ESPACO.endereco}, ${ESPACO.cidade}`)}
      ${item(`https://www.instagram.com/${ESPACO.instagram}/`, 'instagram', `@${ESPACO.instagram}`, 'Instagram', '')}
      ${item(`https://${ESPACO.link}`, 'layers', ESPACO.link, 'Todos os links', '')}
    </div></div>`;
}
function vFormacaoAluno(a){
  const st = formacaoStatus(), f = S.formandos.find(x => x.aluno === a.id);
  const minha = f ? (() => { const s = formandoSituacao(f, st); return `<div class="card pad-lg anim-in" style="border-top:4px solid var(--pri)"><div class="eyebrow">Sua formação · ${FORMACAO.turma}</div>
      <div class="grid g4" style="margin-top:12px">
        <div class="stat"><span class="k">Módulos</span><span class="v">${st.feitos} de ${FORMACAO.modulos}</span><span class="d">próximo ${st.prox ? dataBR(st.prox) : '—'}</span></div>
        <div class="stat"><span class="k">Sua frequência</span><span class="v" style="color:var(${s.st==='ok'?'--ok':s.st==='warn'?'--warn':'--bad'})">${Math.round(s.pct*100)}%</span><span class="d">${s.txt}</span></div>
        <div class="stat"><span class="k">Estágio</span><span class="v">${f.estagio}h</span><span class="d">de 60 horas</span></div>
        <div class="stat"><span class="k">Monografia</span><span class="v" style="font-size:20px">${MONO[f.mono][0]}</span><span class="d">entrega no fim do curso</span></div>
      </div></div>`; })() : '';
  return minha + `<div class="card pad-lg anim-in">
    <div class="row" style="gap:14px;margin-bottom:12px"><span class="ico-b" style="width:56px;height:56px;border-radius:18px;color:#fff;background:var(--pri)">${ic('graduation-cap','xl')}</span><div><h2 style="font-size:24px">${FORMACAO.nome}</h2><p class="muted small">${FORMACAO.modulos} módulos · ${FORMACAO.turma}</p></div></div>
    <p style="max-width:62ch">${FORMACAO.proposta}</p>
    <p class="small muted" style="max-width:62ch;margin-top:8px">${FORMACAO.formato}</p>
    <div class="grid g2" style="margin-top:16px">
      <div><div class="eyebrow" style="margin-bottom:6px">O que se estuda</div><div class="list">${FORMACAO.conteudo.map(c => `<div class="li"><span class="ico-b">${ic('sprout')}</span><div class="main-c"><span class="t">${c}</span></div></div>`).join('')}</div></div>
      <div><div class="eyebrow" style="margin-bottom:6px">Para receber o certificado</div><div class="list">${FORMACAO.requisitos.map(([k,t]) => `<div class="li"><span class="ico-b">${ic({freq:'check',estagio:'clock',mono:'notebook-pen',aval:'clipboard-check'}[k])}</span><div class="main-c"><span class="t">${t}</span></div></div>`).join('')}</div></div>
    </div>
    <div class="eyebrow" style="margin:16px 0 6px">Mentores</div>
    <div class="grid g2">${FORMACAO.mentores.map(m => `<div class="li">${av(m.nome)}<div class="main-c"><span class="t">${m.nome}</span><span class="s">${m.bio}</span></div></div>`).join('')}</div>
    ${f ? '' : `<div class="row wrap" style="margin-top:16px">${(S.pedidos || []).some(p => p.a === UI.who.aluno && p.tipo === 'formacao' && p.estado === 'novo') ? `<span class="pill ok">${ic('check')}Pedido enviado: a administração te avisa</span>` : `<button class="btn sol" data-act="formacaoInteresse">${ic('graduation-cap')}Quero saber da próxima turma</button>`}</div>`}
  </div>`;
}
function vEventos(a){
  const evs = (S.eventos || []).filter(e => e.data >= HOJE_ISO).sort((x,y) => x.data < y.data ? -1 : 1);
  return (evs.map(e => { const eu = e.inscritos.find(i => i.a === a.id), livres = e.vagas - e.inscritos.length - (e.externos||0);
    return `<div class="card pad-lg anim-in" style="border-top:4px solid var(--sol)">
    <div class="row" style="gap:14px;margin-bottom:12px"><span class="ico-b" style="width:56px;height:56px;border-radius:18px;color:#fff;background:linear-gradient(135deg,var(--sol),var(--acafrao))">${ic(e.icon || 'sparkles','xl')}</span><div><h2 style="font-size:24px">${escapeH(e.nome)}</h2><p class="muted small">${e.idade || 'Aberto a todos'}</p></div></div>
    <p style="max-width:62ch;font-size:16px">${escapeH(e.desc)}</p>
    ${e.publico && e.publico.length > 12 ? `<p class="small muted" style="max-width:62ch;margin-top:8px">${escapeH(e.publico)}</p>` : ''}
    <div class="list" style="margin-top:14px"><div class="li"><span class="ico-b">${ic('calendar')}</span><div class="main-c"><span class="t">${DIAS_L[pd(e.data).getDay()]}, ${dataBR(e.data)} às ${e.h}</span><span class="s">${brl(e.valor)} por pessoa · ${livres > 0 ? `${livres} ${livres===1?'vaga':'vagas'}` : 'lotado'}${e.exemplo?' · data e valor de exemplo':''}</span></div></div></div>
    <div class="row wrap" style="margin-top:16px">${eu ? `<span class="pill ok">${ic('check')}Você vai${eu.pago ? ' · pago' : ''}</span>${eu.pago ? '' : eu.aviso ? `<span class="pill pri">${ic('clock')}Pagamento em análise</span>` : `<button class="btn sec sm" data-act="queroIr" data-v="${e.id}">${ic('wallet','sm')}Pagar agora</button>`}` : livres > 0 ? `<button class="btn sol" data-act="queroIr" data-v="${e.id}">${ic('ticket')}Quero participar</button>` : ''}<button class="btn ghost" data-act="copiar" data-v="Vamos no ${escapeH(e.nome)} do Espaço Anirvana? ${dataBR(e.data)} às ${e.h} · https://${linkEvento(e)}">${ic('copy','sm')}Chamar alguém</button></div>
  </div>`; }).join('') || '<div class="card"><p class="muted">Nenhum evento marcado agora. Quando tiver, você recebe o aviso aqui no app.</p></div>') + cardContato();
}
function cardPlanoResumo(a){
  return `<div class="card"><div class="card-h"><h3>${a.mats.length>1?'Seus planos':'Seu plano'}</h3><button class="btn ghost sm" data-act="tab" data-v="plano">Ver tudo${ic('chevron-right','sm')}</button></div>
    <div class="list">${a.mats.map(m => { const st = statusPagamento(S,a,m); return `<div class="li"><span class="ico-b" style="color:${ATIV[m.atv].hex}">${ic(ATIV[m.atv].icon)}</span><div class="main-c"><span class="t">${m.plano ? `${ATIV[m.atv].curto} · ${PLANOS_YOGA[m.plano].nome}` : m.planoPart && PLANOS_PART[m.planoPart] ? `${ATIV[m.atv].curto} · ${PLANOS_PART[m.planoPart].nome}${m.online ? ' · online' : ''}` : ATIV[m.atv].nome}</span><span class="s">${st.st === 'plataforma' ? st.txt : `${brl(valorMat(S,m))}/mês · próxima cobrança ${dataBR(proximaCobranca(S,m))}`}</span></div>${pillPag(st.st)}</div>`; }).join('')}</div></div>`;
}
/* a tabelinha de horários para o aluno (no celular vira um dia embaixo do outro) */
function vGradeAluno(a){
  const minhas = new Set((a.mats || []).flatMap(turmasDaMat));
  const fixa = t => !t.periodo && !t.aluno && ATIV[t.atv] && !ATIV[t.atv].combinar && ATIV[t.atv].turma !== false && !(t.desde && t.desde > HOJE_ISO) && !(t.ate && t.ate < HOJE_ISO);
  const ts = TURMAS.filter(fixa), dias = [1, 2, 3, 4, 5, 6, ...(ts.some(t => t.dia === 0) ? [0] : [])];
  const atvs = [...new Set(ts.map(t => t.atv))];
  const fim = iso(addD(HOJE, 45));
  const pers = periodosLista().filter(p => p.ate >= HOJE_ISO && p.de <= fim);
  const slot = t => `<div class="slot ${minhas.has(t.id) ? 'mine' : ''}" style="--c:${ATIV[t.atv].hex}"><span class="tiny muted">${t.h}${t.sala ? ' · ' + escapeH(t.sala) : ''}</span><b>${escapeH(nomeTurma(t))}</b><span class="tiny">${escapeH((PESSOA[t.instr] || {}).nome || '')}${minhas.has(t.id) ? ` · <b style="font-size:inherit;color:var(--pri)">sua aula</b>` : ''}</span></div>`;
  return `${pers.map(p => { const es = especiaisDo(p.id); return `<div class="alert warn" style="margin-bottom:12px"><span class="ib">${ic('calendar-days')}</span><div style="flex:1;min-width:0"><div class="t">${escapeH(p.nome)} · ${dataBR(p.de)} a ${dataBR(p.ate)}</div>
      <div class="s">${p.para === 'todas' ? 'Nesse período as aulas normais param' : 'Nesse período algumas aulas param'}${es.length ? ', com aulas especiais no lugar.' : '.'}</div>
      ${es.length ? `<details style="margin-top:6px"><summary class="small" style="cursor:pointer;font-weight:700">Ver as aulas desse período (${es.length})</summary><div class="list" style="margin-top:6px">${es.map(t => `<div class="li" style="padding:6px 0"><span class="ico-b" style="color:${ATIV[t.atv] ? ATIV[t.atv].hex : 'inherit'}">${ic(ATIV[t.atv] ? ATIV[t.atv].icon : 'calendar')}</span><div class="main-c"><span class="t">${DIAS_L[t.dia]} · ${t.h} · ${escapeH(nomeTurma(t))}</span><span class="s">${t.desde ? (t.ate && t.ate !== t.desde ? `de ${dataBR(t.desde)} a ${dataBR(t.ate)}` : `dia ${dataBR(t.desde)}`) : ''}${t.sala ? ' · ' + escapeH(t.sala) : ''}</span></div></div>`).join('')}</div></details>` : ''}</div></div>`; }).join('')}
  <div class="card"><div class="card-h"><div><h3>Grade da semana</h3><span class="sub">${minhas.size ? 'As suas aulas estão em destaque.' : 'Todas as aulas com horário fixo.'}</span></div></div>
    <div class="row wrap" style="gap:10px;margin-bottom:10px">${atvs.map(k => `<span class="tiny" style="display:inline-flex;gap:6px;align-items:center"><span style="width:10px;height:10px;border-radius:3px;background:${ATIV[k].hex}"></span>${escapeH(ATIV[k].curto)}</span>`).join('')}</div>
    <div class="week">${dias.map(d => `<div class="day"><h4 class="${HOJE.getDay() === d ? 'today' : ''}"><span>${DIAS[d]}</span></h4><div>${ts.filter(t => t.dia === d).map(slot).join('') || '<p class="tiny muted" style="padding:10px 0">Sem aula</p>'}</div></div>`).join('')}</div>
    <p class="small muted" style="margin-top:8px">Aquarela, violão e yoga particular não estão na grade: o horário é combinado com o professor.</p></div>`;
}
function vAtividadeInfo(a, k){
  const x = ATIV[k], ts = TURMAS.filter(t => t.atv === k && !t.periodo), faz = a.mats.some(m => m.atv === k);
  return `<div class="card pad-lg anim-in" style="border-top:4px solid ${x.hex}">
    <div class="row" style="gap:14px;margin-bottom:12px"><span class="ico-b" style="width:56px;height:56px;border-radius:18px;color:#fff;background:${x.hex}">${ic(x.icon,'xl')}</span><div><h2 style="font-size:24px">${x.nome}</h2><p class="muted small">${resumoAtv(k)}</p></div></div>
    <p style="max-width:62ch">${x.desc}</p>
    <div class="grid g2" style="margin-top:16px">
      <div><div class="eyebrow" style="margin-bottom:6px">${x.agendada || x.combinar ? 'Como funciona' : 'Horários'}</div>${x.agendada ? '<p class="small">Atendimento individual com hora marcada. Escolha o melhor dia e a terapeuta confirma.</p>' : x.combinar ? '<p class="small">O horário é combinado com o professor, de acordo com a sua agenda.</p>' : `<div class="list">${ts.filter(t => !t.aluno).map(t => `<div class="li"><span class="ico-b">${ic('clock')}</span><div class="main-c"><span class="t">${DIAS_L[t.dia]} · ${t.h}</span><span class="s">${t.nome ? escapeH(t.nome) + ' · ' : ''}${t.sala}</span></div></div>`).join('')}</div>`}</div>
      <div><div class="eyebrow" style="margin-bottom:6px">Valores</div>${k==='yoga' ? `<div class="list">${Object.entries(PLANOS_YOGA).filter(([pk]) => !ehPlataforma(pk)).map(([pk,p]) => `<div class="li"><div class="main-c"><span class="t">${p.nome}</span></div><b class="num">${brl(S.regras.planos[pk])}${pk==='avulsa'?'':'/mês'}</b></div>`).join('')}</div>` : x.valor ? `<p class="small"><b class="num">${brl(+x.valor)}</b> por mês.</p>` : `<p class="small">Valores pelo WhatsApp do Espaço: <b class="num">${ESPACO.tel}</b>.</p>`}<p class="tiny muted" style="margin-top:6px">No cartão de crédito ou débito, acréscimo de ${brl(S.regras.taxaCartao ?? TAXA_CARTAO)}.</p></div>
    </div>
    <div class="row wrap" style="margin-top:18px">${faz ? `<span class="pill ok">${ic('check')}Você já faz esta atividade</span>` : `<button class="btn sol" data-act="experimental" data-v="${k}">${ic('calendar-days')}Agendar aula experimental</button>`}</div>
  </div>`;
}
function vAlunoAulas(){
  const a = alunoPor(S, UI.who.aluno), lista = proximasAulas(a, 12);
  const grupos = {}; lista.forEach(x => (grupos[x.d] = grupos[x.d] || []).push(x));
  const outras = TURMAS.filter(t => a.mats.some(m => m.atv === t.atv && m.atv === 'yoga') && !a.mats.some(m => turmasDaMat(m).includes(t.id)));
  return `<div class="pagehead"><div><h1>Aulas</h1><p>Seus próximos horários. Confirme presença com um toque.</p></div><button class="btn sec sm" data-act="gradeAluno">${ic('calendar-days','sm')}Grade da semana</button></div>
  <div class="split">
    <div class="card">${Object.entries(grupos).map(([d, xs]) => `<div style="margin-bottom:8px"><div class="eyebrow" style="margin:6px 0">${d===HOJE_ISO?'Hoje':DIAS_L[pd(d).getDay()]} · ${dataBR(d)}</div>${xs.map(x => { const v = vouDe(S, x.sid, a.id); if (x.cancelada) return `<div class="li ag-canc"><span class="ico-b" style="color:${ATIV[x.t.atv].hex}">${ic('calendar-x')}</span><div class="main-c"><span class="t">${x.t.h} · ${nomeTurma(x.t)}</span><span class="s">${PESSOA[x.instr].nome} · ${x.t.sala}</span></div><span class="pill neu" style="text-decoration:none">Não vai ter aula</span></div>`; return `<div class="li"><span class="ico-b" style="color:${ATIV[x.t.atv].hex}">${ic(ATIV[x.t.atv].icon)}</span><div class="main-c"><span class="t">${x.t.h} · ${nomeTurma(x.t)}</span><span class="s">${PESSOA[x.instr].nome}${x.instr!==x.t.instr?' (substituindo)':''} · ${x.t.sala}${eraTxt(x.t) ? ` · <b>mudou: era ${eraTxt(x.t)}</b>` : ''}</span></div>${v===true?`<span class="pill ok">${ic('check')}Vou</span>`:`<button class="btn sec sm" data-act="vou" data-v="${x.sid}" data-x="1">Vou</button>`}</div>`; }).join('')}</div>`).join('')}</div>
    ${outras.length ? `<div class="card"><div class="card-h"><div><h3>Outros horários de yoga</h3><span class="sub">Faltou na sua turma? Faça reposição em outra.</span></div></div><div class="list">${outras.map(t => `<div class="li"><span class="ico-b">${ic('sun')}</span><div class="main-c"><span class="t">${DIAS_L[t.dia]} · ${t.h}${t.nome?' · '+t.nome:''}</span><span class="s">${PESSOA[t.instr].nome} · ${t.sala}</span></div>${(dm => dm ? `<span class="pill ok">${ic('check')}Vou ${dataBR(dm)}</span>` : `<button class="btn ghost sm" data-act="reposicao" data-v="${t.id}">Repor aqui</button>`)(repoMarcada(t, a.id))}</div>`).join('')}</div></div>` : ''}
  </div>`;
}
function vAlunoPlano(){
  const a = alunoPor(S, UI.who.aluno);
  const pags = S.pagamentos.filter(p => p.a === a.id).sort((x,y) => x.d < y.d ? 1 : -1);
  return `<div class="pagehead"><div><h1>Plano e pagamento</h1><p>Seu plano, a próxima cobrança e como você paga.</p></div></div>
  <div class="grid g2">${a.mats.map(m => { const st = statusPagamento(S,a,m), prox = proximaCobranca(S,m);
    return `<div class="card pad-lg" style="position:relative;overflow:hidden">
      <div style="position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,var(--sol),var(--acafrao),var(--folha))"></div>
      <div class="row" style="justify-content:space-between;align-items:flex-start;margin-top:4px"><div><div class="eyebrow">${ATIV[m.atv].nome}</div><h2 style="font-size:24px;margin-top:4px">${m.plano ? PLANOS_YOGA[m.plano].nome : m.planoPart && PLANOS_PART[m.planoPart] ? PLANOS_PART[m.planoPart].nome + (m.online ? ' · online' : '') : 'Mensal'}${m.instr?` com ${PESSOA[m.instr].nome}`:''}</h2></div>${pillPag(st.st)}</div>
      <div style="font-family:var(--f-display);font-size:38px;font-weight:750;letter-spacing:-.03em;margin:10px 0 2px" class="num">${brl(valorMat(S,m))}<span class="small muted" style="font-family:var(--f-body);font-weight:500;letter-spacing:0"> ${st.st === 'plataforma' ? 'por aula, pago pelo ' + PLANOS_YOGA[m.plano].plataforma : '/mês'}</span></div>
      <div class="list" style="margin:8px 0 14px">
        <div class="li"><span class="ico-b">${ic('calendar')}</span><div class="main-c"><span class="t">${m.status==='pausado'?'Plano pausado':`Próxima cobrança: ${dataBR(prox)}`}</span><span class="s">${st.st==='atrasado'?`<b style="color:var(--bad)">A de ${nomeMes(MES_ATUAL).toLowerCase()} venceu em ${dataBR(st.venc)}</b>`:st.st==='pago'?`${nomeMes(MES_ATUAL)} pago em ${dataBR(st.pg.d)}`:`vence todo dia ${m.venc}`}</span></div></div>
        ${st.st === 'plataforma' ? `<div class="li"><span class="ico-b">${ic('badge-check')}</span><div class="main-c"><span class="t">Você não paga mensalidade ao Espaço</span><span class="s">${st.txt}. Faça o check-in no app do ${PLANOS_YOGA[m.plano].plataforma} a cada aula.</span></div></div>` : `<div class="li"><span class="ico-b">${ic(m.metodo==='cartao'?'credit-card':'qr-code')}</span><div class="main-c"><span class="t">${m.metodo==='cartao'?'Cartão pelo link':'Pix'}</span><span class="s">${m.metodo==='cartao'?`Crédito ou débito · acréscimo de ${brl(S.regras.taxaCartao ?? TAXA_CARTAO)}`:'Pix copia e cola, sem taxa'}</span></div></div>`}
        <div class="li"><span class="ico-b">${ic('clock')}</span><div class="main-c"><span class="t">${turmasDaMat(m).filter(t => TURMA[t]).map(t => `${DIAS[TURMA[t].dia]} ${TURMA[t].h}`).join(' · ') || 'Horário a combinar com o Espaço'}</span><span class="s">seus horários</span></div></div>
      </div>
      <div class="row wrap">${m.status==='cancelado' ? '<span class="small muted">Plano cancelado. Para voltar, fale com o Espaço.</span>' : st.st==='plataforma' ? '' : st.st==='analise' ? `<span class="small muted" style="max-width:36ch">${ic('clock','sm')} Você avisou que pagou. Assim que a administração conferir, aparece como pago.</span><button class="btn sec sm" data-act="comprovante" data-v="${m.id}" data-x="${st.aviso.mes}" data-y="${st.aviso.metodo}">${ic('message-circle','sm')}Mandar o comprovante</button>` : st.st!=='pago' && m.status!=='pausado' ? `<button class="btn sol" data-act="pagar" data-v="${m.id}">${ic('wallet')}Pagar ${brl(valorMat(S,m))}</button>` : `<button class="btn sec" data-act="pagar" data-v="${m.id}">${ic('wallet')}Adiantar pagamento</button>`}<button class="btn ghost" data-act="maisFin" data-v="${m.id}">Mais opções${ic('chevron-right','sm')}</button></div>
    </div>`; }).join('')}</div>
  ${cardMeusDados(a)}
  <div class="card"><div class="card-h"><h3>Pagamentos</h3></div><div class="list">${pags.map(p => { const m = a.mats.find(x => x.id === p.mat); return `<div class="li"><span class="ico-b" style="background:var(--ok-bg);color:var(--ok)">${ic('check')}</span><div class="main-c"><span class="t">${nomeMes(p.mes)} · ${ATIV[m.atv].curto}</span><span class="s">${dataBR(p.d)} · ${p.metodo==='cartao'?'cartão':'Pix'}</span></div><b class="num">${brl(p.valor)}</b></div>`; }).join('')}</div></div>`;
}
function cardMeusDados(a){
  const c = (S.consent = S.consent || {})[a.id] = S.consent[a.id] || {imagem:false, whatsapp:true};
  const linha = (k, t, s) => `<div class="li"><div class="main-c"><span class="t">${t}</span><span class="s">${s}</span></div><button class="chip ${c[k]?'on':''}" data-act="consent" data-v="${k}" aria-pressed="${c[k]}">${c[k]?'Sim':'Não'}</button></div>`;
  return `<div class="card"><div class="card-h"><div><h3>Seus dados</h3><span class="sub">Você decide. Dá para mudar quando quiser (LGPD).</span></div></div>
    <div class="list">${linha('whatsapp','Avisos pelo WhatsApp','Lembretes de aula e de pagamento')}${linha('imagem','Fotos nas redes do Espaço','Só com o seu sim, e você pode tirar depois')}</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn sec sm" data-act="lgpd" data-v="copia">${ic('copy','sm')}Pedir cópia dos meus dados</button><button class="btn ghost sm" data-act="lgpd" data-v="excluir">Pedir para apagar meus dados</button></div>
    ${(S.pedidos || []).filter(p => p.a === a.id && p.estado === 'novo' && String(p.tipo).startsWith('lgpd')).map(p => `<p class="small" style="margin-top:8px">${ic('check','sm')} ${p.tipo === 'lgpd-copia' ? 'Cópia dos dados pedida' : 'Pedido para apagar os dados enviado'} em ${dataBR(p.d)}. A administração responde.</p>`).join('')}
    <p class="tiny muted" style="margin-top:8px">Dúvidas sobre seus dados: ${ESPACO.email}. Pagamentos e presenças ficam guardados pelo prazo da lei fiscal, sem o seu nome.</p></div>`;
}
function vAlunoHist(){
  const a = alunoPor(S, UI.who.aluno), pres = presencasDoAluno(S, a.id), set = new Set(pres.map(p => p.aula.d));
  const inicio = addD(HOJE, -(12*7) - ((HOJE.getDay()+6)%7));
  let cal = '<span></span>';
  for (let w = 0; w < 13; w++){ const d = addD(inicio, w*7); cal += `<span style="text-align:center">${d.getDate()===1||w===0||d.getDate()<=7?MESES_C[d.getMonth()]:''}</span>`; }
  [1,2,3,4,5,6,0].forEach(dw => {
    cal += `<span>${DIAS[dw]}</span>`;
    for (let w = 0; w < 13; w++){ const d = addD(inicio, w*7 + ((dw+6)%7)); const di = iso(d); cal += `<i class="${set.has(di)?'on':''} ${di>HOJE_ISO?'fut':''} ${di===HOJE_ISO?'today':''}" title="${dataBR(di)}${set.has(di)?' · praticou':''}"></i>`; }
  });
  return `<div class="pagehead"><div><h1>Histórico</h1><p>Cada quadradinho verde é um dia em que você praticou.</p></div></div>
  <div class="card pad-lg"><div class="card-h"><h3>Últimas 13 semanas</h3><span class="sub">${pres.length} aulas</span></div><div class="cal">${cal}</div></div>
  <div class="card"><div class="card-h"><h3>Aulas feitas</h3></div><div class="list">${pres.slice(0,20).map(p => { const t = TURMA[p.aula.turma]; return `<div class="li"><span class="ico-b" style="color:${ATIV[t.atv].hex}">${ic(ATIV[t.atv].icon)}</span><div class="main-c"><span class="t">${nomeTurma(t)} · ${DIAS[pd(p.aula.d).getDay()]} ${dataBR(p.aula.d)}</span><span class="s">${PESSOA[p.aula.instr].nome} · ${t.h}</span></div></div>`; }).join('')}</div></div>`;
}

/* ---------- folhas de pagamento ---------- */
/* Pix copia e cola (BR Code do Banco Central, com o CRC no fim) */
function crc16(t){ let c = 0xFFFF; for (let i = 0; i < t.length; i++){ c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function pixCopiaECola(chave, valor, txid){
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const semAc = x => String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const corpo = f('00','01') + f('26', f('00','br.gov.bcb.pix') + f('01', chave)) + f('52','0000') + f('53','986') + f('54', valor.toFixed(2)) + f('58','BR') + f('59', semAc('Espaco Anirvana').slice(0, 25)) + f('60', semAc('Pontal do Parana').slice(0, 15)) + f('62', f('05', String(txid).replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
  return corpo + crc16(corpo);
}
function linkComprovante(a, m, mes, metodo){
  const v = metodo === 'cartao' ? comCartao(S, valorMat(S, m)) : valorMat(S, m);
  const txt = `Olá! Segue o comprovante da mensalidade de ${nomeMes(mes).toLowerCase()}: ${nomePlano(m)} · ${brl(v)} (${metodo === 'cartao' ? 'cartão' : 'Pix'}). Aluno: ${a.nome}.`;
  return `https://wa.me/${ESPACO.whats}?text=${encodeURIComponent(txt)}`;
}
function folhaComprovante(matId, mes, metodo){
  const a = alunoPor(S, UI.who.aluno), m = a.mats.find(x => x.id === matId);
  abrirFolha(`${folhaCab('Avisamos o Espaço', 'Falta só uma coisa')}
  <div class="stack" style="text-align:center;justify-items:center">
    <span class="ico-b" style="width:64px;height:64px;border-radius:20px;background:var(--ok-bg);color:var(--ok)">${ic('check','xl')}</span>
    <p style="max-width:40ch">Mande o <b>comprovante</b> pelo WhatsApp do Espaço. A mensagem já vai escrita: é só anexar a foto ou o print do pagamento.</p>
    <a class="btn sol block" href="${linkComprovante(a, m, mes, metodo)}" target="_blank" rel="noopener" data-act="fechar">${ic('message-circle')}Mandar comprovante no WhatsApp</a>
    <p class="tiny muted">Quem dá baixa é a administração: depois de conferir, aparece como pago aqui no app.</p>
    <button class="btn ghost" data-act="fechar">Depois</button>
  </div>`);
}
function folhaPagar(matId, modo='pix'){
  const a = alunoPor(S, UI.who.aluno), m = a.mats.find(x => x.id === matId), v = valorMat(S,m), vc = comCartao(S, v), taxa = S.regras.taxaCartao ?? TAXA_CARTAO;
  const chave = (S.config || {}).chavePix, link = (S.config || {}).linkCartao;
  const codigo = pixCopiaECola(chave || 'chave-pix-do-espaco', v, `${matId}${MES_ATUAL}`);
  abrirFolha(`${folhaCab(`Pagar ${nomeMes(MES_ATUAL).toLowerCase()}`, `${nomePlano(m)} · ${a.nome.split(' ')[0]}`)}
  <div class="stack">
    <div class="seg" style="width:100%">${[['pix',`Pix · ${brl(v)}`],['cartao',`Cartão · ${brl(vc)}`]].map(([k,l]) => `<button style="flex:1" class="${modo===k?'on':''}" data-act="pagarModo" data-v="${matId}" data-x="${k}">${l}</button>`).join('')}</div>
    ${modo === 'pix' ? `<div class="qr">${qrSVG(matId.length*991)}</div><p class="tiny muted" style="text-align:center">${chave ? 'Aponte a câmera do app do banco ou use o copia e cola' : 'QR de exemplo: falta pôr a chave Pix do Espaço em Mensalidades → Regras'}</p>
      <div class="field"><label>Pix copia e cola · ${brl(v)}</label><div class="row"><input class="inp num" readonly value="${codigo}" id="pixCod" style="font-size:16px;text-overflow:ellipsis"><button class="btn sec" data-act="copiar" data-v="${codigo}">${ic('copy','sm')}Copiar</button></div></div>
      <div class="sheet-foot"><button class="btn pri" data-act="confirmarPag" data-v="${matId}" data-x="pix">${ic('send')}Já paguei, avisar o Espaço</button></div>`
    : `<div class="li" style="padding:12px;border-radius:14px;background:var(--surface-2);border:1px solid var(--line)"><span class="ico-b">${ic('credit-card')}</span><div class="main-c"><span class="t num">${brl(v)} + ${brl(taxa)} = <b>${brl(vc)}</b></span><span class="s">Crédito ou débito. O acréscimo é a taxa da maquininha.</span></div></div>
      <ol class="small" style="margin:0;padding-left:18px;display:grid;gap:6px"><li>Toque em <b>Abrir o link do cartão</b>.</li><li>Digite o valor <b class="num">${brl(vc)}</b> e os dados do cartão (o Espaço não vê o número).</li><li>Volte aqui e toque em <b>Já paguei</b>.</li></ol>
      ${link ? `<a class="btn sol block" href="${escapeH(link)}" target="_blank" rel="noopener">${ic('external-link')}Abrir o link do cartão</a>` : `<button class="btn sol block" data-act="semLinkCartao">${ic('external-link')}Abrir o link do cartão</button>`}
      <div class="sheet-foot"><button class="btn pri" data-act="confirmarPag" data-v="${matId}" data-x="cartao">${ic('send')}Já paguei, avisar o Espaço</button></div>`}
  </div>`);
}
function vTerapias(a){
  const ts = S.terapias || [];
  return `<div class="grid g2">${ts.map(t => `<div class="card pad-lg anim-in" style="border-top:4px solid var(--folha)">
    <div class="row" style="gap:14px;margin-bottom:10px"><span class="ico-b" style="width:52px;height:52px;border-radius:16px;color:#fff;background:linear-gradient(135deg,var(--folha),#3E8E6E)">${ic(t.icon || 'heart','lg')}</span><div><h2 style="font-size:22px">${escapeH(t.nome)}</h2><p class="muted small">${t.quem ? 'com ' + escapeH(t.quem) : 'com a terapeuta do Espaço'}</p></div></div>
    <p style="max-width:56ch">${escapeH(t.desc || '')}</p>
    <div class="row wrap" style="margin-top:14px"><a class="btn sol" href="https://wa.me/${escapeH(t.whats || ESPACO.whats)}?text=${encodeURIComponent(`Oi! Quero agendar ${t.nome.toLowerCase()}${t.quem ? ' com ' + t.quem : ''}. Sou ${a.nome}, aluno do Espaço.`)}" target="_blank" rel="noopener">${ic('message-circle')}Agendar pelo WhatsApp</a></div>
  </div>`).join('') || '<div class="card"><p class="muted">As terapias aparecem aqui quando a administração cadastrar.</p></div>'}</div>${cardContato()}`;
}
function folhaMaisFin(matId, vis='menu'){
  const a = alunoPor(S, UI.who.aluno), m = a.mats.find(x => x.id === matId);
  let corpo = '';
  if (vis === 'menu') corpo = `<div class="list">${[['metodo','Trocar forma de pagamento','credit-card',m.metodo==='cartao'?'Hoje: cartão pelo link':'Hoje: Pix'],['pausar',m.status==='pausado'?'Retomar plano':'Pausar plano','pause',m.status==='pausado'?'Seu plano está pausado':'Viagem, saúde, férias: pause até 60 dias'],['alterar','Alterar plano','repeat',m.plano?`Hoje: ${PLANOS_YOGA[m.plano].nome}`:'Fale com a recepção'],['cancelar','Cancelar plano','x','Pelo próprio app, sem precisar ligar']].map(([k,t,i,s]) => `<button class="li tap" style="width:100%;text-align:left" data-act="maisFin" data-v="${matId}" data-x="${k}"><span class="ico-b">${ic(i)}</span><div class="main-c"><span class="t">${t}</span><span class="s">${s}</span></div>${ic('chevron-right','sm')}</button>`).join('')}</div>`;
  if (vis === 'metodo') corpo = `<div class="optgrid" style="grid-template-columns:1fr 1fr">${[['pix','Pix a cada mês','qr-code'],['cartao',`Cartão pelo link (+ ${brl(S.regras.taxaCartao ?? TAXA_CARTAO)})`,'credit-card']].map(([k,l,i]) => `<button class="opt ${m.metodo===k?'on':''}" data-act="opt" data-grp="fMet" data-v="${k}">${ic(i)}${l}</button>`).join('')}</div><input type="hidden" id="fMet" value="${m.metodo === 'pixauto' ? 'pix' : m.metodo}"><p class="small muted">Pix não tem taxa. No cartão de crédito ou débito, o Espaço cobra ${brl(S.regras.taxaCartao ?? TAXA_CARTAO)} a mais (a taxa da maquininha).</p><div class="sheet-foot"><button class="btn sec" data-act="maisFin" data-v="${matId}" data-x="menu">Voltar</button><button class="btn pri" data-act="salvarMetodo" data-v="${matId}">Salvar</button></div>`;
  if (vis === 'pausar') corpo = m.status === 'pausado' ? `<p>Ao retomar, a próxima cobrança volta no dia ${m.venc}.</p><div class="sheet-foot"><button class="btn sec" data-act="maisFin" data-v="${matId}" data-x="menu">Voltar</button><button class="btn pri" data-act="retomar" data-v="${matId}">Retomar plano</button></div>`
    : `<div class="optgrid">${[['15','15 dias'],['30','30 dias'],['60','60 dias']].map(([k,l],i) => `<button class="opt ${i===1?'on':''}" data-act="opt" data-grp="fPausa" data-v="${k}">${l}</button>`).join('')}</div><input type="hidden" id="fPausa" value="30"><div class="field"><label for="fMotP">Motivo (opcional)</label><input class="inp" id="fMotP" placeholder="Ex.: viagem"></div><p class="small muted">Durante a pausa não há cobrança. A instrutora fica sabendo e sua vaga fica guardada.</p><div class="sheet-foot"><button class="btn sec" data-act="maisFin" data-v="${matId}" data-x="menu">Voltar</button><button class="btn pri" data-act="pausar" data-v="${matId}">Pausar plano</button></div>`;
  if (vis === 'cancelar'){ const dias = diasEntre(pd(m.inicio || alunoPor(S, UI.who.aluno).desde), HOJE);
    corpo = `<p>${dias <= 7 ? `Você entrou há ${dias} ${dias===1?'dia':'dias'}: dentro dos 7 dias do direito de arrependimento, o valor pago volta inteiro.` : 'As cobranças futuras param na hora. O mês já pago continua valendo até o fim.'}</p><p class="small muted">Prefere só dar um tempo? Dá para pausar até 60 dias sem perder a vaga.</p><div class="sheet-foot"><button class="btn sec" data-act="maisFin" data-v="${matId}" data-x="pausar">Pausar em vez disso</button><button class="btn pri" data-act="cancelarPlano" data-v="${matId}">Cancelar plano</button></div>`; }
  if (vis === 'alterar') corpo = m.plano ? `<div class="list">${['1x','2x','3x','4x'].map(k => { const dif = S.regras.planos[k] - S.regras.planos[m.plano]; return `<button class="li tap opt ${m.plano===k?'on':''}" style="width:100%;margin-bottom:8px" data-act="opt" data-grp="fPlano" data-v="${k}"><div class="main-c"><span class="t">${PLANOS_YOGA[k].nome}</span><span class="s">${m.plano===k?'seu plano atual':dif>0?`+${brl(dif)} por mês`:`${brl(dif)} por mês`}</span></div><b class="num">${brl(S.regras.planos[k])}</b></button>`; }).join('')}</div><input type="hidden" id="fPlano" value="${m.plano}"><p class="small muted">A mudança vale a partir da próxima cobrança. Os novos horários você combina com a recepção.</p><div class="sheet-foot"><button class="btn sec" data-act="maisFin" data-v="${matId}" data-x="menu">Voltar</button><button class="btn pri" data-act="alterarPlano" data-v="${matId}">Confirmar</button></div>`
    : `<p>Para mudar este plano, fale com a recepção do Espaço.</p>`;
  abrirFolha(`${folhaCab({menu:'Mais opções', metodo:'Forma de pagamento', pausar:m.status==='pausado'?'Retomar plano':'Pausar plano', alterar:'Alterar plano', cancelar:'Cancelar plano'}[vis], nomePlano(m))}<div class="stack">${corpo}</div>`);
}
