// v38 (urgente, 30/12): quem pagou no balcão com a aula escolhida e não veio sumia de todas as chamadas.
// Caminhos: tirar da chamada, aula vazia, "não teve aula", registro antigo já solto. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = process.env.URL_TESTE || 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const sInstr = (id) => ({token:'x', papel:'instrutor', quem:id, nome:'Instrutora', v:1});
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const toque = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const opt = (p, grp, v) => toque(p, `.opt[data-grp="${grp}"][data-v="${v}"]`);
  const A = '2026-12-29_esp-TA', B = '2026-12-30_esp-TB', C = '2026-12-31_esp-TC';

  /* Dessa, 28/12: férias inventadas com três aulas de yoga (29, 30 e 31/12), valores como os do Espaço */
  let {c, p} = await abrir(DESSA, '2026-12-28T10:00:00-03:00');
  const X = await p.evaluate(() => {
    const yogaI = EQUIPE.filter(q => q.ativo !== false && (q.atvs || []).includes('yoga')).map(q => q.id);
    S.periodos = [{id:'peT', nome:'Férias Inventadas', de:'2026-12-21', ate:'2027-01-03', para:'todas'}];
    const esp = (id, d, instr) => ({id, atv:'yoga', nome:'Yoga Férias', dia:pd(d).getDay(), h:'19:30', sala:'Casa Luz', instr, desde:d, ate:d, periodo:'peT'});
    S.turmasNovas = (S.turmasNovas || []).concat([esp('esp-TA', '2026-12-29', yogaI[0]), esp('esp-TB', '2026-12-30', yogaI[1]), esp('esp-TC', '2026-12-31', yogaI[2] || yogaI[0])]);
    S.regras.planos.avulsa = 45; S.regras.pct.yoga = .7; S.regras.aulaVazia = 10; S.regras.aulaVaziaFerias = 25; S.regras.piso = false;
    S.regras.avulsasExtra = [{id:'vxC', nome:'Casal inventado', valor:100, pessoas:2}];
    S.pacotes = [{id:'pk5', nome:'5 aulas férias', atv:'yoga', tipo:'aulas', aulas:5, valor:250}];
    religarTurmas(); salvar(); return {iA:yogaI[0], iB:yogaI[1], iC:yogaI[2] || yogaI[0]};
  });
  /* registra no balcão, como a Dessa: atividade yoga, nome, valor, aula, Pix */
  const registrar = async (nome, preco, sid) => {
    await p.evaluate(() => folhaAvulsa('yoga')); await p.waitForTimeout(80);
    await p.fill('#avNome', nome); if (preco) await opt(p, 'avPreco', preco); if (sid) await opt(p, 'avAula', sid); await opt(p, 'avPago', 'pix');
    await p.evaluate(() => $('#fAvulsa').requestSubmit()); await p.waitForTimeout(120);
    return p.evaluate(n => S.pagamentos.find(x => x.nome === n).id, nome);
  };
  const pgCasal = await registrar('Casal Inventado', 'vx:vxC', A);
  const pgVazia = await registrar('Dupla Vazia Inventada', '', A);
  const pgCanc = await registrar('Pessoa Cancelada Inventada', '', A);
  const pgFut = await registrar('Pessoa Futura Inventada', '', C);
  /* registro antigo, com o formato do que ficou solto antes da v38 (aula de 29/12 já feita, sem presença) */
  await p.evaluate(() => { S.pagamentos.push({id:'pgOld', avulsa:true, balcao:true, tipo:'avulsa', nome:'Registro Antigo Inventado', s:'2026-12-27_esp-TX', atv:'yoga', instr:'kamala', mes:'2026-12', valor:45, d:'2026-12-27', metodo:'pix'}); salvar(); });
  let r = await p.evaluate(([A, pg]) => ({pg:S.pagamentos.find(x => x.id === pg), pr:S.presencas.filter(x => x.pg === pg)}), [A, pgCasal]);
  conf(r.pg.s === A && r.pg.n === 2 && r.pg.valor === 100 && r.pr.length === 1 && r.pr[0].s === A, 'registro do casal ligado à aula de 29/12, 2 pessoas, R$ 100');
  let guardado = await guardar(p); await c.close();

  /* 29/12, depois da aula A: o casal não veio (tirado da chamada); a dupla: aula vazia */
  ({c, p} = await abrir(sInstr(X.iA), '2026-12-29T21:00:00-03:00', guardado));
  await p.evaluate(s => folhaChamada(s), A); await p.waitForTimeout(100);
  r = await p.evaluate(() => CHAMADA.visitantes.map(v => v.nome));
  conf(r.includes('Casal Inventado') && r.includes('Dupla Vazia Inventada'), `os registrados aparecem na chamada de 29/12 (${r.length})`);
  /* tira o casal e a pessoa cancelada pelo botão de tirar, e confere que voltam na mesma folha como "Já pagou no balcão" */
  for (const n of ['Casal Inventado', 'Pessoa Cancelada Inventada', 'Dupla Vazia Inventada']){ const i = await p.evaluate(n => CHAMADA.visitantes.findIndex(v => v.nome === n), n); await toque(p, `[data-act="visitDel"][data-v="${i}"]`); await p.waitForTimeout(60); }
  r = await p.evaluate(pg => !!document.querySelector(`[data-act="visitBalcao"][data-v="${pg}"]`), pgCasal);
  conf(r, 'tirado da chamada, o casal volta para "Já pagou no balcão" na mesma folha (se tirou por engano)');
  await p.fill('#visNome', 'Visitante Inventada Pagou'); await opt(p, 'visPago', 'pix'); await toque(p, '[data-act="visitAdd"]'); await p.waitForTimeout(60);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(pg => ({pr:S.presencas.filter(x => x.pg === pg).length, pg:S.pagamentos.find(x => x.id === pg)}), pgCasal);
  conf(r.pr === 0 && r.pg && !r.pg.cancelado && r.pg.valor === 100, 'chamada salva sem o casal: o pagamento fica (sem presença), sem ser apagado');
  guardado = await guardar(p); await c.close();

  /* a dupla: outra aula de 29/12 vira "aula vazia"; a cancelada: "não teve aula" (refeito numa aula só para eles) */
  ({c, p} = await abrir(DESSA, '2026-12-29T22:00:00-03:00', guardado));
  await p.evaluate(([pgV, pgC]) => {
    S.turmasNovas.push({id:'esp-TV', atv:'yoga', nome:'Yoga Férias manhã', dia:2, h:'08:00', sala:'Casa Luz', instr:EQUIPE.find(q => (q.atvs || []).includes('yoga')).id, desde:'2026-12-29', ate:'2026-12-29', periodo:'peT'}); religarTurmas();
    const pv = S.pagamentos.find(x => x.id === pgV); pv.s = '2026-12-29_esp-TV'; S.presencas.push({s:'2026-12-29_esp-TV', a:null, nome:pv.nome, t:'avulsa', tipo:'avulsa', balcao:true, pago:'pix', valor:pv.valor, n:1, pg:pgV});
    const pc = S.pagamentos.find(x => x.id === pgC); pc.s = '2026-12-29_esp-TV'; S.presencas.push({s:'2026-12-29_esp-TV', a:null, nome:pc.nome, t:'avulsa', tipo:'avulsa', balcao:true, pago:'pix', valor:pc.valor, n:1, pg:pgC});
    salvar(); }, [pgVazia, pgCanc]);
  await p.evaluate(() => folhaChamada('2026-12-29_esp-TV')); await p.waitForTimeout(100);
  while (await p.evaluate(() => CHAMADA.visitantes.length)){ await toque(p, '[data-act="visitDel"][data-v="0"]'); await p.waitForTimeout(60); }
  await toque(p, '[data-act="salvarChamada"][data-v="vazia"]'); await p.waitForTimeout(150);
  r = await p.evaluate(([pgV, pgC]) => ({v:S.presencas.filter(x => x.pg === pgV).length, c:S.presencas.filter(x => x.pg === pgC).length, au:S.aulas['2026-12-29_esp-TV']}), [pgVazia, pgCanc]);
  conf(r.v === 0 && r.c === 0 && r.au && r.au.vazia, 'aula vazia: os dois saem da chamada e o pagamento fica');
  guardado = await guardar(p); await c.close();

  /* 30/12, aula B, com outra instrutora: quem não veio aparece em "Já pagou no balcão" */
  ({c, p} = await abrir(sInstr(X.iB), '2026-12-30T21:00:00-03:00', guardado));
  await p.evaluate(s => folhaChamada(s), B); await p.waitForTimeout(100);
  r = await p.evaluate(() => [...document.querySelectorAll('[data-act="visitBalcao"]')].map(e => e.dataset.v));
  conf(r.includes(pgCasal), 'tirado da chamada de ontem: o casal aparece em "Já pagou no balcão" hoje');
  conf(r.includes(pgVazia), 'aula vazia ontem: aparece hoje');
  conf(r.includes('pgOld'), 'registro antigo que já estava solto (antes da v38): aparece, sem mexer à mão nos dados');
  conf(!r.includes(pgFut), 'quem já está em outra chamada (31/12) não é oferecido de novo');
  const nPg = await p.evaluate(() => S.pagamentos.length);
  await toque(p, `[data-act="visitBalcao"][data-v="${pgCasal}"]`); await p.waitForTimeout(80);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(([B, pg, me, ontem]) => { const pr = S.presencas.filter(x => x.pg === pg), pgx = S.pagamentos.find(x => x.id === pg);
    const fy = fechamentoYoga(S, '2026-12'), l = fy.linhas.find(x => x.id === me) || {c:{}}, lA = fy.linhas.find(x => x.id === ontem) || {c:{}};
    return {pr, pg:pgx, n:S.pagamentos.length, l:{avulsa:l.c.avulsa, aReceber:l.aReceber}, lA:{avulsa:lA.c.avulsa}}; }, [B, pgCasal, X.iB, X.iA]);
  conf(r.pr.length === 1 && r.pr[0].s === B && r.pr[0].n === 2 && r.pr[0].valor === 100, `o casal entra na chamada de hoje: 2 pessoas, R$ 100 (${JSON.stringify(r.pr.map(x => [x.s, x.n, x.valor]))})`);
  conf(r.n === nPg && r.pg.valor === 100 && !r.pg.cancelado, 'sem pagamento novo (nada em dobro)');
  conf(r.pg.s === B && r.pg.instr === X.iB && r.pg.mes === '2026-12', `o pagamento passa para a aula de hoje e para a professora de hoje (mês ${r.pg.mes})`);
  if (X.iA !== X.iB) conf(r.lA.avulsa === 1, `a professora de ontem conta só a visitante que veio, não o casal (veio ${r.lA.avulsa})`);
  conf(r.l.avulsa === 2 && Math.abs(r.l.aReceber - 63) < 0.011, `a professora de hoje recebe pelas 2 pessoas: 70% de 2 × R$ 45 = R$ 63 (veio ${r.l.aReceber})`);
  guardado = await guardar(p); await c.close();

  /* "não teve aula": a pessoa cancelada sai da aula e volta a ser oferecida; o casal, já usado, não é oferecido de novo */
  ({c, p} = await abrir(DESSA, '2026-12-30T22:00:00-03:00', guardado));
  await p.evaluate(([pg, C]) => { const pc = S.pagamentos.find(x => x.id === pg); pc.s = C; S.presencas.push({s:C, a:null, nome:pc.nome, t:'avulsa', tipo:'avulsa', balcao:true, pago:'pix', valor:pc.valor, n:1, pg}); salvar(); }, [pgCanc, C]);
  await p.evaluate(s => ACT.naoTeveAula({v:s}), C); await p.waitForTimeout(120);
  r = await p.evaluate(pg => ({pr:S.presencas.filter(x => x.pg === pg).length, pg:S.pagamentos.find(x => x.id === pg)}), pgCanc);
  conf(r.pr === 0 && r.pg && !r.pg.cancelado, '"não teve aula": sai da aula e o pagamento fica');
  /* a pessoa futura, que estava na aula de 31/12, também fica solta */
  await p.evaluate(() => { S.turmasNovas.push({id:'esp-TD', atv:'yoga', nome:'Yoga Férias', dia:5, h:'19:30', sala:'Casa Luz', instr:EQUIPE.find(q => (q.atvs || []).includes('yoga')).id, desde:'2027-01-02', ate:'2027-01-02', periodo:'peT'}); religarTurmas(); salvar(); });
  await p.evaluate(() => folhaChamada('2027-01-02_esp-TD')); await p.waitForTimeout(100);
  r = await p.evaluate(() => [...document.querySelectorAll('[data-act="visitBalcao"]')].map(e => e.dataset.v));
  conf(r.includes(pgCanc) && r.includes(pgFut), 'depois do "não teve aula", quem estava na aula aparece na próxima chamada');
  conf(!r.includes(pgCasal), 'o casal, que já está na chamada de 30/12, não aparece de novo');
  await p.evaluate(() => fecharFolha());

  /* Mensalidades: mesma regra; pacote mostra as aulas usadas */
  await p.evaluate(() => { S.pagamentos.push({id:'pgPk', avulsa:true, balcao:true, tipo:'visita', nome:'Pacote Inventado', atv:'yoga', instr:'kamala', mes:'2026-12', valor:250, d:'2026-12-28', metodo:'cartao', pk:'pk5', pkNome:'5 aulas férias', aulas:5});
    S.presencas.push({s:'2026-12-29_esp-TA', a:null, nome:'Pacote Inventado', t:'avulsa', pago:'pacote', pkPg:'pgPk', valor:50, n:1}, {s:'2026-12-30_esp-TB', a:null, nome:'Pacote Inventado', t:'avulsa', pago:'pacote', pkPg:'pgPk', valor:50, n:1});
    UI.tab.admin = 'mensalidades'; UI.mensVis = 'alunos'; salvar(); render(); });
  r = await p.evaluate(() => document.body.innerText);
  conf(/Pacote Inventado[\s\S]{0,160}2 de 5 aulas usadas/.test(r), 'pacote: "2 de 5 aulas usadas" (antes "aula a escolher")');
  conf(/Pessoa Cancelada Inventada[\s\S]{0,200}aula a escolher \(não veio em 31\/12\)/.test(r), 'quem não veio aparece como "aula a escolher (não veio em …)"');
  conf(!/Casal Inventado[\s\S]{0,200}aula a escolher/.test(r), 'o casal, já na chamada, não aparece mais como "aula a escolher"');
  await c.close();

  conf(!erros.length, `sem erro de página${erros.length ? ': ' + [...new Set(erros)].slice(0, 3).join(' | ') : ''}`);
  console.log(`${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`); falhas.forEach(f => console.log('  FALHA', f)); ok.forEach(f => console.log('  ok', f));
  await b.close(); process.exit(falhas.length ? 1 : 0); })();
