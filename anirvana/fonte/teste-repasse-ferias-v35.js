// v35 (áudio da Dessa, 18/12): na yoga de férias a instrutora recebe 70% da avulsa normal (R$ 45 → R$ 31,50) por pessoa,
// mesmo quando a pessoa pagou mais (férias, pacote). A sobra fica com o Espaço, que paga a aula vazia das férias (R$ 25). Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const perto = (a, b) => Math.abs(a - b) < .011;
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-21T20:00:00-03:00')});   /* segunda, primeiro dia das férias, depois das aulas */
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, DESSA);
  await p.reload(); await p.waitForTimeout(400);
  const folha = () => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');
  const toque = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const opt = (grp, v) => toque(`.opt[data-grp="${grp}"][data-v="${v}"]`);
  const corpo = () => p.evaluate(() => document.body.innerText);
  const addVis = async (nome, pago, preco) => { await p.fill('#visNome', nome); if (preco !== undefined) await opt('visPreco', preco); await opt('visPago', pago); await toque('[data-act="visitAdd"]'); await p.waitForTimeout(80); };
  const salvarCh = async () => { await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150); };

  /* período de férias, valores e pacotes inventados (iguais aos da Dessa: R$ 45 a avulsa; 5 aulas R$ 250; 10 aulas R$ 450) */
  await p.evaluate(() => {
    S.periodos = [{id:'pfT', nome:'Férias Inventadas', de:'2026-12-21', ate:'2027-01-03', para:[]}];
    S.regras.planos.avulsa = 45; S.regras.pct.yoga = .7; S.regras.aulaVazia = 10; S.regras.aulaVaziaFerias = 25; S.regras.piso = false;
    S.regras.avulsasExtra = [{id:'vxF', nome:'Férias · visitante', valor:60, pessoas:1, de:'2026-12-21', ate:'2027-01-03'}, {id:'vxC', nome:'Casal inventado', valor:80, pessoas:2}];
    S.pacotes = [{id:'pk5', nome:'5 aulas férias', atv:'yoga', tipo:'aulas', aulas:5, valor:250}, {id:'pk10', nome:'10 aulas férias', atv:'yoga', tipo:'aulas', aulas:10, valor:450}];
    salvar();
  });
  const yoga = await p.evaluate(() => { const l = d => aulasDoDia(S, d).filter(x => x.t.atv === 'yoga').map(x => ({sid:`${d}_${x.t.id}`, instr:x.quem || x.t.instr})); return {f1:l('2026-12-21'), f2:l('2026-12-22'), f3:l('2026-12-23'), n:l('2026-12-14')}; });
  conf(yoga.f1.length >= 2 && yoga.f2.length >= 1 && yoga.n.length >= 1, `há aulas de yoga nos dias do teste (${yoga.f1.length}/${yoga.f2.length}/${yoga.n.length})`);
  const A1 = yoga.f1[0], A2 = yoga.f1[1], A3 = yoga.f2[0], AN = yoga.n[0];
  const foto = () => p.evaluate(() => { const f = fechamentoYoga(S, '2026-12'), r = receitaMes(S, '2026-12').linhas.find(l => l.atv === 'yoga') || {bruto:0, instr:0, ea:0};
    return {bruto:f.bruto, pool:f.pool, exc:f.excedente, so:f.soEspaco, vzF:f.vaziasFerias, tot:f.linhas.reduce((s, l) => s + l.yogaFinal, 0), L:Object.fromEntries(f.linhas.map(l => [l.id, {ar:l.aReceber, av:l.c.avulsa, ext:l.avExtra, vz:l.c.vazia, vzF:l.c.vaziaF || 0, vf:l.vaziaFerias, yoga:l.yogaFinal}])), r:{bruto:r.bruto, instr:r.instr, ea:r.ea}}; });
  const f0 = await foto();
  const d = (a, b, id, k) => (b.L[id] ? b.L[id][k] : 0) - (a.L[id] ? a.L[id][k] : 0);

  /* 1) chamada de férias: o que a instrutora vê que recebe */
  await p.evaluate(s => folhaChamada(s), A1.sid); await p.waitForTimeout(150);
  let h = await folha();
  conf(/Férias · visitante R\$\s?31,50/.test(h), 'chamada: visitante de férias (R$ 60) mostra R$ 31,50 para a instrutora');
  conf(/5 aulas férias R\$\s?31,50 por aula/.test(h) && /10 aulas férias R\$\s?31,50 por aula/.test(h), 'chamada: pacotes de 5 e de 10 aulas mostram R$ 31,50 por aula');
  conf(/Casal inventado R\$\s?28,00 por pessoa/.test(h), 'chamada: casal mais barato (R$ 80 para 2) segue 70% do que pagou: R$ 28 por pessoa');
  await addVis('Visitante Férias Inventada', 'pix', 'vxF');
  await addVis('Pacote Cinco Inventada', 'pix', 'pk:pk5');
  await addVis('Avulsa Normal Inventada', 'pix', '');
  await salvarCh();
  const f1 = await foto();
  conf(perto(d(f0, f1, A1.instr, 'ar'), 3 * 31.5) && perto(d(f0, f1, A1.instr, 'ext'), 0), `instrutora: 3 alunos × R$ 31,50 = R$ 94,50 (veio ${d(f0, f1, A1.instr, 'ar').toFixed(2)})`);
  conf(perto(f1.bruto - f0.bruto, 45 + 45 + 45), `conta das instrutoras: R$ 45 (férias) + R$ 45 (1ª aula do pacote) + R$ 45 = R$ 135 (veio ${(f1.bruto - f0.bruto).toFixed(2)})`);
  conf(perto(f1.exc, f0.exc), `a sobra do mês não muda com férias e pacote (o pacote entra aula por aula): ${f0.exc.toFixed(2)} → ${f1.exc.toFixed(2)}`);
  conf(perto(f1.so - f0.so, 15 + 205), `fica com o Espaço por enquanto: R$ 15 das férias + R$ 205 do pacote (4 aulas por usar + R$ 25) (veio ${(f1.so - f0.so).toFixed(2)})`);
  conf(perto(f1.r.bruto - f0.r.bruto, 60 + 250 + 45) && perto(f1.r.ea - f0.r.ea, 355 - .7 * 135), `balanço do Espaço: entrou R$ 355, o Espaço fica com R$ ${(355 - .7 * 135).toFixed(2)} (veio ${(f1.r.ea - f0.r.ea).toFixed(2)})`);
  conf(perto(f1.tot - f0.tot, f1.r.instr - f0.r.instr), 'o que as instrutoras recebem bate com o repasse do balanço');

  /* 2) próxima aula: usa o pacote → mais R$ 31,50, sem dinheiro novo */
  await p.evaluate(s => folhaChamada(s), A3.sid); await p.waitForTimeout(150);
  h = await folha(); conf(/Pacote Cinco Inventada · 5 aulas férias \(1 de 5 usadas\)/.test(h), 'o pacote aparece na aula seguinte (1 de 5 usadas)');
  await toque('[data-act="visitPacote"]'); await p.waitForTimeout(80); await salvarCh();
  const f2 = await foto();
  conf(perto(d(f1, f2, A3.instr, 'ar'), 31.5) && perto(f2.bruto - f1.bruto, 45) && perto(f2.exc, f1.exc) && perto(f2.r.bruto, f1.r.bruto), `aula do pacote: instrutora + R$ 31,50, a aula entra na conta agora e não entra dinheiro novo (veio ${d(f1, f2, A3.instr, 'ar').toFixed(2)})`);
  conf(perto(f2.tot - f1.tot, f2.r.instr - f1.r.instr), 'aula do pacote: repasse do balanço acompanha');

  /* 3) casal mais barato: segue 70% do que pagou (não muda) */
  await p.evaluate(s => folhaChamada(s), A3.sid); await p.waitForTimeout(150);
  await addVis('Casal Inventado', 'dinheiro', 'vxC'); await salvarCh();
  const f3 = await foto();
  conf(perto(d(f2, f3, A3.instr, 'ar'), 56) && perto(f3.so - f2.so, 0), `casal R$ 80: instrutora + R$ 56 (70% do que pagou), nada a mais para o Espaço (veio ${d(f2, f3, A3.instr, 'ar').toFixed(2)})`);

  /* 4) aula vazia nas férias: R$ 25, pagos pelo Espaço (não mexe na divisão das outras) */
  await p.evaluate(s => folhaChamada(s), A2.sid); await p.waitForTimeout(150);
  h = await folha(); conf(/Ninguém veio · aula vazia[\s\S]{0,60}vale R\$\s?25,00 para você/.test(h), 'chamada de férias sem ninguém: botão diz "vale R$ 25,00 para você"');
  await toque('.vazia-btn[data-act="salvarChamada"][data-v="vazia"]'); await p.waitForTimeout(150);
  conf(/Aula vazia registrada · vale R\$\s?25,00/.test(await p.evaluate(() => $('#toast') ? $('#toast').innerText : '')), 'aviso: "Aula vazia registrada · vale R$ 25,00"');
  const f4 = await foto();
  conf(d(f3, f4, A2.instr, 'vzF') === 1 && perto(d(f3, f4, A2.instr, 'vf'), 25) && perto(d(f3, f4, A2.instr, 'ar'), 0), 'vazia nas férias: conta como vazia de férias, R$ 25, fora da soma por presença');
  conf(perto(f4.exc, f3.exc) && perto(f4.vzF - f3.vzF, 25), `a sobra/falta do mês não muda (o Espaço paga): ${f3.exc.toFixed(2)} → ${f4.exc.toFixed(2)}`);
  conf(perto(f4.r.instr - f3.r.instr, 25) && perto(f4.r.ea - f3.r.ea, -25), 'balanço: + R$ 25 de repasse, − R$ 25 para o Espaço');
  conf(perto(f4.tot - f3.tot, 25), 'total das instrutoras sobe R$ 25');

  /* 5) aula vazia fora das férias continua R$ 10, da divisão normal */
  await p.evaluate(a => { S.aulas[a.sid] = {id:a.sid, d:a.sid.slice(0, 10), turma:a.sid.slice(11), instr:a.instr, feita:true, vazia:true}; salvar(); }, AN);
  const f5 = await foto();
  conf(d(f4, f5, AN.instr, 'vz') === 1 && perto(d(f4, f5, AN.instr, 'ar'), 10) && perto(f5.exc - f4.exc, -10), 'vazia em 14/12 (sem férias): R$ 10 da divisão, como sempre');

  /* 6) telas */
  await p.evaluate(() => { UI.fechMes = '2026-12'; const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'fechamento'; reRender(); }); await p.waitForTimeout(200);
  let t = await corpo();
  conf(/Yoga — turmas · Dezembro/i.test(t), 'abriu o fechamento de dezembro');
  conf(/vazia nas férias = R\$\s?25,00 \(o Espaço paga\)/.test(t), 'fechamento: "vazia nas férias = R$ 25,00 (o Espaço paga)"');
  conf(/a instrutora recebe a avulsa normal \(R\$\s?31,50\)/.test(t), 'fechamento explica: férias, pacote e visitante = avulsa normal (R$ 31,50)');
  conf(/sem R\$\s?175,00 de férias e pacotes/.test(t) && /\+ R\$\s?25,00 de aulas vazias nas férias, pagas pelo Espaço/.test(t), 'fechamento mostra o que fica fora (R$ 15 + R$ 250 − 2 aulas usadas = R$ 175) e as vazias pagas pelo Espaço (R$ 25)');
  conf(/1 vazia nas férias/.test(t), 'tabela: "1 vazia nas férias" na linha da instrutora');
  await p.evaluate(i => { UI.role = 'instrutor'; UI.who.instrutor = i; UI.meuMes = '2026-12'; ir('instrutor', NAV.instrutor.find(x => /mes|mês/i.test(x[0]) || /mes/i.test(x[1] || ''))?.[0] || 'meumes'); }, A2.instr); await p.waitForTimeout(200);
  t = await corpo();
  conf(/1 aula vazia nas férias[\s\S]{0,80}vale R\$\s?25,00 · o Espaço paga/.test(t), 'Meu mês da instrutora: "1 aula vazia nas férias · vale R$ 25,00 · o Espaço paga"');
  conf(/Aluno avulso, de férias ou de pacote vale como aula avulsa: R\$\s?31,50/.test(t) && /nas férias, R\$\s?25,00, pagos pelo Espaço/.test(t), 'Meu mês explica a regra das férias');
  await p.evaluate(() => { UI.role = 'admin'; const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'regras'; reRender(); }); await p.waitForTimeout(200);
  t = await corpo();
  conf(/Ela recebe no máximo a avulsa normal \(R\$\s?31,50\)/.test(t) && /quem paga a aula vazia é o Espaço/.test(t), 'Regras explicam a avulsa normal e a vazia das férias');

  /* 7) backup/planilha monta sem erro e tem a coluna da vazia de férias */
  const bk = await p.evaluate(() => { const orig = XLS.livro; try { let cap = null; XLS.livro = (a, o) => { cap = a; return orig(a, o); }; montarBackup(S, {ate:'2026-12'}); const txt = JSON.stringify(cap.map(a => a.linhas)); return /VAZIA FÉRIAS \(EA\)/.test(txt) ? 'ok' : 'sem coluna'; } catch (e) { return 'erro: ' + e.message; } finally { XLS.livro = orig; } });
  conf(bk === 'ok', `planilha do backup tem "VAZIA FÉRIAS (EA)" (${bk})`);

  await b.close();
  ok.forEach(t => console.log('ok  ', t)); falhas.forEach(t => console.log('FALHA', t)); erros.forEach(t => console.log('ERRO', t));
  console.log(`\n${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`);
})();
