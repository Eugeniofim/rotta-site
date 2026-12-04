// v17: aula avulsa/experimental por atividade; aula vazia junto do yoga; horário combinado (aquarela, particular, violão) na ficha do aluno
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390, height:844}}); p.on('pageerror', e => erros.push(e.message));
  await p.goto('file:///home/user/anirvana-app/dist/anirvana-demo/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.who.admin = 'dessa'; UI.mensVis = 'regras'; ir('admin', 'mensalidades'); });

  /* 1) aula avulsa ou experimental em todas as outras atividades */
  const campos = await p.evaluate(() => [...document.querySelectorAll('[data-act-in="precoAvulsa"]')].map(i => i.dataset.atv));
  conf(['gestantes', 'meditacao', 'aquarela', 'musicalizacao', 'violao'].every(k => campos.includes(k)), `campo de aula avulsa em gestantes, meditação, aquarela, musicalização e violão (${campos.join(', ')})`);
  await p.evaluate(() => { const i = document.querySelector('[data-act-in="precoAvulsa"][data-atv="gestantes"]'); i.value = '45,00'; i.dispatchEvent(new Event('change', {bubbles:true})); });
  conf(await p.evaluate(() => S.regras.avulsaAtv.gestantes === 45 && valorAvulsa('gestantes') === 45 && valorAvulsa('yoga') === S.regras.planos.avulsa), 'gestantes avulsa R$ 45; yoga continua com o dele');
  /* a chamada de gestantes cobra a avulsa de gestantes */
  await p.evaluate(() => { const sid = '2026-10-29_sab1030'; S.aulas[sid] = S.aulas[sid] || {id:sid, d:'2026-10-29', turma:'sab1030', instr:'kamala', feita:false}; S.presencas.push({s:sid, a:null, nome:'Visitante Teste', t:'avulsa'}); salvar(); ACT.avulsaReceber({v:sid + '|Visitante Teste', x:'pix'}); });
  conf(await p.evaluate(() => S.pagamentos.some(x => x.avulsa && x.nome === 'Visitante Teste' && x.valor === 45)), 'avulsa recebida na turma de gestantes: R$ 45 (o valor de gestantes)');

  /* 2) aula vazia dentro do cartão do yoga */
  await p.evaluate(() => { UI.mensVis = 'regras'; ir('admin', 'mensalidades'); });
  conf(await p.evaluate(() => { const c = [...document.querySelectorAll('.card')].find(x => /Planos de yoga/.test(x.querySelector('h3')?.textContent || '')); return !!c && !!c.querySelector('#rgVazia') && !!c.querySelector('#rgVaziaF') && /Aula vazia do yoga/.test(c.textContent); }), 'aula vazia (mês normal e férias) dentro do cartão do yoga');
  conf(await p.evaluate(() => ![...document.querySelectorAll('.card h3')].some(h => h.textContent.trim() === 'Aula vazia')), 'não tem mais o cartão "Aula vazia" separado');
  await p.evaluate(() => { const i = document.querySelector('#rgVazia'); i.value = '12,00'; i.dispatchEvent(new Event('change', {bubbles:true})); });
  conf(await p.evaluate(() => S.regras.aulaVazia === 12), 'mudar a aula vazia ali continua valendo');

  /* 3) horário combinado: aquarela e particular sem "+ Horário"; marcado na ficha do aluno; aparece para o professor, não na grade */
  await p.evaluate(() => ir('admin', 'atividades'));
  const semBotao = await p.evaluate(() => ['aquarela', 'particular', 'violao'].map(k => !document.querySelector(`[data-act="novoHorario"][data-v="${k}"]`)));
  conf(semBotao.every(Boolean), 'aquarela, particular e violão sem "+ Horário" (horário combinado)');
  conf(await p.evaluate(() => !!document.querySelector('[data-act="novoHorario"][data-v="yoga"]')), 'yoga continua com "+ Horário"');
  const aq = await p.evaluate(() => S.alunos.find(a => a.mats.some(m => m.atv === 'aquarela')).id);
  await p.evaluate(id => folhaMat(id, alunoPor(S, id).mats.find(m => m.atv === 'aquarela').id), aq);
  conf(await p.evaluate(() => !!document.querySelector('#cbDia0') && !!document.querySelector('#cbHora0') && !!document.querySelector('[data-grp="mtInstr"]')), 'ficha do aluno de aquarela: "Horário combinado" e "Com quem"');
  await p.selectOption('#cbDia0', '2'); await p.fill('#cbHora0', '15:30'); await p.selectOption('#cbDia1', '4'); await p.fill('#cbHora1', '10:00');
  await p.click('.opt[data-grp="mtInstr"][data-v="bruno"]'); await p.click('#fMat button[type=submit]'); await p.waitForTimeout(200);
  const r = await p.evaluate(id => { const m = alunoPor(S, id).mats.find(m => m.atv === 'aquarela'); const ts = m.turmas.map(t => TURMA[t]).filter(Boolean); return {ts:ts.map(t => `${t.dia} ${t.h} ${t.instr} ${t.aluno === id} ${t.sala}`), instr:m.instr}; }, aq);
  conf(r.ts.includes('2 15:30 bruno true Casa Nutrir') && r.ts.includes('4 10:00 bruno true Casa Nutrir') && r.instr === 'bruno', `aula combinada salva: ter 15:30 e qui 10:00 com o Bruno, na Casa Nutrir (${r.ts.join(' | ')})`);
  await p.evaluate(() => { fecharFolha(); UI.escolaVis = 'horarios'; ir('admin', 'escola'); });
  conf(await p.evaluate(() => ![...document.querySelectorAll('.slot')].some(s => /15:30/.test(s.textContent) && /Aquarela/.test(s.textContent))), 'a aula combinada não aparece na grade da Escola');
  const agendaProf = await p.evaluate(id => { const ts = TURMAS.filter(t => t.instr === 'bruno' && t.aluno === id); return ts.length; }, aq);
  conf(agendaProf === 2, 'as duas aulas combinadas estão na agenda do Bruno');
  conf(await p.evaluate(() => { UI.codigoOk.bruno = S.codigos.bruno.v; UI.who.instrutor = 'bruno'; ir('instrutor', 'agenda'); return [...document.querySelectorAll('.slot')].some(s => /15:30/.test(s.textContent)); }), 'na agenda do professor (Bruno) aparece a aula das 15:30');
  conf(await p.evaluate(id => proximasAulas(alunoPor(S, id), 8).some(x => x.t.aluno === id), aq), 'o aluno vê a aula combinada nas próximas aulas');
  /* mudar o horário: o antigo sai, o novo entra */
  await p.evaluate(id => { ir('admin', 'escola'); folhaMat(id, alunoPor(S, id).mats.find(m => m.atv === 'aquarela').id); }, aq);
  await p.selectOption('#cbDia1', ''); await p.click('#fMat button[type=submit]'); await p.waitForTimeout(200);
  conf(await p.evaluate(id => { const m = alunoPor(S, id).mats.find(m => m.atv === 'aquarela'); return m.turmas.length === 1 && !TURMAS.some(t => t.aluno === id && t.dia === 4 && t.h === '10:00'); }, aq), 'tirar um dos horários combinados: some da agenda');
  /* particular: escolhe a professora e o horário */
  const pa = await p.evaluate(() => { const a = S.alunos.find(x => x.status !== 'inativo'); return a.id; });
  await p.evaluate(id => folhaMat(id, null), pa); await p.click('.opt[data-act="matNova"][data-x="particular"]');
  conf(await p.evaluate(() => !!document.querySelector('#cbDia0') && !!document.querySelector('.opt[data-grp="mtInstr"][data-v="kamala"]')), 'particular: horário combinado e a professora na ficha');
  await p.selectOption('#cbDia0', '3'); await p.fill('#cbHora0', '08:00'); await p.click('.opt[data-grp="mtInstr"][data-v="kamala"]'); await p.click('#fMat button[type=submit]'); await p.waitForTimeout(200);
  conf(await p.evaluate(id => TURMAS.some(t => t.aluno === id && t.atv === 'particular' && t.dia === 3 && t.h === '08:00' && t.instr === 'kamala' && t.sala === 'Casa Luz'), pa), 'particular qua 08:00 com a Kamala, na Casa Luz');
  conf(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1), 'nada vaza para o lado (390 px)');
  await b.close(); console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
