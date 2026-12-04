// v22: os R$ 12 do cartão não entram na divisão com a equipe (ficam 100% para o Espaço, como "Taxa do cartão")
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
(async () => { const b = await chromium.launch(); const c = await b.newContext({viewport:{width:390, height:844}}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(400);
  /* o caso da Dessa: aluna de yoga 1x (R$ 110) pagou no cartão R$ 122, já confirmado antes desta versão (pagamento sem o campo taxa) */
  await p.evaluate(() => {
    S.regras.planos['1x'] = 110; S.regras.taxaCartao = 12; S.regras.pct.yoga = .7;
    S.alunos.push({id:'aC', nome:'Aluna Cartão', desde:'2026-12-01', status:'ativo', tel:'', mats:[{id:'aC-0', atv:'yoga', plano:'1x', turmas:[], venc:4, status:'ativo', metodo:'cartao'}]});
    S.avisosPag = [{id:'ap1', a:'aC', mat:'aC-0', mes:'2026-12', valor:122, taxa:12, metodo:'cartao', estado:'confirmado', d:'2026-12-04'}];
    S.pagamentos = [{id:'pg1', a:'aC', mat:'aC-0', mes:'2026-12', valor:122, metodo:'cartao', d:'2026-12-04'}];
  });
  let r = await p.evaluate(() => { const fy = fechamentoYoga(S, '2026-12'), rec = receitaMes(S, '2026-12'), bal = balancoMes(S, '2026-12'), y = rec.linhas.find(l => l.atv === 'yoga');
    return {bruto:fy.bruto, pool:fy.pool, tx:fy.taxaCartao, yb:y.bruto, yi:y.instr, ye:y.ea, rtx:rec.taxasCartao, rea:rec.ea, rb:rec.bruto, ent:bal.entradas}; });
  conf(r.bruto === 110 && r.tx === 12, `fechamento: mensalidade de yoga R$ 110 (sem a taxa) — veio ${r.bruto}, taxa ${r.tx}`);
  conf(r.pool === 77, `70% para as instrutoras = R$ 77 (antes R$ 85,40) — veio ${r.pool}`);
  conf(r.yb === 110 && r.yi === 77 && r.ye === 33, 'demais atividades: yoga 110 → 77 equipe / 33 Espaço');
  conf(r.rtx === 12 && r.rea === 45 && r.rb === 122, `taxa do cartão R$ 12 fica 100% no Espaço (Espaço = 33 + 12 = 45; passou pelo caixa 122) — ${JSON.stringify(r)}`);
  /* pagamento antigo sem o aviso: descobre pela mensalidade + taxa; pix não tem taxa */
  r = await p.evaluate(() => { S.avisosPag = []; S.alunos.push({id:'aP', nome:'Aluna Pix', desde:'2026-12-01', status:'ativo', tel:'', mats:[{id:'aP-0', atv:'yoga', plano:'1x', turmas:[], venc:4, status:'ativo'}]});
    S.pagamentos.push({id:'pg2', a:'aP', mat:'aP-0', mes:'2026-12', valor:110, metodo:'pix', d:'2026-12-04'});
    const fy = fechamentoYoga(S, '2026-12'); return {bruto:fy.bruto, tx:fy.taxaCartao}; });
  conf(r.bruto === 220 && r.tx === 12, 'sem o aviso: R$ 122 no cartão vira 110 + 12; pix de 110 fica 110');
  /* cartão com valor diferente (desconto, por exemplo) e sem campo: não inventa taxa */
  conf(await p.evaluate(() => taxaDoPag(S, {a:'aC', mat:'aC-0', mes:'2026-11', valor:100, metodo:'cartao'}) === 0), 'cartão com valor que não bate: não tira taxa nenhuma');
  /* pacote de 3 meses no cartão: a taxa se divide pelos meses */
  r = await p.evaluate(() => { S.pagamentos = [{id:'pg3', a:'aC', mat:'aC-0', mes:'2026-12', meses:3, valor:342, taxa:12, metodo:'cartao', d:'2026-12-04'}]; const ps = pagamentosDoMes(S, '2027-01'); return ps.map(x => [x.valor, x.taxa, x.pago]); });
  conf(JSON.stringify(r) === JSON.stringify([[110, 4, 114]]), `pacote de 3 meses: 110 de mensalidade + 4 de taxa por mês — ${JSON.stringify(r)}`);
  /* registrar à mão no cartão: a taxa vai separada */
  await p.evaluate(() => { S.pagamentos = []; folhaReceber('aC-0'); });
  conf(await p.evaluate(() => $('#rTaxaF').hidden), 'registrar pagamento: taxa escondida no pix');
  await p.evaluate(() => document.querySelector('.opt[data-grp="rMet"][data-v="cartao"]').click());
  conf(await p.evaluate(() => !$('#rTaxaF').hidden && $('#rTaxa').value === '12,00' && /Valor da mensalidade/.test($('#fReceber').innerText)), 'no cartão aparece "Taxa do cartão" R$ 12,00');
  await p.evaluate(() => $('#fReceber').requestSubmit()); await p.waitForTimeout(200);
  r = await p.evaluate(() => S.pagamentos.map(x => [x.valor, x.taxa, x.metodo]));
  conf(JSON.stringify(r) === JSON.stringify([[122, 12, 'cartao']]), `registrado: pagou 122, taxa 12 — ${JSON.stringify(r)}`);
  conf(await p.evaluate(() => fechamentoYoga(S, MES_ATUAL).bruto === 110), 'e no fechamento conta 110');
  /* aluno avisou que pagou no cartão → administração confirma: a taxa vai junto */
  await p.evaluate(() => { S.pagamentos = []; S.avisosPag = [{id:'ap2', a:'aC', mat:'aC-0', mes:'2026-12', valor:122, taxa:12, metodo:'cartao', estado:'novo', d:'2026-12-04', h:'10:00'}]; ACT.darBaixa({v:'ap2'}); });
  conf(await p.evaluate(() => S.pagamentos.length === 1 && S.pagamentos[0].taxa === 12 && S.pagamentos[0].valor === 122), 'confirmar o aviso do aluno: pagamento guarda a taxa');
  /* telas */
  await p.evaluate(() => { UI.mensVis = 'fechamento'; UI.fechMes = '2026-12'; ir('admin', 'mensalidades'); }); await p.waitForTimeout(300);
  const txt = await p.evaluate(() => $('#root').innerText);
  conf(/sem os R\$\s?12,00 de taxa do cartão/.test(txt) && /Taxa do cartão/.test(txt), 'tela Fechamento: yoga sem a taxa, e a taxa numa linha própria');
  await p.screenshot({path:__dirname + '/v22-fechamento.png'});
  await p.evaluate(() => { const e = [...document.querySelectorAll('td')].find(t => /Taxa do cartão/.test(t.innerText)); e && e.scrollIntoView({block:'center'}); }); await p.waitForTimeout(150);
  await p.screenshot({path:__dirname + '/v22-fechamento-tabela.png'});
  await p.evaluate(() => { UI.balVis = 'mes'; UI.balMes = '2026-12'; ir('admin', 'balanco'); }); await p.waitForTimeout(300);
  conf(await p.evaluate(() => /Taxa do cartão/.test($('#root').innerText) && /100% do Espaço/.test($('#root').innerText)), 'tela Balanço: linha "Taxa do cartão" nas entradas');
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
