// O caso da Dessa: aula de férias de musicalização (sáb 9:30, Bruno S., 26/12 a 02/01) não pode bloquear o horário normal de sábado 9:30
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280, height:860}}); p.on('pageerror', e => erros.push(e.message));
  await p.goto('file:///home/user/anirvana-app/dist/anirvana-demo/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => {
    UI.who.admin = 'dessa';
    S.turmasFora = [...S.turmasFora, 'sab1000'];
    S.periodos = [{id:'peF', nome:'Férias', de:'2026-12-21', ate:'2027-01-03', para:'todas'}];
    S.turmasNovas.push({id:'esp-mus', atv:'musicalizacao', dia:6, h:'09:30', sala:'CasAmor', instr:'brunos', desde:'2026-12-26', ate:'2027-01-02', periodo:'peF', nome:'Musicalização Infantil - 3 à 5 anos', origem:'agenda'});
    ligarAtividades(); ligarEquipe(); salvar(); ir('admin', 'atividades');
  });
  conf(await p.evaluate(() => !TURMAS.some(t => t.atv === 'musicalizacao' && !t.periodo)), 'situação da Dessa: musicalização sem horário normal, só a de férias');
  /* 1) pelo "+ Horário" das atividades */
  await p.evaluate(() => folhaHorario('musicalizacao'));
  conf(await p.evaluate(() => $('#hrSala').value === 'CasAmor'), '"+ Horário" já vem com a casa certa (não mais "Sala Sol")');
  await p.click('.opt[data-grp="hrDia"][data-v="6"]'); await p.fill('#hrHora', '09:30'); await p.click('.opt[data-grp="hrInstr"][data-v="brunos"]'); await p.click('#fHorario button[type=submit]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => TURMAS.some(t => t.atv === 'musicalizacao' && !t.periodo && t.dia === 6 && t.h === '09:30' && t.instr === 'brunos')), 'sábado 9:30 com o Bruno S. entra na grade, mesmo com a aula de férias no mesmo horário');
  conf(await p.evaluate(() => TURMAS.some(t => t.id === 'esp-mus')), 'a aula de férias continua lá');
  /* 2) conflito de verdade (outra aula normal no mesmo horário) continua barrado, dizendo qual é */
  await p.evaluate(() => folhaHorario('violao')); await p.click('.opt[data-grp="hrDia"][data-v="6"]'); await p.fill('#hrHora', '09:30'); await p.click('.opt[data-grp="hrInstr"][data-v="brunos"]');
  await p.click('#fHorario button[type=submit]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /Bruno S\. já tem Musicaliza/.test(document.querySelector('#toast').textContent) && !TURMAS.some(t => t.atv === 'violao' && t.dia === 6 && t.h === '09:30')), `conflito de verdade barrado e explicado: "${await p.evaluate(() => document.querySelector('#toast').textContent.trim())}"`);
  /* 3) pelo "Novo horário" da grade (lápis) */
  await p.evaluate(() => { fecharFolha(); UI.escolaVis = 'horarios'; ir('admin', 'escola'); folhaTurma(null); });
  await p.click('.opt[data-grp="tuAtv"][data-v="gestantes"]'); await p.selectOption('#tuDia', '6'); await p.fill('#tuHora', '09:30'); await p.selectOption('#tuInstr', 'kamala'); await p.click('#fTurma button[type=submit]'); await p.waitForTimeout(200);
  await p.evaluate(() => { S.turmasNovas.push({id:'esp-k', atv:'yoga', dia:4, h:'19:15', sala:'CasAmor', instr:'kamala', desde:'2026-12-21', ate:'2027-01-03', periodo:'peF', nome:'Yoga de férias'}); ligarAtividades(); ligarEquipe(); folhaTurma(null); });
  await p.click('.opt[data-grp="tuAtv"][data-v="yoga"]'); await p.selectOption('#tuDia', '4'); await p.fill('#tuHora', '19:15'); await p.selectOption('#tuInstr', 'kamala'); await p.click('#fTurma button[type=submit]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => TURMAS.some(t => t.atv === 'yoga' && !t.periodo && t.dia === 4 && t.h === '19:15' && t.instr === 'kamala')), '"Novo horário" da grade também não é barrado pela aula de férias');
  conf(await p.evaluate(() => new Set(S.turmasNovas.map(t => t.id)).size === S.turmasNovas.length), 'nenhum horário com id repetido');
  await b.close(); console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
