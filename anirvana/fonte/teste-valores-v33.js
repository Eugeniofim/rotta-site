// v33: mais valores do yoga (férias visitante R$ 70, casal R$ 100) em Regras → chamada → pagamento → fechamento. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-22T20:00:00-03:00')});
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, DESSA);
  await p.reload(); await p.waitForTimeout(400);
  const folha = () => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');
  const toque = sel => p.evaluate(s => document.querySelector(s).click(), sel);

  /* 1) Regras: botão "Incluir valor" dentro de Planos de yoga */
  await p.evaluate(() => { const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'regras'; reRender(); }); await p.waitForTimeout(200);
  const card = await p.evaluate(() => [...document.querySelectorAll('.card')].find(c => /Planos de yoga/.test(c.innerText)).innerText);
  conf(/Mais valores · aula avulsa e visitante/i.test(card) && /Incluir valor/.test(card), 'Planos de yoga tem "Incluir valor"');
  const incluir = async (nome, valor, pessoas, de, ate) => {
    await p.evaluate(() => [...document.querySelectorAll('[data-act="valorExtra"]')].find(b => /Incluir valor/.test(b.textContent)).click()); await p.waitForTimeout(150);
    await p.fill('#vxNome', nome); await p.fill('#vxValor', valor);
    await toque(`.opt[data-grp="vxPessoas"][data-v="${pessoas}"]`);
    if (de) await p.fill('#vxDe', de); if (ate) await p.fill('#vxAte', ate);
    await toque('#fValorExtra button[type="submit"]'); await p.waitForTimeout(200);
  };
  await incluir('Férias · visitante', '70,00', 1, '2026-12-21', '2027-01-03');
  await incluir('Férias · casal', '100,00', 2, '2026-12-21', '2027-01-03');
  await incluir('Teste para tirar', '10,00', 1, '', '');
  let vx = await p.evaluate(() => S.regras.avulsasExtra);
  conf(vx.length === 3 && vx[0].valor === 70 && vx[0].pessoas === 1 && vx[1].valor === 100 && vx[1].pessoas === 2 && vx[1].de === '2026-12-21' && vx[1].ate === '2027-01-03', 'valores salvos nas regras (70 por pessoa, 100 para 2)');
  const lista = await p.evaluate(() => [...document.querySelectorAll('.card')].find(c => /Planos de yoga/.test(c.innerText)).innerText);
  conf(/Férias · casal[\s\S]*R\$\s?100,00 para 2 pessoas · de 21\/12 a 03\/01/.test(lista), 'lista mostra valor, pessoas e período');
  /* editar e tirar */
  await p.evaluate(id => ACT.valorExtra({v:id}), vx[2].id); await p.waitForTimeout(100);
  conf(await p.inputValue('#vxNome') === 'Teste para tirar', 'tocar no valor abre para editar');
  await toque('[data-act="valorExtraDel"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => S.regras.avulsasExtra.length) === 2, 'dá para tirar um valor');
  /* data final antes da inicial: não salva */
  await p.evaluate(() => folhaValorExtra()); await p.fill('#vxNome', 'X'); await p.fill('#vxValor', '5'); await p.fill('#vxDe', '2027-01-10'); await p.fill('#vxAte', '2027-01-01');
  await toque('#fValorExtra button[type="submit"]'); await p.waitForTimeout(100);
  conf(await p.evaluate(() => S.regras.avulsasExtra.length) === 2 && /antes da inicial/.test(await p.evaluate(() => document.body.innerText)), 'período ao contrário é recusado');
  await p.evaluate(() => fecharFolha());

  /* 2) chamada da yoga dentro do período: escolher o valor */
  const {sid, sidFora, instr} = await p.evaluate(() => {
    const t = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    const achar = (de, ate) => { for (let d = pd(de); iso(d) <= ate; d = addD(d, 1)) if (d.getDay() === t.dia) return iso(d); };
    return {sid:`${achar('2026-12-21', '2026-12-27')}_${t.id}`, sidFora:`${achar('2026-12-07', '2026-12-13')}_${t.id}`, instr:t.instr};
  });
  await p.evaluate(s => folhaChamada(s), sidFora); await p.waitForTimeout(150);
  conf(!/qual valor\?/.test(await folha()), 'fora do período: chamada sem os valores de férias');
  await p.evaluate(() => fecharFolha());
  await p.evaluate(s => folhaChamada(s), sid); await p.waitForTimeout(150);
  let h = await folha();
  conf(/Aula avulsa: qual valor\?/.test(h) && /Férias · visitante/.test(h) && /Férias · casal/.test(h), 'no período: a chamada mostra os valores de férias');
  conf(/Férias · visitante R\$\s?31,50/.test(h) && /Férias · casal R\$\s?31,50 por pessoa/.test(h), 'instrutora vê quanto recebe em cada valor (v35: no máximo a avulsa normal, R$ 31,50)');
  const addVis = async (nome, preco, pago) => {
    await p.fill('#visNome', nome);
    await p.evaluate(([pr, pg]) => { [...document.querySelectorAll('.opt[data-grp="visPreco"]')].find(o => o.dataset.v === pr).click(); document.querySelector(`.opt[data-grp="visPago"][data-v="${pg}"]`).click(); }, [preco, pago]);
    await toque('[data-act="visitAdd"]'); await p.waitForTimeout(100);
  };
  vx = await p.evaluate(() => S.regras.avulsasExtra);
  await addVis('Visitante Inventada', vx[0].id, 'pix');
  await addVis('Casal Inventado', vx[1].id, 'dinheiro');
  await addVis('Avulsa Normal Inventada', '', 'depois');
  await addVis('Casal Paga Depois', vx[1].id, 'depois');
  h = await folha();
  conf(/Férias · visitante R\$\s?70,00/.test(h) && /Férias · casal R\$\s?100,00 \(2 pessoas\)/.test(h), 'lista de visitantes mostra o valor escolhido');
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(200);
  const r = await p.evaluate(s => ({pres:S.presencas.filter(x => x.s === s && !x.a), pags:S.pagamentos.filter(x => x.s === s && x.avulsa)}), sid);
  const pr = n => r.pres.find(x => x.nome === n), pg = n => r.pags.find(x => x.nome === n);
  conf(pr('Visitante Inventada').valor === 70 && pr('Casal Inventado').valor === 100 && pr('Casal Inventado').n === 2 && !pr('Avulsa Normal Inventada').valor, 'presenças guardam o valor (e as 2 pessoas do casal)');
  conf(pg('Visitante Inventada').valor === 70 && pg('Casal Inventado').valor === 100 && !pg('Avulsa Normal Inventada') && !pg('Casal Paga Depois'), 'pago na hora vira pagamento com o valor certo');
  /* reabrir a chamada mantém os valores */
  await p.evaluate(s => folhaChamada(s), sid); await p.waitForTimeout(150);
  conf(/Férias · casal R\$\s?100,00 \(2 pessoas\)/.test(await folha()), 'reabrir a chamada mantém o valor escolhido');
  await p.evaluate(() => fecharFolha());
  /* receber depois: entra com o valor especial */
  await p.evaluate(s => ACT.avulsaReceber({v:s + '|Casal Paga Depois', x:'pix'}), sid);
  conf(await p.evaluate(s => { const g = S.pagamentos.find(x => x.s === s && x.nome === 'Casal Paga Depois'); return g.valor === 100 && g.n === 2; }, sid), '"Recebi" depois usa o valor especial (100) e guarda as 2 pessoas');
  await p.evaluate(s => ACT.avulsaReceber({v:s + '|Avulsa Normal Inventada', x:'pix'}), sid);
  conf(await p.evaluate(s => S.pagamentos.find(x => x.s === s && x.nome === 'Avulsa Normal Inventada').valor, sid) === 45, 'avulsa normal continua R$ 45');

  /* 3) fechamento: presença vale 70% do que a pessoa pagou, no máximo a avulsa normal (v35: férias e casal acima de R$ 45 por pessoa contam R$ 45) */
  const f = await p.evaluate(([s, i]) => { const fy = fechamentoYoga(S, '2026-12'), l = fy.linhas.find(x => x.id === (S.aulas[s].instr || i)); return {c:l.c.avulsa, aRec:l.aReceber, extra:l.avExtra, vazia:l.c.vazia, taxa:fy.taxas.avulsa, bruto:fy.bruto, outras:TIPOS_PRESENCA.filter(k => k !== 'avulsa').reduce((a, k) => a + (l.c[k] || 0) * fy.taxas[k], 0) + l.c.vazia * S.regras.aulaVazia}; }, [sid, instr]);
  /* 1 normal (45) + visitante (70) + casal (100, 2 pessoas) + casal paga depois (100, 2 pessoas) = 6 presenças */
  const esperado = .7 * (45 + 45 + 90 + 90);   /* v35: 70 → 45; casal 100 (50 por pessoa) → 2 × 45 */
  conf(f.c === 6, `fechamento conta 6 presenças avulsas (casal = 2): ${f.c}`);
  conf(Math.abs((f.aRec - f.outras) - esperado) < .01, `instrutora recebe 70% da avulsa normal por pessoa: ${(f.aRec - f.outras).toFixed(2)} = ${esperado.toFixed(2)}`);
  conf(Math.abs(f.bruto - (45 + 90 + 90 + 45)) < .01, `conta das instrutoras soma até a avulsa normal por pessoa (o resto fica com o Espaço): ${f.bruto}`);
  /* instrutora: Meu mês */
  await p.evaluate(i => { UI.role = 'instrutor'; UI.who.instrutor = i; UI.meuMes = '2026-12'; ir('instrutor', NAV.instrutor.find(x => /mes|mês/i.test(x[0]) || /mes/i.test(x[1] || ''))?.[0] || 'meumes'); }, instr); await p.waitForTimeout(200);
  const meu = await p.evaluate(() => document.body.innerText);
  conf(/presenças de alunos avulsos[\s\S]{0,80}cada uma vale R\$\s?31,50 · férias e pacote também/.test(meu), 'Meu mês da instrutora explica o valor das avulsas (v35)');
  await b.close();
  ok.forEach(t => console.log('ok  ', t)); falhas.forEach(t => console.log('FALHA', t)); erros.forEach(t => console.log('ERRO', t));
  console.log(`\n${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`);
})();
