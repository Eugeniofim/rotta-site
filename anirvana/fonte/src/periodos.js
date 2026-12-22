/* ============================================================
   AULAS ESPECIAIS E FÉRIAS
   Período com horário diferente (ex.: 21/12 a 03/01): as aulas normais
   da grade podem parar e entram as aulas do período. As aulas especiais
   são horários com data de começo e fim (desde / ate) ligados ao período.
   E: trazer PARTE da Agenda do Google (o .zip ou o .ics que o Google baixa).
   ============================================================ */

/* ---------- casas do Espaço (editáveis) ---------- */
function salasLista(extra){
  const l = (S.config && Array.isArray(S.config.salas) && S.config.salas.length ? S.config.salas : SALAS).slice();
  if (extra && !l.includes(extra)) l.push(extra);
  return l;
}
const SALA_PADRAO = {aquarela:'Casa Nutrir', violao:'Casa Luz', particular:'Casa Luz', gestantes:'Casa Luz'};
const salaPadrao = atv => { const l = salasLista(); return l.includes(SALA_PADRAO[atv]) ? SALA_PADRAO[atv] : l[0]; };
/* troca o nome da casa em todas as aulas (as de fábrica ficam no ajuste; as novas mudam direto) */
function renomearSalas(ren){
  if (!Object.keys(ren).length) return 0;
  let n = 0; S.turmaAjuste = S.turmaAjuste || {};
  BASE.turmasLista.forEach(t0 => { const aj = S.turmaAjuste[t0.id] || {}, atual = aj.sala || t0.sala; if (ren[atual] && ren[atual] !== atual){ S.turmaAjuste[t0.id] = {...aj, sala:ren[atual]}; n++; } });
  (S.turmasNovas || []).forEach(t => { if (ren[t.sala] && ren[t.sala] !== t.sala){ t.sala = ren[t.sala]; n++; } });
  if (S.config && Array.isArray(S.config.salas)) S.config.salas = [...new Set(S.config.salas.map(s => ren[s] || s))];
  return n;
}
/* a casa se escreve CasAmor (pedido da Dessa, 30/11): o que ficou como "Casamor" muda sozinho, uma vez */
function migrarCasas(){ const n = renomearSalas({Casamor:'CasAmor'}); if (n){ religarTurmas(); salvar(); } return n; }
function religarTurmas(){ ligarAtividades(); ligarEquipe(); }
function folhaCasas(){
  const l = salasLista(), uso = s => TURMAS.filter(t => t.sala === s).length;
  abrirFolha(`${folhaCab('Casas do Espaço', 'Mude o nome aqui e todas as aulas daquela casa mudam junto')}
  <form class="stack" id="fCasas">
    ${l.map(s => `<div class="row" style="gap:8px"><input class="inp" data-casa="${escapeH(s)}" value="${escapeH(s)}" maxlength="30" aria-label="Nome da casa ${escapeH(s)}"><span class="tiny muted" style="white-space:nowrap;min-width:52px">${uso(s)} ${uso(s) === 1 ? 'aula' : 'aulas'}</span>${uso(s) ? '' : `<button type="button" class="iconbtn sm" data-act="casaTirar" data-v="${escapeH(s)}" aria-label="Tirar ${escapeH(s)}">${ic('trash-2','sm')}</button>`}</div>`).join('')}
    <div class="field"><label for="casaNova">Casa nova</label><input class="inp" id="casaNova" maxlength="30" placeholder="Deixe vazio se não tiver"></div>
    <span class="help">Para juntar duas casas, dê a uma o nome da outra: as aulas vão todas para a que ficou.</span>
    <div class="sheet-foot"><button type="button" class="btn sec" data-act="fechar">Cancelar</button><button class="btn pri" type="submit">${ic('check')}Salvar</button></div>
  </form>`);
}
function gravarCasas(){
  const ren = {}, lista = [];
  $$('#fCasas [data-casa]').forEach(i => { const ant = i.dataset.casa, nv = i.value.trim() || ant; if (nv !== ant) ren[ant] = nv; if (!lista.includes(nv)) lista.push(nv); });
  const nova = ($('#casaNova')?.value || '').trim(); if (nova && !lista.includes(nova)) lista.push(nova);
  S.config = S.config || {}; S.config.salas = lista;
  const n = renomearSalas(ren);
  religarTurmas(); salvar(); fecharFolha(); reRender();
  avisar(n ? `Casas salvas · ${n} ${n === 1 ? 'aula mudou' : 'aulas mudaram'} de nome de casa` : 'Casas salvas', 'check');
}

/* ---------- quando um horário vale ---------- */
function pausadaNoPeriodo(t, di){
  if (t.periodo) return false;
  return (Array.isArray(S.periodos) ? S.periodos : []).some(p => p.de <= di && di <= p.ate && (p.para === 'todas' || (Array.isArray(p.para) && p.para.includes(t.id))));
}
/* o horário acontece nesse dia? (começou, não acabou e não está parado por um período especial) */
const vale = (t, di) => !(t.desde && t.desde > di) && !(t.ate && t.ate < di) && !pausadaNoPeriodo(t, di);

/* ---------- períodos ---------- */
const periodosLista = () => (Array.isArray(S.periodos) ? S.periodos : []).slice().sort((a, b) => a.de < b.de ? -1 : 1);
const especiaisDo = pid => TURMAS.filter(t => t.periodo === pid).sort((a, b) => (a.desde || '').localeCompare(b.desde || '') || a.dia - b.dia || a.h.localeCompare(b.h));
/* v37: aula de uma pessoa só (particular, aquarela, violão, ou ligada a um aluno): só a própria pessoa vê, como na grade normal.
   A Agenda do Google traz o nome no título e não liga o aluno: sem aluno ligado, nenhum aluno vê (administração e quem dá continuam vendo). */
const atvIndividual = k => !ATIV[k] || !!ATIV[k].combinar || ATIV[k].turma === false || ATIV[k].vis === 'escolhido';
const aulaIndividual = t => !!t && (!!t.aluno || atvIndividual(t.atv));
const alunoVeAula = (t, a) => !aulaIndividual(t) || (!!a && (t.aluno === a.id || (a.mats || []).some(m => turmasDaMat(m).includes(t.id))));
const especiaisDoAluno = (pid, a) => especiaisDo(pid).filter(t => alunoVeAula(t, a));
/* v37: pelo título da aula ("Aquarela Fulana"), quem parece ser o aluno. Só sugere; a administração confirma. */
function sugerirAlunoAula(t){
  if (!t || t.aluno || !t.nome) return null;
  const pal = new Set(semAcentoAg(t.nome).split(/[^a-z0-9]+/).filter(w => w.length > 2));
  const nota = a => { const ws = semAcentoAg(a.nome).split(/[^a-z0-9]+/).filter(w => w.length > 2); if (!ws.length || !pal.has(ws[0])) return 0; return ws.filter(w => pal.has(w)).length * 10 + (a.mats.some(m => m.atv === t.atv) ? 5 : 0); };
  const cands = S.alunos.filter(a => !saiu(a)).map(a => ({a, n:nota(a)})).filter(x => x.n > 0).sort((x, y) => y.n - x.n);
  return cands.length && (cands.length === 1 || cands[0].n > cands[1].n) ? cands[0].a : null;
}
const textoPara = p => p.para === 'todas' ? 'as aulas normais param' : Array.isArray(p.para) && p.para.length ? `${p.para.length} ${p.para.length === 1 ? 'aula normal para' : 'aulas normais param'}` : 'as aulas normais continuam';
const todaDia = d => `${[0, 6].includes(d) ? 'todo' : 'toda'} ${DIAS_L[d].toLowerCase()}`;
function quandoEspecial(t){ return t.desde && t.desde === t.ate ? `${DIAS[pd(t.desde).getDay()]} ${dataBR(t.desde)}` : `${todaDia(t.dia)}${t.desde ? ` de ${dataBR(t.desde)}` : ''}${t.ate ? ` a ${dataBR(t.ate)}` : ''}`; }
/* v37: na lista do período, a aula de uma pessoa só mostra de quem é (ou sugere pelo nome e a administração liga) */
function linhaAlunoEsp(t){
  if (!aulaIndividual(t)) return '';
  if (t.aluno) return `<span class="s">${ic('user-round-check','sm')} Só ${escapeH((alunoPor(S, t.aluno) || {nome:'o aluno ligado'}).nome)} vê esta aula</span>`;
  const sug = sugerirAlunoAula(t);
  return `<span class="s" style="color:var(--warn)">${ic('eye-off','sm')} Nenhum aluno vê (sem aluno ligado)${sug ? ` · parece ser <b>${escapeH(sug.nome)}</b> <button class="btn sec sm" style="margin-left:4px" data-act="ligarAlunoEsp" data-v="${t.id}" data-x="${sug.id}">${ic('link','sm')}Ligar</button>` : ''}</span>`;
}
function vPeriodos(){
  const todos = periodosLista(), ps = todos.filter(p => p.ate >= HOJE_ISO), passados = todos.length - ps.length;
  return `<div class="card"><div class="card-h"><div><h3>Aulas especiais e férias</h3><span class="sub">Semanas com horário diferente: a grade normal pode parar e entram as aulas do período</span></div><button class="btn sec sm" data-act="periodo" data-v="">${ic('plus','sm')}Período especial</button></div>
    ${ps.length ? ps.map(p => { const es = especiaisDo(p.id); return `<div class="periodo">
      <div class="periodo-h"><div style="min-width:0;flex:1"><b>${escapeH(p.nome)}</b><div class="small muted">${dataBR(p.de)} a ${dataBR(p.ate)} · ${textoPara(p)}</div></div>
        <button class="iconbtn sm" data-act="periodo" data-v="${p.id}" aria-label="Editar o período ${escapeH(p.nome)}">${ic('pencil','sm')}</button></div>
      <div class="list">${es.map(t => `<div class="li"><span class="ico-b" style="color:${(ATIV[t.atv] || {}).hex || 'var(--pri)'}">${ic((ATIV[t.atv] || {}).icon || 'calendar-days')}</span><div class="main-c"><span class="t">${escapeH(nomeTurma(t))} · ${t.h}</span><span class="s">${quandoEspecial(t)} · ${escapeH((PESSOA[t.instr] || {nome:'—'}).nome)} · ${escapeH(t.sala || '')}</span>${linhaAlunoEsp(t)}</div><button class="iconbtn sm" data-act="especial" data-v="${t.id}" data-x="${p.id}" aria-label="Editar ${escapeH(nomeTurma(t))}">${ic('pencil','sm')}</button></div>`).join('') || '<p class="small muted">Nenhuma aula especial ainda.</p>'}</div>
      <div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sec sm" data-act="especial" data-v="" data-x="${p.id}">${ic('plus','sm')}Aula especial</button><button class="btn ghost sm" data-act="agendaGoogle" data-v="${p.id}">${ic('calendar-days','sm')}Trazer da Agenda do Google</button></div>
    </div>`; }).join('') : '<p class="small muted">Nenhum período marcado. Ex.: férias de 21/12 a 03/01, com aulas diferentes.</p>'}
    ${passados ? `<p class="tiny muted" style="margin-top:8px">${passados} ${passados === 1 ? 'período já passou' : 'períodos já passaram'}. O histórico fica.</p>` : ''}
  </div>`;
}
function folhaPeriodo(id){
  const p = id ? (S.periodos || []).find(x => x.id === id) : null;
  const para = p ? p.para : 'todas', normais = TURMAS.filter(t => !t.periodo && !t.aluno).sort((a, b) => a.dia - b.dia || a.h.localeCompare(b.h));
  const modo = para === 'todas' ? 'todas' : Array.isArray(para) && para.length ? 'algumas' : 'nenhuma';
  abrirFolha(`${folhaCab(p ? 'Editar período' : 'Período especial', 'Férias, recesso ou semanas com horário diferente')}
  <form class="stack" id="fPeriodo" data-id="${p ? p.id : ''}">
    <div class="field"><label for="peNome">Nome</label><input class="inp" id="peNome" maxlength="40" required value="${escapeH(p ? p.nome : 'Férias de verão')}"></div>
    <div class="grid g2"><div class="field"><label for="peDe">De</label><input class="inp" type="date" id="peDe" required value="${p ? p.de : ''}"></div><div class="field"><label for="peAte">Até</label><input class="inp" type="date" id="peAte" required value="${p ? p.ate : ''}"></div></div>
    <div class="field"><label>E as aulas normais da grade?</label><div class="optgrid">${[['todas','Param todas'],['algumas','Param algumas'],['nenhuma','Continuam']].map(([k, l]) => `<button type="button" class="opt ${modo === k ? 'on' : ''}" data-act="opt" data-grp="peModo" data-v="${k}"><span>${l}</span></button>`).join('')}</div><input type="hidden" id="peModo" value="${modo}"></div>
    <div class="field" id="peAlgumas" ${modo === 'algumas' ? '' : 'hidden'}><label>Quais param</label><div class="optgrid">${normais.map(t => `<button type="button" class="opt ${Array.isArray(para) && para.includes(t.id) ? 'on' : ''}" data-act="optMulti" data-grp="pePara" data-v="${t.id}"><span>${DIAS[t.dia]} ${t.h}<br><span class="tiny muted">${escapeH(nomeTurma(t))}</span></span></button>`).join('')}</div><input type="hidden" id="pePara" value="${Array.isArray(para) ? para.join(',') : ''}"></div>
    <span class="help">Depois de salvar, ponha as aulas do período em "Aula especial" ou traga da Agenda do Google. Alunos e instrutores veem o que vale em cada dia.</span>
    <div class="sheet-foot">${p ? `<button type="button" class="btn ghost" data-act="periodoDel" data-v="${p.id}">${ic('trash-2','sm')}Apagar</button>` : `<button type="button" class="btn sec" data-act="fechar">Cancelar</button>`}<button class="btn pri" type="submit">${ic('check')}Salvar</button></div>
  </form>`);
}
function gravarPeriodo(f){
  const nome = $('#peNome').value.trim() || 'Período especial', de = $('#peDe').value, ate = $('#peAte').value, modo = $('#peModo').value;
  if (!de || !ate){ avisar('Escolha as duas datas', 'circle-alert'); return; }
  if (ate < de){ avisar('A data final vem antes da inicial', 'circle-alert'); return; }
  const para = modo === 'todas' ? 'todas' : modo === 'algumas' ? $('#pePara').value.split(',').filter(Boolean) : [];
  if (modo === 'algumas' && !para.length){ avisar('Marque quais aulas param', 'circle-alert'); return; }
  S.periodos = S.periodos || [];
  let p = f.dataset.id && S.periodos.find(x => x.id === f.dataset.id);
  if (p){
    const antes = {de:p.de, ate:p.ate}; Object.assign(p, {nome, de, ate, para});
    /* as aulas "toda semana no período" acompanham as datas novas */
    (S.turmasNovas || []).filter(t => t.periodo === p.id && t.desde === antes.de && t.ate === antes.ate && t.desde !== t.ate).forEach(t => { t.desde = de; t.ate = ate; });
  } else { p = {id:'pe' + novoId(), nome, de, ate, para}; S.periodos.push(p); }
  religarTurmas(); salvar(); fecharFolha(); reRender(); avisar(`${nome}: ${dataBR(de)} a ${dataBR(ate)}`, 'calendar-days');
}
function apagarPeriodo(pid){
  const p = (S.periodos || []).find(x => x.id === pid); if (!p) return;
  const ids = (S.turmasNovas || []).filter(t => t.periodo === pid).map(t => t.id);
  S.turmasFora = [...new Set([...(S.turmasFora || []), ...ids])];
  S.periodos = S.periodos.filter(x => x.id !== pid);
  religarTurmas(); salvar(); fecharFolha(); reRender(); avisar(`${p.nome} apagado · a grade normal volta a valer nessas datas`, 'calendar-x');
}

/* ---------- aula especial ---------- */
function folhaAulaEspecial(id, pid){
  const t = id ? TURMA[id] : null, p = (S.periodos || []).find(x => x.id === (t ? t.periodo : pid)); if (!p) return;
  const atv0 = t ? t.atv : (ATIV.yoga ? 'yoga' : Object.keys(ATIV)[0]), umDia = !!(t && t.desde === t.ate);
  const salas = salasLista(t && t.sala), sala0 = t ? t.sala : salaPadrao(atv0), quem = EQUIPE.filter(x => x.ativo !== false);
  abrirFolha(`${folhaCab(t ? 'Editar aula especial' : 'Aula especial', `${escapeH(p.nome)} · ${dataBR(p.de)} a ${dataBR(p.ate)}`)}
  <form class="stack" id="fEspecial" data-id="${t ? t.id : ''}" data-p="${p.id}">
    <div class="field"><label>Atividade</label><div class="optgrid">${Object.entries(ATIV).map(([k, a]) => `<button type="button" class="opt ${k === atv0 ? 'on' : ''}" data-act="opt" data-grp="esAtv" data-v="${k}">${ic(a.icon)}<span>${escapeH(a.curto)}</span></button>`).join('')}</div><input type="hidden" id="esAtv" value="${atv0}"></div>
    <div class="field"><label for="esNome">Nome <span class="muted">(ex.: Yoga de férias)</span></label><input class="inp" id="esNome" maxlength="40" value="${t && t.nome ? escapeH(t.nome) : ''}"></div>
    <div class="field"><label>Quando</label><div class="optgrid">${[['semana','Toda semana no período'],['dia','Só num dia']].map(([k, l]) => `<button type="button" class="opt ${(umDia ? 'dia' : 'semana') === k ? 'on' : ''}" data-act="opt" data-grp="esQuando" data-v="${k}"><span>${l}</span></button>`).join('')}</div><input type="hidden" id="esQuando" value="${umDia ? 'dia' : 'semana'}"></div>
    <div class="grid g2">
      <div class="field" id="esDiaF" ${umDia ? 'hidden' : ''}><label for="esDia">Dia da semana</label><select class="inp" id="esDia">${[1,2,3,4,5,6,0].map(d => `<option value="${d}" ${t && t.dia === d ? 'selected' : ''}>${DIAS_L[d]}</option>`).join('')}</select></div>
      <div class="field" id="esDataF" ${umDia ? '' : 'hidden'}><label for="esData">Data</label><input class="inp" type="date" id="esData" min="${p.de}" max="${p.ate}" value="${t && umDia ? t.desde : p.de}"></div>
      <div class="field"><label for="esHora">Hora</label><input class="inp" type="time" id="esHora" value="${t ? t.h : '08:00'}" required></div>
    </div>
    <div class="field"><label>Casa</label><div class="optgrid">${salas.map(s => `<button type="button" class="opt ${sala0 === s ? 'on' : ''}" data-act="opt" data-grp="esSala" data-v="${escapeH(s)}"><span>${escapeH(s)}</span></button>`).join('')}</div><input type="hidden" id="esSala" value="${escapeH(sala0 || '')}"></div>
    <div class="field"><label for="esAluno">Aluno <span class="muted">(só para aula de uma pessoa só)</span></label><select class="inp" id="esAluno"><option value="">Ninguém · aula para a turma</option>${S.alunos.filter(a => !saiu(a) || (t && t.aluno === a.id)).slice().sort((x, y) => x.nome.localeCompare(y.nome)).map(a => `<option value="${a.id}" ${t && t.aluno === a.id ? 'selected' : ''}>${escapeH(a.nome)}</option>`).join('')}</select>
      <span class="help">Com aluno escolhido, só ele (e quem dá) vê a aula. Particular, aquarela e violão sem aluno ficam escondidas dos alunos.${(s => s ? ` Pelo nome, parece ser <b>${escapeH(s.nome)}</b>.` : '')(t && sugerirAlunoAula(t))}</span></div>
    <div class="field"><label for="esInstr">Quem dá</label><select class="inp" id="esInstr">${quem.map(x => `<option value="${x.id}" ${(t ? t.instr : (quem.find(q => q.atvs.includes(atv0)) || {}).id) === x.id ? 'selected' : ''}>${escapeH(x.nome)}</option>`).join('')}</select></div>
    <div class="sheet-foot">${t ? `<button type="button" class="btn ghost" data-act="especialDel" data-v="${t.id}">${ic('trash-2','sm')}Tirar</button>` : `<button type="button" class="btn sec" data-act="fechar">Cancelar</button>`}<button class="btn pri" type="submit">${ic('check')}Salvar</button></div>
  </form>`);
}
function gravarEspecial(f){
  const p = (S.periodos || []).find(x => x.id === f.dataset.p); if (!p) return;
  const atv = $('#esAtv').value, nome = $('#esNome').value.trim(), h = $('#esHora').value, sala = $('#esSala').value || salaPadrao(atv), instr = $('#esInstr').value, quando = $('#esQuando').value;
  if (!/^\d{2}:\d{2}$/.test(h)){ $('#esHora').focus(); avisar('Escolha a hora', 'circle-alert'); return; }
  if (!instr){ avisar('Escolha quem dá a aula', 'circle-alert'); return; }
  let dia, desde, ate;
  if (quando === 'dia'){ const d = $('#esData').value; if (!d || d < p.de || d > p.ate){ avisar(`Escolha um dia entre ${dataBR(p.de)} e ${dataBR(p.ate)}`, 'circle-alert'); return; } dia = pd(d).getDay(); desde = ate = d; }
  else { dia = +$('#esDia').value; desde = p.de; ate = p.ate; }
  S.turmasNovas = S.turmasNovas || [];
  const dados = {atv, dia, h, sala, instr, desde, ate, periodo:p.id, nome: nome || undefined}, aluno = ($('#esAluno') || {}).value || '';
  const t = f.dataset.id && S.turmasNovas.find(x => x.id === f.dataset.id);
  if (t) Object.assign(t, dados); else S.turmasNovas.push({id:`esp-${novoId()}`, ...dados});
  const tt = t || S.turmasNovas[S.turmasNovas.length - 1]; if (aluno) tt.aluno = aluno; else delete tt.aluno;   /* v37: aula de uma pessoa só */
  const pe = PESSOA[instr]; if (pe && !pe.atvs.includes(atv)) pe.atvs = [...pe.atvs, atv];
  religarTurmas(); salvar(); fecharFolha(); reRender();
  avisar(`${nome || ATIV[atv].curto} · ${quando === 'dia' ? dataBR(desde) : todaDia(dia)} ${h}`, 'calendar-days');
}
function tirarEspecial(id){
  const t = TURMA[id]; if (!t) return;
  S.turmasFora = [...new Set([...(S.turmasFora || []), id])];
  religarTurmas(); salvar(); fecharFolha(); reRender(); avisar('Aula especial tirada', 'calendar-x');
}

/* ---------- trazer da Agenda do Google ---------- */
async function abrirZip(buf){
  const u8 = new Uint8Array(buf), dv = new DataView(buf), dec = new TextDecoder();
  let fim = -1; for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50){ fim = i; break; }
  if (fim < 0) throw new Error('Esse .zip não abriu. Tente escolher o arquivo .ics de dentro dele.');
  const arqs = {}; let p = dv.getUint32(fim + 16, true);
  for (let k = 0, tot = dv.getUint16(fim + 10, true); k < tot; k++){
    const metodo = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    arqs[dec.decode(u8.subarray(p + 46, p + 46 + nl))] = {metodo, tam, off}; p += 46 + nl + xl + cl;
  }
  const abrir = async nome => {
    const a = arqs[nome]; if (!a) return '';
    const ini = a.off + 30 + dv.getUint16(a.off + 26, true) + dv.getUint16(a.off + 28, true), dados = u8.subarray(ini, ini + a.tam);
    if (a.metodo === 0) return dec.decode(dados);
    return await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  return {nomes:Object.keys(arqs), abrir};
}
/* .ics → aulas com hora, entre duas datas (repetições semanais e diárias abertas; exceções e cancelamentos respeitados) */
function expandirIcs(txt, de, ate){
  const linhas = String(txt || '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/), evs = []; let cur = null;
  for (const l of linhas){
    if (l === 'BEGIN:VEVENT'){ cur = {}; continue; }
    if (l === 'END:VEVENT'){ if (cur) evs.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = l.indexOf(':'); if (i < 0) continue;
    const [nome, ...params] = l.slice(0, i).split(';'), val = l.slice(i + 1);
    const pr = Object.fromEntries(params.map(x => { const k = x.indexOf('='); return [x.slice(0, k), x.slice(k + 1)]; }));
    if (nome === 'EXDATE') (cur.EXDATE = cur.EXDATE || []).push(...val.split(',').map(v => ({v, pr})));
    else cur[nome] = {v:val, pr};
  }
  const texto = s => String(s || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').replace(/\s+/g, ' ').trim();
  /* hora de Brasília (sem horário de verão): Z = UTC − 3 h; com fuso (TZID) ou sem nada, a hora já é a local */
  const quando = o => {
    if (!o || !o.v) return null; const v = o.v;
    if (o.pr && o.pr.VALUE === 'DATE' || /^\d{8}$/.test(v)) return {diaTodo:true, d:`${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`};
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z?)$/.exec(v); if (!m) return null;
    let t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); if (m[7] === 'Z') t -= 3 * 3600e3;
    const x = new Date(t).toISOString(); return {d:x.slice(0, 10), h:x.slice(11, 16)};
  };
  const chave = q => q ? q.d + (q.h ? ' ' + q.h : '') : '';
  const trocadas = {};
  evs.filter(e => e['RECURRENCE-ID']).forEach(e => { const u = (e.UID || {}).v; (trocadas[u] = trocadas[u] || new Set()).add(chave(quando(e['RECURRENCE-ID']))); });
  const DIA_ICS = {SU:0, MO:1, TU:2, WE:3, TH:4, FR:5, SA:6}, out = [];
  for (const e of evs){
    if ((e.STATUS || {}).v === 'CANCELLED') continue;
    const q = quando(e.DTSTART); if (!q || q.diaTodo) continue;                 /* dia inteiro não é aula */
    const base = {titulo:texto((e.SUMMARY || {}).v) || 'Sem título', local:texto((e.LOCATION || {}).v), desc:texto((e.DESCRIPTION || {}).v), h:q.h};
    const fora = new Set([...(e['RECURRENCE-ID'] ? [] : trocadas[(e.UID || {}).v] || []), ...(e.EXDATE || []).map(x => chave(quando(x)))]);
    const poe = di => { if (di >= de && di <= ate && !fora.has(di + ' ' + q.h)) out.push({...base, d:di}); };
    const rr = e.RRULE && !e['RECURRENCE-ID'] ? Object.fromEntries(e.RRULE.v.split(';').map(x => x.split('='))) : null;
    if (!rr || !['DAILY', 'WEEKLY'].includes(rr.FREQ)){ poe(q.d); continue; }
    const passo = Math.max(1, +(rr.INTERVAL || 1)), u = rr.UNTIL ? quando({v:rr.UNTIL, pr:{}}) : null, limite = u && u.d < ate ? u.d : ate, max = rr.COUNT ? +rr.COUNT : Infinity;
    let n = 0;
    if (rr.FREQ === 'DAILY'){ for (let d = pd(q.d), k = 0; iso(d) <= limite && n < max && k < 3000; d = addD(d, passo), k++){ n++; poe(iso(d)); } continue; }
    const dias = (rr.BYDAY ? rr.BYDAY.split(',').map(x => DIA_ICS[x.slice(-2)]).filter(x => x !== undefined) : [pd(q.d).getDay()]).sort((a, b) => a - b);
    const sem0 = addD(pd(q.d), -pd(q.d).getDay());
    for (let w = 0; w < 600 && n < max; w += passo){
      const sem = addD(sem0, w * 7); if (iso(sem) > limite) break;
      for (const dw of dias){ const di = iso(addD(sem, dw)); if (di < q.d || di > limite || n >= max) continue; n++; poe(di); }
    }
  }
  return out;
}
/* junta as datas de uma mesma aula (mesmo título, dia da semana e hora) */
function agruparEventos(evs){
  const g = {};
  evs.forEach(e => { const k = `${e.agenda}|${e.titulo}|${pd(e.d).getDay()}|${e.h}`; (g[k] = g[k] || {titulo:e.titulo, local:e.local, desc:e.desc, h:e.h, dia:pd(e.d).getDay(), agenda:e.agenda, datas:[]}).datas.push(e.d); });
  return Object.values(g).map(x => ({...x, datas:[...new Set(x.datas)].sort()})).sort((a, b) => a.datas[0].localeCompare(b.datas[0]) || a.h.localeCompare(b.h));
}
const semAcentoAg = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function adivinharAtv(txt){
  const t = semAcentoAg(txt);
  for (const [k, re] of [['gestantes', /gestant|gravid|pre-?natal/], ['meditacao', /medita/], ['aquarela', /aquarel|pintur/], ['violao', /viola/], ['musicalizacao', /musicaliz/], ['particular', /particular/]]) if (ATIV[k] && re.test(t)) return k;
  for (const [k, a] of Object.entries(ATIV)) if ([a.curto, a.nome].some(n => n && t.includes(semAcentoAg(n)))) return k;
  return ATIV.yoga ? 'yoga' : Object.keys(ATIV)[0];
}
function adivinharInstr(txt, atv){
  const t = semAcentoAg(txt), eq = EQUIPE.filter(x => x.ativo !== false).slice().sort((a, b) => b.nome.length - a.nome.length);
  const p = eq.find(x => t.includes(semAcentoAg(x.nome)) || (x.nomeCompleto && t.includes(semAcentoAg(x.nomeCompleto))));
  return (p || eq.find(x => x.atvs.includes(atv)) || eq[0] || {}).id;
}
const adivinharSala = txt => { const t = semAcentoAg(txt).replace(/\s/g, ''); return salasLista().find(s => t.includes(semAcentoAg(s).replace(/\s/g, ''))) || null; };

function folhaAgendaGoogle(pid){
  const p = (S.periodos || []).find(x => x.id === pid); if (!p) return;
  UI.agenda = {pid, grupos:null};
  abrirFolha(`${folhaCab('Trazer da Agenda do Google', `Só o que cai entre ${dataBR(p.de)} e ${dataBR(p.ate)} · ${escapeH(p.nome)}`)}
  <div class="stack">
    <ol class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">
      <li>No computador, abra a <b>Agenda do Google</b>, toque na engrenagem (<b>Configurações</b>) → <b>Importar e exportar</b> → <b>Exportar</b>. Ela baixa um arquivo .zip.</li>
      <li>Aqui, toque no botão e escolha esse .zip.</li>
      <li>Aparecem só as aulas dessas datas. Marque as que quer trazer.</li>
    </ol>
    <label class="btn sol block" style="cursor:pointer">${ic('upload','sm')}Escolher o arquivo da Agenda<input type="file" id="agendaArq" accept=".ics,.zip,text/calendar,application/zip" hidden></label>
    <div id="agendaRes"></div>
  </div>`);
}
async function lerAgenda(arq){
  const res = $('#agendaRes'), p = (S.periodos || []).find(x => x.id === (UI.agenda || {}).pid); if (!p) return;
  if (res) res.innerHTML = '<p class="small muted">Lendo a agenda…</p>';
  try {
    const buf = await arq.arrayBuffer(), u8 = new Uint8Array(buf), textos = [];
    if (u8[0] === 0x50 && u8[1] === 0x4b){ const z = await abrirZip(buf); for (const n of z.nomes.filter(n => /\.ics$/i.test(n))) textos.push({nome:n.split('/').pop(), txt:await z.abrir(n)}); }
    else textos.push({nome:arq.name || 'agenda.ics', txt:new TextDecoder().decode(u8)});
    if (!textos.length || !textos.some(x => /BEGIN:VCALENDAR/.test(x.txt))) throw new Error('Não achei nenhuma agenda nesse arquivo. Escolha o .zip que a Agenda do Google baixa (ou o .ics de dentro dele).');
    const nomeAgenda = n => n.replace(/\.ics$/i, '').replace(/_[a-z0-9]+@group\.calendar\.google\.com$/i, '').replace(/@.*$/, '').replace(/_/g, ' ');
    UI.agenda.grupos = agruparEventos(textos.flatMap(x => expandirIcs(x.txt, p.de, p.ate).map(e => ({...e, agenda:nomeAgenda(x.nome)}))));
    desenharAgenda();
  } catch(e){ if (res) res.innerHTML = `<p class="small" style="color:var(--bad);font-weight:600">${escapeH(e.message || 'Não consegui ler esse arquivo.')}</p>`; }
}
function desenharAgenda(){
  const res = $('#agendaRes'), A = UI.agenda, p = (S.periodos || []).find(x => x.id === A.pid); if (!res || !p) return;
  const gs = A.grupos || [];
  if (!gs.length){ res.innerHTML = `<p class="small muted">Nessa agenda não tem nada com horário entre ${dataBR(p.de)} e ${dataBR(p.ate)}.</p>`; return; }
  const agendas = [...new Set(gs.map(g => g.agenda))];
  res.innerHTML = `<div class="row wrap" style="justify-content:space-between;margin:4px 0 8px"><b class="small">${gs.length} ${gs.length === 1 ? 'aula encontrada' : 'aulas encontradas'}</b><button type="button" class="btn ghost sm" data-act="agendaTodos">Marcar todas</button></div>
    <div class="list">${gs.map((g, i) => { const txt = `${g.titulo} ${g.local} ${g.desc}`, atv = adivinharAtv(txt);
      return `<button type="button" class="opt agenda-op" data-act="optMulti" data-grp="agSel" data-v="${i}"><span><b>${escapeH(g.titulo)}</b> · ${DIAS[g.dia]} ${g.h}<br><span class="tiny muted">${g.datas.map(dataBR).join(', ')}${agendas.length > 1 ? ` · agenda ${escapeH(g.agenda)}` : ''}<br>vira: ${escapeH(ATIV[atv].curto)} · ${escapeH((PESSOA[adivinharInstr(txt, atv)] || {nome:'—'}).nome)} · ${escapeH(adivinharSala(txt) || salaPadrao(atv))}</span></span></button>`; }).join('')}</div>
    <input type="hidden" id="agSel" value="">
    <p class="help">Depois dá para mudar atividade, instrutor e casa no lápis de cada aula.</p>
    <div class="sheet-foot"><button type="button" class="btn sec" data-act="fechar">Cancelar</button><button type="button" class="btn pri" data-act="agendaTrazer">${ic('check')}Trazer as marcadas</button></div>`;
}
function trazerAgenda(){
  const A = UI.agenda || {}, p = (S.periodos || []).find(x => x.id === A.pid); if (!p) return;
  const sel = ($('#agSel')?.value || '').split(',').filter(x => x !== '').map(Number);
  if (!sel.length){ avisar('Toque nas aulas que quer trazer', 'circle-alert'); return; }
  S.turmasNovas = S.turmasNovas || []; let n = 0, rep = 0;
  sel.forEach(i => {
    const g = A.grupos[i]; if (!g) return;
    const txt = `${g.titulo} ${g.local} ${g.desc}`, atv = adivinharAtv(txt), instr = adivinharInstr(txt, atv), sala = adivinharSala(txt) || salaPadrao(atv), nome = g.titulo.slice(0, 40);
    const semanal = g.datas.length > 1 && g.datas.every((d, k) => k === 0 || diasEntre(pd(g.datas[k - 1]), pd(d)) === 7);
    const faz = (desde, ate) => {
      if (S.turmasNovas.some(t => t.periodo === p.id && t.nome === nome && t.h === g.h && t.desde === desde && t.ate === ate)){ rep++; return; }
      S.turmasNovas.push({id:`esp-${novoId()}`, atv, dia:pd(desde).getDay(), h:g.h, sala, instr, desde, ate, periodo:p.id, nome, origem:'agenda'}); n++;
    };
    if (semanal) faz(g.datas[0], g.datas[g.datas.length - 1]); else g.datas.forEach(d => faz(d, d));
  });
  religarTurmas(); salvar(); fecharFolha(); reRender();
  avisar(n ? `${n} ${n === 1 ? 'aula especial trazida' : 'aulas especiais trazidas'} da Agenda${rep ? ` · ${rep} já estavam` : ''}` : 'Essas aulas já estavam no período', 'calendar-days');
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'agendaArq' && e.target.files && e.target.files[0]) lerAgenda(e.target.files[0]); });
