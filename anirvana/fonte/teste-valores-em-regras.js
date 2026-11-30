// v14: valor das mensalidades só em Regras; nome certo de quem entrou
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390, height:844}}); p.on('pageerror', e => erros.push(e.message));
  await p.goto('file:///home/user/anirvana-app/dist/anirvana-demo/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.who.admin = 'dessa'; ir('admin', 'atividades'); folhaAtividade('aquarela'); });
  conf(await p.evaluate(() => !document.querySelector('#atValor') && /Mensalidades → Regras/.test(document.querySelector('#sheet').textContent)), 'editar atividade não tem mais campo de valor (aponta para Regras)');
  await p.click('#sheet [data-act="irRegras"]');
  conf(await p.evaluate(() => UI.role === 'admin' && UI.tab.admin === 'mensalidades' && UI.mensVis === 'regras' && !!document.querySelector('[data-act-in="precoAtv"][data-atv="aquarela"]')), '"Abrir Regras" leva direto ao valor da aquarela');
  await p.evaluate(() => { const i = document.querySelector('[data-act-in="precoAtv"][data-atv="aquarela"]'); i.value = '190'; i.dispatchEvent(new Event('change', {bubbles:true})); });
  const a = await p.evaluate(() => { const al = S.alunos.find(x => x.mats.some(m => m.atv === 'aquarela')); return al && al.id; });
  if (a){ await p.evaluate(id => folhaMat(id, alunoPor(S, id).mats.find(m => m.atv === 'aquarela').id), a);
    conf(await p.evaluate(() => !document.querySelector('#mtValor') && /Regras/.test(document.querySelector('#sheet').textContent)), 'matrícula sem campo de valor (só mostra o de Regras)'); }
  await p.evaluate(() => folhaMat('a05', null)); await p.click('.opt[data-act="matNova"][data-x="aquarela"]'); await p.click('#fMat button[type=submit]');
  conf(await p.evaluate(() => alunoPor(S, 'a05').mats.some(m => m.atv === 'aquarela' && valorMat(S, m) === 190)), 'atividade nova no aluno já vem com o valor de Regras (R$ 190)');
  await b.close(); console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify(erros)); })();
