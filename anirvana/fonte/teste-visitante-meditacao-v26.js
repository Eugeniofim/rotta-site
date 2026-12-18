// v26: "Veio alguém de outra turma?" e "Aula avulsa ou visitante" em todas as aulas de yoga (com gestantes) e na meditação.
// O dinheiro da avulsa e do Wellhub/GoGood vai para a atividade da aula. Grade real (grade-real.json: turmas e equipe
// exportadas do banco, sem alunos; não vai para o repositório) + alunos inventados. Relógio: terça 08/12/2026 20:45 (Brasília).
const { chromium } = require('playwright'), fs = require('fs');
const linhas = JSON.parse(fs.readFileSync(__dirname + '/grade-real.json'));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const chegam = ls => ls.map(l => ({...l, o:0, x:false, t:'2026-12-04T15:00:00Z'}));
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-08T20:45:00-03:00')});
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(400);
  const T = await p.evaluate(ls => {
    aplicarLinhas(ls, true); religar();
    const h = aulasDoDia(S, '2026-12-08', 'kamala'), por = k => (h.find(x => x.t.atv === k) || {}).t;
    const T = {yoga:por('yoga').id, gest:por('gestantes').id, med:por('meditacao').id};
    const al = (id, nome, atv, plano, tid) => ({id, nome, desde:'2026-11-20', status:'ativo', tel:'(41) 90000-00' + id.slice(-2), mats:[{id:id + '-0', atv, ...(plano ? {plano} : {}), turmas:[tid], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push(al('aY1', 'Yara Inventada', 'yoga', '2x', T.yoga), al('aY2', 'Yuri Inventado', 'yoga', 'wellhub', T.yoga), al('aM1', 'Mara Inventada', 'meditacao', null, T.med), al('aG1', 'Gabi Inventada', 'gestantes', null, T.gest),
      {...al('aX1', 'Xis Saiu', 'yoga', '1x', T.yoga), status:'inativo'});
    salvar(); reRender(); return T;
  }, chegam(linhas));
  conf(T.yoga && T.gest && T.med, `Kamala na terça: yoga ${T.yoga}, gestantes ${T.gest}, meditação ${T.med}`);
  const abre = async tid => { await p.evaluate(tid => { fecharFolha(); folhaChamada(`${HOJE_ISO}_${tid}`); }, tid); await p.waitForTimeout(150);
    return p.evaluate(() => ({visit:!!document.querySelector('#sheet .visit-box'), outros:[...document.querySelectorAll('#sheet [data-act="addExtra"]')].map(e => e.textContent.trim()),
      sum:(document.querySelector('#sheet details summary') || {}).innerText || '', rec:(document.querySelector('#sheet .visit-box .tiny.muted:not(.row *)') || {}).innerText || '', vazia:(document.querySelector('#sheet .vazia-btn small') || {}).innerText || ''})); };
  const antes = await p.evaluate(() => { const f = fechamentoYoga(S, '2026-12'); return {bruto:f.bruto}; });

  /* 1) meditação: as duas partes aparecem */
  let r = await abre(T.med);
  conf(r.visit, 'meditação: tem "Aula avulsa ou visitante"');
  conf(/Veio alguém de outra turma\? \(3\)/.test(r.sum) && ['Yara Inventada', 'Yuri Inventado', 'Gabi Inventada'].every(n => r.outros.includes(n)) && !r.outros.includes('Xis Saiu'), `meditação: "Veio alguém de outra turma?" com alunos de yoga e gestantes (sem quem saiu) — ${r.sum} · ${r.outros.join(', ')}`);
  conf(/Aula avulsa R\$/.test(r.rec) && /Wellhub R\$/.test(r.rec), `meditação: mostra quanto ela recebe — ${r.rec}`);
  conf(!/vale R\$/.test(r.vazia), `meditação: "aula vazia" não promete os R$ 10 da yoga — ${r.vazia}`);
  await (await p.$('#sheet')).screenshot({path:__dirname + '/v26-meditacao.png'});
  /* faz a chamada: aluna da meditação + 2 de outra turma (yoga 2x e Wellhub) + avulsa paga no Pix + visitante Wellhub */
  await p.click('#sheet [data-act="marcar"][data-v="aM1"]');
  await p.evaluate(() => { document.querySelector('#sheet details').open = true; });
  await p.click('#sheet [data-act="addExtra"][data-v="aY1"]'); await p.click('#sheet [data-act="addExtra"][data-v="aY2"]');
  await p.fill('#visNome', 'Visitante Pix'); await p.click('#sheet [data-act="visitAdd"]');
  await p.fill('#visNome', 'Visitante Wellhub'); await p.click('#sheet [data-act="opt"][data-grp="visTipo"][data-v="wellhub"]'); await p.click('#sheet [data-act="visitAdd"]');
  await p.click('#sheet .sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(250);
  r = await p.evaluate(tid => { const sid = `${HOJE_ISO}_${tid}`, ps = S.presencas.filter(x => x.s === sid); const pg = S.pagamentos.filter(x => x.avulsa && x.s === sid);
    const f = fechamentoYoga(S, '2026-12'), l = f.linhas.find(x => x.id === 'kamala'), rec = receitaMes(S, '2026-12').linhas.find(x => x.atv === 'meditacao');
    return {tipos:ps.map(x => (x.a || x.nome) + ':' + x.t).sort(), pg:pg.map(x => x.valor), avulsa:valorAvulsa('meditacao'), wh:S.regras.planos.wellhub, pct:S.regras.pct.meditacao, med:l && l.extras.meditacao, bruto:f.bruto, rec:rec && rec.bruto}; }, T.med);
  conf(r.tipos.length === 5 && r.tipos.includes('aY1:outra') && r.tipos.includes('aY2:wellhub') && r.tipos.includes('Visitante Pix:avulsa') && r.tipos.includes('Visitante Wellhub:wellhub'), `meditação salva: 5 presentes — ${r.tipos.join(' | ')}`);
  conf(r.pg.length === 1 && r.pg[0] === r.avulsa, `avulsa paga vira pagamento com o valor da meditação (${r.pg})`);
  const esperado = Math.round(r.pct * (r.avulsa + 2 * r.wh) * 100) / 100;
  conf(Math.abs((r.med || 0) - esperado) < .02, `repasse: a Kamala recebe ${Math.round(r.pct * 100)}% da avulsa + 2 Wellhub na meditação (${r.med} = ${esperado})`);
  conf(r.bruto === antes.bruto, `o dinheiro da meditação não entra no bolo da yoga (${antes.bruto} → ${r.bruto})`);
  conf(Math.abs((r.rec || 0) - (r.avulsa + 2 * r.wh)) < .02, `receita do mês: avulsa e Wellhub contam na meditação (${r.rec})`);

  /* 2) gestantes também */
  r = await abre(T.gest);
  conf(r.visit && /Veio alguém de outra turma/.test(r.sum) && r.outros.includes('Yara Inventada') && r.outros.includes('Mara Inventada'), `gestantes: as duas partes — ${r.sum}`);
  /* 3) yoga continua com tudo e agora mostra também quem é da meditação */
  r = await abre(T.yoga);
  conf(r.visit && r.outros.includes('Mara Inventada') && r.outros.includes('Gabi Inventada'), `yoga: as duas partes, com alunos da meditação e gestantes — ${r.outros.join(', ')}`);
  await p.click('#sheet [data-act="marcar"][data-v="aY1"]');
  await p.evaluate(() => { document.querySelector('#sheet details').open = true; }); await p.click('#sheet [data-act="addExtra"][data-v="aM1"]');
  await p.click('#sheet .sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(250);
  r = await p.evaluate(tid => { const sid = `${HOJE_ISO}_${tid}`, f = fechamentoYoga(S, '2026-12'), l = f.linhas.find(x => x.id === 'kamala');
    return {tipos:S.presencas.filter(x => x.s === sid).map(x => x.a + ':' + x.t).sort(), c:l.c}; }, T.yoga);
  conf(r.tipos.join() === 'aM1:outra,aY1:2x' && r.c['2x'] === 1 && Object.values(r.c).reduce((s, v) => s + v, 0) === 1, `yoga: a aluna da meditação conta presença, mas não entra na conta da yoga — ${r.tipos.join(' | ')}`);

  /* 4) outras atividades (ex.: musicalização) não ganham a caixa de visitante */
  r = await p.evaluate(() => { const t = TURMAS.find(x => x.atv === 'musicalizacao'); if (!t) return null; fecharFolha(); folhaChamada(`2026-12-12_${t.id}`); return !!document.querySelector('#sheet .visit-box'); });
  conf(r === true, 'musicalização: com caixa de visitante (v34: toda chamada aceita visitante)');
  await c.close(); await b.close();
  console.log('OK', ok.length, '\n' + ok.map(x => ' ✓ ' + x).join('\n'), '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
