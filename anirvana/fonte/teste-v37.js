// v37 (pedidos da Dessa, 19 a 21/12): 1) aviso de pagamento que não saía do Início; 2) aluno via as aulas individuais
// das férias de outras pessoas; 3) instrutoras não conseguiam pedir troca nas aulas de férias. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = process.env.URL_TESTE || 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const sAluno = (id, nome) => ({token:'x', papel:'aluno', quem:id, alunos:[{id, nome}]});
const sInstr = (id, nome) => ({token:'x', papel:'instrutor', quem:id, nome, v:1});
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const texto = p => p.evaluate(() => document.body.innerText);
  const toque = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const tem = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
  const ir = (p, role, tab, extra) => p.evaluate(([role, tab, extra]) => { UI.tab[role] = tab; if (extra) Object.assign(UI, extra); fecharFolha(); render(); }, [role, tab, extra]);

  /* ================= 1) AVISO DE PAGAMENTO ================= */
  let {c, p} = await abrir(DESSA, '2026-12-18T10:00:00-03:00');
  const V = await p.evaluate(() => {
    const al = (id, nome) => ({id, nome, desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0' + id.slice(-3), mats:[{id:id + '-0', atv:'yoga', plano:'2x', turmas:[], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push(al('aP01', 'Aluna Recebe Inventada'), al('aP02', 'Aluno Preso Inventado'), al('aP03', 'Aluna Janeiro Inventada'), al('aP04', 'Aluno Corrida Inventado'));
    salvar(); return valorMat(S, S.alunos.find(a => a.id === 'aP01').mats[0]);
  });
  conf(V > 0, `mensalidade inventada tem valor (${V})`);
  const inicioConf = () => p.evaluate(() => { UI.tab.admin = 'inicio'; render(); const t = document.body.innerText; const m = t.match(/(\d+) pagamentos? para confirmar/); return m ? +m[1] : 0; });
  const sinoConf = () => p.evaluate(() => caixaDe().filter(x => /avisou que pagou/.test(x.t)).length);

  /* 1a) aviso de dezembro + a Dessa registra por "Receber" (o aviso chegou com a folha aberta): o aviso fecha junto, sem pagamento em dobro */
  await p.evaluate(v => { S.avisosPag.push({id:'apT1', a:'aP01', mat:'aP01-0', mes:'2026-12', valor:v, d:'2026-12-18', h:'09:00', metodo:'pix', estado:'aguardando'}); salvar(); }, V);
  conf(await inicioConf() === 1 && await sinoConf() === 1, 'aviso novo aparece no Início e no sino');
  await p.evaluate(() => folhaReceber('aP01-0')); await p.waitForTimeout(100);
  await p.evaluate(() => $('#fReceber').requestSubmit()); await p.waitForTimeout(150);
  let r = await p.evaluate(() => ({av:S.avisosPag.find(x => x.id === 'apT1'), n:S.pagamentos.filter(x => x.mat === 'aP01-0').length}));
  conf(r.av.estado === 'confirmado' && r.n === 1, `"Receber" fecha o aviso da mesma matrícula e mês (${r.av.estado}, ${r.n} pagamento)`);
  conf(await inicioConf() === 0 && await sinoConf() === 0, 'Início e sino limpos depois do "Receber"');

  /* 1b) aviso que ficou preso antes da v37 (pagamento do mesmo mês já existe): não pede mais confirmação */
  await p.evaluate(v => { S.pagamentos.push({id:'pgT2', a:'aP02', mat:'aP02-0', mes:'2026-12', valor:v, taxa:0, d:'2026-12-17', metodo:'pix'}); S.avisosPag.push({id:'apT2', a:'aP02', mat:'aP02-0', mes:'2026-12', valor:v, d:'2026-12-17', h:'20:00', metodo:'pix', estado:'aguardando'}); salvar(); }, V);
  conf(await inicioConf() === 0 && await sinoConf() === 0, 'aviso preso (mês já pago) some do Início e do sino');
  await ir(p, 'admin', 'mensalidades', {mensVis:'alunos', mensSt:'analise', mensAtv:'todas'});
  r = await p.evaluate(() => ({n:(document.querySelector('[data-act="mensSt"][data-v="analise"] .n') || {}).innerText, txt:document.body.innerText}));
  conf(r.n === '0', `"Para confirmar" conta 0 (${r.n})`);

  /* 1c) o caso da Bárbara: pagamento de dezembro registrado por "Receber" e, minutos depois, aviso do aluno gravado como janeiro */
  await p.evaluate(v => { S.pagamentos.push({id:'pgT3', a:'aP03', mat:'aP03-0', mes:'2026-12', valor:v, taxa:0, d:'2026-12-18', metodo:'pix'}); S.avisosPag.push({id:'apT3', a:'aP03', mat:'aP03-0', mes:'2027-01', valor:v, d:'2026-12-18', h:'10:05', metodo:'pix', estado:'aguardando'}); salvar(); }, V);
  conf(await inicioConf() === 1, 'aviso de janeiro continua pedindo atenção no Início (não dá para adivinhar sozinho)');
  await toque(p, '[data-go="admin-confirmar"], [data-act="ir"][data-v="admin-confirmar"]').catch(async () => { await p.evaluate(() => ACT.ir({v:'admin-confirmar'})); });
  await p.waitForTimeout(150);
  r = await p.evaluate(() => ({card:!!document.querySelector('#avisosOutroMes'), txt:(document.querySelector('#avisosOutroMes') || {}).innerText || '', ja:!!document.querySelector('#avisosOutroMes [data-act="avisoJaRegistrado"][data-v="apT3"]'), n:(document.querySelector('[data-act="mensSt"][data-v="analise"] .n') || {}).innerText, aba:UI.tab.admin}));
  conf(r.aba === 'mensalidades' && r.card && /janeiro/.test(r.txt), `o toque do Início leva à lista com o aviso de janeiro (antes não aparecia em lugar nenhum)`);
  conf(/Você já registrou/.test(r.txt) && /18\/12/.test(r.txt) && /dezembro/.test(r.txt), 'a lista avisa que o mesmo valor já foi registrado em 18/12 (dezembro)');
  conf(r.ja && r.n === '1', `botão "Já registrei" e "Para confirmar" conta 1 (${r.n})`);
  const pgAntes = await p.evaluate(() => S.pagamentos.length);
  await toque(p, '[data-act="avisoJaRegistrado"][data-v="apT3"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({av:S.avisosPag.find(x => x.id === 'apT3'), n:S.pagamentos.length, caixa:((S.caixa || {})['a:aP03'] || [])[0], card:!!document.querySelector('#avisosOutroMes')}));
  conf(r.av.estado === 'confirmado' && r.av.jaRegistrado === 'pgT3' && r.n === pgAntes, '"Já registrei" fecha o aviso sem lançar outro pagamento');
  conf(r.caixa && /confirmado/.test(r.caixa.t), 'o aluno recebe "Pagamento confirmado" (e não "não achamos")');
  conf(!r.card && await inicioConf() === 0 && await sinoConf() === 0, 'Início, sino e lista limpos');

  /* 1d) "Dar baixa" num aviso cujo mês já tem pagamento não duplica */
  await p.evaluate(v => { S.avisosPag.push({id:'apT4', a:'aP02', mat:'aP02-0', mes:'2026-12', valor:v, d:'2026-12-18', h:'11:00', metodo:'pix', estado:'aguardando'}); salvar(); }, V);
  const nAntes = await p.evaluate(() => S.pagamentos.filter(x => x.mat === 'aP02-0').length);
  await p.evaluate(() => ACT.darBaixa({v:'apT4'})); await p.waitForTimeout(80);
  conf(await p.evaluate(() => S.pagamentos.filter(x => x.mat === 'aP02-0').length) === nAntes, '"Dar baixa" não lança em dobro');
  let guardado = await guardar(p); await c.close();

  /* 1e) a corrida da Bárbara, pelo lado do aluno: tela "Pagar dezembro" aberta, a Dessa registra, depois o aluno toca em "Já paguei" */
  ({c, p} = await abrir(sAluno('aP04', 'Aluno Corrida Inventado'), '2026-12-18T10:10:00-03:00', guardado));
  await p.evaluate(() => folhaPagar('aP04-0', 'pix')); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({tit:document.querySelector('#sheet').innerText.split('\n')[0], y:(document.querySelector('[data-act="confirmarPag"]') || {dataset:{}}).dataset.y}));
  conf(/dezembro/i.test(r.tit) && r.y === '2026-12', `a tela "Pagar" mostra e guarda o mês (${r.y})`);
  await p.evaluate(v => { S.pagamentos.push({id:'pgT5', a:'aP04', mat:'aP04-0', mes:'2026-12', valor:v, taxa:0, d:'2026-12-18', metodo:'pix'}); }, V);   /* chegou da nuvem enquanto a folha estava aberta */
  await toque(p, '[data-act="confirmarPag"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({avs:S.avisosPag.filter(x => x.a === 'aP04').length, toast:(document.querySelector('.toast') || {}).innerText || ''}));
  conf(r.avs === 0 && /já registrou/.test(r.toast), `não grava aviso de janeiro por engano; avisa que já foi registrado ("${r.toast}")`);
  /* aluno sem pagamento: o aviso vai para o mês que a tela mostrou */
  await p.evaluate(() => { S.pagamentos = S.pagamentos.filter(x => x.id !== 'pgT5'); folhaPagar('aP04-0', 'pix'); }); await p.waitForTimeout(80);
  await toque(p, '[data-act="confirmarPag"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => S.avisosPag.filter(x => x.a === 'aP04').map(x => x.mes));
  conf(r.length === 1 && r[0] === '2026-12', `aviso normal vai para dezembro (${r})`);
  await c.close();

  /* ================= 2) AULAS DAS FÉRIAS: individual só para a própria pessoa ================= */
  ({c, p} = await abrir(DESSA, '2026-12-20T10:00:00-03:00'));
  const F = await p.evaluate(() => {
    const yogaI = EQUIPE.filter(q => q.ativo !== false && (q.atvs || []).includes('yoga')).map(q => q.id);
    const aqI = (EQUIPE.find(q => (q.atvs || []).includes('aquarela')) || {}).id || yogaI[0];
    S.periodos = [{id:'peT', nome:'Férias Inventadas', de:'2026-12-21', ate:'2027-01-03', para:'todas'}];
    const esp = (id, atv, nome, d, h, instr) => ({id, atv, nome, dia:pd(d).getDay(), h, sala:'Casa Luz', instr, desde:d, ate:d, periodo:'peT', origem:'agenda'});
    S.turmasNovas = (S.turmasNovas || []).concat([
      esp('esp-T1', 'yoga', 'Yoga de férias', '2026-12-22', '19:30', yogaI[0]),
      esp('esp-T2', 'particular', 'Yoga particular Cecília Inventada', '2026-12-22', '08:30', yogaI[0]),
      esp('esp-T3', 'aquarela', 'Beltrana', '2026-12-22', '13:30', aqI),
      esp('esp-T4', 'aquarela', 'Outra Pessoa', '2026-12-22', '15:00', aqI),
      esp('esp-T5', 'gestantes', 'Yoga pós parto', '2026-12-23', '09:40', yogaI[0]),
    ]);
    const al = (id, nome, atv) => ({id, nome, desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0' + id.slice(-3), mats:[{id:id + '-0', atv, plano: atv === 'yoga' ? '2x' : null, turmas:[], venc:10, status:'ativo', metodo:'pix', ...(atv === 'particular' ? {instr:yogaI[0], planoPart:'1x'} : {})}]});
    S.alunos.push(al('aF01', 'Alice Inventada Yoga', 'yoga'), al('aF02', 'Beltrana Inventada Teste', 'aquarela'), al('aF03', 'Cecília Inventada', 'particular'), al('aF04', 'Dora Inventada Aquarela', 'aquarela'));
    religarTurmas(); salvar(); return {yogaI, aqI};
  });
  conf(F.yogaI.length >= 2, `há duas instrutoras de yoga no exemplo (${F.yogaI.length})`);
  /* administração (Escola > Horários): vê tudo e o app sugere o aluno pelo nome */
  const telaPeriodos = () => p.evaluate(() => { UI.tab.admin = 'escola'; UI.escolaVis = 'horarios'; UI.gradeVis = 'semana'; fecharFolha(); render(); return {tab:document.querySelector('.periodo') ? 'escola' : null, el:[...document.querySelectorAll('.periodo')].map(e => e.innerText).join('\n'), ligar:[...document.querySelectorAll('[data-act="ligarAlunoEsp"]')].map(e => e.dataset.v + '>' + e.dataset.x)}; });
  let adm = await telaPeriodos();
  conf(adm.tab && /Nenhum aluno vê/.test(adm.el), `administração vê as aulas individuais marcadas "Nenhum aluno vê" (aba ${adm.tab})`);
  conf(adm.ligar.includes('esp-T3>aF02') && adm.ligar.includes('esp-T2>aF03') && !adm.ligar.some(x => x.startsWith('esp-T4')), `sugere pelo nome: ${adm.ligar.join(', ')} (e nada para "Outra Pessoa")`);
  conf(!adm.ligar.some(x => x.startsWith('esp-T1') || x.startsWith('esp-T5')), 'aula coletiva não pede aluno');
  guardado = await guardar(p); await c.close();

  const vista = async (aid, nome) => { const o = await abrir(sAluno(aid, nome), '2026-12-21T07:00:00-03:00', guardado);
    const res = await o.p.evaluate(() => { UI.tab.aluno = 'inicio'; render(); const ini = document.body.innerText; const prox = proximasAulas(alunoPor(S, UI.who.aluno), 30).map(x => x.t.id);
      ACT.gradeAluno && ACT.gradeAluno({}); const fol = document.querySelector('#sheet').innerText; fecharFolha();
      const g = vGradeAluno(alunoPor(S, UI.who.aluno)); const m = g.match(/Ver as aulas desse período \((\d+)\)/);
      const sino = caixaDe().filter(x => x.t === 'Lembrete de aula').map(x => x.s).join(' | ');
      return {ini, prox, grade:g, n:m ? +m[1] : 0, sino, fol}; });
    await o.c.close(); return res; };
  /* aluna de yoga: só as coletivas */
  let A = await vista('aF01', 'Alice Inventada Yoga');
  conf(A.n === 2 && /Yoga de férias/.test(A.grade) && /pós parto/.test(A.grade), `aluna de yoga vê as 2 coletivas do período (${A.n})`);
  conf(!/Beltrana|Cecília|Outra Pessoa/.test(A.grade), 'e não vê particular nem aquarela de ninguém');
  conf(A.prox.includes('esp-T1') && !A.prox.some(x => ['esp-T2', 'esp-T3', 'esp-T4'].includes(x)), `próximas aulas sem as individuais (${A.prox.filter(x => x.startsWith('esp')).join(',')})`);
  /* aluna de aquarela, antes de ligar: não vê a aula com o nome dela nem a da outra pessoa */
  let B = await vista('aF02', 'Beltrana Inventada Teste');
  conf(!B.prox.includes('esp-T3') && !B.prox.includes('esp-T4') && !/Outra Pessoa/.test(B.grade + B.ini + B.sino), 'antes de ligar: nenhuma aquarela individual aparece (nem no Início, nem no sino)');

  /* a Dessa confirma a sugestão ("Ligar") e liga a particular pelo formulário */
  ({c, p} = await abrir(DESSA, '2026-12-20T10:05:00-03:00', guardado));
  await telaPeriodos();
  await toque(p, '[data-act="ligarAlunoEsp"][data-v="esp-T3"]'); await p.waitForTimeout(120);
  r = await p.evaluate(() => ({al:(S.turmasNovas.find(t => t.id === 'esp-T3') || {}).aluno, txt:[...document.querySelectorAll('.periodo')].map(e => e.innerText).join('\n')}));
  conf(r.al === 'aF02' && /Só Beltrana Inventada Teste vê esta aula/.test(r.txt), '"Ligar" grava o aluno e a lista mostra "Só … vê esta aula"');
  await p.evaluate(() => folhaAulaEspecial('esp-T2')); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({campo:!!$('#esAluno'), dica:document.querySelector('#sheet').innerText.includes('parece ser Cecília Inventada'), sel:$('#esAluno').value}));
  conf(r.campo && r.dica && r.sel === '', 'formulário tem o campo Aluno, sugere pelo nome e não liga sozinho');
  await p.evaluate(() => { $('#esAluno').value = 'aF03'; $('#fEspecial').requestSubmit(); }); await p.waitForTimeout(150);
  conf(await p.evaluate(() => (S.turmasNovas.find(t => t.id === 'esp-T2') || {}).aluno) === 'aF03', 'salvar o formulário liga a particular à aluna');
  /* administração e instrutora continuam vendo tudo no "Por dia" */
  r = await p.evaluate(() => { UI.gradeDia = '2026-12-22'; return vAgendaDia(null); });
  conf(/Beltrana/.test(r) && /Outra Pessoa/.test(r) && /Cecília/.test(r), 'administração vê todas as aulas do dia');
  guardado = await guardar(p); await c.close();
  const oI = await abrir(sInstr(F.aqI, 'Instrutora'), '2026-12-21T07:00:00-03:00', guardado);
  r = await oI.p.evaluate(me => { UI.gradeDia = '2026-12-22'; return vAgendaDia(me); }, F.aqI); await oI.c.close();
  conf(/Beltrana/.test(r) && /Outra Pessoa/.test(r), 'quem dá a aquarela vê as duas aulas individuais');

  B = await vista('aF02', 'Beltrana Inventada Teste');
  conf(B.prox.includes('esp-T3') && !B.prox.includes('esp-T4') && B.n === 3 && /Beltrana/.test(B.grade) && !/Outra Pessoa|Cecília/.test(B.grade), `depois de ligar: Beltrana vê as 2 coletivas + a aula dela, e não a da outra pessoa (${B.n})`);
  let C2 = await vista('aF03', 'Cecília Inventada');
  conf(C2.prox.includes('esp-T2') && !C2.prox.includes('esp-T3'), 'Cecília vê a particular dela e não a aquarela da outra');
  let D = await vista('aF04', 'Dora Inventada Aquarela');
  conf(!D.prox.includes('esp-T3') && !D.prox.includes('esp-T4') && !/Beltrana|Outra Pessoa/.test(D.grade + D.ini + D.sino), 'outra aluna de aquarela não vê nenhuma das duas');
  A = await vista('aF01', 'Alice Inventada Yoga');
  conf(A.n === 2 && !/Beltrana|Cecília/.test(A.grade + A.ini + A.sino), 'aluna de yoga continua só com as coletivas');

  /* ================= 3) TROCA NAS AULAS DE FÉRIAS ================= */
  const [X, Y] = F.yogaI;
  ({c, p} = await abrir(sInstr(X, 'Instrutora X'), '2026-12-21T07:00:00-03:00', guardado));
  await toque(p, '[data-act="trocaPorDia"]'); await p.waitForTimeout(120);
  r = await p.evaluate(() => ({tab:UI.tab.instrutor, vis:UI.gradeVis}));
  conf(r.tab === 'agenda' && r.vis === 'dia', '"Pedir troca de uma aula minha" abre a Agenda em "Por dia"');
  await p.evaluate(() => { const b = document.querySelector('[data-act="gradeDia"][data-v="2026-12-22"]'); if (b) b.click(); else { UI.gradeDia = '2026-12-22'; render(); } }); await p.waitForTimeout(120);
  r = await p.evaluate(() => ({btns:[...document.querySelectorAll('[data-act="pedirSub"]')].map(e => e.dataset.v + '@' + e.dataset.d)}));
  conf(r.btns.includes('esp-T1@2026-12-22'), `"Pedir troca" aparece na aula de férias (${r.btns.join(', ')})`);
  await toque(p, '[data-act="pedirSub"][data-v="esp-T1"]'); await p.waitForTimeout(120);
  await p.evaluate(() => { $('#sMot').value = 'Motivo inventado'; $('#fSub').requestSubmit(); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({subs:S.subs.filter(s => s.turma === 'esp-T1'), txt:vAgendaDia(UI.who.instrutor), cancel:!!document.querySelector('[data-act="cancelarSub"]')}));
  conf(r.subs.length === 1 && r.subs[0].d === '2026-12-22' && r.subs[0].status === 'aberto', 'pedido de troca gravado para 22/12');
  conf(/Troca pedida · aguardando/.test(r.txt) && r.cancel, 'mostra "Troca pedida · aguardando" e "Cancelar pedido"');
  await toque(p, '[data-act="cancelarSub"]'); await p.waitForTimeout(120);
  r = await p.evaluate(() => ({n:S.subs.filter(s => s.turma === 'esp-T1').length, btn:!!document.querySelector('[data-act="pedirSub"][data-v="esp-T1"]')}));
  conf(r.n === 0 && r.btn, '"Cancelar pedido" tira o pedido e o botão volta');
  await toque(p, '[data-act="pedirSub"][data-v="esp-T1"]'); await p.waitForTimeout(120);
  await p.evaluate(() => { $('#sMot').value = 'Motivo inventado'; $('#fSub').requestSubmit(); }); await p.waitForTimeout(150);
  /* aula normal (fora das férias) também tem o botão; aula que já passou e aula de outra pessoa, não */
  r = await p.evaluate(me => { const t = TURMAS.find(t => !t.periodo && !t.aluno && t.instr === me && t.atv === 'yoga'); if (!t) return null;
    let d = pd('2027-01-04'); while (d.getDay() !== t.dia) d = addD(d, 1); const di = iso(d); UI.gradeDia = di; render();
    const meu = [...document.querySelectorAll('[data-act="pedirSub"]')].map(e => e.dataset.v);
    const outros = aulasDoDia(S, di, null, true).filter(x => x.quem !== me).map(x => x.t.id);
    UI.gradeDia = '2026-12-14'; render(); const passado = document.querySelectorAll('[data-act="pedirSub"]').length;
    UI.gradeDia = '2026-12-22'; render(); return {t:t.id, di, meu, outros, passado}; }, X);
  conf(r && r.meu.includes(r.t) && !r.meu.some(id => r.outros.includes(id)), `aula normal de ${r && r.di} tem "Pedir troca" (e só nas aulas dela)`);
  conf(r && r.passado === 0, 'aula que já passou não tem "Pedir troca"');
  guardado = await guardar(p); await c.close();

  /* a colega vê o pedido, aceita, e a aula passa para ela */
  ({c, p} = await abrir(sInstr(Y, 'Instrutora Y'), '2026-12-21T08:00:00-03:00', guardado));
  r = await p.evaluate(() => { UI.tab.instrutor = 'hoje'; render(); return {txt:document.body.innerText, btn:!!document.querySelector('[data-act="aceitarSub"]')}; });
  conf(r.btn && /pede troca/.test(r.txt) && /Yoga de férias/.test(r.txt), 'a colega vê o pedido no "Hoje"');
  await toque(p, '[data-act="aceitarSub"]'); await p.waitForTimeout(150);
  r = await p.evaluate(me => { UI.gradeDia = '2026-12-22'; return {meu:vAgendaDia(me), s:S.subs.find(s => s.turma === 'esp-T1')}; }, Y);
  conf(r.s.status === 'aceito' && r.s.para === Y && /Yoga de férias/.test(r.meu) && /cobre/.test(r.meu), 'aceita: a aula aparece na agenda dela, com "(cobre …)"');
  guardado = await guardar(p); await c.close();
  ({c, p} = await abrir(sInstr(X, 'Instrutora X'), '2026-12-21T09:00:00-03:00', guardado));
  r = await p.evaluate(me => { UI.gradeDia = '2026-12-22'; return vAgendaDia(me); }, X); await c.close();
  conf(!/Yoga de férias/.test(r), 'e sai da agenda de quem pediu');

  /* depois da aula: a colega faz a chamada (1 aluna + 1 visitante de férias R$ 60) e a aula conta no mês dela, pela regra da v35 */
  ({c, p} = await abrir(sInstr(Y, 'Instrutora Y'), '2026-12-22T21:00:00-03:00', guardado));
  await p.evaluate(() => { S.regras.planos.avulsa = 45; S.regras.pct.yoga = .7; S.regras.aulaVazia = 10; S.regras.aulaVaziaFerias = 25; S.regras.piso = false;
    S.regras.avulsasExtra = [{id:'vxF', nome:'Férias · visitante', valor:60, pessoas:1, de:'2026-12-21', ate:'2027-01-03'}]; salvar(); });
  await p.evaluate(() => folhaChamada('2026-12-22_esp-T1')); await p.waitForTimeout(100);
  await p.fill('#visNome', 'Visitante Inventado');
  await toque(p, '.opt[data-grp="visPreco"][data-v="vxF"]'); await toque(p, '.opt[data-grp="visPago"][data-v="pix"]');
  await toque(p, '[data-act="visitAdd"]'); await p.waitForTimeout(100);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(me => { const au = S.aulas['2026-12-22_esp-T1']; const fy = fechamentoYoga(S, '2026-12'); const l = fy.linhas.find(x => x.id === me) || {}; return {au, l:{aulas:l.aulas, aReceber:l.aReceber, c:l.c}, outro:(fy.linhas.find(x => x.id !== me && x.aulas) || {}).id || null}; }, Y);
  conf(r.au && r.au.feita && r.au.instr === Y && r.au.sub === true, `a chamada grava a aula como dada por quem cobriu (${r.au && r.au.instr})`);
  conf(r.l.aulas === 1, `a aula entra no mês dela (${r.l.aulas} aula)`);
  conf(r.l.c && r.l.c.avulsa === 1 && Math.abs(r.l.aReceber - 31.5) < 0.011, `valor pela regra das férias: visitante de R$ 60 rende R$ 31,50 para quem cobriu (veio ${r.l.aReceber})`);
  conf(r.outro === null, 'quem pediu a troca não recebe por essa aula');
  await c.close();

  conf(!erros.length, `sem erro de página${erros.length ? ': ' + [...new Set(erros)].slice(0, 3).join(' | ') : ''}`);
  console.log(`${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`); falhas.forEach(f => console.log('  FALHA', f)); ok.forEach(f => console.log('  ok', f));
  await b.close(); process.exit(falhas.length ? 1 : 0); })();
