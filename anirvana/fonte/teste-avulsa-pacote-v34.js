// v34: aula avulsa / visita em qualquer atividade, balcão sem ficha, "Nova: X" com avulsa, pacote por aulas. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-21T10:00:00-03:00')});   /* segunda, primeiro dia das férias */
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, DESSA);
  await p.reload(); await p.waitForTimeout(400);
  const folha = () => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');
  const toque = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const opt = (grp, v) => toque(`.opt[data-grp="${grp}"][data-v="${v}"]`);
  const corpo = () => p.evaluate(() => document.body.innerText);

  /* dados inventados: uma aluna de aquarela com horário combinado na segunda 15h, outra de yoga, regras e valores de férias */
  await p.evaluate(() => {
    S.alunos.push({id:'aQ1', nome:'Bia Aquarela Inventada', desde:'2026-11-01', status:'ativo', tel:'(41) 90000-0101', mats:[{id:'aQ1-0', atv:'aquarela', turmas:['cb-aQ1-1-1500'], venc:10, status:'ativo', metodo:'pix', instr:'bruno'}]});
    S.alunos.push({id:'aY1', nome:'Caio Yoga Inventado', desde:'2026-11-01', status:'ativo', tel:'(41) 90000-0102', mats:[{id:'aY1-0', atv:'yoga', plano:'2x', turmas:['seg1830'], venc:10, status:'ativo', metodo:'pix'}]});
    S.turmasNovas.push({id:'cb-aQ1-1-1500', atv:'aquarela', dia:1, h:'15:00', sala:'Casa Luz', instr:'bruno', aluno:'aQ1', nome:'Aquarela · Bia'});
    S.regras.avulsaAtv = {aquarela:65, violao:45};
    S.regras.avulsasExtra = [{id:'vxF1', nome:'Férias · visitante', valor:70, pessoas:1, de:'2026-12-21', ate:'2027-01-03'}, {id:'vxF2', nome:'Férias · casal', valor:100, pessoas:2, de:'2026-12-21', ate:'2027-01-03'}];
    S.pacotes = [{id:'pkVelho', nome:'10 aulas férias', atv:'yoga', plano:'', meses:2, valor:450}];
    ligarAtividades(); salvar();
  });

  /* ===== #2 pacote por número de aulas ===== */
  await p.evaluate(() => { const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'regras'; reRender(); }); await p.waitForTimeout(200);
  let regras = await corpo();
  conf(/10 aulas férias[\s\S]{0,120}é por aulas\? Toque e ajuste/.test(regras), 'pacote antigo "10 aulas férias" (por meses) ganha aviso "é por aulas?"');
  await p.evaluate(() => ACT.pacote({v:'pkVelho'})); await p.waitForTimeout(150);
  let h = await folha();
  conf(/O nome fala em 10 aulas/.test(h) && await p.inputValue('#pkTipo') === 'aulas' && await p.inputValue('#pkAulas') === '10', 'abrir o pacote antigo já sugere "Número de aulas" com 10');
  await toque('#fPacote button[type="submit"]'); await p.waitForTimeout(150);
  let pk = await p.evaluate(() => S.pacotes.find(x => x.id === 'pkVelho'));
  conf(pk.tipo === 'aulas' && pk.aulas === 10 && pk.valor === 450, 'salvar converte para 10 aulas por R$ 450 (só quando a Dessa salva)');
  /* novo pacote 5 aulas */
  await p.evaluate(() => ACT.pacote({})); await p.waitForTimeout(150);
  await p.fill('#pkNome', '5 aulas férias'); await opt('pkTipo', 'aulas');
  conf(await p.evaluate(() => $('#pkMesesF').hidden && !$('#pkAulasF').hidden && $('#pkPlanoF').hidden), 'escolher "Número de aulas" troca meses por quantas aulas');
  await p.fill('#pkAulas', '5'); await p.fill('#pkValor', '250,00'); await toque('#fPacote button[type="submit"]'); await p.waitForTimeout(150);
  pk = await p.evaluate(() => S.pacotes.find(x => x.nome === '5 aulas férias'));
  conf(pk && pk.tipo === 'aulas' && pk.aulas === 5 && pk.valor === 250 && pk.atv === 'yoga', 'pacote novo: 5 aulas por R$ 250');
  regras = await corpo();
  conf(/5 aulas férias[\s\S]{0,60}Yoga · 5 aulas · R\$\s?250,00 \(R\$\s?50,00 por aula\)/.test(regras), 'lista de pacotes mostra 5 aulas e o valor por aula');
  /* pacote por aulas não aparece como período da mensalidade */
  await p.evaluate(() => folhaReceber('aY1-0')); await p.waitForTimeout(150);
  h = await folha(); conf(!/aulas férias/.test(h), 'receber mensalidade não oferece pacote por aulas como período');
  await p.evaluate(() => fecharFolha());

  /* ===== #4 balcão: aula avulsa sem ficha ===== */
  await p.evaluate(() => ir('admin', 'inscricoes')); await p.waitForTimeout(200);
  conf(/Aula avulsa, experimental ou visita/.test(await corpo()), 'Inscrições tem o atalho "Aula avulsa, experimental ou visita"');
  await p.evaluate(() => ACT.inscricaoBalcao()); await p.waitForTimeout(150);
  conf(/Só uma aula avulsa, experimental ou visita\?/.test(await folha()), '"Nova inscrição" no balcão oferece "Só uma aula avulsa"');
  await toque('#inscCorpo [data-act="avulsaBalcao"]'); await p.waitForTimeout(150);
  h = await folha();
  conf(/Sem ficha e sem matrícula/.test(h) && /Escolha a atividade/.test(h), 'balcão abre pedindo a atividade');
  const alunosAntes = await p.evaluate(() => S.alunos.length);
  /* aquarela, já na aula de hoje 15h */
  await p.fill('#avNome', 'Visita Aquarela Inventada'); await toque('[data-act="avAtv"][data-v="aquarela"]'); await p.waitForTimeout(120);
  h = await folha();
  conf(await p.inputValue('#avNome') === 'Visita Aquarela Inventada', 'trocar a atividade não apaga o nome digitado');
  conf(/Aula avulsa\s*R\$\s?65,00/.test(h) && /Hoje · 15:00\s*Aquarela · Bia · Bruno/.test(h) && /qua 23\/12 · 15:00/.test(h), 'aquarela: valor avulso R$ 65 e a aula combinada de hoje 15h');
  const sidAq = '2026-12-21_cb-aQ1-1-1500';
  await opt('avAula', sidAq); await opt('avPago', 'pix'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  let r = await p.evaluate(s => ({pag:S.pagamentos.find(x => x.nome === 'Visita Aquarela Inventada'), pres:S.presencas.find(x => x.s === s && x.nome === 'Visita Aquarela Inventada'), alunos:S.alunos.length, folha:$('#sheet').classList.contains('on')}), sidAq);
  conf(r.pag && r.pag.avulsa && r.pag.balcao && r.pag.atv === 'aquarela' && r.pag.instr === 'bruno' && r.pag.valor === 65 && r.pag.s === sidAq && r.pag.metodo === 'pix', 'balcão aquarela vira pagamento (aquarela, Bruno, R$ 65)');
  conf(r.pres && r.pres.a === null && r.pres.pg === r.pag.id && r.pres.valor === 65 && r.pres.balcao, 'e já fica na chamada daquela aula');
  conf(r.alunos === alunosAntes && !r.folha, 'não cria aluno nem matrícula');
  /* yoga com valor de férias, aula de hoje 18h30 */
  const sidY = '2026-12-21_seg1830';
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Turista Inventada'); await toque('[data-act="avAtv"][data-v="yoga"]'); await p.waitForTimeout(100);
  h = await folha(); conf(/Férias · visitante\s*R\$\s?70,00/.test(h) && /Férias · casal\s*R\$\s?100,00 · 2 pessoas/.test(h) && /5 aulas férias\s*R\$\s?250,00 · 5 aulas/.test(h), 'yoga no balcão: valores de férias e pacotes por aulas');
  await opt('avPreco', 'vx:vxF1'); await opt('avAula', sidY); await opt('avPago', 'dinheiro'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({pag:S.pagamentos.find(x => x.nome === 'Turista Inventada'), pres:S.presencas.find(x => x.s === s && x.nome === 'Turista Inventada')}), sidY);
  conf(r.pag && r.pag.valor === 70 && r.pag.atv === 'yoga' && r.pag.instr === 'kamala' && r.pres && r.pres.valor === 70 && r.pres.prNome === 'Férias · visitante', 'yoga férias: R$ 70 no pagamento e na presença');
  /* pacote 5 aulas sem escolher aula */
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Ana Pacote Inventada'); await p.fill('#avTel', '(41) 90000-0199'); await toque('[data-act="avAtv"][data-v="yoga"]'); await p.waitForTimeout(100);
  await opt('avPreco', 'pk:' + pk.id); await opt('avPago', 'pix'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Ana Pacote Inventada'));
  conf(r && r.pk === pk.id && r.aulas === 5 && r.valor === 250 && !r.s && r.tel === '(41) 90000-0199', 'pacote 5 aulas no balcão: R$ 250, 5 aulas, ainda sem aula');
  /* v39 (pedido da Dessa): paga depois e sem cobrança SEM aula agora registram (antes eram recusados) e ficam fora do caixa */
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Depois Violao Inventado'); await toque('[data-act="avAtv"][data-v="violao"]'); await p.waitForTimeout(100);
  await opt('avPago', 'depois'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(100);
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Depois Violao Inventado'));
  conf(r && r.metodo === 'depois' && r.valor === 0 && r.aReceber > 0 && !r.s, 'paga depois sem aula: registra para receber (v39), R$ 0 no caixa');
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Gratis Violao Inventado'); await toque('[data-act="avAtv"][data-v="violao"]'); await p.waitForTimeout(100);
  await opt('avPago', 'gratis'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(100);
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Gratis Violao Inventado'));
  conf(r && r.metodo === 'gratis' && r.valor === 0 && !r.s, 'sem cobrança sem aula: registra (v39), R$ 0');
  /* particular sem aula: precisa dizer com quem */
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Recusa Inventada');
  await toque('[data-act="avAtv"][data-v="particular"]'); await p.waitForTimeout(100); await opt('avPago', 'pix');
  await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(100);
  conf(/Escolha com quem/.test(await corpo()), 'particular sem aula: pede com quem');
  await opt('avInstr', 'anajulia'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Recusa Inventada'));
  conf(r && r.atv === 'particular' && r.instr === 'anajulia' && r.valor > 0, 'particular avulsa vai para quem deu (Ana Júlia)');
  /* experimental sem cobrança com aula: presença que não entra nas contas */
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.fill('#avNome', 'Experimental Inventada'); await toque('[data-act="avAtv"][data-v="yoga"]'); await p.waitForTimeout(100);
  await opt('avTipo', 'experimental'); await opt('avAula', sidY); await opt('avPago', 'gratis'); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({pag:S.pagamentos.find(x => x.nome === 'Experimental Inventada'), pres:S.presencas.find(x => x.s === s && x.nome === 'Experimental Inventada')}), sidY);
  conf(!r.pag && r.pres && r.pres.t === 'experimental' && !r.pres.valor, 'experimental sem cobrança: só a presença, sem pagamento');

  /* ===== #5 "Nova: Aquarela" com aula avulsa ===== */
  await p.evaluate(() => folhaMat('aY1', null, 'aquarela')); await p.waitForTimeout(150);
  h = await folha(); conf(/Nova: Aquarela/.test(h) && /Só uma aula avulsa ou experimental/.test(h), '"Nova: Aquarela" tem "Só uma aula avulsa ou experimental"');
  await toque('#fMat [data-act="avulsaBalcao"]'); await p.waitForTimeout(150);
  h = await folha(); conf(/Aula avulsa · Caio/.test(h) && /Caio Yoga Inventado · Aquarela/.test(h) && !(await p.$('#avNome')), 'abre a avulsa com o aluno e a atividade já escolhidos');
  await opt('avAula', sidAq); await toque('#fAvulsa button[type="submit"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({pag:S.pagamentos.find(x => x.aid === 'aY1'), mats:S.alunos.find(a => a.id === 'aY1').mats.length}));
  conf(r.pag && r.pag.atv === 'aquarela' && r.pag.valor === 65 && r.mats === 1, 'avulsa do aluno: pagamento com o aluno, sem matrícula nova');

  /* ===== #3 visita em todas as chamadas: aquarela combinada ===== */
  await p.evaluate(s => folhaChamada(s), sidAq); await p.waitForTimeout(150);
  h = await folha();
  conf(/Chamada · Aquarela · Bia/.test(h) && /Aula avulsa ou visitante/.test(h), 'chamada da aquarela combinada tem "Aula avulsa ou visitante"');
  conf(/Visita Aquarela Inventada[\s\S]{0,120}pagou no balcão \(Pix\)/.test(h) && /Caio Yoga Inventado/.test(h), 'quem pagou no balcão já aparece na lista');
  conf(!/Wellhub/.test(h), 'aquarela não oferece Wellhub/GoGood');
  conf(/Você recebe: Aula avulsa R\$\s?45,50/.test(h), 'professor vê quanto recebe (70% de 65)');
  const addVis = async (nome, pago, preco) => { await p.fill('#visNome', nome); if (preco !== undefined) await opt('visPreco', preco); await opt('visPago', pago); await toque('[data-act="visitAdd"]'); await p.waitForTimeout(80); };
  await addVis('Prima Inventada', 'pix'); await addVis('Amigo Inventado', 'depois');
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  const contar = s => p.evaluate(s => ({pags:S.pagamentos.filter(x => x.avulsa && x.s === s), pres:S.presencas.filter(x => x.s === s && !x.a)}), s);
  r = await contar(sidAq);
  conf(r.pres.length === 4 && r.pags.filter(x => !x.cancelado).length === 3, 'salvou: 4 visitas, 3 pagamentos (2 do balcão + Prima)');
  const prima = r.pags.find(x => x.nome === 'Prima Inventada');
  conf(prima && prima.atv === 'aquarela' && prima.instr === 'bruno' && prima.valor === 65 && r.pres.find(x => x.nome === 'Prima Inventada').pg === prima.id, 'Prima: pagamento aquarela R$ 65 com id guardado na presença');

  /* professor corrige a chamada duas vezes: sem pagamento em dobro */
  await p.evaluate(() => { UI.role = 'instrutor'; UI.who.instrutor = 'bruno'; });
  for (let i = 0; i < 2; i++){ await p.evaluate(s => folhaChamada(s), sidAq); await p.waitForTimeout(100); await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(120); }
  r = await contar(sidAq);
  conf(r.pags.length === 3 && r.pags.find(x => x.nome === 'Prima Inventada').id === prima.id, 'corrigir 2 vezes: continua 3 pagamentos, mesmo id');
  /* professor tira a Prima: o pagamento fica cancelado (o banco não deixa ele apagar) */
  await p.evaluate(s => folhaChamada(s), sidAq); await p.waitForTimeout(100);
  await p.evaluate(() => { const i = CHAMADA.visitantes.findIndex(v => v.nome === 'Prima Inventada'); ACT.visitDel({v:String(i)}); });
  await p.evaluate(() => { const i = CHAMADA.visitantes.findIndex(v => v.nome === 'Visita Aquarela Inventada'); ACT.visitDel({v:String(i)}); });   /* e a do balcão também */
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(120);
  r = await contar(sidAq);
  const pr2 = r.pags.find(x => x.nome === 'Prima Inventada'), bal = r.pags.find(x => x.nome === 'Visita Aquarela Inventada');
  conf(pr2 && pr2.cancelado === true && pr2.valor === 0, 'professor tira a Prima: pagamento marcado como cancelado (não apaga)');
  conf(bal && !bal.cancelado && bal.valor === 65, 'o que foi pago no balcão fica, mesmo saindo da chamada');
  const rec = await p.evaluate(() => receitaMes(S, '2026-12').linhas.find(l => l.atv === 'aquarela'));
  conf(rec && rec.bruto === 130, 'aquarela no mês: R$ 130 (65 balcão + 65 do Caio; a cancelada não conta)');
  const rep = await p.evaluate(() => (repassesEquipe(S, '2026-12').find(x => x.id === 'bruno') || {total:0}).total);
  conf(Math.abs(rep - 91) < .01, 'Bruno recebe 70% da aquarela (R$ 91)');
  await p.evaluate(() => { UI.role = 'admin'; });

  /* aula antiga (antes da v34, sem id do pagamento): corrigir não duplica */
  const sidVelho = '2026-12-14_seg1830';
  await p.evaluate(s => { S.aulas[s] = {id:s, d:'2026-12-14', turma:'seg1830', instr:'kamala', feita:true}; S.presencas.push({s, a:null, nome:'Visitante Antiga Inventada', t:'avulsa', pago:'pix'}); S.pagamentos.push({id:'pgVelho', avulsa:true, nome:'Visitante Antiga Inventada', s, mes:'2026-12', valor:45, d:'2026-12-14', metodo:'pix'}); }, sidVelho);
  await p.evaluate(s => folhaChamada(s), sidVelho); await p.waitForTimeout(100); await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(120);
  r = await contar(sidVelho);
  conf(r.pags.length === 1 && r.pags[0].id === 'pgVelho' && r.pres[0].pg === 'pgVelho', 'chamada antiga corrigida: reaproveita o pagamento antigo pelo nome');

  /* ===== pacote na chamada da yoga ===== */
  await p.evaluate(s => folhaChamada(s), sidY); await p.waitForTimeout(150);
  h = await folha();
  conf(/Wellhub/.test(h) && /Turista Inventada[\s\S]{0,80}Férias · visitante R\$\s?70,00/.test(h) && /Experimental · sem cobrança/.test(h), 'chamada da yoga: visitantes do balcão já listados');
  conf(/Ana Pacote Inventada · 5 aulas férias \(0 de 5 usadas\)/.test(h), 'quem tem pacote aparece para pôr com um toque');
  conf(/5 aulas férias R\$\s?31,50 por aula/.test(h), 'instrutora vê quanto recebe por aula do pacote (v35: 70% da avulsa normal, R$ 31,50)');
  await toque('[data-act="visitPacote"]'); await p.waitForTimeout(100);
  await p.evaluate(() => { CHAMADA.presentes.add('aY1'); });
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await contar(sidY);
  const usoPk = r.pres.find(x => x.nome === 'Ana Pacote Inventada');
  conf(usoPk && usoPk.pago === 'pacote' && usoPk.valor === 50 && usoPk.pkPg && !r.pags.some(x => x.nome === 'Ana Pacote Inventada' && x.s === sidY), 'usar o pacote: presença de R$ 50, sem pagamento novo');
  await p.evaluate(() => folhaChamada('2026-12-23_qua0700')); await p.waitForTimeout(100);
  conf(/Ana Pacote Inventada · 5 aulas férias \(1 de 5 usadas\)/.test(await folha()), 'na próxima aula o pacote mostra 1 de 5 usadas');
  /* compra do pacote na própria aula */
  await addVis('Compra Na Aula Inventada', 'pix', 'pk:' + pk.id);
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await contar('2026-12-23_qua0700');
  const cp = r.pags.find(x => x.nome === 'Compra Na Aula Inventada'), cpp = r.pres.find(x => x.nome === 'Compra Na Aula Inventada');
  conf(cp && cp.valor === 250 && cp.pk === pk.id && cpp && cpp.valor === 50 && cpp.pkPg === cp.id, 'comprou o pacote na aula: pagamento R$ 250 e a aula vale R$ 50');
  await p.evaluate(() => folhaChamada('2026-12-23_qua0700')); await p.waitForTimeout(100); await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(120);
  r = await contar('2026-12-23_qua0700');
  conf(r.pags.length === 1 && r.pags[0].valor === 250, 'corrigir a chamada não muda o valor do pacote');

  /* ===== contas da yoga ===== */
  const fy = await p.evaluate(() => { const f = fechamentoYoga(S, '2026-12'); return {bruto:f.bruto, k:f.linhas.find(l => l.id === 'kamala'), a:f.linhas.find(l => l.id === 'anajulia')}; });
  conf(fy.bruto === 45 + 45 + 45 + 45, 'conta das instrutoras: férias 70 → 45, 2 aulas de pacote usadas × 45, antiga 45 = R$ 180 (v35: pacote entra aula por aula)');
  const txAv = await p.evaluate(() => taxasYoga(S.regras.planos, S.regras.pct.yoga).avulsa);
  conf(fy.k && fy.k.c.avulsa === 3 && Math.abs(fy.k.avExtra) < .01 && txAv > 31.49, 'Kamala: avulsa de férias (70) e aula do pacote (50) valem a avulsa normal (v35); a experimental grátis não conta');
  conf(fy.a && Math.abs(fy.a.extras.particular - 0.7 * (r => r)(await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Recusa Inventada').valor))) < .01, 'particular avulsa: 70% para a Ana Júlia');

  /* ===== #3 outras chamadas ===== */
  await p.evaluate(() => folhaChamada('2026-12-24_qui1700')); await p.waitForTimeout(100);
  h = await folha(); conf(/Chamada · Violão/.test(h) && /Aula avulsa ou visitante/.test(h) && !/Wellhub/.test(h), 'violão: tem visita e não tem Wellhub');
  await p.evaluate(() => folhaChamada('2026-12-26_sab1030')); await p.waitForTimeout(100);
  h = await folha(); conf(/Aula avulsa ou visitante/.test(h) && /Wellhub/.test(h), 'gestantes: visita com Wellhub e GoGood');
  await p.evaluate(() => fecharFolha());

  /* ===== lista da administração ===== */
  await p.evaluate(() => { const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'lista'; UI.mensSt = 'todos'; reRender(); }); await p.waitForTimeout(200);
  const lista = await p.evaluate(() => { const c = [...document.querySelectorAll('.card')].find(c => /Aulas avulsas e visitas/.test(c.innerText)); return c ? c.innerText : ''; });
  conf(/Ana Pacote Inventada[\s\S]{0,140}5 aulas férias \(5 aulas\)[\s\S]{0,60}no balcão/.test(lista), 'lista do mês: pacote pago no balcão');
  conf(/Amigo Inventado[\s\S]{0,140}Recebi/.test(lista) && /Experimental Inventada[\s\S]{0,140}sem cobrança/.test(lista), 'lista do mês: paga depois com "Recebi" e experimental sem cobrança');
  await p.evaluate(() => ACT.avulsaReceber({v:'2026-12-21_cb-aQ1-1-1500|Amigo Inventado', x:'dinheiro'}));
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Amigo Inventado'));
  conf(r && r.atv === 'aquarela' && r.valor === 65 && r.metodo === 'dinheiro', '"Recebi" da aquarela entra na aquarela com R$ 65');

  /* cancelar a aula: o que foi pago no balcão fica */
  await p.evaluate(() => { UI.role = 'instrutor'; UI.who.instrutor = 'kamala'; cancelarAulaDia('2026-12-21_seg1830'); UI.role = 'admin'; });
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Turista Inventada'));
  conf(r && !r.cancelado && r.valor === 70, 'aula cancelada: o pagamento do balcão continua');

  conf(erros.length === 0, 'sem erros na página' + (erros.length ? ': ' + erros.join(' | ') : ''));
  console.log(ok.map(x => 'ok  ' + x).join('\n')); console.log(falhas.map(x => 'FALHOU ' + x).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas`);
  await b.close(); process.exit(falhas.length ? 1 : 0);
})();
