// v39: corrigir visitante em Mensalidades (os três jeitos de registrar), trocar a aula/dia, e visita sem cobrança / paga depois sem aula.
// Também: quem está no balcão aparece no topo da chamada. Dados INVENTADOS (nenhum registro real do Espaço).
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = process.env.URL_TESTE || 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const sInstr = (id) => ({token:'x', papel:'instrutor', quem:id, nome:'Instrutora', v:1});
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:1500}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const toque = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);
  const opt = (p, grp, v) => toque(p, `.opt[data-grp="${grp}"][data-v="${v}"]`);
  const enviar = async p => { await p.evaluate(() => $('#fAvulsa').requestSubmit()); await p.waitForTimeout(140); };
  const toast = p => p.evaluate(() => { const t = document.querySelector('.toast, #toast'); return t ? t.innerText : ''; });
  const A = '2026-12-29_esp-TA', B = '2026-12-30_esp-TB', C = '2026-12-31_esp-TC', AQ = '2026-12-27_esp-AQ';

  /* Dessa, 31/12 10h: férias inventadas com aulas de yoga em 29, 30 e 31/12 e uma aula de outra atividade em 27/12 (como a Aquarela) */
  let {c, p} = await abrir(DESSA, '2026-12-31T10:00:00-03:00');
  const X = await p.evaluate(() => {
    const yogaI = EQUIPE.filter(q => q.ativo !== false && (q.atvs || []).includes('yoga')).map(q => q.id);
    const atvX = Object.keys(ATIV).find(k => k !== 'yoga' && !FAMILIA_YOGA.includes(k) && k !== 'particular' && EQUIPE.some(q => q.ativo !== false && (q.atvs || []).includes(k)));
    const iX = EQUIPE.find(q => q.ativo !== false && (q.atvs || []).includes(atvX)).id;
    S.periodos = [{id:'peT', nome:'Férias Inventadas', de:'2026-12-21', ate:'2027-01-03', para:'todas'}];
    const esp = (id, d, instr, atv) => ({id, atv:atv || 'yoga', nome:atv ? 'Oficina Inventada' : 'Yoga Férias', dia:pd(d).getDay(), h:atv ? '14:00' : '19:30', sala:'Casa Luz', instr, desde:d, ate:d, periodo:'peT'});
    S.turmasNovas = (S.turmasNovas || []).concat([esp('esp-TA', '2026-12-29', yogaI[0]), esp('esp-TB', '2026-12-30', yogaI[1]), esp('esp-TC', '2026-12-31', yogaI[2] || yogaI[0]), esp('esp-AQ', '2026-12-27', iX, atvX)]);
    S.regras.planos.avulsa = 45; S.regras.pct.yoga = .7; S.regras.piso = false;
    S.regras.avulsasExtra = [{id:'vxC', nome:'Casal inventado', valor:100, pessoas:2}];
    S.pacotes = [{id:'pk5', nome:'5 aulas férias', atv:'yoga', tipo:'aulas', aulas:5, valor:250}];
    S.regras.avulsaAtv = {...(S.regras.avulsaAtv || {}), [atvX]:65};
    religarTurmas(); salvar(); return {iA:yogaI[0], iB:yogaI[1], iC:yogaI[2] || yogaI[0], atvX, iX};
  });

  /* C: "Sem cobrança" esconde o valor (o R$ não fica marcado) */
  await p.evaluate(a => folhaAvulsa(a), X.atvX); await p.waitForTimeout(80);
  await opt(p, 'avPago', 'gratis');
  let r = await p.evaluate(() => ({vf:$('#avValorF').hidden, tx:!$('#avSemValorTxt').hidden, txt:$('#avSemValorTxt').textContent}));
  conf(r.vf && r.tx && /R\$ 0/.test(r.txt), 'sem cobrança: o quadro de valor some (o R$ 65 não fica marcado) e aparece "R$ 0"');
  await opt(p, 'avPago', 'pix');
  r = await p.evaluate(() => !$('#avValorF').hidden && $('#avSemValorTxt').hidden);
  conf(r, 'voltou para Pix: o valor aparece de novo');
  /* C: aula que já passou (a lista do dia 27/12 mostra a aula daquele dia) */
  r = await p.evaluate(s => !!document.querySelector(`.opt[data-grp="avAula"][data-v="${s}"]`), AQ);
  conf(!r, 'antes: a aula de 27/12 não está nas próximas aulas (era o motivo da lista vazia)');
  await p.fill('#avDia', '2026-12-27'); await p.waitForTimeout(60);
  r = await p.evaluate(s => ({tem:!!document.querySelector(`.opt[data-grp="avAula"][data-v="${s}"]`), txt:$('#avDiaTxt').textContent}), AQ);
  conf(r.tem && /27\/12/.test(r.txt), `aula que já passou: escolhendo 27/12 aparece a aula daquele dia (${r.txt})`);
  await p.fill('#avNome', 'Visita Passada Inventada'); await opt(p, 'avTipo', 'visita'); await opt(p, 'avAula', AQ); await opt(p, 'avPago', 'gratis'); await enviar(p);
  r = await p.evaluate(s => ({pr:S.presencas.filter(x => x.s === s && x.nome === 'Visita Passada Inventada'), pg:S.pagamentos.filter(x => x.nome === 'Visita Passada Inventada').length}), AQ);
  conf(r.pr.length === 1 && r.pr[0].t === 'experimental' && r.pr[0].tipo === 'visita' && r.pg === 0, 'visita sem cobrança numa aula de 27/12: presença sem pagamento');

  /* C: sem cobrança e paga depois SEM aula: registra (antes dava erro) e fica fora do dinheiro */
  await p.evaluate(() => folhaAvulsa('yoga')); await p.waitForTimeout(80);
  await p.fill('#avNome', 'Gratis Sem Aula Inventada'); await opt(p, 'avTipo', 'visita'); await opt(p, 'avPago', 'gratis'); await enviar(p);
  r = await p.evaluate(() => ({q:S.pagamentos.find(x => x.nome === 'Gratis Sem Aula Inventada'), folha:$('#sheet').classList.contains('on')}));
  conf(r.q && r.q.metodo === 'gratis' && r.q.valor === 0 && r.q.balcao && !r.q.s && !r.folha, 'sem cobrança sem aula: registrou (R$ 0, aula a escolher)');
  const pgGr = r.q.id;
  await p.evaluate(() => folhaAvulsa('yoga')); await p.waitForTimeout(80);
  await p.fill('#avNome', 'Depois Sem Aula Inventado'); await opt(p, 'avPago', 'depois'); await enviar(p);
  r = await p.evaluate(() => S.pagamentos.find(x => x.nome === 'Depois Sem Aula Inventado'));
  conf(r && r.metodo === 'depois' && r.valor === 0 && r.aReceber === 45, 'paga depois sem aula: registrou R$ 45 para receber (R$ 0 no caixa até receber)');
  const pgDep = r.id;
  r = await p.evaluate(([a, b]) => { const m = pagamentosDoMes(S, '2026-12').map(x => x.id); return !m.includes(a) && !m.includes(b); }, [pgGr, pgDep]);
  conf(r, 'os dois ficam fora do recebido, do balanço e do repasse');
  await p.evaluate(() => { UI.tab.admin = 'mensalidades'; UI.mensVis = 'alunos'; fecharFolha(); render(); });
  r = await p.evaluate(() => { const c = document.querySelector('#avulsasMes'); return {sub:c.querySelector('.sub').innerText, txt:c.innerText, rec:!!c.querySelector('[data-act="avulsaReceberPg"]')}; });
  conf(/1 para receber/.test(r.sub) && /Depois Sem Aula Inventado[^\n]*\n?[^\n]*R\$\s?45,00 · paga depois/.test(r.txt) && r.rec, 'lista: paga depois sem aula com R$ 45 · paga depois, botão Recebi e "1 para receber"');
  conf(/Gratis Sem Aula Inventada[^\n]*\n?[^\n]*sem cobrança · no balcão, aula a escolher/.test(r.txt), 'lista: visita sem cobrança sem aula aparece como "sem cobrança · no balcão, aula a escolher"');
  /* C: mês fechado não oferece aula */
  await p.evaluate(() => { S.fechados = {'2026-11':true}; folhaAvulsa('yoga'); }); await p.waitForTimeout(80);
  await p.fill('#avDia', '2026-11-18'); await p.waitForTimeout(60);
  r = await p.evaluate(() => ({n:document.querySelectorAll('.opt[data-grp="avAula"]').length, txt:$('#avDiaTxt').textContent}));
  conf(r.n === 1 && /fechado/.test(r.txt), 'dia de mês fechado: nenhuma aula para escolher, com aviso');
  await p.evaluate(() => { S.fechados = {}; fecharFolha(); });

  /* registros para corrigir: balcão com aula (aula passada), balcão sem aula, casal, pacote, registro antigo e cópias iguais */
  const registrar = async (nome, {preco, sid, dia, pago, instr} = {}) => {
    await p.evaluate(() => folhaAvulsa('yoga')); await p.waitForTimeout(80);
    await p.fill('#avNome', nome); if (preco) await opt(p, 'avPreco', preco); if (dia) await p.fill('#avDia', dia); if (sid) await opt(p, 'avAula', sid); if (instr) await opt(p, 'avInstr', instr); await opt(p, 'avPago', pago || 'pix');
    await enviar(p); return p.evaluate(n => (S.pagamentos.find(x => x.nome === n) || {}).id, nome);
  };
  const pgBal = await registrar('Balcao Inventada', {sid:A, dia:'2026-12-29'});
  const pgSol = await registrar('Solto Inventado', {instr:X.iB});
  const pgCas = await registrar('Casal Inventado', {preco:'vx:vxC', sid:B, dia:'2026-12-30'});
  const pg70 = await registrar('Pacote Inventada', {preco:'', sid:A, dia:'2026-12-29'});
  await p.evaluate(() => ACT.avulsaBalcao({})); await p.waitForTimeout(60);
  conf(await p.evaluate(() => $('#avNome').value === '' && $('#avTel').value === ''), 'abrir o balcão de novo começa limpo (não traz o nome do registro anterior)');
  await p.fill('#avNome', 'Rapido Inventado'); await p.evaluate(() => document.querySelector('[data-act="avAtv"][data-v="yoga"]').click());
  conf(await p.evaluate(() => $('#avNome').value === 'Rapido Inventado'), 'trocar a atividade logo depois de abrir mantém o nome digitado');
  await p.evaluate(() => fecharFolha());
  await p.evaluate(([pg70]) => { const q = S.pagamentos.find(x => x.id === pg70); q.valor = 70; S.presencas.find(x => x.pg === pg70).valor = 70;
    S.pagamentos.push({id:'pgPk', avulsa:true, balcao:true, tipo:'avulsa', nome:'Pacote Inventada', atv:'yoga', instr:'kamala', mes:'2026-12', valor:250, d:'2026-12-29', metodo:'cartao', pk:'pk5', pkNome:'5 aulas férias', aulas:5});
    S.presencas.push({s:'2026-12-30_esp-TB', a:null, nome:'Pacote Inventada', t:'avulsa', pago:'pacote', pkPg:'pgPk', valor:50, n:1}, {s:'2026-12-31_esp-TC', a:null, nome:'Pacote Inventada', t:'avulsa', pago:'pacote', pkPg:'pgPk', valor:50, n:1});
    /* chamada de antes da v34: presença sem o id do pagamento (o pagamento é achado pelo nome) */
    S.presencas.push({s:'2026-12-29_esp-TA', a:null, nome:'Antigo Inventado', t:'avulsa', pago:'pix'});
    S.pagamentos.push({id:'pgAnt', avulsa:true, nome:'Antigo Inventado', metodo:'pix', atv:'yoga', s:'2026-12-29_esp-TA', mes:'2026-12', valor:45, d:'2026-12-29'});
    /* duas cópias iguais (a lista da Dessa mostrava o casal duas vezes) e duas quase iguais com o mesmo pagamento */
    const cp = {s:'2026-12-30_esp-TB', a:null, nome:'Copia Inventada', t:'avulsa', tipo:'avulsa', balcao:true, pago:'pix', valor:45, n:1, pg:'pgCop'};
    S.presencas.push({...cp}, {...cp}); S.pagamentos.push({id:'pgCop', avulsa:true, balcao:true, tipo:'avulsa', nome:'Copia Inventada', atv:'yoga', s:'2026-12-30_esp-TB', mes:'2026-12', valor:45, d:'2026-12-30', metodo:'pix'});
    S.presencas.push({s:'2026-12-29_esp-TA', a:null, nome:'Quase Igual Inventada', t:'avulsa', balcao:true, pago:'pix', valor:45, n:1, pg:'pgQ'}, {s:'2026-12-29_esp-TA', a:null, nome:'Quase Igual Inventada', t:'avulsa', balcao:true, pago:'pix', valor:45, n:1, pg:'pgQ', tel:'41 90000-0000'});
    S.pagamentos.push({id:'pgQ', avulsa:true, balcao:true, tipo:'avulsa', nome:'Quase Igual Inventada', atv:'yoga', s:'2026-12-29_esp-TA', mes:'2026-12', valor:45, d:'2026-12-29', metodo:'pix'});
    salvar(); }, [pg70]);
  let guardado = await guardar(p); await c.close();

  /* professora da aula de 30/12: os do balcão aparecem no topo; toca nos registrados sem aula; põe uma visitante nova */
  ({c, p} = await abrir(sInstr(X.iB), '2026-12-31T11:00:00-03:00', guardado));
  await p.evaluate(s => folhaChamada(s), B); await p.waitForTimeout(120);
  r = await p.evaluate(() => { const bx = document.querySelector('.balcao-box'), roll = document.querySelector('.rollgrid'), vb = document.querySelector('.visit-box:not(.balcao-box)'), det = [...document.querySelectorAll('details')].find(d => /outra turma/.test(d.innerText));
    return {bx:!!bx, depoisLista:!!(bx && roll && roll.compareDocumentPosition(bx) & Node.DOCUMENT_POSITION_FOLLOWING), antesLink:!det || !!(bx && bx.compareDocumentPosition(det) & Node.DOCUMENT_POSITION_FOLLOWING), antesVisit:!!(bx && vb && bx.compareDocumentPosition(vb) & Node.DOCUMENT_POSITION_FOLLOWING), dentro:!!(vb && vb.querySelector('[data-act="visitBalcao"]')), txt:bx ? bx.innerText : ''}; });
  conf(r.bx && r.depoisLista && r.antesLink && r.antesVisit, 'chamada: "Do balcão: toque em quem veio" fica logo abaixo da lista, antes de "Veio alguém de outra turma?"');
  conf(!r.dentro, 'e não se repete lá embaixo, no quadro de visitante');
  conf(await p.evaluate(() => { const bx = document.querySelector('.balcao-box'); return !bx || !/Pacote Inventada/.test(bx.innerText); }), 'quem usa o pacote e já está nesta chamada não se repete no quadro do balcão');
  conf(/Gratis Sem Aula Inventada[^\n]*sem cobrança/.test(r.txt) && /Depois Sem Aula Inventado[^\n]*paga depois R\$\s?45/.test(r.txt) && /Solto Inventado/.test(r.txt), 'os sem aula aparecem com "sem cobrança" e "paga depois R$ 45"');
  await toque(p, `[data-act="visitBalcao"][data-v="${pgGr}"]`); await p.waitForTimeout(60);
  await toque(p, `[data-act="visitBalcao"][data-v="${pgDep}"]`); await p.waitForTimeout(60);
  r = await p.evaluate(pg => !!document.querySelector(`.balcao-box [data-act="visitBalcao"][data-v="${pg}"]`), pgGr);
  conf(!r, 'tocou: sai do quadro do balcão (não aparece duas vezes)');
  r = await p.evaluate(() => { const li = [...document.querySelectorAll('#sheet .visit-box:not(.balcao-box) .li')].find(e => /Depois Sem Aula Inventado/.test(e.innerText)); return li ? li.innerText : ''; });
  conf(/R\$\s?45,00/.test(r) && (r.match(/paga depois/gi) || []).length === 1, `na lista de visitantes, "paga depois" aparece uma vez só (${r.replace(/\n/g, ' ')})`);
  await p.fill('#visNome', 'Chamada Inventada'); await opt(p, 'visPago', 'pix'); await toque(p, '[data-act="visitAdd"]'); await p.waitForTimeout(60);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(([B, gr, dp]) => ({g:S.presencas.find(x => x.s === B && x.nome === 'Gratis Sem Aula Inventada'), d:S.presencas.find(x => x.s === B && x.nome === 'Depois Sem Aula Inventado'), qg:S.pagamentos.find(x => x.id === gr), qd:S.pagamentos.find(x => x.id === dp), ch:S.pagamentos.filter(x => x.nome === 'Chamada Inventada')}), [B, pgGr, pgDep]);
  conf(r.g && r.g.t === 'experimental' && r.g.pg === pgGr && r.qg.s === B, 'visita sem cobrança marcada na chamada: fica ligada ao registro (não volta a aparecer)');
  conf(r.d && r.d.pago === 'depois' && r.d.valor === 45 && r.d.pg === pgDep && r.qd.valor === 0, 'paga depois marcado na chamada: R$ 45 para receber, ainda fora do caixa');
  conf(r.ch.length === 1 && !r.ch[0].balcao, 'visitante posta pela professora: um pagamento');
  guardado = await guardar(p);
  r = await p.evaluate(() => { ACT.editarVisita({v:'pg:pgPk'}); return !!document.querySelector('#fAvulsa'); });
  conf(!r, 'a professora não abre a correção (só a administração)');
  await c.close();

  /* Dessa corrige pela lista de Mensalidades */
  ({c, p} = await abrir(DESSA, '2026-12-31T12:00:00-03:00', guardado));
  const lista = () => p.evaluate(() => { UI.tab.admin = 'mensalidades'; UI.mensVis = 'alunos'; fecharFolha(); render(); });
  const abrirLinha = async (nome, tem) => { await lista(); await p.evaluate(([n, tem]) => { const li = [...document.querySelectorAll('#avulsasMes .li[data-act="editarVisita"]')].find(e => e.querySelector('.t').innerText.trim() === n && (!tem || e.innerText.includes(tem))); if (!li) throw new Error('linha não achada: ' + n); li.querySelector('.main-c').click(); }, [nome, tem]); await p.waitForTimeout(100); };
  await lista();
  r = await p.evaluate(() => { const L = [...document.querySelectorAll('#avulsasMes .li')]; return {n:L.length, ed:L.filter(e => e.dataset.act === 'editarVisita').length, copia:L.filter(e => e.querySelector('.t').innerText.trim() === 'Copia Inventada').length, sub:document.querySelector('#avulsasMes .sub').innerText, txt:document.querySelector('#avulsasMes').innerText}; });
  conf(r.n > 0 && r.ed === r.n, `toda linha de "Aulas avulsas e visitas" abre a correção (${r.ed} de ${r.n})`);
  conf(r.copia === 1, 'cópias iguais aparecem uma vez só');
  conf(/1 para receber/.test(r.sub), `"para receber": o paga depois, agora na chamada de 30/12 (${r.sub})`);
  conf(/Pacote Inventada[^\n]*\n?[^\n]*aula 2 de 5 do pacote/.test(r.txt) && !/Pacote Inventada[^\n]*30\/12[^\n]*R\$\s?50,00/.test(r.txt), 'aula de pacote mostra "aula 2 de 5 do pacote" (não R$ 50 como se fosse outro pagamento)');

  /* A: balcão com aula → nome, WhatsApp, valor e forma */
  await abrirLinha('Balcao Inventada');
  r = await p.evaluate(() => ({t:document.querySelector('#sheet h2')?.innerText || '', nome:$('#avNome').value, pago:$('#avPago').value, aula:$('#avAula').value, pr:$('#avPreco').value}));
  conf(/Corrigir/.test(r.t) && r.nome === 'Balcao Inventada' && r.pago === 'pix' && r.aula === A && r.pr === '', `abre já preenchido: nome, Pix, aula de 29/12, valor normal (${JSON.stringify(r)})`);
  const nPg0 = await p.evaluate(() => S.pagamentos.length);
  await p.fill('#avNome', 'Balcao Corrigida'); await p.fill('#avTel', '(41) 9 1111-2222'); await p.fill('#avOutro', '50'); await opt(p, 'avPago', 'dinheiro'); await enviar(p);
  r = await p.evaluate(pg => ({q:S.pagamentos.find(x => x.id === pg), pr:S.presencas.filter(x => x.pg === pg), n:S.pagamentos.length}), pgBal);
  conf(r.q.nome === 'Balcao Corrigida' && r.q.valor === 50 && r.q.metodo === 'dinheiro' && r.q.tel && r.n === nPg0, 'pagamento corrigido no mesmo registro (nome, WhatsApp, R$ 50, dinheiro), sem criar outro');
  conf(r.pr.length === 1 && r.pr[0].s === A && r.pr[0].valor === 50 && r.pr[0].pago === 'dinheiro' && r.pr[0].nome === 'Balcao Corrigida', 'presença corrigida junto');
  /* B: trocar a aula (o dia): sai da aula antiga e entra na nova; o pagamento vai junto */
  await abrirLinha('Balcao Corrigida'); await opt(p, 'avAula', C); await enviar(p);
  r = await p.evaluate(([pg, A, C]) => ({a:S.presencas.filter(x => x.s === A && x.pg === pg).length, c:S.presencas.filter(x => x.s === C && x.pg === pg), q:S.pagamentos.find(x => x.id === pg)}), [pgBal, A, C]);
  conf(r.a === 0 && r.c.length === 1 && r.q.s === C && r.q.instr === X.iC && r.q.valor === 50, 'trocou de dia: sai da chamada de 29/12, entra na de 31/12; o pagamento passa para a aula e a professora novas');
  /* A: visitante posto pela professora → sem cobrança (o pagamento sai) */
  await abrirLinha('Chamada Inventada'); await opt(p, 'avPago', 'gratis'); await enviar(p);
  r = await p.evaluate(B => ({pr:S.presencas.filter(x => x.s === B && x.nome === 'Chamada Inventada'), q:S.pagamentos.filter(x => x.nome === 'Chamada Inventada').length}), B);
  conf(r.pr.length === 1 && r.pr[0].t === 'experimental' && !r.pr[0].pg && !r.pr[0].pago && r.q === 0, 'da chamada, pago → sem cobrança: o pagamento sai e a presença fica como sem cobrança');
  /* A: como o caso da aquarela de 25/12: pago no balcão sem aula (R$ 65) e era visita: vira sem cobrança numa aula que já passou */
  await p.evaluate(atv => { S.pagamentos.push({id:'pgAq65', avulsa:true, balcao:true, tipo:'avulsa', nome:'Aquarela Pago Inventada', atv, instr:EQUIPE.find(q => (q.atvs || []).includes(atv)).id, mes:'2026-12', valor:65, d:'2026-12-28', metodo:'pix'}); salvar(); }, X.atvX);
  await abrirLinha('Aquarela Pago Inventada');
  await opt(p, 'avTipo', 'visita'); await opt(p, 'avPago', 'gratis'); await p.fill('#avDia', '2026-12-27'); await p.waitForTimeout(60);
  await opt(p, 'avAula', AQ); await enviar(p);
  r = await p.evaluate(AQ => ({pr:S.presencas.filter(x => x.nome === 'Aquarela Pago Inventada'), q:S.pagamentos.filter(x => x.nome === 'Aquarela Pago Inventada' && !x.cancelado), mes:pagamentosDoMes(S, '2026-12').some(x => x.nome === 'Aquarela Pago Inventada'), folha:$('#sheet').classList.contains('on')}), AQ);
  conf(!r.folha && r.pr.length === 1 && r.pr[0].s === AQ && r.pr[0].t === 'experimental' && r.pr[0].tipo === 'visita' && !r.mes, `pago no balcão sem aula → visita sem cobrança na aula de 27/12: entra na chamada e os R$ 65 saem do recebido (${JSON.stringify(r).slice(0, 200)})`);
  await lista(); r = await p.evaluate(() => [...document.querySelectorAll('#avulsasMes .li')].filter(e => /Aquarela Pago Inventada/.test(e.innerText)).map(e => e.innerText.replace(/\n/g, ' ')));
  conf(r.length === 1 && /27\/12/.test(r[0]) && /sem cobrança/.test(r[0]) && !/65/.test(r[0]), `na lista aparece uma vez, em 27/12, sem cobrança (${r.join(' | ').slice(0, 160)})`);
  /* A: casal continua 2 pessoas */
  await abrirLinha('Casal Inventado');
  r = await p.evaluate(() => $('#avPreco').value);
  conf(r === 'vx:vxC', 'casal abre com o valor de casal marcado');
  await opt(p, 'avPago', 'cartao'); await enviar(p);
  r = await p.evaluate(pg => ({q:S.pagamentos.find(x => x.id === pg), pr:S.presencas.filter(x => x.pg === pg)}), pgCas);
  conf(r.q.valor === 100 && r.q.n === 2 && r.q.metodo === 'cartao' && r.pr.length === 1 && r.pr[0].n === 2, 'casal corrigido para cartão: continua R$ 100 e 2 pessoas');
  /* A: chamada antiga sem o id: acha o pagamento pelo nome e passa a ligar pelo id */
  await abrirLinha('Antigo Inventado');
  conf(await p.evaluate(() => !document.querySelector('.opt[data-grp="avPago"][data-v="pk:pgPk"]')), 'corrigir outra pessoa não oferece o pacote de quem comprou');
  await p.evaluate(() => { fecharFolha(); S.pagamentos.push({id:'pgPkS', avulsa:true, balcao:true, tipo:'avulsa', nome:'Outra Inventado', atv:'yoga', mes:'2026-12', valor:250, d:'2026-12-29', metodo:'pix', pk:'pk5', pkNome:'5 aulas férias', aulas:5}); });
  await abrirLinha('Antigo Inventado');
  conf(await p.evaluate(() => !document.querySelector('.opt[data-grp="avPago"][data-v="pk:pgPkS"]')), 'sobrenome igual não basta: o pacote de outra pessoa com o mesmo sobrenome não aparece');
  await p.evaluate(() => { S.pagamentos = S.pagamentos.filter(x => x.id !== 'pgPkS'); });
  await p.fill('#avOutro', '40'); await enviar(p);
  r = await p.evaluate(() => ({q:S.pagamentos.filter(x => x.nome === 'Antigo Inventado'), pr:S.presencas.filter(x => x.nome === 'Antigo Inventado')}));
  conf(r.q.length === 1 && r.q[0].id === 'pgAnt' && r.q[0].valor === 40 && r.pr.length === 1 && r.pr[0].pg === 'pgAnt', 'registro antigo (sem id): corrige o mesmo pagamento e passa a ligar pelo id');
  /* A: os R$ 70 do primeiro dia viram aula do pacote */
  await abrirLinha('Pacote Inventada', '29/12');
  r = await p.evaluate(() => [...document.querySelectorAll('.opt[data-grp="avPago"]')].map(e => e.dataset.v));
  conf(r.includes('pk:pgPk'), '"Pagou como" oferece o pacote da pessoa');
  await opt(p, 'avPago', 'pk:pgPk');
  r = await p.evaluate(() => $('#avValorF').hidden);
  conf(r, 'com o pacote, o valor some (não cobra de novo)');
  await enviar(p);
  r = await p.evaluate(([pg, A]) => ({q:S.pagamentos.find(x => x.id === pg), pr:S.presencas.filter(x => x.s === A && x.nome === 'Pacote Inventada'), u:usosDoPacote('pgPk')}), [pg70, A]);
  conf(!r.q && r.pr.length === 1 && r.pr[0].pkPg === 'pgPk' && r.pr[0].pago === 'pacote' && r.u === 3, 'os R$ 70 saem; a aula de 29/12 passa a ser a 1ª do pacote (3 de 5 usadas)');
  await lista(); r = await p.evaluate(() => document.querySelector('#avulsasMes').innerText);
  conf(/aula 1 de 5 do pacote/.test(r) && /3 de 5 aulas usadas/.test(r), 'lista: "aula 1 de 5 do pacote" e o pacote com "3 de 5 aulas usadas"');
  /* pacote com aulas usadas não se apaga */
  await p.evaluate(() => ACT.editarVisita({v:'pg:pgPk'})); await p.waitForTimeout(80);
  await toque(p, '.sheet-foot [data-act="visitaApagar"]'); await p.waitForTimeout(40);
  r = await p.evaluate(() => !$('#veConf').hidden);
  conf(r, 'Apagar pede confirmação antes');
  await toque(p, '#veConf [data-act="visitaApagar"][data-x="sim"]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => !!S.pagamentos.find(x => x.id === 'pgPk'));
  conf(r, 'pacote com aulas usadas não é apagado (pede para apagar as aulas antes)');
  /* apagar: as duas cópias iguais saem com o pagamento */
  await abrirLinha('Copia Inventada'); await toque(p, '.sheet-foot [data-act="visitaApagar"]'); await toque(p, '#veConf [data-act="visitaApagar"][data-x="nao"]');
  r = await p.evaluate(() => $('#veConf').hidden && S.presencas.filter(x => x.nome === 'Copia Inventada').length === 2);
  conf(r, '"Não" na confirmação: nada sai');
  await toque(p, '.sheet-foot [data-act="visitaApagar"]'); await toque(p, '#veConf [data-act="visitaApagar"][data-x="sim"]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => ({pr:S.presencas.filter(x => x.nome === 'Copia Inventada').length, q:!!S.pagamentos.find(x => x.id === 'pgCop')}));
  conf(r.pr === 0 && !r.q, 'apagou: as duas cópias iguais e o pagamento saem');
  /* apagar uma de duas presenças quase iguais com o mesmo pagamento: o pagamento fica para a outra */
  await lista(); await p.evaluate(() => { const li = [...document.querySelectorAll('#avulsasMes .li')].find(e => e.querySelector('.t').innerText.trim() === 'Quase Igual Inventada' && /90000/.test(e.innerText)); li.click(); }); await p.waitForTimeout(80);
  await toque(p, '.sheet-foot [data-act="visitaApagar"]'); await toque(p, '#veConf [data-act="visitaApagar"][data-x="sim"]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => ({pr:S.presencas.filter(x => x.nome === 'Quase Igual Inventada').length, q:!!S.pagamentos.find(x => x.id === 'pgQ')}));
  conf(r.pr === 1 && r.q, 'apagou uma de duas linhas com o mesmo pagamento: o pagamento fica (a outra ainda usa)');
  /* A: pago no balcão sem aula → escolher a aula */
  await abrirLinha('Solto Inventado');
  r = await p.evaluate(() => ({aula:$('#avAula').value, instr:$('#avInstr') ? $('#avInstr').value : 'sem'}));
  conf(r.aula === '' && (r.instr === X.iB || r.instr === 'sem'), 'sem aula: abre com "Ainda não sabe" e a professora escolhida');
  await opt(p, 'avAula', C); await enviar(p);
  r = await p.evaluate(([pg, C]) => ({pr:S.presencas.filter(x => x.pg === pg), q:S.pagamentos.find(x => x.id === pg), solto:pagBalcaoSolto(S.pagamentos.find(x => x.id === pg))}), [pgSol, C]);
  conf(r.pr.length === 1 && r.pr[0].s === C && r.q.s === C && !r.solto, 'escolheu a aula: entra na chamada de 31/12, ligada ao mesmo pagamento');
  /* paga depois marcado na chamada → Recebi: o mesmo registro vira o pagamento */
  const nPg1 = await p.evaluate(() => S.pagamentos.length);
  await lista(); await p.evaluate(() => { const li = [...document.querySelectorAll('#avulsasMes .li')].find(e => e.querySelector('.t').innerText.trim() === 'Depois Sem Aula Inventado'); li.querySelector('[data-act="avulsaReceber"]').click(); }); await p.waitForTimeout(80);
  r = await p.evaluate(pg => ({q:S.pagamentos.find(x => x.id === pg), n:S.pagamentos.length, pr:S.presencas.find(x => x.pg === pg), mes:pagamentosDoMes(S, '2026-12').some(x => x.id === pg)}), pgDep);
  conf(r.q.metodo === 'pix' && r.q.valor === 45 && !r.q.aReceber && r.n === nPg1 && r.pr.pago === 'pix' && r.mes, 'Recebi no paga depois: o mesmo registro vira R$ 45 Pix e entra no caixa (sem pagamento novo)');
  /* mês fechado: não corrige */
  await p.evaluate(() => { S.fechados = {'2026-12':true}; }); await abrirLinha('Casal Inventado'); await opt(p, 'avPago', 'pix'); await enviar(p);
  r = await p.evaluate(pg => S.pagamentos.find(x => x.id === pg).metodo, pgCas);
  conf(r === 'cartao', 'mês fechado: a correção não passa');
  await p.evaluate(() => { S.fechados = {}; fecharFolha(); salvar(); });
  guardado = await guardar(p); await c.close();

  /* a professora salva de novo as chamadas de 30 e 31/12: nada se desfaz e nada fica em dobro */
  ({c, p} = await abrir(sInstr(X.iB), '2026-12-31T20:00:00-03:00', guardado));
  const antes = await p.evaluate(() => JSON.stringify(S.pagamentos.map(x => [x.id, x.valor, x.metodo, x.s, x.n || 1]).sort()));
  await p.evaluate(s => folhaChamada(s), B); await p.waitForTimeout(100);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(([B, a]) => ({mesmo:JSON.stringify(S.pagamentos.map(x => [x.id, x.valor, x.metodo, x.s, x.n || 1]).sort()) === a, ch:S.presencas.find(x => x.s === B && x.nome === 'Chamada Inventada'), chPg:S.pagamentos.filter(x => x.nome === 'Chamada Inventada').length, cas:S.presencas.filter(x => x.s === B && x.nome === 'Casal Inventado'), g:S.presencas.find(x => x.s === B && x.nome === 'Gratis Sem Aula Inventada')}), [B, antes]);
  conf(r.mesmo, 'salvar de novo a chamada de 30/12 não muda nenhum pagamento');
  conf(r.ch && r.ch.t === 'experimental' && r.chPg === 0, 'a correção para sem cobrança continua (nenhum pagamento criado de novo)');
  conf(r.cas.length === 1 && r.cas[0].pago === 'cartao' && r.cas[0].n === 2, 'o casal continua cartão, 2 pessoas, uma linha só');
  conf(r.g && r.g.pg === pgGr, 'a visita sem cobrança continua ligada ao registro');
  guardado = await guardar(p); await c.close();
  ({c, p} = await abrir(sInstr(X.iC), '2026-12-31T21:00:00-03:00', guardado));
  await p.evaluate(s => folhaChamada(s), C); await p.waitForTimeout(100);
  await toque(p, '.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  r = await p.evaluate(([C, a, b]) => ({a:S.pagamentos.find(x => x.id === a), pa:S.presencas.filter(x => x.pg === a), b:S.presencas.filter(x => x.pg === b && x.s === C).length, n:S.pagamentos.filter(x => ['Balcao Corrigida', 'Solto Inventado'].includes(x.nome)).length}), [C, pgBal, pgSol]);
  conf(r.a.valor === 50 && r.a.metodo === 'dinheiro' && r.pa.length === 1 && r.pa[0].s === C && r.b === 1 && r.n === 2, 'salvar a chamada de 31/12: os corrigidos continuam iguais, sem pagamento em dobro');
  /* repasse: o casal conta 2 pessoas para a professora de 30/12 (70% de 2 × R$ 45 = R$ 63 do casal) */
  r = await p.evaluate(me => { const fy = fechamentoYoga(S, '2026-12'), l = fy.linhas.find(x => x.id === me) || {c:{}}; return {av:l.c.avulsa}; }, X.iB);
  conf(r.av >= 2, `a professora de 30/12 conta o casal como 2 pessoas (avulsas: ${r.av})`);
  await c.close();

  conf(!erros.length, `sem erro de página${erros.length ? ': ' + [...new Set(erros)].slice(0, 3).join(' | ') : ''}`);
  console.log(`${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`); falhas.forEach(f => console.log('  FALHA', f)); ok.forEach(f => console.log('  ok', f));
  await b.close(); process.exit(falhas.length ? 1 : 0); })();
