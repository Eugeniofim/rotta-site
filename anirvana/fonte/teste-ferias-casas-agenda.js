// v13: casas (CasAmor) editáveis, períodos especiais (férias), aulas especiais, trazer da Agenda do Google, ponto 3 da importação
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const SP = __dirname, APP = 'file:///home/user/anirvana-app/dist/anirvana-demo/index.html';
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);

/* agenda falsa, do jeito que o Google exporta */
const ics = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Google Inc//Google Calendar 70.9054//EN', 'X-WR-CALNAME:Anirvana aulas',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Sao_Paulo:20261215T080000', 'DTEND;TZID=America/Sao_Paulo:20261215T090000',
  'RRULE:FREQ=WEEKLY;UNTIL=20270110T025959Z;BYDAY=TU,TH', 'EXDATE;TZID=America/Sao_Paulo:20261224T080000',
  'UID:ferias1@google.com', 'SUMMARY:Yoga de férias com Kamala', 'LOCATION:Casa da Luz', 'STATUS:CONFIRMED', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART:20261230T190000Z', 'DTEND:20261230T200000Z', 'UID:med1@google.com', 'SUMMARY:Meditação especial', 'DESCRIPTION:Com a Kamala\\, aberta a todos', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20261225', 'DTEND;VALUE=DATE:20261226', 'UID:natal@google.com', 'SUMMARY:Natal (dia inteiro)', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Sao_Paulo:20270115T100000', 'UID:fora@google.com', 'SUMMARY:Fora do período', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Sao_Paulo:20261222T180000', 'UID:canc@google.com', 'SUMMARY:Cancelada', 'STATUS:CANCELLED', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Sao_Paulo:20261229T090000', 'RECURRENCE-ID;TZID=America/Sao_Paulo:20261229T080000', 'UID:ferias1@google.com', 'SUMMARY:Yoga de férias com Kamala', 'LOCATION:Casa da Luz', 'END:VEVENT',
  'END:VCALENDAR'].join('\r\n');
const dir = path.join(SP, 'agenda-teste'); fs.mkdirSync(dir, {recursive:true});
fs.writeFileSync(path.join(dir, 'anirvana_abc123@group.calendar.google.com.ics'), ics);
const zip = path.join(SP, 'agenda-teste.zip'); try { fs.unlinkSync(zip); } catch(e){}
execFileSync('python3', ['-c', `import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED); z.write(sys.argv[2], 'anirvana_abc123@group.calendar.google.com.ics'); z.close()`, zip, path.join(dir, 'anirvana_abc123@group.calendar.google.com.ics')]);

(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390, height:844}}); p.on('pageerror', e => erros.push(e.message));
  await p.goto(APP); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.who.admin = 'dessa'; UI.escolaVis = 'horarios'; ir('admin', 'escola'); });

  /* casas */
  conf(await p.evaluate(() => !document.querySelector('#root').textContent.includes('Casamor') && document.querySelector('#root').textContent.includes('CasAmor')), 'grade escreve CasAmor (não Casamor)');
  await p.click('.slot-ed[data-v="seg2000"]');
  conf(await p.evaluate(() => [...document.querySelectorAll('.opt[data-grp="tuSala"]')].map(o => o.dataset.v).join('|') === 'CasAmor|Casa Luz|Casa Nutrir'), 'lápis mostra as 3 casas certas');
  await p.click('#sheet [data-act="casas"]');
  await p.fill('#fCasas [data-casa="Casa Luz"]', 'Casa da Luz'); await p.click('#fCasas button[type=submit]');
  conf(await p.evaluate(() => TURMA.qui1700.sala === 'Casa da Luz' && TURMA.sab1030.sala === 'Casa da Luz' && salasLista().includes('Casa da Luz') && !salasLista().includes('Casa Luz')), 'renomear casa muda todas as aulas dela');
  await p.evaluate(() => folhaCasas()); await p.fill('#fCasas [data-casa="Casa Nutrir"]', 'CasAmor'); await p.click('#fCasas button[type=submit]');
  conf(await p.evaluate(() => TURMA.qua1500.sala === 'CasAmor' && salasLista().join('|') === 'CasAmor|Casa da Luz'), 'juntar duas casas (Casa Nutrir → CasAmor)');
  await p.evaluate(() => { S.turmaAjuste = S.turmaAjuste || {}; S.turmaAjuste.seg0700 = {sala:'Casamor'}; ligarAtividades(); ligarEquipe(); });
  conf(await p.evaluate(() => migrarCasas() === 1 && TURMA.seg0700.sala === 'CasAmor'), 'quem ficou "Casamor" vira CasAmor sozinho');

  /* período de férias de verdade (21/12 a 03/01) */
  await p.evaluate(() => { reRender(); folhaPeriodo(null); });
  await p.fill('#peNome', 'Férias de verão'); await p.fill('#peDe', '2026-12-21'); await p.fill('#peAte', '2027-01-03'); await p.click('#fPeriodo button[type=submit]');
  const pid = await p.evaluate(() => S.periodos[0].id);
  conf(await p.evaluate(() => !vale(TURMA.ter1900, '2026-12-22') && vale(TURMA.ter1900, '2026-12-15') && vale(TURMA.ter1900, '2027-01-05')), 'nas férias as aulas normais param; antes e depois, valem');
  conf(await p.evaluate(() => document.querySelector('#root').textContent.includes('Férias de verão') && document.querySelector('#root').textContent.includes('21/12 a 03/01')), 'cartão do período na tela de horários');
  /* aula especial toda semana */
  await p.click(`[data-act="especial"][data-v=""][data-x="${pid}"]`);
  await p.click('.opt[data-grp="esAtv"][data-v="yoga"]'); await p.fill('#esNome', 'Yoga de férias'); await p.selectOption('#esDia', '2'); await p.fill('#esHora', '08:00'); await p.selectOption('#esInstr', 'kamala'); await p.click('#fEspecial button[type=submit]');
  const esp = await p.evaluate(() => TURMAS.find(t => t.nome === 'Yoga de férias'));
  conf(esp && esp.desde === '2026-12-21' && esp.ate === '2027-01-03' && esp.dia === 2 && esp.periodo === pid, 'aula especial toda terça no período');
  conf(await p.evaluate(id => vale(TURMA[id], '2026-12-22') && !vale(TURMA[id], '2027-01-05') && !document.querySelector(`.slot[data-v="${id}"]`), esp && esp.id), 'aula especial vale só no período e não entra na grade normal');
  /* só num dia */
  await p.click(`[data-act="especial"][data-v=""][data-x="${pid}"]`); await p.click('.opt[data-grp="esQuando"][data-v="dia"]'); await p.fill('#esData', '2026-12-28'); await p.fill('#esHora', '10:00'); await p.fill('#esNome', 'Aula de encerramento'); await p.click('#fEspecial button[type=submit]');
  conf(await p.evaluate(() => { const t = TURMAS.find(x => x.nome === 'Aula de encerramento'); return t && t.desde === '2026-12-28' && t.ate === '2026-12-28' && t.dia === 1; }), 'aula especial só num dia (28/12)');
  /* mudar as datas do período: a aula de toda semana acompanha */
  await p.evaluate(id => folhaPeriodo(id), pid); await p.fill('#peAte', '2027-01-06'); await p.click('#fPeriodo button[type=submit]');
  conf(await p.evaluate(() => TURMAS.find(t => t.nome === 'Yoga de férias').ate === '2027-01-06' && TURMAS.find(t => t.nome === 'Aula de encerramento').ate === '2026-12-28'), 'mudar o fim do período leva junto a aula semanal');

  /* trazer da Agenda do Google (.zip) */
  await p.click(`[data-act="agendaGoogle"][data-v="${pid}"]`);
  await p.setInputFiles('#agendaArq', zip);
  await p.waitForSelector('.opt[data-grp="agSel"]', {timeout:8000}).catch(() => {});
  const gr = await p.evaluate(() => (UI.agenda.grupos || []).map(g => `${g.titulo}|${g.dia}|${g.h}|${g.datas.join(',')}`));
  conf(gr.includes('Yoga de férias com Kamala|2|08:00|2026-12-22,2027-01-05'), 'terças 08:00: 22/12 e 05/01 (a de 29/12 mudou de hora; o período agora vai até 06/01)');
  conf(gr.includes('Yoga de férias com Kamala|2|09:00|2026-12-29'), 'exceção do Google: 29/12 passou para 09:00');
  conf(gr.includes('Yoga de férias com Kamala|4|08:00|2026-12-31'), 'quinta 24/12 tirada (exceção); fica 31/12');
  conf(gr.includes('Meditação especial|3|16:00|2026-12-30'), 'hora em UTC vira a de Brasília (19h Z → 16h)');
  conf(!gr.some(g => /Natal|Fora do período|Cancelada/.test(g)), 'dia inteiro, fora das datas e cancelada ficam de fora');
  await p.click('[data-act="agendaTodos"]'); await p.click('[data-act="agendaTrazer"]');
  const tr = await p.evaluate(() => TURMAS.filter(t => t.origem === 'agenda').map(t => `${t.nome}|${t.atv}|${t.instr}|${t.sala}|${t.desde}|${t.ate}|${t.h}`));
  conf(tr.length === 5, `5 aulas trazidas: terças soltas viram dias avulsos (${tr.length})`);
  conf(tr.includes('Meditação especial|meditacao|kamala|CasAmor|2026-12-30|2026-12-30|16:00'), 'meditação: atividade e instrutora adivinhadas pelo texto');
  conf(tr.some(x => x.startsWith('Yoga de férias com Kamala|yoga|kamala|Casa da Luz|2026-12-22')), 'yoga: casa pelo local do evento');
  await p.click(`[data-act="agendaGoogle"][data-v="${pid}"]`); await p.setInputFiles('#agendaArq', path.join(dir, 'anirvana_abc123@group.calendar.google.com.ics'));
  await p.waitForSelector('.opt[data-grp="agSel"]', {timeout:8000}).catch(() => {});
  await p.click('[data-act="agendaTodos"]'); await p.click('[data-act="agendaTrazer"]');
  conf(await p.evaluate(() => TURMAS.filter(t => t.origem === 'agenda').length === 5), 'trazer de novo (.ics) não duplica');

  /* aluno e instrutora veem o que vale no dia (período perto da data da demonstração: 29/10) */
  await p.evaluate(() => { S.periodos.push({id:'peT', nome:'Semana especial', de:'2026-11-02', ate:'2026-11-08', para:'todas'}); S.turmasNovas.push({id:'esp-t1', atv:'yoga', dia:2, h:'08:00', sala:'CasAmor', instr:'kamala', desde:'2026-11-02', ate:'2026-11-08', periodo:'peT', nome:'Yoga especial'}, {id:'esp-t2', atv:'yoga', dia:4, h:'07:30', sala:'CasAmor', instr:'kamala', desde:'2026-10-29', ate:'2026-10-29', periodo:'peT', nome:'Aula extra'}); ligarAtividades(); ligarEquipe(); salvar(); });
  const prox = await p.evaluate(() => proximasAulas(alunoPor(S, 'a01'), 12).map(x => `${x.d} ${x.t.id}`));
  conf(prox.some(x => x === '2026-11-03 esp-t1') && !prox.some(x => x >= '2026-11-02' && x <= '2026-11-08 z' && !x.includes('esp-')), 'aluna vê a aula especial e não as normais da semana especial');
  conf(await p.evaluate(() => aulasDeHoje('kamala').some(x => x.t.id === 'esp-t2')), 'instrutora vê a aula extra de hoje');

  /* importação da planilha: ponto 3 em português simples */
  await p.evaluate(() => { fecharFolha(); folhaImportar(); });
  conf(await p.evaluate(() => /Pronto: o app mostra quantos alunos entraram/.test(document.querySelector('#sheet').textContent) && !/zero da frente/.test(document.querySelector('#sheet').textContent)), 'ponto 3 da importação reescrito');

  /* nada vaza para o lado e o período aparece certinho no celular */
  await p.evaluate(() => { fecharFolha(); UI.escolaVis = 'horarios'; ir('admin', 'escola'); });
  conf(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1), 'nada vaza para o lado (390 px)');
  const card = await p.$('.periodo'); if (card) await card.screenshot({path:path.join(SP, 'v13-periodo-390.png')});
  await p.evaluate(id => folhaAulaEspecial(null, id), pid); await p.waitForTimeout(400); await p.screenshot({path:path.join(SP, 'v13-especial-390.png')});
  await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
