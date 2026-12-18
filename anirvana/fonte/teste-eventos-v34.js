// v34 eventos: sino da equipe abre o convite e marca presença; "Alunos + equipe" / "Só a equipe"; professores nos grupos; imagem no convite.
// Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, KAMALA = {token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1};
const BRUNO = {token:'x', papel:'instrutor', quem:'bruno', nome:'Bruno', v:1};
const ALUNA = {token:'x', papel:'aluno', quem:'aE2', alunos:[{id:'aE2', nome:'Lia Evento Inventada'}]};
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

  /* ===== 0) Dessa: alunos e eventos inventados ===== */
  let {c, p} = await abrir(DESSA, QUANDO);
  await p.evaluate(() => {
    const ty = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    S.alunos.push({id:'aE1', nome:'Rui Evento Inventado', desde:'2026-11-01', status:'ativo', tel:'(41) 90000-0301', mats:[{id:'aE1-0', atv:'yoga', plano:'1x', turmas:[ty.id], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push({id:'aE2', nome:'Lia Evento Inventada', desde:'2026-11-01', status:'ativo', tel:'(41) 90000-0302', mats:[{id:'aE2-0', atv:'aquarela', turmas:[], venc:10, status:'ativo', metodo:'pix', instr:'bruno'}]});
    S.eventos = [
      {id:'evC1', nome:'Confra Inventada', data:'2026-12-19', h:'19:00', valor:0, vagas:30, desc:'Fim de ano com a turma', icon:'sparkles', alvo:'todos', canais:['push','whatsapp'], criado:'2026-12-16', divulgado:'2026-12-16', inscritos:[{a:'aE1', d:'2026-12-16'}], externos:0},
      {id:'evP1', nome:'Roda Paga Inventada', data:'2026-12-22', h:'17:00', valor:40, vagas:2, desc:'', icon:'music', alvo:'todos', canais:['push'], criado:'2026-12-16', divulgado:'2026-12-16', inscritos:[], externos:0}];
    S.vou = []; S.caixa = {}; S.avisosLivres = []; salvar(); reRender();
  });

  /* #10 grupos com a equipe */
  let r = await p.evaluate(() => { const ids = k => alcance(k, ['push']).eq.map(x => x.id).sort().join(','); return {todos:ids('todos'), todosEq:ids('todosEq'), equipe:ids('equipe'), yoga:ids('yoga'), artes:ids('artes'), eqAl:alcance('equipe', ['push']).al.length, ativos:EQUIPE.filter(p => p.ativo !== false).map(p => p.id).sort().join(',')}; });
  conf(r.todos === '', '"Todos os alunos" continua só alunos');
  conf(r.todosEq === r.ativos && r.todosEq.length > 0, `"Alunos + equipe" leva toda a equipe ativa (${r.todosEq})`);
  conf(r.equipe === r.ativos && r.eqAl === 0, '"Só a equipe" leva só a equipe');
  conf(/kamala/.test(r.yoga) && /anajulia/.test(r.yoga) && !/bruno/.test(r.yoga), `grupo de yoga leva as professoras de yoga (${r.yoga})`);
  conf(/^bruno,brunos$/.test(r.artes), `grupo de aquarela e música leva os professores delas (${r.artes})`);
  await p.evaluate(() => { UI.div.alvo = 'todos'; UI.div.canais = ['push','whatsapp']; UI.div.msg = null; folhaDivulgar('evC1'); }); await p.waitForTimeout(150);
  let h = await folha(p);
  conf(/Alunos \+ equipe\s*\d+ alunos? \+ \d+ da equipe/.test(h) && /Só a equipe\s*\d+ da equipe/.test(h), 'tela de divulgar mostra "Alunos + equipe" e "Só a equipe" com as contas');
  conf(/Yoga e meditação\s*\d+ alunos? \+ \d+ da equipe/.test(h), 'grupo de yoga mostra alunos + equipe');
  await p.evaluate(() => fecharFolha());

  /* #11 imagem: um evento novo com foto grande */
  const png = await p.evaluate(() => { const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1600; const g = cv.getContext('2d');
    for (let y = 0; y < 1600; y += 8) for (let x = 0; x < 2400; x += 8){ g.fillStyle = `rgb(${(x * 7 + y) % 255},${(y * 3) % 255},${(x * y) % 255})`; g.fillRect(x, y, 8, 8); }
    return cv.toDataURL('image/png').split(',')[1]; });
  const buf = Buffer.from(png, 'base64');
  await p.evaluate(() => ACT.novoEvento()); await p.waitForTimeout(150);
  h = await folha(p); conf(/Imagem do convite \(opcional\)/.test(h) && /Escolher imagem/.test(h), 'novo evento tem "Imagem do convite"');
  await p.setInputFiles('#eImgArq', {name:'convite.png', mimeType:'image/png', buffer:buf}); await p.waitForTimeout(1500);
  r = await p.evaluate(() => ({n:(IMG_EV || '').length, jpg:/^data:image\/jpeg/.test(IMG_EV || ''), mini:!!document.querySelector('#eImgCampo img.ev-img.mini'), tirar:!!document.querySelector('#eImgCampo [data-act="evImgTirar"]')}));
  conf(r.jpg && r.n > 1000 && r.n <= 260000, `foto de ${Math.round(buf.length / 1024)} KB vira JPEG de ${Math.round(r.n * 0.75 / 1024)} KB`);
  conf(r.mini && r.tirar, 'mostra a miniatura com "Trocar imagem" e "Tirar"');
  await p.fill('#eNome', 'Sarau Inventado'); await p.fill('#eData', '2026-12-27'); await p.fill('#eHora', '18:00'); await p.fill('#eValor', '0'); await p.fill('#eVagas', '25');
  await toque(p, '#fEvento button[type="submit"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const e = S.eventos.find(x => x.nome === 'Sarau Inventado'); return e && {id:e.id, img:(e.img || '').length}; });
  conf(r && r.img > 1000, 'o evento salvo guarda a imagem');
  const evS = r.id;
  h = await folha(p); conf(/Divulgar Sarau Inventado/.test(h) && /Baixar a imagem/.test(h), 'na tela de divulgar aparece a imagem com "Baixar a imagem"');
  /* divulgar para alunos + equipe */
  await p.evaluate(() => ACT.divAlvo({v:'todosEq', ev:document.querySelector('[data-act="divAlvo"]').dataset.ev})); await p.waitForTimeout(100);
  await p.evaluate(id => ACT.enviarDivulgacao({v:id}), evS); await p.waitForTimeout(900);
  r = await p.evaluate(id => ({av:S.avisosLivres[0] && S.avisosLivres[0].alvos, kam:(S.caixa['i:kamala'] || [])[0], br:(S.caixa['i:bruno'] || [])[0], aluno:(S.caixa['a:aE1'] || [])[0], zap:document.querySelector('#sheet') && $('#sheet').innerText}), evS);
  conf(r.av && r.av.equipe.includes('kamala') && r.av.equipe.includes('bruno') && r.av.alunos.includes('aE1'), 'divulgar para "Alunos + equipe": push vai para alunos e equipe');
  conf(r.kam && r.kam.go === 'ev:' + evS && /toque para ver e confirmar/.test(r.kam.s), 'sino da Kamala recebe o convite que abre o evento');
  conf(r.aluno && r.aluno.go === 'eventos', 'sino do aluno recebe o convite');
  conf(/Kamala/.test(r.zap) && /Bruno/.test(r.zap) && /Rui Evento Inventado/.test(r.zap), 'lista do WhatsApp do convite inclui a equipe');
  await p.evaluate(() => fecharFolha());
  /* divulgar só para alunos: a equipe não vai no push */
  await p.evaluate(() => { UI.div.alvo = 'todos'; UI.div.canais = ['push']; UI.div.msg = null; folhaDivulgar('evP1'); ACT.enviarDivulgacao({v:'evP1'}); }); await p.waitForTimeout(300);
  r = await p.evaluate(() => S.avisosLivres[0].alvos);
  conf(r.equipe.length === 0 && r.alunos.includes('aE1'), '"Todos os alunos": push só para alunos');
  /* cartão do evento na administração mostra a imagem */
  await p.evaluate(() => { UI.div.vis = 'eventos'; ir('admin', 'divulgar'); }); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !!document.querySelector('#main img.ev-img.mini, main img.ev-img.mini, img.ev-img.mini')), 'cartão do evento na administração mostra a imagem');
  let guardado = await guardar(p); await c.close();

  /* ===== 1) Kamala: sino → convite → Vou ===== */
  ({c, p} = await abrir(KAMALA, QUANDO, guardado));
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/Evento: Confra Inventada[\s\S]{0,80}toque para ver e confirmar/.test(h), 'sino da Kamala: "Confra" com "toque para ver e confirmar"');
  await toque(p, '#sheet [data-act="irAviso"][data-v="ev:evC1"]'); await p.waitForTimeout(500);
  h = await folha(p);
  conf(/Confra Inventada/.test(h) && /Sem custo/.test(h) && /Fim de ano com a turma/.test(h), 'tocar abre o convite (sem custo, descrição)');
  conf(await p.evaluate(() => !!document.querySelector('#sheet [data-act="reservaEv"][data-v="evC1"]')) && !/Pix/.test(h), 'convite sem custo: botão "Vou", sem Pix');
  await toque(p, '#sheet [data-act="reservaEv"][data-v="evC1"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => listaVou(S).find(v => v.id === 'ev-evC1~eq:kamala'));
  conf(r && r.vai && r.sid === 'ev-evC1' && r.ev === 'evC1' && r.a === 'eq:kamala' && r.d === '2026-12-19', 'Vou da Kamala vai para a nuvem como "ev-evC1~eq:kamala"');
  conf(await p.evaluate(() => GRAVA.instrutor.has('vou')), 'professora pode gravar o "Vou" (lista de envio)');
  conf(/Presença confirmada/.test(await p.evaluate(() => document.body.innerText)), 'aviso "Presença confirmada"');
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  conf(/Evento: Confra Inventada[\s\S]{0,80}você vai/.test(await folha(p)), 'sino agora diz "você vai"');
  await p.evaluate(() => folhaEventoVer('evC1')); await p.waitForTimeout(150);
  h = await folha(p); conf(/Você vai/.test(h) && /Não vou mais/.test(h), 'convite reaberto: "Você vai" e "Não vou mais"');
  /* convite com imagem que chegou pelo sino */
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  await toque(p, `#sheet [data-act="irAviso"][data-v="ev:${evS}"]`); await p.waitForTimeout(500);
  conf(await p.evaluate(() => !!document.querySelector('#sheet img.ev-img')) && /Sarau Inventado/.test(await folha(p)), 'convite do sarau abre com a imagem');
  /* evento pago: Pix e "Paguei" */
  await p.evaluate(() => folhaEventoVer('evP1')); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/R\$\s?40,00 por pessoa/.test(h) && /Vou · pago no dia/.test(h) && /Paguei R\$\s?40,00/.test(h), 'evento pago: "Vou · pago no dia" e "Paguei R$ 40"');
  await toque(p, '#sheet [data-act="reservaEv"][data-v="evP1"][data-x="1"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => listaVou(S).find(v => v.id === 'ev-evP1~eq:kamala'));
  conf(r && r.vai && r.aviso === '2026-12-18', 'Paguei: fica "avisou que pagou" para a administração conferir');
  guardado = {...guardado, ...(await guardar(p))}; await c.close();

  /* ===== 2) Aluna: Quero participar → Vou; vagas acabam; Não vou mais ===== */
  ({c, p} = await abrir(ALUNA, QUANDO, guardado));
  await p.evaluate(() => { UI.alunoAtv = 'eventos'; ir(null, 'inicio'); }); await p.waitForTimeout(200);
  h = await p.evaluate(() => document.body.innerText);
  conf(/Confra Inventada[\s\S]{0,400}Sem custo/.test(h) && /Quero participar/.test(h), 'aluna vê a Confra "Sem custo" com "Quero participar"');
  conf(/Roda Paga Inventada[\s\S]{0,300}1 vaga/.test(h), 'roda paga: 1 vaga (a Kamala já pegou uma)');
  await p.evaluate(() => ACT.queroIr({v:'evC1'})); await p.waitForTimeout(150);
  await toque(p, '#sheet [data-act="reservaEv"][data-v="evC1"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => listaVou(S).find(v => v.id === 'ev-evC1~aE2'));
  conf(r && r.vai && r.a === 'aE2', 'reserva da aluna vai para a nuvem (antes ficava só no celular)');
  await p.evaluate(() => ACT.queroIr({v:'evP1'})); await p.waitForTimeout(150);
  await toque(p, '#sheet [data-act="reservaEv"][data-v="evP1"][data-x="0"]'); await p.waitForTimeout(200);
  await p.evaluate(() => { UI.alunoAtv = 'eventos'; reRender(); }); await p.waitForTimeout(100);
  h = await p.evaluate(() => document.body.innerText);
  conf(/Roda Paga Inventada[\s\S]{0,300}lotado/.test(h) && /Pagar agora/.test(h), 'roda paga lotou; a aluna vê "Pagar agora"');
  await p.evaluate(() => folhaEventoVer('evP1')); await p.waitForTimeout(150);
  await toque(p, '#sheet [data-act="naoVouEv"][data-v="evP1"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => listaVou(S).find(v => v.id === 'ev-evP1~aE2'));
  conf(r && r.vai === false, '"Não vou mais" libera a vaga');
  guardado = {...guardado, ...(await guardar(p))}; await c.close();

  /* ===== 3) Bruno: outro professor também confirma ===== */
  ({c, p} = await abrir(BRUNO, QUANDO, guardado));
  await p.evaluate(() => folhaEventoVer('evC1')); await p.waitForTimeout(150);
  await toque(p, '#sheet [data-act="reservaEv"][data-v="evC1"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !!listaVou(S).find(v => v.id === 'ev-evC1~eq:bruno' && v.vai)), 'Bruno também confirma pela tela do convite');
  guardado = {...guardado, ...(await guardar(p))}; await c.close();

  /* ===== 4) Dessa: inscritos juntos (lista antiga + nuvem), dar baixa ===== */
  ({c, p} = await abrir(DESSA, '2026-12-18T11:00:00-03:00', guardado));
  await p.evaluate(() => folhaInscritosEv('evC1')); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/4 de 30 vagas/.test(h), `Confra: 4 inscritos (1 antigo + aluna + 2 da equipe) · ${(h.match(/\d+ de 30 vagas/) || [''])[0]}`);
  conf(/Rui Evento Inventado/.test(h) && /Lia Evento Inventada/.test(h) && /Kamala[\s\S]{0,40}equipe/i.test(h) && /Bruno/.test(h), 'lista mostra alunos e equipe (com a etiqueta "equipe")');
  conf(/Vai/.test(h) && !/Recebi/.test(h), 'evento sem custo: "Vai", sem botão de receber');
  await p.evaluate(() => folhaInscritosEv('evP1')); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/1 de 2 vagas/.test(h) && /Kamala/.test(h) && /Avisou que pagou/.test(h) && !/Lia Evento/.test(h), 'roda paga: só a Kamala (avisou que pagou); a aluna saiu');
  await toque(p, '#sheet [data-act="evPago"][data-v="evP1"][data-x="eq:kamala"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => listaVou(S).find(v => v.id === 'ev-evP1~eq:kamala'));
  conf(r && r.pago === true && /Pago/.test(await folha(p)), '"Dar baixa" marca pago no "Vou" da nuvem');
  /* WhatsApp de hoje: lembrete da Confra (amanhã) inclui a equipe que confirmou */
  r = await p.evaluate(() => { const rg = regraAviso('evento'); return {ativo:rg.ativo, canais:rg.canais, q:rg.q, itens:whatsHoje().filter(x => x.regra === 'evento').map(x => x.nome)}; });
  conf(!r.canais.includes('whatsapp') || (r.itens.includes('Kamala') || r.itens.some(n => /Kamala/.test(n))), `lembrete do evento no WhatsApp inclui a equipe que vai (${JSON.stringify(r)})`);
  /* excluir evento avisa também a equipe */
  r = await p.evaluate(() => { const e = S.eventos.find(x => x.id === 'evC1'); return {n:nInscritosEv(e), txt:textoEvento(e), leg:legendaInsta(e)}; });
  conf(r.n === 4 && /Sem custo, 26 vagas/.test(r.txt) && /Sem custo/.test(r.leg) && !/R\$\s?0,00/.test(r.leg), 'texto e legenda do Instagram dizem "Sem custo" e as vagas certas');
  /* exportação de backup lê os inscritos novos */
  r = await p.evaluate(() => { try { const e = S.eventos.find(x => x.id === 'evC1'); return inscritosEv(e).map(i => nomeQuemEv(i.a)).join(','); } catch(err){ return 'erro ' + err.message; } });
  conf(/Rui/.test(r) && /Kamala/.test(r) && /Bruno/.test(r), 'nomes para o backup: ' + r);
  await c.close();

  await b.close();
  console.log(`\n${ok.length} ok, ${falhas.length} falhas`); falhas.forEach(f => console.log('FALHA:', f)); erros.forEach(e => console.log('ERRO NA PÁGINA:', e));
  process.exit(falhas.length || erros.length ? 1 : 0);
})();
