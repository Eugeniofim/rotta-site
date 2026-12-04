// O defeito do celular: períodos de férias chegando do banco viravam "uma coisa só" e quebravam Horários, o painel do instrutor e o do aluno
const { chromium } = require('playwright'), fs = require('fs');
const linhas = JSON.parse(fs.readFileSync(__dirname + '/grade-real.json'));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, antes) => { const c = await b.newContext({viewport:{width:390, height:844}}); await c.route('**/*supabase.co/**', r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.goto('file:///home/user/anirvana-app/dist/anirvana/index.html'); await p.evaluate(([s, a]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (a) for (const [k, v] of Object.entries(a)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, [sessao, antes]); await p.reload(); await p.waitForTimeout(500); return {c, p}; };
  const chegam = ls => ls.map(l => ({...l, o:0, x:false, t:'2026-12-04T15:00:00Z'}));
  /* 1) aparelho novo (instrutora): os períodos chegam do banco como lista */
  let {c, p} = await abrir({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1});
  await p.evaluate(ls => { aplicarLinhas(ls, true); religar(); reRender(); }, chegam(linhas));
  conf(await p.evaluate(() => Array.isArray(S.periodos) && S.periodos.length === 1 && S.periodos[0].nome === 'Férias de verão'), 'aparelho novo: períodos chegam como lista');
  conf(await p.evaluate(() => UI.role === 'instrutor' && !!document.querySelector('.bnav') && /Kamala/.test(document.body.innerText)), 'painel da instrutora abre (Hoje)');
  await p.evaluate(() => ir('instrutor', 'agenda')); conf(await p.evaluate(() => !!document.querySelector('.week')), 'agenda da instrutora abre');
  await c.close();
  /* 2) aparelho que já estava quebrado (guardou o período como "uma coisa só"): conserta sozinho ao abrir */
  const per = linhas.find(l => l.c === 'periodos');
  const estadoQuebrado = {anirvana_app_v1:null, anirvana_sombra:{periodos:{_:JSON.stringify(per.d)}}, anirvana_marca:'"2026-12-04T15:00:00.000000+00:00"'};
  ({c, p} = await abrir({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, {anirvana_sombra:estadoQuebrado.anirvana_sombra, anirvana_marca:estadoQuebrado.anirvana_marca}));
  await p.evaluate(per => { S.periodos = per; localStorage.setItem(CHAVE, JSON.stringify(S)); }, per.d);
  await p.reload(); await p.waitForTimeout(500);
  conf(await p.evaluate(() => Array.isArray(S.periodos) && S.periodos.length === 0 && !SOMBRA.periodos && MARCA === null), 'aparelho quebrado: ao abrir, limpa a lista estragada e pede tudo de novo ao banco');
  await p.evaluate(ls => { aplicarLinhas(ls, false); religar(); }, chegam(linhas));
  conf(await p.evaluate(() => Array.isArray(S.periodos) && S.periodos.length === 1), 'depois de buscar de novo, os períodos voltam certinhos');
  await p.evaluate(() => { UI.escolaVis = 'horarios'; ir('admin', 'escola'); });
  conf(await p.evaluate(() => !!document.querySelector('.week') && !!document.querySelector('.periodo')), 'Escola → Horários abre no celular, com a grade e as férias');
  conf(await p.evaluate(() => { const n = Object.keys(FILA).length; enfileirar(); return !Object.values(FILA).some(it => it.c === 'periodos'); }), 'o conserto não manda nada errado para o banco');
  await c.close();
  /* 3) aluna no aparelho novo */
  ({c, p} = await abrir({token:'x', papel:'aluno', quem:'aT', nome:'Aluna', alunos:[{id:'aT', nome:'Aluna Teste'}]}));
  await p.evaluate(ls => { aplicarLinhas([...ls, {c:'alunos', i:'aT', d:{id:'aT', nome:'Aluna Teste', desde:'2026-12-04', status:'ativo', tel:'', mats:[{id:'aT-0', atv:'yoga', plano:'1x', turmas:['yoga-ter1900'], venc:10, status:'ativo'}]}, o:0, x:false, t:'2026-12-04T15:00:00Z'}], true); religar(); reRender(); }, chegam(linhas));
  conf(await p.evaluate(() => UI.role === 'aluno' && /Aluna/.test(document.body.innerText) && !!document.querySelector('.bnav')), 'painel da aluna abre');
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
