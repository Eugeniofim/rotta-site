// v30: pedidos da Dessa (áudios de 15/12)
//  - "marquei Vou numa aula da Kamala e ela não recebeu nenhum aviso": o Vou agora vai para a nuvem e a professora vê (Hoje, chamada, agenda)
//  - "pros administradores, em vez de 'não vai ter aula', um lapisinho para editar": horário, casa e quem dá, só naquele dia
// Grade de fábrica do app + alunos INVENTADOS (nada de dados reais).
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = process.env.URL || 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, KAMALA = {token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1};
const ALUNA = {token:'x', papel:'aluno', quem:'aV01', alunos:[{id:'aV01', nome:'Aluna Vou Inventada'}]};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado, largura = 390) => {
    const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });

  /* 0) Dessa, terça 15/12 10:00: dois alunos inventados numa yoga de quarta da Kamala + um de outra turma */
  let {c, p} = await abrir(DESSA, '2026-12-15T10:00:00-03:00');
  const T = await p.evaluate(() => {
    const yQua = TURMAS.find(t => t.atv === 'yoga' && t.dia === 3 && !t.periodo && !t.aluno && t.instr === 'kamala') || TURMAS.find(t => t.atv === 'yoga' && t.dia === 3 && !t.periodo && !t.aluno);
    const outra = TURMAS.find(t => t.atv === 'yoga' && t.dia !== 3 && !t.periodo && !t.aluno);
    const al = (id, nome, turmas) => ({id, nome, desde:'2026-11-20', status:'ativo', tel:'(41) 90000-00' + id.slice(-2), email:id + '@exemplo.com', mats:[{id:id + '-0', atv:'yoga', plano:'1x', turmas, venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push(al('aV01', 'Aluna Vou Inventada', [yQua.id]), al('aV02', 'Aluno Calado Inventado', [yQua.id]), al('aV03', 'Pessoa Repoe Inventada', [outra.id]));
    S.vou = [];
    salvar(); reRender();
    return {yQua:yQua.id, h:yQua.h, sala:yQua.sala, instr:yQua.instr, outra:outra.id};
  });
  const sid = `2026-12-16_${T.yQua}`;
  let guardado = await guardar(p); await c.close();

  /* 1) a aluna toca em "Vou" na aula de quarta */
  ({c, p} = await abrir(ALUNA, '2026-12-15T10:05:00-03:00', guardado));
  let r = await p.evaluate(() => ({h:document.body.innerText, btn:!!document.querySelector('[data-act="vou"]')}));
  conf(r.btn, 'aluna vê o botão "Vou" nas próximas aulas');
  await p.click(`[data-act="vou"][data-v="${sid}"][data-x="1"]`); await p.waitForTimeout(250);
  r = await p.evaluate(s => ({vou:S.vou, toast:(document.querySelector('.toast') || {}).innerText || '', fila:localStorage.getItem('anirvana_fila') || '', pill:!!document.querySelector('.pill.ok')}), sid);
  conf(Array.isArray(r.vou) && r.vou.length === 1 && r.vou[0].id === `${sid}~aV01` && r.vou[0].a === 'aV01' && r.vou[0].vai === true && r.vou[0].d === '2026-12-16', `"Vou" gravado como linha da aluna: ${JSON.stringify(r.vou[0])}`);
  conf(/vê no app dela/.test(r.toast) && !/já sabe/.test(r.toast), `aviso honesto na tela: "${r.toast}"`);
  conf(r.fila.includes('"vou') || r.fila.includes('vou:') || r.fila.includes(`${sid}~aV01`), 'o "Vou" entra na fila para subir para a nuvem (antes ficava só no celular)');
  /* mudar para "Não vou" e voltar: continua uma linha só */
  await p.click(`[data-act="vou"][data-v="${sid}"][data-x="0"]`); await p.waitForTimeout(150);
  r = await p.evaluate(() => S.vou.map(x => x.vai));
  conf(r.length === 1 && r[0] === false, '"Mudar" para "Não vou" troca a mesma linha');
  await p.evaluate(s => ACT.vou({v:s, x:'1'}), sid); await p.waitForTimeout(100);
  const linhaVou = await p.evaluate(() => S.vou[0]);
  await c.close();

  /* 2) Kamala abre o app: vê quem disse que vem (a linha chega da nuvem) */
  guardado['anirvana_v4'] = guardado['anirvana_v4'];   /* mesmo estado */
  ({c, p} = await abrir(KAMALA, '2026-12-15T10:10:00-03:00', guardado));
  r = await p.evaluate(([lv, outra]) => {
    S.vou = [lv, {id:`${lv.sid}~aV03`, sid:lv.sid, d:lv.d, turma:lv.turma, a:'aV03', vai:true, em:lv.em}, {id:`${lv.sid}~aV02`, sid:lv.sid, d:lv.d, turma:lv.turma, a:'aV02', vai:false, em:lv.em}];
    salvar(); reRender();
    const card = [...document.querySelectorAll('.card')].find(c => /Quem disse que vem/.test(c.innerText));
    return {card:card ? card.innerText : '', vao:vaoNaAula(S, lv.sid)};
  }, [linhaVou, T.outra]);
  conf(/Quem disse que vem/.test(r.card) && /Aluna, Pessoa|Pessoa, Aluna/.test(r.card) && /16\/12/.test(r.card), `Hoje da Kamala: card "Quem disse que vem" — ${r.card.replace(/\n/g, ' | ')}`);
  /* chamada da quarta: etiquetas + quem é de outra turma já aparece */
  await p.evaluate(s => folhaChamada(s), sid); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({rolls:[...document.querySelectorAll('#sheet .roll')].map(x => x.innerText.replace(/\n/g, ' ')), cab:(document.querySelector('#sheet .sheet-h, #sheet h2') || {}).innerText || $('#sheet').innerText.slice(0, 200)}));
  conf(r.rolls.some(x => /Aluna Vou/.test(x) && /disse que vem/.test(x)), 'chamada: "disse que vem" na aluna que tocou em Vou');
  conf(r.rolls.some(x => /Aluno Calado/.test(x) && /avisou que não vem/.test(x)), 'chamada: "avisou que não vem" em quem tocou em Não vou');
  conf(r.rolls.some(x => /Pessoa Repoe/.test(x) && /disse que vem/.test(x)), 'chamada: aluno de outra turma que disse que vem já está na lista');
  await p.evaluate(() => fecharFolha());
  /* agenda por dia da professora: continua com "Não vai ter", sem lápis */
  await p.evaluate(() => { UI.gradeVis = 'dia'; UI.gradeDia = '2026-12-16'; UI.tab.instrutor = 'agenda'; render(); }); await p.waitForTimeout(200);
  r = await p.evaluate(s => ({lapis:!!document.querySelector('[data-act="editarAula"]'), nao:!!document.querySelector(`[data-act="cancelarAula"][data-v="${s}"]`), vao:[...document.querySelectorAll('.ag-li')].map(x => x.innerText).find(x => /vão vir|vai$|vai\b/.test(x)) || ''}), sid);
  conf(!r.lapis && r.nao, `professora: "Não vai ter" continua, sem lápis (lápis=${r.lapis}, naoVaiTer=${r.nao})`);
  conf(/2 vão vir/.test(r.vao), `agenda do dia mostra "2 vão vir": ${r.vao.replace(/\n/g, ' ')}`);
  guardado = await guardar(p); await c.close();

  /* 3) Dessa: lápis na agenda do dia (no lugar do "Não vai ter") */
  ({c, p} = await abrir(DESSA, '2026-12-15T10:20:00-03:00', guardado));
  await p.evaluate(() => { UI.tab.admin = 'escola'; UI.escolaVis = 'horarios'; render(); }); await p.waitForTimeout(150);
  await p.click('[data-act="gradeVis"][data-v="dia"]'); await p.waitForTimeout(150);
  await p.click('.ag-dia[data-v="2026-12-16"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({lapis:document.querySelectorAll('.ag-li [data-act="editarAula"]').length, li:document.querySelectorAll('.ag-li').length, naoFora:document.querySelectorAll('.ag-li [data-act="cancelarAula"]').length, w:document.documentElement.scrollWidth, txt:(document.querySelector(`[data-act="editarAula"][data-v="${s}"]`) || {closest:() => ({innerText:''})}).closest('.ag-li').innerText}), sid);
  conf(r.lapis === r.li && r.li > 0 && r.naoFora === 0, `administração: lápis em todas as ${r.li} aulas e nenhum "Não vai ter" solto`);
  conf(r.w <= 390, `lápis no celular: nada vaza para o lado (${r.w}px)`);
  conf(/2 vão vir/.test(r.txt), 'administração também vê "2 vão vir"');
  await p.screenshot({path:__dirname + '/v30-agenda-lapis-celular.png'});
  await p.click(`[data-act="editarAula"][data-v="${sid}"]`); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({h:$('#sheet').innerText, hora:$('#eaHora') && $('#eaHora').value, instr:$('#eaInstr') && $('#eaInstr').value, ops:[...document.querySelectorAll('#eaInstr option')].map(o => o.value), salas:[...document.querySelectorAll('[data-grp="eaSala"]')].map(o => o.dataset.v), av:$('#eaAvisar') && $('#eaAvisar').checked, nao:!!document.querySelector('#sheet [data-act="cancelarAula"]')}));
  conf(/Editar esta aula/.test(r.h) && /Muda só este dia/.test(r.h) && r.hora === T.h && r.instr === T.instr && r.nao && r.av === true, `folha "Editar esta aula": horário ${r.hora}, ${r.instr}, avisar=${r.av}, tem "Não vai ter aula"`);
  conf(r.ops.length >= 2 && r.salas.length >= 2, `escolhas: ${r.ops.length} pessoas da equipe, ${r.salas.length} casas`);
  await p.screenshot({path:__dirname + '/v30-folha-editar.png'});
  /* muda horário, casa e quem dá */
  const novaH = T.h < '20:00' ? '20:30' : '07:30';
  const nova = await p.evaluate(([h, instr]) => { $('#eaHora').value = h; const o = [...document.querySelectorAll('#eaInstr option')].find(x => x.value !== instr); $('#eaInstr').value = o.value; const s = [...document.querySelectorAll('[data-grp="eaSala"]')].find(x => !x.classList.contains('on')); s.click(); return {instr:o.value, sala:s.dataset.v}; }, [novaH, T.instr]);
  await p.click('#fEditarAula button[type="submit"]'); await p.waitForTimeout(250);
  r = await p.evaluate(s => { const au = S.aulas[s], av = S.avisosLivres[0], x = aulasDoDia(S, '2026-12-16', null, true).find(y => y.sid === s); return {au, av:av && {t:av.titulo, alvos:av.alvos, texto:av.texto, canais:av.canais}, x:x && {h:x.t.h, sala:x.t.sala, quem:x.quem, mudou:x.mudou}, toast:(document.querySelector('.toast') || {}).innerText || '', caixa:((S.caixa || {})['a:aV02'] || [])[0]}; }, sid);
  conf(r.au && r.au.h === novaH && r.au.sala === nova.sala && r.au.instr === nova.instr && r.au.mudou === true && r.au.mudouPor, `aula de 16/12 gravada com a mudança: ${JSON.stringify({h:r.au.h, sala:r.au.sala, instr:r.au.instr, por:r.au.mudouPor})}`);
  conf(r.x && r.x.h === novaH && r.x.quem === nova.instr && r.x.sala === nova.sala, 'agenda do dia já mostra o horário, a casa e a professora novos');
  conf(r.av && r.av.t === 'Aula mudou' && r.av.alvos.alunos.includes('aV01') && r.av.alvos.alunos.includes('aV02') && r.av.alvos.equipe.includes(nova.instr) && r.av.alvos.equipe.includes(T.instr) && r.av.canais.join() === 'push,email' && r.av.texto.includes(novaH), `aviso "Aula mudou" para os alunos e as duas professoras: ${r.av && r.av.texto}`);
  conf(r.caixa && r.caixa.t === 'Aula mudou', 'o aviso aparece no sino do aluno');
  conf(/avisad/.test(r.toast), `confirmação: "${r.toast}"`);
  r = await p.evaluate(s => [...document.querySelectorAll('.ag-li')].map(x => x.innerText).find(x => /mudou/.test(x)) || '', sid);
  conf(new RegExp('mudou: era ' + T.h).test(r), `a linha mostra "mudou: era ${T.h}": ${r.replace(/\n/g, ' ')}`);
  /* outras semanas continuam iguais */
  r = await p.evaluate(t => { const x = aulasDoDia(S, '2026-12-23', null, true).find(y => y.t.id === t); return x && {h:x.t.h, quem:x.quem, mudou:x.mudou}; }, T.yQua);
  conf(r && r.h === T.h && r.quem === T.instr && !r.mudou, `semana seguinte (23/12) continua ${T.h} com a professora da turma`);
  guardado = await guardar(p); await c.close();

  /* 4) a aluna vê a mudança nas próximas aulas; a professora nova vê a aula; a antiga não */
  ({c, p} = await abrir(ALUNA, '2026-12-15T10:30:00-03:00', guardado));
  r = await p.evaluate(s => { const x = proximasAulas(alunoPor(S, 'aV01'), 6).find(y => y.sid === s); return {x:x && {h:x.t.h, instr:x.instr, sala:x.t.sala}, txt:document.body.innerText}; }, sid);
  conf(r.x && r.x.h === novaH && r.x.instr === nova.instr && r.x.sala === nova.sala && /mudou: era/.test(r.txt), `aluna vê ${r.x && r.x.h} com ${r.x && r.x.instr} na ${r.x && r.x.sala} e o aviso "mudou: era"`);
  await c.close();
  ({c, p} = await abrir(KAMALA, '2026-12-16T09:00:00-03:00', guardado));
  r = await p.evaluate(([s, ni, ki]) => ({kamala:aulasDoDia(S, '2026-12-16', ki).some(y => y.sid === s), nova:aulasDoDia(S, '2026-12-16', ni).some(y => y.sid === s)}), [sid, nova.instr, T.instr]);
  conf(!r.kamala && r.nova, `a aula sai do dia da professora da turma e entra no de quem vai dar (kamala=${r.kamala}, nova=${r.nova})`);
  await c.close();

  /* 5) Dessa: voltar ao horário da grade; "Não vai ter aula" pelo lápis; mês fechado bloqueia */
  ({c, p} = await abrir(DESSA, '2026-12-15T10:40:00-03:00', guardado));
  await p.evaluate(s => folhaEditarAula(s), sid); await p.waitForTimeout(150);
  await p.click('#sheet [data-act="aulaNormal"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => { const x = aulasDoDia(S, '2026-12-16', null, true).find(y => y.sid === s); const au = S.aulas[s] || {}; return {h:x.t.h, quem:x.quem, mudou:x.mudou, au:{h:au.h, sala:au.sala, instr:au.instr, mudou:au.mudou}}; }, sid);
  conf(r.h === T.h && r.quem === T.instr && !r.mudou && !r.au.h && !r.au.instr && !r.au.mudou, `"Voltar ao horário da grade": ${r.h} com ${r.quem}`);
  await p.evaluate(s => folhaEditarAula(s), sid); await p.waitForTimeout(150);
  await p.click('#sheet [data-act="cancelarAula"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => $('#sheet').innerText);
  conf(/Não vai ter esta aula\?/.test(r), 'pelo lápis: "Não vai ter aula" abre a mesma confirmação de antes');
  await p.click('#sheet [data-act="confirmarCancelar"]'); await p.waitForTimeout(200);
  r = await p.evaluate(s => aulaCancelada(S, s), sid);
  conf(r, 'aula cancelada pelo lápis');
  await p.evaluate(s => folhaEditarAula(s), sid); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({h:$('#sheet').innerText, vai:!!document.querySelector('#sheet [data-act="voltarAula"]')}));
  conf(/não vai ter aula/i.test(r.h) && r.vai, 'lápis numa aula cancelada mostra "Vai ter"');
  await p.click('#sheet [data-act="voltarAula"]'); await p.waitForTimeout(150);
  r = await p.evaluate(s => ({canc:aulaCancelada(S, s), aberta:!!document.querySelector('#sheet.open, .sheet.open')}), sid);
  conf(!r.canc, '"Vai ter" pelo lápis devolve a aula');
  /* mês fechado */
  r = await p.evaluate(s => { S.fechados = {...(S.fechados || {}), '2026-12':{em:'2026-12-15'}}; folhaEditarAula(s); $('#eaHora').value = '21:15'; salvarEditarAula($('#fEditarAula')); const au = S.aulas[s] || {}; delete S.fechados['2026-12']; return {h:au.h, toast:(document.querySelector('.toast') || {}).innerText || ''}; }, sid);
  conf(!r.h && /já foi fechado/.test(r.toast), `mês fechado não deixa mudar: "${r.toast}"`);
  /* Avisos automáticos: a regra nova aparece */
  r = await p.evaluate(() => REGRAS_AVISO.find(x => x.id === 'vou'));
  conf(r && r.canais.join() === 'push' && /confirmou presença/.test(r.modelo), 'regra "Aluno confirmou presença (para a professora)" nos avisos automáticos');
  await c.close();

  /* 6) computador (Dessa, 1280px): lápis com texto "Editar" */
  ({c, p} = await abrir(DESSA, '2026-12-15T10:50:00-03:00', guardado, 1280));
  await p.evaluate(() => { UI.tab.admin = 'escola'; UI.escolaVis = 'horarios'; UI.gradeVis = 'dia'; UI.gradeDia = '2026-12-16'; render(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const b = document.querySelector('.ag-lapis'); return b ? {txt:b.innerText.trim(), w:b.getBoundingClientRect().width} : null; });
  conf(r && r.txt === 'Editar', `computador: botão "${r && r.txt}"`);
  await p.screenshot({path:__dirname + '/v30-agenda-lapis-pc.png'});
  await c.close();

  await b.close();
  console.log(ok.map(t => 'ok  ' + t).join('\n')); if (falhas.length) console.log(falhas.map(t => 'FALHOU  ' + t).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas, erros na página: ${erros.length ? [...new Set(erros)].join(' | ') : 'nenhum'}`);
})();
