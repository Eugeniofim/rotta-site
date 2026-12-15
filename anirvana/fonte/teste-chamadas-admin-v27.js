// v27: a administração vê as chamadas (Escola → Chamadas) e o alerta "chamadas por fazer" leva para lá, não para Trocas.
// Grade real (grade-real-1512.json: turmas e equipe exportadas do banco, sem alunos e sem as chamadas; não vai para o repositório) + alunos inventados.
// Relógio: a Kamala faz a chamada na terça 08/12/2026 20:00; a Dessa abre na terça 15/12/2026 13:30 (Brasília).
const { chromium } = require('playwright'), fs = require('fs');
const linhas = JSON.parse(fs.readFileSync(__dirname + '/grade-real-1512.json')).filter(l => l.c !== 'aulas' && l.c !== 'subs').map(l => ({...l, o:0, x:false, t:'2026-12-15T15:00:00Z'}));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado, largura = 390) => {
    const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao') o[k] = localStorage.getItem(k); } return o; });

  /* 1) Kamala faz a chamada da yoga de terça 08/12 com 2 alunas inventadas */
  let {c, p} = await abrir({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1}, '2026-12-08T20:00:00-03:00');
  const sid = await p.evaluate(ls => {
    aplicarLinhas(ls, true); religar();
    /* as turmas particulares apontam para alunos de verdade, que não vêm no arquivo: põe alunos inventados no lugar */
    let k = 0; Object.values(TURMA).forEach(t => { if (t.aluno && !alunoPor(S, t.aluno)) S.alunos.push({id:t.aluno, nome:'Particular Inventado ' + (++k), desde:'2026-11-20', status:'ativo', tel:'(41) 90000-0000', mats:[{id:t.aluno + '-0', atv:t.atv, plano:'1x', turmas:[t.id], venc:10, status:'ativo', metodo:'pix'}]}); });
    const x = aulasDoDia(S, '2026-12-08', 'kamala').find(y => y.t.atv === 'yoga');
    const al = (id, nome) => ({id, nome, desde:'2026-11-20', status:'ativo', tel:'(41) 90000-00' + id.slice(-2), mats:[{id:id + '-0', atv:'yoga', plano:'2x', turmas:[x.t.id], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push(al('aZ01', 'Aluna Inventada Um'), al('aZ02', 'Aluno Inventado Dois'), al('aZ03', 'Aluna Inventada Tres'));
    salvar(); folhaChamada(x.sid); CHAMADA.presentes.add('aZ01'); CHAMADA.presentes.add('aZ03'); ACT.salvarChamada({});
    return x.sid;
  }, linhas);
  const guardado = await guardar(p); await c.close();

  /* 2) Dessa, uma semana depois: o arco conta as aulas da grade, não só as que têm chamada */
  ({c, p} = await abrir(DESSA, '2026-12-15T13:30:00-03:00', guardado));
  let r = await p.evaluate(() => { const am = aulasDoMesAteHoje(S, MES_ATUAL); return {txt:document.body.innerText, n:am.length, f:am.filter(x => x.au && x.au.feita).length}; });
  const arco = (r.txt.match(/Chamadas feitas\s*\n?\s*(\d+) de (\d+)/) || []).slice(1).map(Number);
  conf(arco.length === 2 && arco[0] === 1 && arco[1] === r.n && r.n > 1, `Início: "Chamadas feitas ${arco.join(' de ')}" (antes dava sempre tudo feito)`);
  conf(/chamadas? por fazer/.test(r.txt), 'Início: o alerta "chamadas por fazer" continua em "O que pede atenção"');

  /* 3) tocar no alerta leva para Escola → Chamadas (antes ia para Trocas) */
  await p.click('.alert.tap[data-v="admin-chamadas"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({tab:UI.tab.admin, vis:UI.escolaVis, on:(document.querySelector('.seg button.on') || {}).innerText, sem:!!document.querySelector('#chamSem'), h:document.body.innerText}));
  conf(r.tab === 'escola' && r.vis === 'chamadas' && r.on === 'Chamadas', `o alerta abre Escola → Chamadas (${r.tab}/${r.vis}/${r.on})`);
  conf(r.sem && /Sem chamada/.test(r.h), 'Chamadas: lista "Sem chamada" com as aulas que ficaram sem');
  r = await p.evaluate(s => { const li = document.querySelector(`#chamFeitas [data-v="${s}"]`); return li ? li.innerText : ''; }, sid);
  conf(/2 presentes: Aluna, Aluna/.test(r) && /Kamala/.test(r), `Chamadas: a feita mostra quem deu e quem veio — ${r.replace(/\n/g, ' ')}`);
  await p.screenshot({path:__dirname + '/v27-chamadas-celular.png', fullPage:true});
  r = await p.evaluate(() => ({w:document.documentElement.scrollWidth, segs:[...document.querySelectorAll('.seg button')].map(b => b.innerText)}));
  conf(r.w <= 390 && r.segs.includes('Chamadas'), `celular: nada vaza para o lado (${r.w}px) e o menu tem ${r.segs.join(' · ')}`);

  /* 4) tocar na chamada feita abre a chamada com as presentes marcadas (ver ou corrigir) */
  await p.click(`#chamFeitas [data-v="${sid}"]`); await p.waitForTimeout(200);
  r = await p.evaluate(() => [...document.querySelectorAll('#sheet .roll.on .nm')].map(e => e.innerText));
  conf(r.length === 2, `abre a chamada com as 2 presentes marcadas — ${r.join(', ')}`);
  await p.evaluate(() => fecharFolha()); await p.waitForTimeout(150);

  /* 5) a administração faz a chamada por quem esqueceu: fica gravada como dada por quem dá a aula */
  r = await p.evaluate(() => { const x = [...aulasDoMesAteHoje(S, MES_ATUAL)].reverse().find(y => !(y.au && y.au.feita) && y.quem !== 'kamala') || [...aulasDoMesAteHoje(S, MES_ATUAL)].reverse().find(y => !(y.au && y.au.feita)); return {sid:x.sid, quem:x.quem, instr:x.t.instr}; });
  await p.click(`#chamSem [data-v="${r.sid}"]`); await p.waitForTimeout(200);
  await p.click('#sheet [data-act="salvarChamada"][data-v="vazia"]'); await p.waitForTimeout(250);
  const r2 = await p.evaluate(s => ({au:S.aulas[s], feita:!!document.querySelector(`#chamFeitas [data-v="${s}"]`), sem:!!document.querySelector(`#chamSem [data-v="${s}"]`), vis:UI.escolaVis}), r.sid);
  conf(r2.au && r2.au.feita && r2.au.instr === r.quem && r2.au.sub === (r.quem !== r.instr) && r2.feita && !r2.sem && r2.vis === 'chamadas', `a Dessa fez a chamada de ${r.quem}: gravada como dela, saiu de "Sem chamada" e foi para "Feitas" — ${JSON.stringify(r2.au)}`);

  /* 6) filtro por instrutora */
  await p.click('[data-act="chamInstr"][data-v="kamala"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => [...document.querySelectorAll('#chamFeitas .li .s, #chamSem .li .s')].map(e => e.innerText));
  conf(r.length > 0 && r.every(x => /^Kamala/.test(x)), `filtro "Kamala": só aulas dela (${r.length})`);
  await p.click('[data-act="chamInstr"][data-v="todas"]'); await p.waitForTimeout(100);

  /* 7) Trocas sem nada: diz que não tem, em vez do título solto */
  await p.click('[data-act="escolaVis"][data-v="subs"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText);
  conf(/Trocas que já aconteceram\s*\n+\s*Nenhuma troca ainda/.test(r), 'Trocas: "Nenhuma troca ainda." embaixo de "Trocas que já aconteceram"');
  /* 8) voltar do celular volta para Chamadas */
  await p.goBack(); await p.waitForTimeout(200);
  r = await p.evaluate(() => UI.escolaVis);
  conf(r === 'chamadas', `voltar (celular) devolve para Chamadas — ${r}`);
  await c.close();

  /* 9) computador */
  ({c, p} = await abrir(DESSA, '2026-12-15T13:30:00-03:00', guardado, 1280));
  await p.evaluate(() => { UI.escolaVis = 'chamadas'; ir(null, 'escola'); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => document.documentElement.scrollWidth);
  conf(r <= 1280, `computador: sem rolagem para o lado (${r}px)`);
  await p.screenshot({path:__dirname + '/v27-chamadas-computador.png'});
  await c.close(); await b.close();
  console.log('OK', ok.length, '\n' + ok.map(x => ' ✓ ' + x).join('\n'), '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
