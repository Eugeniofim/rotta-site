// v31: particular 4x por semana — o "Horário combinado" abre o 4º campo (pedido da Dessa, print de 15/12). Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-15T19:40:00-03:00')});
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, DESSA);
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => { S.alunos.push({id:'aP31', nome:'Aluna Particular Inventada', desde:'2026-12-01', status:'ativo', tel:'(41) 90000-0031', mats:[{id:'aP31-0', atv:'particular', planoPart:'3x', turmas:[], venc:10, status:'ativo', metodo:'pix', instr:'kamala'}]}); salvar(); folhaMat('aP31', 'aP31-0'); });
  await p.waitForTimeout(200);
  const vis = () => p.evaluate(() => ({n:[...document.querySelectorAll('#cbCampos .cb-linha')].filter(l => !l.hidden).length, mais:!document.querySelector('#cbCampos [data-act="cbMais"]').hidden}));
  let r = await vis();
  conf(r.n === 3 && r.mais, `plano 3x: 3 horários e o botão "Mais um horário" (${r.n})`);
  await p.click('[data-grp="mtPlano"][data-v="4x"]'); await p.waitForTimeout(100);
  r = await vis();
  conf(r.n === 4, `escolheu 4x: abre o 4º horário (${r.n} campos)`);
  await p.screenshot({path:__dirname + '/v31-horarios-4x.png'});
  /* preencher terça, quarta, quinta e sexta 08:30 e salvar */
  await p.evaluate(() => { [2, 3, 4, 5].forEach((d, i) => { document.querySelector('#cbDia' + i).value = String(d); document.querySelector('#cbHora' + i).value = '08:30'; }); });
  await p.click('#fMat button[type="submit"]'); await p.waitForTimeout(250);
  r = await p.evaluate(() => { const m = alunoPor(S, 'aP31').mats[0]; return {plano:m.planoPart, turmas:m.turmas.map(id => TURMA[id] && `${TURMA[id].dia} ${TURMA[id].h}`)}; });
  conf(r.plano === '4x' && r.turmas.length === 4 && r.turmas.includes('5 08:30'), `salvou 4x com os 4 horários: ${r.turmas.join(', ')}`);
  /* reabrir: os 4 aparecem preenchidos; "Mais um horário" abre o 5º */
  await p.evaluate(() => folhaMat('aP31', 'aP31-0')); await p.waitForTimeout(200);
  r = await p.evaluate(() => [...document.querySelectorAll('#cbCampos .cb-linha')].filter(l => !l.hidden).map(l => l.querySelector('select').value + ' ' + l.querySelector('input').value));
  conf(r.length === 4 && r.every(x => /^\d 08:30$/.test(x)), `reabrir mostra os 4 horários: ${r.join(' | ')}`);
  await p.click('#cbCampos [data-act="cbMais"]'); await p.waitForTimeout(100);
  r = await vis();
  conf(r.n === 5, `"Mais um horário" abre o 5º (${r.n})`);
  /* agenda: as 4 aulas da semana aparecem */
  r = await p.evaluate(() => ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'].map(d => aulasDoDia(S, d).some(x => x.t.aluno === 'aP31')));
  conf(r.every(Boolean), `as 4 aulas da semana estão na agenda (ter a sex): ${r.join(',')}`);
  r = await p.evaluate(() => document.documentElement.scrollWidth);
  conf(r <= 390, `celular: nada vaza para o lado (${r}px)`);
  await b.close();
  console.log(ok.map(t => 'ok  ' + t).join('\n')); if (falhas.length) console.log(falhas.map(t => 'FALHOU  ' + t).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas, erros na página: ${erros.length ? [...new Set(erros)].join(' | ') : 'nenhum'}`);
})();
