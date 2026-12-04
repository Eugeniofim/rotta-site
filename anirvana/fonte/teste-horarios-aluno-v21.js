// v21: horários em ordem (segunda → sábado, pela hora) e a grade da semana para o aluno no celular
const { chromium } = require('playwright'), fs = require('fs');
const CAT = JSON.parse(fs.readFileSync(__dirname + '/catalogo.json'));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const ordem = t => ((t.dia + 6) % 7) * 1440 + (+t.h.slice(0, 2)) * 60 + (+t.h.slice(3, 5));
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [1280, 900]]){
    const c = await b.newContext({viewport:{width:w, height:h}}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'aluno', quem:'aT', nome:'Aluna', alunos:[{id:'aT', nome:'Aluna Teste'}]})); localStorage.setItem('anirvana_emdia', 'true'); });
    await p.reload(); await p.waitForTimeout(400);
    await p.evaluate(ls => { aplicarLinhas([...ls, {c:'alunos', i:'aT', d:{id:'aT', nome:'Aluna Teste', desde:'2026-12-01', status:'ativo', tel:'', mats:[{id:'aT-0', atv:'yoga', plano:'1x', turmas:['yoga-qui1730-cujq'], venc:10, status:'ativo'}]}, o:0, x:false}].map(l => ({...l, t:'2026-12-04T15:00:00Z'})), true); religar(); UI.alunoAtv = 'yoga'; reRender(); }, CAT.linhas);
    const tag = w < 500 ? 'celular' : 'computador';
    const lista = await p.evaluate(() => TURMAS.filter(t => t.atv === 'yoga' && !t.periodo && !t.aluno).map(t => ({dia:t.dia, h:t.h})));
    conf(lista.every((t, i) => i === 0 || ordem(lista[i - 1]) <= ordem(t)) && lista[0].dia === 1, `${tag}: horários do yoga em ordem, começando na segunda`);
    conf(await p.evaluate(() => /^Segunda/.test(document.querySelector('.card .list .li .t').innerText)), `${tag}: cartão do Yoga lista a segunda primeiro`);
    await p.screenshot({path:`${__dirname}/v21-yoga-${tag}.png`});
    conf(await p.evaluate(() => !!document.querySelector('.chip[data-v="grade"]')), `${tag}: aluno tem a aba "Horários"`);
    await p.evaluate(() => document.querySelector('.chip[data-v="grade"]').click()); await p.waitForTimeout(250);
    conf(await p.evaluate(() => { const ds = [...document.querySelectorAll('.week .day h4 span')].map(x => x.innerText.toLowerCase()); return ds[0] === 'seg' && ds[5] === 'sáb'; }), `${tag}: grade da semana de segunda a sábado`);
    conf(await p.evaluate(() => [...document.querySelectorAll('.week .day')].every(d => { const hs = [...d.querySelectorAll('.slot .tiny.muted')].map(x => x.innerText.slice(0, 5)); return hs.every((h, i) => i === 0 || hs[i - 1] <= h); })), `${tag}: dentro do dia, pela hora`);
    conf(await p.evaluate(() => document.querySelectorAll('.week .slot.mine').length === 1 && /sua aula/.test(document.querySelector('.week .slot.mine').innerText)), `${tag}: a aula da aluna aparece em destaque`);
    conf(await p.evaluate(() => /Férias de verão/.test(document.body.innerText)), `${tag}: aviso das férias com as aulas especiais`);
    await p.screenshot({path:`${__dirname}/v21-grade-${tag}.png`, fullPage: w > 500});
    await p.evaluate(() => ir('aluno', 'aulas')); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('[data-act="gradeAluno"]').click()); await p.waitForTimeout(200);
    conf(await p.evaluate(() => UI.tab.aluno === 'inicio' && UI.alunoAtv === 'grade' && !!document.querySelector('.week')), `${tag}: em Aulas, "Grade da semana" leva para a grade`);
    await c.close();
  }
  /* inscrição pelo link também em ordem */
  const c = await b.newContext({viewport:{width:390, height:844}}); await c.route('**/*supabase.co/**', r => /catalogo/.test(r.request().url()) ? r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(CAT)}) : r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.evaluate(() => { ACT.inscricao(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.atv-card[data-v="yoga"]').click()); await p.waitForTimeout(300);
  const ops = await p.evaluate(() => [...document.querySelectorAll('.opt[data-grp="iTur"]')].map(o => TURMA[o.dataset.v]).map(t => ({dia:t.dia, h:t.h})));
  conf(ops.length > 5 && ops.every((t, i) => i === 0 || ordem(ops[i - 1]) <= ordem(t)), 'inscrição: horários em ordem');
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
