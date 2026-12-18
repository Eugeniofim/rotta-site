// v34 #7 cancelar pedido de troca · #8 "O que o app mandou" com 3 e setinha · #9 WhatsApp de hoje: tirar lembrete; vencimento para todos (particular também).
// Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, KAMALA = {token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1}, SARA = {token:'x', papel:'instrutor', quem:'sara', nome:'Sara', v:1};
const QUANDO = '2026-12-18T10:00:00-03:00';
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && !k.startsWith('anirvana_sino_') && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const folha = p => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');
  const toque = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const corpo = p => p.evaluate(() => document.body.innerText);

  /* ===== 0) Dessa: pedidos de troca inventados ===== */
  let {c, p} = await abrir(DESSA, QUANDO);
  const tk = await p.evaluate(() => {
    const ts = TURMAS.filter(t => t.instr === 'kamala' && !t.periodo && !t.aluno && t.atv === 'yoga');
    const prox = (t, desde) => { for (let i = desde; i < 40; i++){ const d = addD(HOJE, i); if (d.getDay() === t.dia && vale(t, iso(d)) && !semAula(iso(d))) return iso(d); } };
    const t = ts[0], d1 = prox(t, 1), d2 = prox(t, 8), d3 = prox(t, 15);
    S.subs = [
      {id:'sbA', turma:t.id, d:d1, de:'kamala', para:null, pedidoPara:null, motivo:'Viagem inventada', status:'aberto', criado:'2026-12-18'},
      {id:'sbB', turma:t.id, d:d2, de:'kamala', para:'sara', motivo:'Consulta inventada', status:'aceito', criado:'2026-12-18'},
      {id:'sbC', turma:t.id, d:d3, de:'kamala', para:null, pedidoPara:null, motivo:'Outro inventado', status:'aberto', criado:'2026-12-18'}];
    salvar(); return {tid:t.id, d1, d2, d3};
  });
  let guardado = await guardar(p); await c.close();

  /* ===== #7 Kamala cancela pela turma e pela agenda ===== */
  ({c, p} = await abrir(KAMALA, QUANDO, guardado));
  await p.evaluate(t => folhaMinhaTurma(t), tk.tid); await p.waitForTimeout(150);
  let h = await folha(p);
  conf(/Troca pedida · aguardando/.test(h) && await p.evaluate(() => !!document.querySelector('#sheet [data-act="cancelarSub"][data-v="sbA"]')), 'turma: troca aguardando tem "Cancelar pedido"');
  conf(await p.evaluate(() => !document.querySelector('#sheet [data-act="cancelarSub"][data-v="sbB"]')) && /Sara vai cobrir/.test(h), 'troca já aceita (Sara cobre) não tem cancelar');
  await toque(p, '#sheet [data-act="cancelarSub"][data-v="sbA"]'); await p.waitForTimeout(200);
  let r = await p.evaluate(() => ({ids:S.subs.map(s => s.id).join(','), folha:$('#sheet').classList.contains('on'), txt:$('#sheet').innerText, body:document.body.innerText}));
  conf(r.ids === 'sbB,sbC', 'pedido cancelado sai da lista de trocas');
  conf(r.folha && /Pedir troca/.test(r.txt), 'a folha da turma continua aberta e o dia volta a ter "Pedir troca"');
  conf(/Pedido cancelado\. A aula de \d\d\/\d\d continua com você/.test(r.body), 'aviso: "Pedido cancelado. A aula continua com você."');
  await p.evaluate(() => { fecharFolha(); ir('instrutor', 'agenda'); }); await p.waitForTimeout(200);
  h = await corpo(p);
  conf(/Suas trocas/.test(h) && /Cancelar pedido/.test(h) && /Esperando alguém aceitar/.test(h), 'agenda: "Suas trocas" com "Cancelar pedido"');
  await toque(p, '[data-act="cancelarSub"][data-v="sbC"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => S.subs.map(s => s.id).join(',')) === 'sbB', 'cancela também pela agenda');
  /* pedido aceito não cancela nem chamando a ação */
  await p.evaluate(() => ACT.cancelarSub({v:'sbB'})); await p.waitForTimeout(100);
  conf(await p.evaluate(() => S.subs.some(s => s.id === 'sbB')) && /Alguém já aceitou/.test(await corpo(p)), 'troca aceita: avisa para falar com quem cobre');
  guardado = {...guardado, ...(await guardar(p))}; await c.close();

  /* outra professora não cancela o pedido da Kamala */
  ({c, p} = await abrir(SARA, QUANDO, guardado));
  await p.evaluate(t => { S.subs.push({id:'sbD', turma:t, d:'2027-01-20', de:'kamala', para:null, motivo:'x', status:'aberto', criado:'2026-12-18'}); ACT.cancelarSub({v:'sbD'}); }, tk.tid); await p.waitForTimeout(100);
  conf(await p.evaluate(() => S.subs.some(s => s.id === 'sbD')), 'outra professora não cancela o pedido da Kamala');
  await c.close();

  /* administração cancela */
  ({c, p} = await abrir(DESSA, QUANDO, guardado));
  await p.evaluate(t => { S.subs.push({id:'sbE', turma:t, d:'2027-01-20', de:'kamala', para:null, motivo:'Inventado', status:'aberto', criado:'2026-12-18'}); salvar(); const n = NAV.admin.find(x => /escola/i.test(x[0])); ir('admin', n ? n[0] : 'escola'); UI.escolaVis = 'subs'; reRender(); }, tk.tid); await p.waitForTimeout(200);
  conf(/Aguardando/.test(await corpo(p)) && await p.evaluate(() => !!document.querySelector('[data-act="cancelarSub"][data-v="sbE"]')), 'administração vê "Cancelar" no pedido aguardando');
  await toque(p, '[data-act="cancelarSub"][data-v="sbE"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !S.subs.some(s => s.id === 'sbE')) && /continua com Kamala/.test(await corpo(p)), 'administração cancela: "continua com Kamala"');

  /* ===== #8 "O que o app mandou": 3 + setinha ===== */
  await p.evaluate(() => {
    const L = []; for (let i = 0; i < 9; i++) L.push({titulo:`Aviso inventado ${i + 1}`, texto:'Texto inventado', em:new Date(2026, 11, 18, 9, 59 - i).toISOString(), canal:i % 3 ? 'push' : 'email', email:'x@exemplo.com', status:'ok', regra:'livre'});
    L.push({titulo:'Teste', texto:'', em:new Date().toISOString(), canal:'push', status:'ok', regra:'teste'});
    window.__hist = [...L, {aparelhos:{dono:1, instrutor:2, aluno:5}, ligados:[{papel:'instrutor', quem:'kamala'}]}];
    window.rpc = async n => { if (n === 'carteiro_historico') return JSON.parse(JSON.stringify(window.__hist)); throw new Error('sem rede'); };
    UI.div.vis = 'avisos'; ir('admin', 'divulgar');
  }); await p.waitForTimeout(200);
  await p.evaluate(async () => { const el = $('#histCarteiro'); if (el) delete el.dataset.ok; await carregarHistoricoCarteiro(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const el = $('#histCarteiro'); if (!el) return null; const vis = [...el.querySelectorAll(':scope > .list .li, :scope > div.list .li')].filter(x => x.offsetParent).map(x => x.querySelector('.t').innerText); const d = el.querySelector('details.mais-hist'); return {vis, sum:d && d.querySelector('summary').innerText, aberto:d && d.open, dentro:d ? d.querySelectorAll('.li').length : 0}; });
  const visiveis = r && r.vis.filter(t => /Aviso inventado/.test(t));
  conf(r && visiveis.length === 3 && visiveis[0] === 'Aviso inventado 1', `mostra só os 3 últimos avisos (${visiveis && visiveis.join(' | ')})`);
  conf(r && /Ver mais 6/.test(r.sum) && !r.aberto && r.dentro === 6, `setinha "Ver mais 6" fechada (${r && r.sum})`);
  await p.evaluate(() => $('#histCarteiro details.mais-hist summary').click()); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const d = $('#histCarteiro details.mais-hist'); return {aberto:d.open, vis:[...d.querySelectorAll('.li')].filter(x => x.offsetParent).length}; });
  conf(r.aberto && r.vis === 6, 'tocar na setinha abre os outros 6');
  r = await p.evaluate(() => { const s = getComputedStyle($('#histCarteiro details.mais-hist summary svg') || document.body); return s.transform; });
  conf(r && r !== 'none', 'a setinha gira quando abre');
  /* poucos avisos: sem setinha */
  await p.evaluate(async () => { window.__hist = [window.__hist[0], window.__hist[1], window.__hist[window.__hist.length - 1]]; const el = $('#histCarteiro'); delete el.dataset.ok; await carregarHistoricoCarteiro(); }); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !$('#histCarteiro details.mais-hist') && $('#histCarteiro').querySelectorAll('.li').length >= 2), 'com 2 avisos não aparece setinha');

  /* ===== #9 WhatsApp de hoje: vencimento para todos, inclusive particular; tirar da lista ===== */
  await p.evaluate(() => {
    const alvo = addD(HOJE, 3), dia = alvo.getDate();
    const ty = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    S.alunos.push({id:'aW1', nome:'Paula Particular Inventada', desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0401', mats:[{id:'aW1-0', atv:'particular', planoPart:'1x', turmas:[], venc:dia, status:'ativo', metodo:'pix', instr:'anajulia'}]});
    S.alunos.push({id:'aW2', nome:'Gil Yoga Inventado', desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0402', mats:[{id:'aW2-0', atv:'yoga', plano:'1x', turmas:[ty.id], venc:dia, status:'ativo', metodo:'pix'}]});
    S.alunos.push({id:'aW3', nome:'Téo Aquarela Inventado', desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0403', mats:[{id:'aW3-0', atv:'aquarela', turmas:[], venc:dia, status:'ativo', metodo:'pix', instr:'bruno'}]});
    S.avisos = {...(S.avisos || {}), vence:{ativo:true, canais:['whatsapp', 'push']}};   /* como está no banco: sem "fora" guardado */
    S.zapFeitos = {}; salvar();
  });
  r = await p.evaluate(() => ({fora:regraAviso('vence').fora, nomes:whatsHoje().filter(x => x.regra === 'vence').map(x => x.nome)}));
  conf(r.fora.length === 0, '"Mensalidade vai vencer" vale para todas as atividades (sem "fora")');
  conf(r.nomes.includes('Paula Particular Inventada') && r.nomes.includes('Gil Yoga Inventado') && r.nomes.includes('Téo Aquarela Inventado'), `vencimento no WhatsApp de hoje inclui particular, yoga e aquarela (${r.nomes.join(', ')})`);
  await p.evaluate(() => { UI.av = {}; fecharFolha(); folhaZap('hoje'); }); await p.waitForTimeout(150);
  h = await folha(p);
  const antes = (h.match(/(\d+) de (\d+) já mandadas/) || []).slice(1).map(Number);
  conf(/Paula Particular Inventada/.test(h) && await p.evaluate(() => !!document.querySelector('#sheet [data-act="zapPular"][aria-label="Não precisa mandar para Paula"]')), 'cada lembrete tem um X "Não precisa mandar"');
  await toque(p, '#sheet [data-act="zapPular"][aria-label="Não precisa mandar para Paula"]'); await p.waitForTimeout(200);
  h = await folha(p);
  const depois = (h.match(/(\d+) de (\d+) já mandadas/) || []).slice(1).map(Number);
  conf(depois[1] === antes[1] - 1, `tirar a Paula diminui a conta (${antes.join(' de ')} → ${depois.join(' de ')})`);
  r = await p.evaluate(() => ({lista:[...document.querySelectorAll('#sheet .zap-li .t')].map(x => x.innerText), det:(document.querySelector('#sheet details summary') || {}).innerText}));
  conf(!r.lista.includes('Paula Particular Inventada') && /Tirados da lista \(1\)/.test(r.det), 'Paula sai da lista e vai para "Tirados da lista (1)"');
  r = await p.evaluate(() => zapContagem('hoje'));
  const sino = await p.evaluate(() => caixaDe().find(i => i.go === 'zapHoje'));
  conf(sino ? new RegExp(`${r.total - r.feitos} para mandar`).test(sino.t) : r.total === r.feitos, `sino conta sem a Paula (${sino ? sino.t : 'nada a mandar'})`);
  await p.evaluate(() => document.querySelector('#sheet details').open = true);
  await toque(p, '#sheet [data-act="zapVoltar"]'); await p.waitForTimeout(200);
  h = await folha(p);
  conf(/Paula Particular Inventada/.test(h) && !/Tirados da lista/.test(h) && (h.match(/(\d+) de (\d+) já mandadas/) || [])[2] == antes[1], '"Voltar" põe a Paula de novo na lista');
  /* o "tirado" sobe para a nuvem junto com os feitos (outro celular da administração vê) */
  conf(await p.evaluate(() => Object.values(S.zapFeitos || {}).length === 0), 'voltar limpa a marca');
  await toque(p, '#sheet [data-act="zapPular"][aria-label="Não precisa mandar para Gil"]'); await p.waitForTimeout(150);
  guardado = await guardar(p); await c.close();
  ({c, p} = await abrir(DESSA, '2026-12-18T15:00:00-03:00', guardado));
  await p.evaluate(() => folhaZap('hoje')); await p.waitForTimeout(150);
  conf(/Tirados da lista \(1\)/.test(await folha(p)) && !(await p.evaluate(() => [...document.querySelectorAll('#sheet .zap-li .t')].some(x => x.innerText === 'Gil Yoga Inventado'))), 'o Gil continua fora da lista depois de reabrir o app');
  await c.close();
  /* no dia seguinte a lista é outra (o "tirado" vale só para hoje) */
  ({c, p} = await abrir(DESSA, '2026-12-19T10:00:00-03:00', guardado));
  r = await p.evaluate(() => Object.keys(S.zapFeitos || {}).filter(k => k.startsWith('hoje:' + HOJE_ISO)).length);
  conf(r === 0, 'o "tirado" de ontem não esconde nada hoje');
  await c.close();

  await b.close();
  console.log(`\n${ok.length} ok, ${falhas.length} falhas`); falhas.forEach(f => console.log('FALHA:', f)); erros.forEach(e => console.log('ERRO NA PÁGINA:', e));
  process.exit(falhas.length || erros.length ? 1 : 0);
})();
