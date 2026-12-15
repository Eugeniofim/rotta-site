// v28: pedidos da Dessa (lista do WhatsApp, 15/12)
//  - "Não teve aula" na chamada (não conta como aula dada nem como aula vazia) e "Não vai ter" na agenda (só aquele dia)
//  - particular de yoga fora de "chamadas por fazer"
//  - agenda do Espaço por dia
//  - matrícula sem horário escolhido (meditação) aparece nas aulas do aluno
//  - "valor a definir" em Cursos, para quem vai cada aviso automático, quem ligou os avisos
// Grade real (grade-real-1512.json: turmas e equipe exportadas do banco, sem alunos e sem chamadas; não vai para o repositório) + alunos inventados.
const { chromium } = require('playwright'), fs = require('fs');
const linhas = JSON.parse(fs.readFileSync(__dirname + '/grade-real-1512.json')).filter(l => l.c !== 'aulas' && l.c !== 'subs').map(l => ({...l, o:0, x:false, t:'2026-12-15T15:00:00Z'}));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, KAMALA = {token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado, largura = 390) => {
    const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao') o[k] = localStorage.getItem(k); } return o; });

  /* 0) Dessa, terça 15/12 13:30: grade real + alunos inventados */
  let {c, p} = await abrir(DESSA, '2026-12-15T13:30:00-03:00');
  let r = await p.evaluate(ls => {
    aplicarLinhas(ls, true); religar();
    let k = 0; Object.values(TURMA).forEach(t => { if (t.aluno && !alunoPor(S, t.aluno)) S.alunos.push({id:t.aluno, nome:'Particular Inventado ' + (++k), desde:'2026-11-20', status:'ativo', tel:'(41) 90000-0000', mats:[{id:t.aluno + '-0', atv:t.atv, planoPart:'1x', turmas:TURMAS.filter(x => x.aluno === t.aluno).map(x => x.id), venc:10, status:'ativo', metodo:'pix', valor:245}]}); });
    const yTer = TURMAS.find(t => t.atv === 'yoga' && t.dia === 2 && !t.periodo && !t.aluno && t.instr === 'kamala') || TURMAS.find(t => t.atv === 'yoga' && t.dia === 2 && !t.periodo && !t.aluno);
    const yQui = TURMAS.find(t => t.atv === 'yoga' && t.dia === 4 && !t.periodo && !t.aluno);
    const al = (id, nome, mats) => ({id, nome, desde:'2026-11-20', status:'ativo', tel:'(41) 90000-00' + id.slice(-2), email:id + '@exemplo.com', mats});
    S.alunos.push(al('aZ01', 'Aluna Inventada Um', [{id:'aZ01-0', atv:'yoga', plano:'2x', turmas:[yTer.id, yQui.id], venc:10, status:'ativo', metodo:'pix'}]),
      al('aZ02', 'Aluno Inventado Dois', [{id:'aZ02-0', atv:'yoga', plano:'1x', turmas:[yQui.id], venc:10, status:'ativo', metodo:'pix'}]),
      al('aM01', 'Aluna Meditacao Semturma', [{id:'aM01-0', atv:'meditacao', valor:65, turmas:[], venc:24, inicio:'2026-12-08', status:'ativo', metodo:'pix'}]));
    salvar(); reRender();
    const med = TURMAS.filter(t => t.atv === 'meditacao' && !t.aluno && !t.periodo);
    return {yTer:yTer.id, yTerH:yTer.h, yTerInstr:yTer.instr, yQui:yQui.id, med:med.map(t => t.id)};
  }, linhas);
  const T = r;

  /* 1) meditação sem horário escolhido: a aula de hoje aparece (antes só aparecia a de férias, de 22/12) */
  r = await p.evaluate(med => { const a = alunoPor(S, 'aM01'); return {prox:proximasAulas(a, 3).map(x => x.d + ' ' + x.t.id), na:matriculadosNaTurma(S, med).map(a => a.id), f:freqStatus(S, a).txt}; }, T.med[0]);
  conf(T.med.length === 1 && r.prox[0] === '2026-12-15 ' + T.med[0], `meditação sem turma ligada: a próxima aula é hoje (${r.prox.join(' | ')})`);
  conf(r.na.includes('aM01'), 'meditação sem turma ligada: a aluna entra na lista da chamada da meditação');
  /* inscrição de meditação confirmada sem horário: já liga a turma */
  r = await p.evaluate(() => { S.inscricoes.push({id:'inZ1', d:'2026-12-15', estado:'nova', origem:'app', dados:{atv:'meditacao', turmas:'', nome:'Pessoa Inventada Medit', nasc:'1980-02-02', tel:'(41) 90000-0099', email:'inz1@exemplo.com', termos:true, priv:true}}); const x = confirmarInscricao('inZ1'); return alunoPor(S, x.aid).mats[0].turmas; });
  conf(r.length === 1 && r[0] === T.med[0], `inscrição de meditação confirmada já vem com o horário (${r.join(',')})`);

  /* 2) particular de yoga fora de "chamadas por fazer" (e do "sem chamada" da administração) */
  r = await p.evaluate(() => ({pend:chamadasPorFazer(S).map(x => x.t.atv), mes:aulasDoMesAteHoje(S, MES_ATUAL).filter(x => !(x.au && x.au.feita)).map(x => x.t.atv), hojePart:aulasDoDia(S, HOJE_ISO).filter(x => x.t.atv === 'particular').length}));
  conf(r.hojePart > 0 && !r.pend.includes('particular') && !r.mes.includes('particular') && r.pend.length > 0, `particular fora de "por fazer" (hoje ${r.hojePart} particulares na agenda; pendentes: ${[...new Set(r.pend)].join(', ')})`);

  /* 3) Cursos: particular e gestantes mostram o valor das Regras */
  await p.evaluate(() => { UI.tab.admin = 'atividades'; render(); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => [...document.querySelectorAll('.card')].filter(c => /Particular|Gestantes/i.test((c.querySelector('h3') || {}).innerText || '')).map(c => c.querySelector('h3').innerText + ': ' + [...c.querySelectorAll('.pill')].map(x => x.innerText).join(' | ')));
  conf(r.length >= 2 && r.every(x => !/valor a definir/.test(x)) && r.some(x => /R\$\s?245,00 a R\$\s?650,00/.test(x)) && r.some(x => /R\$\s?110,00 a R\$\s?220,00/.test(x)), `Cursos sem "valor a definir": ${r.join(' ;; ')}`);

  /* 4) agenda do Espaço por dia (Escola → Horários → Por dia) */
  await p.evaluate(() => { UI.tab.admin = 'escola'; UI.escolaVis = 'horarios'; render(); }); await p.waitForTimeout(150);
  await p.click('[data-act="gradeVis"][data-v="dia"]'); await p.waitForTimeout(150);
  await p.click('.ag-dia[data-v="2026-12-16"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({h:(document.querySelector('main') || document.body).innerText, n:document.querySelectorAll('.ag-li').length, part:[...document.querySelectorAll('.ag-li')].filter(li => /Particular/.test(li.innerText)).length, w:document.documentElement.scrollWidth}));
  conf(/Quarta, 16\/12/.test(r.h) && r.n > 0 && r.part > 0, `Por dia: quarta 16/12 com ${r.n} aulas, ${r.part} particulares`);
  conf(r.w <= 390, `Por dia no celular: nada vaza para o lado (${r.w}px)`);
  await p.screenshot({path:__dirname + '/v28-agenda-dia-celular.png', fullPage:true});
  /* tirar uma particular só desse dia */
  const sidP = await p.evaluate(() => { const li = [...document.querySelectorAll('.ag-li')].find(li => /Particular/.test(li.innerText)); return li.querySelector('[data-act="editarAula"]').dataset.v; });
  /* v30: para a administração, "Não vai ter" fica dentro do lápis */
  await p.click(`[data-act="editarAula"][data-v="${sidP}"]`); await p.waitForTimeout(200);
  await p.click('#sheet [data-act="cancelarAula"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({h:$('#sheet').innerText, ck:$('#cancAvisar') ? $('#cancAvisar').checked : null}));
  conf(/Não vai ter esta aula\?/.test(r.h) && /não conta/i.test(r.h) && r.ck === false, `folha "Não vai ter esta aula?" (particular: aviso ao aluno desmarcado) — avisar=${r.ck}`);
  await p.click('#sheet [data-act="confirmarCancelar"]'); await p.waitForTimeout(200);
  r = await p.evaluate(s => { const [d, tid] = s.split('_'), al = TURMA[tid].aluno; return {au:S.aulas[s], riscada:!!document.querySelector('.ag-li.ag-canc'), noDia:aulasDoDia(S, d).some(x => x.sid === s), comCanc:aulasDoDia(S, d, null, true).some(x => x.sid === s), aluno:proximasAulas(alunoPor(S, al), 6).filter(x => x.sid === s).map(x => x.cancelada), avisos:(S.avisosLivres || []).length}; }, sidP);
  conf(r.au && r.au.cancelada && !r.au.feita && r.au.cancPor && r.riscada && !r.noDia && r.comCanc, `particular de 16/12 tirada da agenda (só aquele dia): ${JSON.stringify(r.au)}`);
  conf(r.aluno.length === 1 && r.aluno[0] === true, 'o aluno da particular vê "Não vai ter aula" nas próximas aulas');
  /* tirar uma aula de turma com aviso aos alunos */
  const sidY = `2026-12-17_${T.yQui}`;
  await p.click('.ag-dia[data-v="2026-12-17"]'); await p.waitForTimeout(150);
  await p.click(`[data-act="editarAula"][data-v="${sidY}"]`); await p.waitForTimeout(200);
  await p.click('#sheet [data-act="cancelarAula"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => $('#cancAvisar') ? $('#cancAvisar').checked : null);
  conf(r === true, 'aula de turma: "Avisar os alunos" já vem marcado');
  await p.click('#sheet [data-act="confirmarCancelar"]'); await p.waitForTimeout(200);
  r = await p.evaluate(s => { const av = S.avisosLivres[0]; return {canc:aulaCancelada(S, s), alvos:av && av.alvos.alunos.slice().sort(), canais:av && av.canais, texto:av && av.texto, caixa:((S.caixa || {})['a:aZ02'] || [])[0]}; }, sidY);
  conf(r.canc && JSON.stringify(r.alvos) === JSON.stringify(['aZ01', 'aZ02']) && r.canais.join() === 'push,email' && /não vai acontecer/.test(r.texto) && r.caixa && r.caixa.t === 'Aula cancelada', `aviso "Aula cancelada" para os 2 alunos da turma: ${r.texto}`);
  /* desfazer */
  await p.click(`[data-act="voltarAula"][data-v="${sidY}"]`); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({canc:aulaCancelada(S, s), noDia:aulasDoDia(S, '2026-12-17').some(x => x.sid === s)}), sidY);
  conf(!r.canc && r.noDia, '"Vai ter" devolve a aula para a agenda');
  let guardado = await guardar(p); await c.close();

  /* 5) Kamala, terça 15/12 às 19:10: a aula de yoga das 19h começou; ela marca "Não teve aula" */
  ({c, p} = await abrir(KAMALA, '2026-12-15T' + (T.yTerH < '19:00' ? T.yTerH : '19:10') + ':00-03:00', guardado));
  const sidT = `2026-12-15_${T.yTer}`;
  r = await p.evaluate(s => { const f0 = fechamentoYoga(S, MES_ATUAL).linhas.find(l => l.id === 'kamala'); const pend = chamadasPorFazer(S, 'kamala').map(x => x.sid); const h = document.body.innerText;
    return {a0:f0 ? f0.aulas : 0, v0:f0 ? f0.c.vazia : 0, pend:pend.includes(s), partPend:[...document.querySelectorAll('.li')].filter(li => /Particular/.test(li.innerText) && /chamada pendente/.test(li.innerText)).length, arco:(h.match(/Aulas dadas em dezembro\s*\n?\s*(\d+) de (\d+)/) || []).slice(1).map(Number)}; }, sidT);
  const antes = r;
  conf(r.partPend === 0, 'Hoje da instrutora: particular não mostra "chamada pendente"');
  await p.evaluate(s => folhaChamada(s), sidT); await p.waitForTimeout(150);
  r = await p.evaluate(() => [...document.querySelectorAll('#sheet .vazia-btn b')].map(x => x.innerText));
  conf(r.includes('Ninguém veio · aula vazia') && r.includes('Não teve aula'), `chamada sem ninguém marcado: duas saídas — ${r.join(' / ')}`);
  await p.click('#sheet [data-act="naoTeveAula"]'); await p.waitForTimeout(200);
  r = await p.evaluate(s => { const f = fechamentoYoga(S, MES_ATUAL).linhas.find(l => l.id === 'kamala'), h = document.body.innerText;
    return {au:S.aulas[s], a:f ? f.aulas : 0, v:f ? f.c.vazia : 0, pend:chamadasPorFazer(S, 'kamala').some(x => x.sid === s), pill:[...document.querySelectorAll('.pill')].some(x => /Não teve aula/.test(x.innerText)), arco:(h.match(/Aulas dadas em dezembro\s*\n?\s*(\d+) de (\d+)/) || []).slice(1).map(Number)}; }, sidT);
  conf(r.au.cancelada && !r.au.feita && !r.au.vazia && r.a === antes.a0 && r.v === antes.v0 && !r.pend, `"Não teve aula": não conta como aula dada (${antes.a0}→${r.a}) nem vazia (${antes.v0}→${r.v}) e sai das pendentes`);
  conf(r.pill && antes.arco.length === 2 && r.arco[1] === antes.arco[1] - 1, `Hoje mostra "Não teve aula" e o mês tem uma aula a menos (${antes.arco.join(' de ')} → ${r.arco.join(' de ')})`);
  /* reabrir: aviso + desfazer; e fazer a chamada tira o "não teve" */
  await p.evaluate(s => folhaChamada(s), sidT); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({h:$('#sheet').innerText, btn:!!$('#sheet [data-act="naoTeveAula"]')}));
  conf(/Marcada como "não teve aula"/.test(r.h) && /Por Kamala/.test(r.h) && !r.btn, 'reabrir a chamada mostra "Marcada como não teve aula · por Kamala" com Desfazer');
  await p.click('#sheet [data-act="voltarAula"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({canc:aulaCancelada(S, s), aberta:$('#sheet').classList.contains('on'), btn:!!$('#sheet [data-act="naoTeveAula"]')}), sidT);
  conf(!r.canc && r.aberta && r.btn, 'Desfazer: a chamada continua aberta, sem o "não teve"');
  await p.evaluate(s => { cancelarAulaDia(s); folhaChamada(s); CHAMADA.presentes.add('aZ01'); ACT.salvarChamada({}); }, sidT); await p.waitForTimeout(150);
  r = await p.evaluate(s => S.aulas[s], sidT);
  conf(r.feita && !r.cancelada && !r.cancPor, `salvar a chamada de uma aula marcada como "não teve" volta a ser aula dada: ${JSON.stringify(r)}`);
  /* agenda por dia da instrutora: só as aulas dela */
  await p.evaluate(() => { UI.tab.instrutor = 'agenda'; UI.gradeVis = 'dia'; render(); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => [...document.querySelectorAll('.ag-li .s')].map(x => x.innerText));
  conf(r.length > 0 && r.every(x => /^Kamala/.test(x)), `Agenda por dia da Kamala: só as aulas dela (${r.length})`);
  guardado = await guardar(p); await c.close();

  /* 6) Dessa vê na aba Chamadas a aula que não teve */
  ({c, p} = await abrir(DESSA, '2026-12-16T09:00:00-03:00', guardado));
  await p.evaluate(s => { cancelarAulaDia(s); salvar(); UI.tab.admin = 'escola'; UI.escolaVis = 'chamadas'; render(); }, `2026-12-16_${sidP.split('_')[1]}`); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const ln = (S.aulas && Object.values(S.aulas).find(a => a.cancelada)); return {pill:[...document.querySelectorAll('#chamFeitas .pill')].map(x => x.innerText), nums:(document.querySelector('.cham-nums') || {}).innerText || '', sub:(document.querySelector('.card-h .sub') || {}).innerText || ''}; });
  conf(r.pill.some(x => /Não teve/.test(x)) && /1 não teve/.test(r.nums), `Chamadas da administração: "Não teve" na lista e "1 não teve" no número — ${r.nums.replace(/\n/g, ' ')}`);

  /* 7) para quem vai cada aviso automático: vencimento já vem sem a particular */
  await p.evaluate(() => folhaEditarAviso('vence')); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({on:[...document.querySelectorAll('#avGrupos .chip.on')].map(x => x.dataset.v), off:[...document.querySelectorAll('#avGrupos .chip:not(.on)')].map(x => x.dataset.v)}));
  conf(r.off.join() === 'particular' && r.on.includes('yoga'), `"Mensalidade vai vencer": particular desmarcada de fábrica (fora: ${r.off.join(',')})`);
  await p.click('#avGrupos [data-v="gestantes"]'); await p.click('#fAviso button[type="submit"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({fora:S.avisos.vence.fora, txt:regraAviso('vence').quando + grupoTxt(regraAviso('vence'))}));
  conf(JSON.stringify(r.fora) === JSON.stringify(['gestantes', 'particular']) || JSON.stringify(r.fora.slice().sort()) === JSON.stringify(['gestantes', 'particular']), `salvou "fora": ${JSON.stringify(r.fora)} · lista mostra "${r.txt}"`);
  conf(/menos .*Gestantes/.test(r.txt) && /Particular/.test(r.txt), 'a lista de avisos mostra para quem não vai');
  await p.evaluate(() => ACT.avisoPadrao({v:'vence'})); r = await p.evaluate(() => regraAviso('vence').fora);
  conf(JSON.stringify(r) === '["particular"]', 'Voltar ao padrão: só a particular fica de fora');

  /* 8) quem ligou os avisos (Avisos automáticos → O que o app mandou) */
  r = await p.evaluate(async () => { window.rpc = async () => [{canal:'push', titulo:'Teste', texto:'Me contem se receberam', status:'sem_aparelho', regra:'livre', em:'2026-12-15T18:06:00Z'}, {aparelhos:{dono:2}, ligados:[{papel:'dono', quem:'dessa', aparelho:'Android'}, {papel:'aluno', quem:'aZ01', alunos:['aZ01']}]}];
    const d = document.createElement('div'); d.id = 'histCarteiro'; document.body.appendChild(d); await carregarHistoricoCarteiro(); return d.innerText; });
  conf(/Com aviso ligado/.test(r) && /Andressa/.test(r) && /Aluna Inventada \(aluno\)/.test(r) && /Equipe que ainda não ligou/.test(r) && /Kamala/.test(r), `histórico mostra quem ligou e quem da equipe falta — ${r.split('\n').slice(0, 4).join(' | ')}`);
  await c.close();

  /* 9) computador: agenda por dia */
  ({c, p} = await abrir(DESSA, '2026-12-15T13:30:00-03:00', guardado, 1280));
  await p.evaluate(() => { UI.tab.admin = 'escola'; UI.escolaVis = 'horarios'; UI.gradeVis = 'dia'; render(); }); await p.waitForTimeout(150);
  await p.screenshot({path:__dirname + '/v28-agenda-dia-pc.png', fullPage:false});
  r = await p.evaluate(() => ({n:document.querySelectorAll('.ag-li').length, w:document.documentElement.scrollWidth}));
  conf(r.n > 0 && r.w <= 1280, `computador: agenda do dia com ${r.n} aulas`);
  await c.close();

  await b.close();
  console.log(ok.map(x => 'ok  ' + x).join('\n')); console.log(falhas.map(x => 'FALHA ' + x).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas, erros na página: ${erros.length ? erros.join(' | ') : 'nenhum'}`);
  process.exit(falhas.length || erros.length ? 1 : 0);
})();
