// v25: a instrutora consegue fazer a chamada no app de verdade (as aulas saem da grade, não precisam existir antes).
// Grade real (grade-real.json: turmas e equipe exportadas do banco, sem alunos; não vai para o repositório) + alunos inventados. Relógio simulado: terça 08/12/2026 19:20 (Brasília).
const { chromium } = require('playwright'), fs = require('fs');
const linhas = JSON.parse(fs.readFileSync(__dirname + '/grade-real.json'));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const chegam = ls => ls.map(l => ({...l, o:0, x:false, t:'2026-12-04T15:00:00Z'}));
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  /* alunos inventados nas turmas de terça da Kamala */
  const semear = async p => p.evaluate(ls => {
    aplicarLinhas(ls, true); religar();
    const ts = aulasDoDia(S, '2026-12-08', 'kamala').filter(x => x.t.atv === 'yoga');
    window.__t = ts.map(x => x.t.id);
    const al = (id, nome, tid) => ({id, nome, desde:'2026-11-20', status:'ativo', tel:'(41) 90000-00' + id.slice(-2), mats:[{id:id + '-0', atv:'yoga', plano:'2x', turmas:[tid], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push(al('aZ01', 'Aluna Inventada Um', ts[0].t.id), al('aZ02', 'Aluno Inventado Dois', ts[0].t.id), al('aZ03', 'Aluna Inventada Tres', ts[0].t.id));
    salvar(); reRender();
    return ts.map(x => x.t.h + ' ' + x.t.id);
  }, chegam(linhas));

  /* 1) Kamala, terça 19:20: as aulas de hoje têm botão de chamada */
  let {c, p} = await abrir({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1}, '2026-12-08T19:20:00-03:00');
  const ts = await semear(p);
  conf(ts.length >= 1, `Kamala tem yoga na terça (grade real): ${ts.join(' | ')}`);
  let r = await p.evaluate(() => { const h = aulasDeHoje('kamala'); return {n:h.length, txt:document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText,
    btns:[...document.querySelectorAll('[data-act="chamada"]')].map(e => e.innerText.trim()), hs:h.map(x => x.t.h + (jaComecou(x.t, HOJE_ISO) ? '+' : '-'))}; });
  conf(r.n >= 1 && r.btns.length === r.n, `Hoje: toda aula do dia tem botão (${r.btns.join(' / ')}) — ${r.hs.join(' ')}`);
  conf(r.btns.some(x => /Fazer chamada/.test(x)), 'Hoje: aula que já começou → "Fazer chamada"');
  conf(/Aulas dadas em dezembro/.test(r.txt) && !/outubro/i.test(r.txt), 'o arco mostra o mês de agora (dezembro), não "outubro"');
  await (await p.$('.split .card')).screenshot({path:__dirname + '/v25-hoje-instrutora.png'});
  /* 2) faz a chamada da turma com os alunos inventados */
  const sid = await p.evaluate(() => `${HOJE_ISO}_${window.__t[0]}`);
  await p.click(`[data-act="chamada"][data-v="${sid}"]`); await p.waitForTimeout(200);
  r = await p.evaluate(() => [...document.querySelectorAll('#sheet .roll .nm')].map(e => e.innerText));
  conf(r.length === 3 && r.some(n => /Aluna Inventada/.test(n)), `chamada abre com os matriculados — ${r.join(', ')}`);
  await p.screenshot({path:__dirname + '/v25-chamada.png'});
  await p.click('#sheet [data-act="marcar"][data-v="aZ01"]'); await p.click('#sheet [data-act="marcar"][data-v="aZ03"]');
  await p.click('#sheet .sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(250);
  r = await p.evaluate(sid => { enfileirar(); return {au:S.aulas[sid], n:S.presencas.filter(x => x.s === sid).length, fila:Object.values(FILA).filter(it => it.c === 'aulas' || it.c === 'presencas').map(it => it.c), pode:podeGravar('aulas') && podeGravar('presencas'), pill:[...document.querySelectorAll('.pill.ok')].map(e => e.innerText).join('|')}; }, sid);
  conf(r.au && r.au.feita && r.au.instr === 'kamala' && r.au.sub === false && r.n === 2, `salvou: aula feita pela Kamala com 2 presentes — ${JSON.stringify(r.au)}`);
  conf(r.pode && r.fila.includes('aulas') && r.fila.includes('presencas'), `a chamada vai para o banco (instrutora pode gravar aulas e presenças) — ${r.fila.join(',')}`);
  conf(/2 presentes/.test(r.pill), `Hoje mostra "2 presentes" — ${r.pill}`);
  r = await p.evaluate(() => { const a = alunoPor(S, 'aZ02'); return freqStatus(S, a); });
  conf(r.st === 'ok', `quem ainda não teve chamada não aparece como "sumido" nesta primeira semana — ${r.txt}`);
  const guardado = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao') o[k] = localStorage.getItem(k); } return o; });
  await c.close();

  /* 3) quinta 10:00: as aulas de terça que ficaram sem chamada aparecem para fazer depois */
  ({c, p} = await abrir({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1}, '2026-12-10T10:00:00-03:00', guardado));
  r = await p.evaluate(sid => { const pend = chamadasPorFazer(S, 'kamala'); const box = document.querySelector('#semChamada'); return {pend:pend.map(x => x.d + ' ' + x.t.h), feita:pend.some(x => x.sid === sid), box:box ? box.innerText : '', btn:box ? box.querySelectorAll('[data-act="chamada"]').length : 0, aula:S.aulas[sid] && S.aulas[sid].feita}; }, sid);
  conf(r.aula, 'a chamada de terça continua lá depois de fechar e abrir o app');
  conf(!r.feita && r.pend.every(x => x >= '2026-12-08'), `pendentes: só desde 08/12 e sem a que já foi feita — ${r.pend.join(' | ')}`);
  conf(r.pend.length === 0 || (r.btn === r.pend.filter(x => !x.startsWith('2026-12-10')).length && /Ficaram sem chamada|Fazer chamada/.test(await p.evaluate(() => document.body.innerText))), `Hoje: "Ficaram sem chamada" com botão em cada uma (${r.btn})`);
  await (await p.$('.split .card')).screenshot({path:__dirname + '/v25-sem-chamada.png'});
  /* Agenda → a turma: aulas recentes com "Corrigir" / "Fazer chamada" */
  await p.evaluate(t => folhaMinhaTurma(t), await p.evaluate(() => window.__t ? window.__t[0] : null) || sid.split('_')[1]); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({txt:$('#sheet').innerText, b:[...document.querySelectorAll('#sheet [data-act="chamada"]')].map(e => e.dataset.v + ':' + e.innerText.trim())}));
  conf(r.b.some(x => x.startsWith(sid) && /Corrigir/.test(x)), `turma na Agenda: a aula de terça aparece com "Corrigir" — ${r.b.join(' | ')}`);
  conf(/2 presentes/.test(r.txt), 'turma na Agenda: mostra quantos vieram');
  await p.screenshot({path:__dirname + '/v25-turma-agenda.png'});
  await c.close();

  /* 4) troca aceita: a aula vai para quem cobre (Sara), sai da lista da Kamala */
  ({c, p} = await abrir({token:'x', papel:'instrutor', quem:'sara', nome:'Sara', v:1}, '2026-12-08T19:20:00-03:00'));
  await semear(p);
  r = await p.evaluate(() => { const tid = window.__t[0]; S.subs.push({id:'sbZ', turma:tid, d:HOJE_ISO, de:'kamala', para:'sara', status:'aceito', motivo:'teste'}); reRender();
    return {sara:aulasDeHoje('sara').some(x => x.t.id === tid), kamala:aulasDeHoje('kamala').some(x => x.t.id === tid), txt:document.body.innerText}; });
  conf(r.sara && !r.kamala && /você cobre Kamala/.test(r.txt), 'troca aceita: a aula aparece para a Sara ("você cobre Kamala") e sai da Kamala');
  r = await p.evaluate(() => { const sid = `${HOJE_ISO}_${window.__t[0]}`; folhaChamada(sid); CHAMADA.presentes.add('aZ02'); ACT.salvarChamada({}); return S.aulas[sid]; });
  conf(r && r.instr === 'sara' && r.sub === true, `chamada da troca: fica como dada pela Sara (conta para ela) — ${JSON.stringify(r)}`);
  await c.close();

  /* 5) administração: alerta de chamadas por fazer sai da grade */
  ({c, p} = await abrir({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, '2026-12-08T19:20:00-03:00'));
  await semear(p);
  r = await p.evaluate(() => (alertasAdmin ? alertasAdmin(S) : []).map(a => a.t).join(' | ')).catch(() => null);
  if (r === null) r = await p.evaluate(() => { const f = Object.keys(window).find(k => /^alertas/i.test(k)); return f ? window[f](S).map(a => a.t).join(' | ') : ''; });
  conf(/chamadas? por fazer/.test(r), `administração: "chamadas por fazer" — ${r}`);
  await c.close(); await b.close();
  console.log('OK', ok.length, '\n' + ok.map(x => ' ✓ ' + x).join('\n'), '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
