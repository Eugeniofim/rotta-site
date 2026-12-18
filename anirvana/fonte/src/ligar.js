/* ============================================================
   v32 — LIGAR O QUE FALTAVA
   1) WhatsApp de um toque. O app não manda WhatsApp sozinho (só a API paga da Meta faria isso):
      ele monta a mensagem de cada pessoa e abre o WhatsApp de quem está mexendo. Um toque por pessoa,
      e o app risca quem já recebeu.
   2) Pedidos de verdade: aula experimental, próxima turma de formação e os pedidos da LGPD
      chegam na administração (sino + aviso no celular dela).
   3) Reposição: vira um "Vou" na aula escolhida (a professora vê na chamada e recebe o aviso).
   4) "Enviar teste para mim": sai um aviso de verdade para o celular da administração.
   ============================================================ */
function zapNum(tel){
  let d = String(tel || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = d.slice(1);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return d.length === 12 || d.length === 13 ? d : '';
}
function zapLink(tel, txt){ const n = zapNum(tel); return n ? `https://wa.me/${n}?text=${encodeURIComponent(txt)}` : ''; }
function telAluno(a){ return a ? (a.tel || a.respTel || '') : ''; }
/* aceitou WhatsApp? quem nunca respondeu conta como sim (o celular da ficha é o WhatsApp); quem tirou em "Seus dados" fica de fora */
function zapAceita(a){ const c = (S.consent || {})[a.id]; return !c || c.whatsapp !== false; }
function zapPreencher(modelo, v){ return String(modelo || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m)); }
function primeiroNome(n){ return String(n || '').trim().split(/\s+/)[0] || ''; }
function atvCurto(k){ return ATIV[k] ? ATIV[k].curto.toLowerCase() : ''; }

/* o que as regras com WhatsApp mandariam hoje (as mesmas contas do carteiro) */
function whatsHoje(){
  const out = [], R = id => regraAviso(id), quer = r => r.ativo && (r.canais || []).includes('whatsapp');
  const ativos = S.alunos.filter(a => !saiu(a)), matsAt = a => (a.mats || []).filter(m => (m.status || 'ativo') === 'ativo');
  const add = (r, a, txt, extra = '') => { if (!a || !zapAceita(a)) return; out.push({pid:`${r.id}:${a.id}${extra}`, nome:a.nome, tel:telAluno(a), txt, regra:r.id, grupo:r.nome}); };
  let r = R('aniver');
  if (quer(r)) ativos.filter(a => a.nasc && a.nasc.slice(5) === HOJE_ISO.slice(5) && (!r.fora.length || matsAt(a).some(m => !r.fora.includes(m.atv))))
    .forEach(a => add(r, a, zapPreencher(r.modelo, {nome:primeiroNome(a.nome)})));
  for (const [id, sinal] of [['vence', 1], ['atraso', -1]]){
    r = R(id); if (!quer(r)) continue;
    const alvo = addD(HOJE, sinal * (+(r.q || {}).d || 0)), mes = iso(alvo).slice(0, 7);
    ativos.forEach(a => matsAt(a).forEach(m => {
      if (ehPlataforma(m.plano) || r.fora.includes(m.atv) || Math.min(+m.venc || 10, 28) !== alvo.getDate()) return;
      if (S.pagamentos.some(p => p.mat === m.id && cobre(p, mes))) return;
      if ((S.avisosPag || []).some(x => x.mat === m.id && x.mes === mes && x.estado === 'aguardando')) return;   /* avisou que pagou: não cobra */
      const vm = +valorMat(S, m) || 0, mod = vm > 0 ? r.modelo : String(r.modelo).replace(/\s*\(\{valor\}\)/g, '').replace(/\s*\{valor\}/g, '');   /* sem valor na ficha: não manda "R$ NaN" */
      add(r, a, zapPreencher(mod, {nome:primeiroNome(a.nome), atividade:atvCurto(m.atv), valor:brl(vm), vencimento:dataBR(iso(alvo)), mes:nomeMes(mes).toLowerCase()}), ':' + m.id);
    }));
  }
  r = R('saudade');
  if (quer(r)) ativos.forEach(a => { const f = freqStatus(S, a); if (f.dias !== (+(r.q || {}).d || 8)) return; const m = matsAt(a).find(m => !r.fora.includes(m.atv)); if (m) add(r, a, zapPreencher(r.modelo, {nome:primeiroNome(a.nome), atividade:atvCurto(m.atv)})); });
  r = R('feriado');
  if (quer(r)){
    const di = iso(addD(HOJE, +(r.q || {}).d || 0)), f = semAula(di);
    if (f) ativos.forEach(a => {
      const ts = matsAt(a).flatMap(turmasDaMat).map(id => TURMA[id]).filter(t => t && !r.fora.includes(t.atv) && t.dia === pd(di).getDay());
      if (ts.length) add(r, a, zapPreencher(r.modelo, {nome:primeiroNome(a.nome), data:dataBR(di), feriado:f.nome, atividade:[...new Set(ts.map(t => atvCurto(t.atv)))].join(' e ')}), ':' + di);
    });
  }
  r = R('evento');
  if (quer(r)){ const di = iso(addD(HOJE, +(r.q || {}).d || 0)); (S.eventos || []).filter(e => e.data === di).forEach(e => inscritosEv(e).forEach(i => add(r, pessoaEv(i.a), zapPreencher(r.modelo, {nome:primeiroNome((pessoaEv(i.a) || {}).nome), evento:e.nome, horaEv:e.h || ''}), ':' + e.id))); }   /* v34: com a equipe que confirmou */
  r = R('recibo');
  if (quer(r)) S.pagamentos.filter(p => p.a && !p.avulsa && p.d === HOJE_ISO).forEach(p => {
    const a = alunoPor(S, p.a); if (!a) return;
    const atv = (a.mats || []).find(m => m.id === p.mat)?.atv; if (atv && r.fora.includes(atv)) return;
    add(r, a, zapPreencher(r.modelo, {nome:primeiroNome(a.nome), valor:brl(+p.valor || 0), atividade:atvCurto(atv)}), ':' + p.id);
  });
  return out;
}

/* lista de quem recebe por WhatsApp: um aviso escrito, um evento divulgado ou os automáticos de hoje */
function zapLista(fonte){
  const [tipo, id] = String(fonte).split(':');
  if (tipo === 'hoje') return {titulo:'WhatsApp de hoje', itens:whatsHoje()};
  if (tipo === 'livre'){
    const v = (S.avisosLivres || []).find(x => x.id === id); if (!v) return null;
    const al = ((v.alvos || {}).alunos || []).map(aid => alunoPor(S, aid)).filter(a => a && zapAceita(a));
    const eq = ((v.alvos || {}).equipe || []).map(pid => PESSOA[pid]).filter(Boolean);
    const msg = n => `${v.titulo ? `*${v.titulo}*\n` : ''}${String(v.texto || '').replace(/\{nome\}/g, n)}`;
    return {titulo:`WhatsApp · ${v.titulo || 'Aviso do Espaço'}`, itens:[...al.map(a => ({pid:a.id, nome:a.nome, tel:telAluno(a), txt:msg(primeiroNome(a.nome))})), ...eq.map(p => ({pid:'i:' + p.id, nome:p.nome, tel:p.tel, txt:msg(primeiroNome(p.nome))}))]};
  }
  if (tipo === 'ev'){
    const e = (S.eventos || []).find(x => x.id === id); if (!e) return null;
    const A = alcance(e.alvo || 'todos', ['whatsapp']), al = A.al.filter(zapAceita), msg = e.msg || textoEvento(e);
    return {titulo:`WhatsApp · ${e.nome}`, itens:[...al.map(a => ({pid:a.id, nome:a.nome, tel:telAluno(a), txt:`Oi, ${primeiroNome(a.nome)}! ${msg}`})), ...A.eq.map(p => ({pid:'i:' + p.id, nome:p.nome, tel:p.tel, txt:`Oi, ${primeiroNome(p.nome)}! ${msg}`}))]};   /* v34: equipe quando o grupo inclui */
  }
  return null;
}
function zapChave(fonte){ return String(fonte) === 'hoje' ? 'hoje:' + HOJE_ISO : String(fonte); }
function zapContagem(fonte){
  const L = zapLista(fonte); if (!L) return {feitos:0, total:0};
  const F = S.zapFeitos || {}, k = zapChave(fonte), com = L.itens.filter(x => zapNum(x.tel));
  return {feitos:com.filter(x => F[k + '|' + x.pid]).length, total:com.length};
}
function folhaZap(fonte){
  const L = zapLista(fonte); if (!L){ avisar('Não achei esse envio', 'circle-alert'); return; }
  const F = S.zapFeitos || {}, k = zapChave(fonte), com = L.itens.filter(x => zapNum(x.tel)), sem = L.itens.filter(x => !zapNum(x.tel));
  const pulou = x => String(F[k + '|' + x.pid] || '').endsWith('|pulado');   /* v34: tirado da lista ("não precisa") */
  const pulados = com.filter(pulou), feitos = com.filter(x => F[k + '|' + x.pid] && !pulou(x)).length, conta = com.length - pulados.length;
  let grupo = '';
  const linhas = com.filter(x => !pulou(x)).map(x => {
    const kk = k + '|' + x.pid, ok = !!F[kk];
    const cab = x.grupo && x.grupo !== grupo ? `<div class="eyebrow" style="margin:10px 0 2px">${escapeH(grupo = x.grupo)}</div>` : '';
    return `${cab}<div class="li zap-li"><span class="ico-b" ${ok ? 'style="background:var(--ok-bg);color:var(--ok)"' : ''}>${ic(ok ? 'check' : 'phone')}</span><div class="main-c"><span class="t">${escapeH(x.nome)}</span><span class="s">${escapeH(x.txt.slice(0, 110))}${x.txt.length > 110 ? '…' : ''}</span></div><a class="btn ${ok ? 'ghost' : 'sol'} sm" href="${escapeH(zapLink(x.tel, x.txt))}" target="_blank" rel="noopener" data-act="zapMandar" data-v="${escapeH(kk)}" data-f="${escapeH(fonte)}">${ok ? 'De novo' : 'Mandar'}</a>${ok ? '' : `<button class="iconbtn" data-act="zapPular" data-v="${escapeH(kk)}" data-f="${escapeH(fonte)}" aria-label="Não precisa mandar para ${escapeH(primeiroNome(x.nome))}" title="Não precisa mandar">${ic('x')}</button>`}</div>`;
  }).join('');
  abrirFolha(`${folhaCab(escapeH(L.titulo), conta ? `${feitos} de ${conta} já mandadas` : 'Ninguém para mandar agora')}
  <div class="stack">
    <p class="small muted">O WhatsApp não sai sozinho: toque em <b>Mandar</b>, o WhatsApp abre com a mensagem pronta, é só apertar enviar. Volte aqui para o próximo. O app risca quem já recebeu.</p>
    ${conta ? `<div class="list">${linhas}</div><p class="tiny muted">${ic('x','sm')} tira da lista quem não precisa receber (ex.: já pagou por fora, já avisou).</p>` : '<p class="muted">Nenhuma mensagem de WhatsApp para hoje.</p>'}
    ${pulados.length ? `<details><summary class="small muted" style="cursor:pointer">Tirados da lista (${pulados.length})</summary><div class="list">${pulados.map(x => `<div class="li"><div class="main-c"><span class="t">${escapeH(x.nome)}</span><span class="s">${escapeH(x.grupo || '')}</span></div><button class="btn ghost sm" data-act="zapVoltar" data-v="${escapeH(k + '|' + x.pid)}" data-f="${escapeH(fonte)}">${ic('undo-2','sm')}Voltar</button></div>`).join('')}</div></details>` : ''}
    ${sem.length ? `<p class="tiny muted">Sem celular na ficha: ${sem.map(x => escapeH(primeiroNome(x.nome))).join(', ')}.</p>` : ''}
    <div class="sheet-foot"><button class="btn sec" data-act="fechar">Fechar</button></div>
  </div>`, {wide:true});
}
function cardZapHoje(){
  const n = zapContagem('hoje'); if (!n.total) return '';
  const falta = n.total - n.feitos, grupos = {}; whatsHoje().filter(x => zapNum(x.tel)).forEach(x => { grupos[x.grupo] = (grupos[x.grupo] || 0) + 1; });
  return `<div class="card zap-hoje anim-in" style="border-top:4px solid var(--ok)"><div class="card-h"><div><h3>${ic('phone','sm')} WhatsApp de hoje</h3><span class="sub">${Object.entries(grupos).map(([g, q]) => `${escapeH(g)}: ${q}`).join(' · ')}</span></div>${falta ? `<span class="pill warn">${falta} para mandar</span>` : `<span class="pill ok">${ic('check')}Tudo mandado</span>`}</div>
    <p class="small muted">Mensagens prontas dos avisos automáticos que vão por WhatsApp. Um toque em cada nome abre o WhatsApp com o texto.</p>
    <div class="row wrap" style="margin-top:10px"><button class="btn ${falta ? 'sol' : 'sec'}" data-act="zapAbrir" data-v="hoje">${ic('send')}${falta ? `Mandar ${falta} ${falta === 1 ? 'mensagem' : 'mensagens'}` : 'Ver a lista'}</button></div></div>`;
}

/* ---------- pedidos dos alunos (antes o botão só dizia "pedido enviado") ---------- */
const PEDIDO_TIPO = {
  experimental:{t:'quer uma aula experimental', icon:'calendar-days'},
  formacao:{t:'quer saber da próxima turma de formação', icon:'graduation-cap'},
  'lgpd-copia':{t:'pediu uma cópia dos dados (LGPD)', icon:'copy'},
  'lgpd-apagar':{t:'pediu para apagar os dados (LGPD)', icon:'trash-2'},
};
function pedir(tipo, extra = {}){
  const aid = UI.who.aluno, a = alunoPor(S, aid); if (!a) return null;
  if (!Array.isArray(S.pedidos)) S.pedidos = [];
  const ja = S.pedidos.find(p => p.a === aid && p.tipo === tipo && p.estado === 'novo' && (p.atv || '') === (extra.atv || ''));
  if (ja){ Object.assign(ja, extra, {d:HOJE_ISO}); salvar(); return ja; }
  const p = {id:'pd' + novoId(), a:aid, tipo, d:HOJE_ISO, h:`${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}`, estado:'novo', ...extra};
  S.pedidos.push(p); salvar(); return p;
}
function pedidoTxt(p){
  const a = alunoPor(S, p.a), nome = a ? a.nome : 'Aluno', T = PEDIDO_TIPO[p.tipo] || {t:'fez um pedido', icon:'inbox'};
  const det = p.tipo === 'experimental' ? `${p.atv && ATIV[p.atv] ? ATIV[p.atv].curto : ''}${p.turma && TURMA[p.turma] ? ` · ${DIAS_L[TURMA[p.turma].dia]} ${TURMA[p.turma].h}` : p.dia ? ` · dia ${dataBR(p.dia)}` : ''}` : '';
  return {nome, a, t:`${nome} ${T.t}`, det, icon:T.icon};
}
function pedidosNovos(){ return (S.pedidos || []).filter(p => p.estado === 'novo'); }
function folhaPedido(id){
  const p = (S.pedidos || []).find(x => x.id === id); if (!p){ avisar('Esse pedido não existe mais', 'circle-alert'); return; }
  const X = pedidoTxt(p), a = X.a, nome1 = primeiroNome(X.nome);
  const resposta = {experimental:`Oi, ${nome1}! Recebemos seu pedido de aula experimental${p.atv && ATIV[p.atv] ? ' de ' + ATIV[p.atv].curto.toLowerCase() : ''}. Vamos combinar o dia?`,
    formacao:`Oi, ${nome1}! Vi que você quer saber da próxima turma de formação. Assim que abrir, te aviso por aqui!`,
    'lgpd-copia':`Oi, ${nome1}! Recebemos seu pedido de cópia dos seus dados. Vamos te mandar em breve.`,
    'lgpd-apagar':`Oi, ${nome1}! Recebemos seu pedido para apagar seus dados. Antes de apagar, queremos confirmar com você: pode ser?`}[p.tipo] || `Oi, ${nome1}!`;
  const link = a ? zapLink(telAluno(a), resposta) : '';
  abrirFolha(`${folhaCab(escapeH(X.t), `${dataBR(p.d)}${p.h ? ' às ' + p.h : ''}${X.det ? ' · ' + escapeH(X.det) : ''}`)}
  <div class="stack">
    ${p.tipo === 'lgpd-apagar' ? `<div class="alert warn"><span class="ib">${ic('circle-alert')}</span><div><div class="t">Confirme antes de apagar</div><div class="s">Fale com a pessoa. Para apagar de verdade: Escola → Alunos → abra o cadastro → Apagar.</div></div></div>` : ''}
    ${p.tipo === 'lgpd-copia' ? `<p class="small muted">A cópia sai em Mensalidades → Regras → Baixar backup (a planilha tem a ficha de cada aluno). Mande só a parte desta pessoa.</p>` : ''}
    ${link ? `<a class="btn sol" href="${escapeH(link)}" target="_blank" rel="noopener">${ic('phone')}Responder no WhatsApp</a>` : '<p class="small muted">Sem celular na ficha.</p>'}
    <div class="sheet-foot"><button class="btn sec" data-act="fechar">Depois</button><button class="btn pri" data-act="pedidoFeito" data-v="${p.id}">${ic('check')}Resolvido</button></div>
  </div>`);
}

/* ---------- reposição: marca "Vou" na próxima aula daquele horário ---------- */
function proxDaTurma(t){
  for (let i = 0; i < 21; i++){
    const di = iso(addD(HOJE, i)); if (pd(di).getDay() !== t.dia || semAula(di) || !vale(t, di) || aulaCancelada(S, `${di}_${t.id}`)) continue;
    if (i === 0){ const [h, m] = String(t.h).split(':').map(Number); if (h * 60 + m <= HOJE.getHours() * 60 + HOJE.getMinutes()) continue; }
    return di;
  }
  return null;
}
function repoMarcada(t, aid){ const di = proxDaTurma(t); return di && vouDe(S, `${di}_${t.id}`, aid) === true ? di : null; }

const ACT_V32 = {
  zapAbrir:(d) => folhaZap(d.v),
  zapMandar:(d, el) => {
    if (el && el.href) window.open(el.href, '_blank', 'noopener');
    const F = (S.zapFeitos = S.zapFeitos || {}), limite = iso(addD(HOJE, -60));
    Object.keys(F).forEach(k => { if (String(F[k]).slice(0, 10) < limite) delete F[k]; });   /* guarda só os últimos 60 dias */
    F[d.v] = `${HOJE_ISO}T${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}`;
    salvar(); setTimeout(() => { if ($('#sheet').classList.contains('on')) folhaZap(d.f); reRender(); }, 350);
  },
  verPedido:(d) => folhaPedido(d.v),
  pedidoFeito:(d) => { const p = (S.pedidos || []).find(x => x.id === d.v); if (p){ p.estado = 'feito'; p.feito = HOJE_ISO; salvar(); } fecharFolha(); reRender(); avisar('Pedido resolvido', 'check'); },
  expOk:(d) => {
    const turma = $('.opt.on[data-grp="expT"]')?.dataset.v || '', dia = $('#expD')?.value || '';
    pedir('experimental', {atv:d.v, ...(turma ? {turma} : {}), ...(dia ? {dia} : {})});
    fecharFolha(); reRender(); avisar(`Pedido enviado para a administração. Ela confirma a aula de ${ATIV[d.v].curto.toLowerCase()} pelo WhatsApp.`, 'calendar-days');
  },
  formacaoInteresse:() => { pedir('formacao'); reRender(); avisar('Pedido enviado. A administração te avisa quando abrir a próxima turma.', 'graduation-cap'); },
  lgpd:(d) => { pedir(d.v === 'copia' ? 'lgpd-copia' : 'lgpd-apagar'); reRender(); avisar(d.v === 'copia' ? 'Pedido enviado. A administração te manda a cópia dos seus dados.' : 'Pedido enviado. A administração confirma com você antes de apagar.', 'check'); },
  reposicao:(d) => {
    const t = TURMA[d.v], aid = UI.who.aluno; if (!t || !aid) return;
    const di = proxDaTurma(t); if (!di){ avisar('Esse horário não tem aula nas próximas semanas', 'circle-alert'); return; }
    if (!Array.isArray(S.vou)) S.vou = [];
    const sid = `${di}_${t.id}`, id = `${sid}~${aid}`, r = S.vou.find(y => y.id === id), em = new Date().toISOString();
    if (r){ r.vai = true; r.em = em; r.repo = true; } else S.vou.push({id, sid, d:di, turma:t.id, a:aid, vai:true, repo:true, em});
    salvar(); reRender();
    const prof = PESSOA[t.instr] ? PESSOA[t.instr].nome : 'a professora';
    avisar(`Reposição marcada: ${DIAS_L[t.dia].toLowerCase()} ${dataBR(di)} às ${t.h}. ${prof} vê no app dela.`, 'calendar-check');
  },
  semLinkCartao:() => {
    const l = zapLink(ESPACO.tel, 'Oi! Quero pagar a mensalidade no cartão. Pode me mandar o link?');
    avisar('O link do cartão ainda não foi cadastrado. Abrindo o WhatsApp do Espaço.', 'info');
    if (l) setTimeout(() => window.open(l, '_blank', 'noopener'), 600);
  },
  driveEnviar:() => { backupNoDrive().then(() => reRender()); },
  testeAviso:(d) => {
    const r = regraAviso(d.v), txt = preencher(r.modelo, S.alunos.find(a => !saiu(a)));
    fecharFolha();
    if (!VALENDO){ mostrarPush('Espaço Anirvana', txt); return; }
    (S.avisosLivres = S.avisosLivres || []).unshift({id:'al' + novoId(), d:HOJE_ISO, h:`${pad(HOJE.getHours())}:${pad(HOJE.getMinutes())}`, titulo:`Teste: ${r.nome}`, texto:txt, alvo:'adm', para:'Administração (teste)', canais:['push'], alcance:1, agendado:false, quando:'', adm:true, teste:true, alvos:{alunos:[], equipe:[]}});
    salvar(); setTimeout(reRender, 300);
    avisar('Teste enviado. Chega no seu celular em até 1 minuto (se os avisos estiverem ligados nele).', 'bell');
  },
  emailSemApp:() => { S.config = S.config || {}; S.config.emailSemApp = S.config.emailSemApp === false; salvar(); reRender(); avisar(S.config.emailSemApp ? 'Ligado: quem não tem o app recebe por e-mail' : 'Desligado: só recebe quem tem o app', 'mail'); },
};

/* e-mail para quem ainda não tem o app (o carteiro manda quando o push não tem aparelho) */
function cardEmailSemApp(){
  const on = (S.config || {}).emailSemApp !== false, vivos = S.alunos.filter(a => !saiu(a));
  const comEmail = vivos.filter(a => /\S+@\S+\.\S+/.test(a.email || '')).length, eq = EQUIPE.filter(p => /\S+@\S+\.\S+/.test(p.email || '')).length;
  return `<div class="card" style="border-top:4px solid var(--pri)"><div class="card-h"><div><h3>${ic('mail','sm')} Quem não tem o app recebe por e-mail</h3><span class="sub">Quando um aviso vai por push e a pessoa ainda não ligou os avisos no celular, o mesmo aviso sai por e-mail. Lembrete de aula e "Vou" não vão por e-mail.</span></div><button class="chip ${on ? 'on' : ''}" style="height:32px" data-act="emailSemApp" aria-pressed="${on}">${on ? 'Ligado' : 'Desligado'}</button></div>
    <p class="small muted">${comEmail} de ${vivos.length} alunos têm e-mail na ficha · ${eq} de ${EQUIPE.length} da equipe${eq < EQUIPE.length ? ' (ponha o e-mail no cadastro de cada professora)' : ''}.</p></div>`;
}

/* Início da administração: pedidos dos alunos que ainda não foram respondidos */
function cardPedidosAdmin(){
  const ps = pedidosNovos(); if (!ps.length) return '';
  return `<div class="card anim-in" style="border-top:4px solid var(--sol)"><div class="card-h"><div><h3>${ic('inbox','sm')} Pedidos dos alunos</h3><span class="sub">Aula experimental, formação e dados (LGPD)</span></div><span class="pill warn">${ps.length}</span></div>
    <div class="list">${ps.slice(0, 6).map(p => { const X = pedidoTxt(p); return `<div class="li tap" data-act="verPedido" data-v="${p.id}" role="button" tabindex="0"><span class="ico-b">${ic(X.icon)}</span><div class="main-c"><span class="t">${escapeH(X.t)}</span><span class="s">${dataBR(p.d)}${X.det ? ' · ' + escapeH(X.det) : ''}</span></div>${ic('chevron-right','sm')}</div>`; }).join('')}</div></div>`;
}
