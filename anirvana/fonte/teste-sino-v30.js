// v30 (sino): avisos chegam no sino da equipe e dos alunos; eventos aparecem para todo mundo; número conta só o novo.
// Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'}, KAMALA = {token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1};
const ALUNA = {token:'x', papel:'aluno', quem:'aS01', alunos:[{id:'aS01', nome:'Aluna Sino Inventada'}]};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado, largura = 390) => {
    const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && !k.startsWith('anirvana_sino_') && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const sino = p => p.evaluate(() => ({n:(document.querySelector('.sino .dot') || {}).innerText || '0'}));

  /* 0) Dessa: aluna inventada, evento novo e aviso para todos + equipe */
  let {c, p} = await abrir(DESSA, '2026-12-15T19:00:00-03:00');
  await p.evaluate(() => {
    const t = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    S.alunos.push({id:'aS01', nome:'Aluna Sino Inventada', desde:'2026-11-20', status:'ativo', tel:'(41) 90000-0001', email:'as01@exemplo.com', mats:[{id:'aS01-0', atv:'yoga', plano:'1x', turmas:[t.id], venc:10, status:'ativo', metodo:'pix'}]});
    S.eventos = [{id:'evZ1', nome:'Roda de Mantras Inventada', data:'2026-12-20', h:'17:00', valor:40, vagas:20, desc:'', icon:'music', alvo:'todos', canais:['push','whatsapp'], criado:'2026-12-15', divulgado:null, inscritos:[], externos:0}];
    S.avisosLivres = []; S.caixa = {}; salvar(); reRender();
  });
  /* aviso escrito para todos (alunos + equipe) */
  let r = await p.evaluate(() => { UI.av = {...(UI.av || {}), alvo:'tudo', canais:['push']}; const op = alvosAviso().map(x => x[0]); return op; });
  const alvoTodos = r.find(k => /tudo|todos_equipe|geral/.test(k)) || r[0];
  await p.evaluate(a => { UI.tab.admin = 'divulgar'; UI.div.vis = 'escrever'; UI.av.alvo = a; render(); }, alvoTodos); await p.waitForTimeout(150);
  await p.evaluate(() => { $('#avTitulo').value = 'Teste do sino'; $('#avTexto').value = 'Oi, {nome}! Me contem se receberam.'; enviarAvisoLivre(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { UI.av.alvo = 'equipe'; render(); }); await p.waitForTimeout(100);
  await p.evaluate(() => { $('#avTitulo').value = 'Teste do sino'; $('#avTexto').value = 'Oi, {nome}! Me contem se receberam.'; UI.av.alvo = 'equipe'; enviarAvisoLivre(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({av:S.avisosLivres[0] && {alunos:S.avisosLivres[0].alvos.alunos.length, equipe:S.avisosLivres[0].alvos.equipe}, ck:Object.keys(S.caixa), kam:(S.caixa['i:kamala'] || [])[0]}));
  conf(r.kam && r.kam.t === 'Teste do sino' && /Oi, Kamala!/.test(r.kam.s), `aviso para equipe vai para o sino da Kamala com o nome dela: ${r.kam && r.kam.s} (todos + equipe)`);
  /* aviso agendado: aparece no sino só na hora */
  await p.evaluate(() => { UI.av.quando = 'dia'; UI.av.alvo = 'equipe'; render(); }); await p.waitForTimeout(100);
  await p.evaluate(() => { $('#avTitulo').value = 'Aviso agendado'; $('#avTexto').value = 'Amanhã cedo, {nome}.'; if ($('#avData')) $('#avData').value = '2026-12-16T08:00'; UI.av.quando = 'dia'; UI.av.alvo = 'equipe'; enviarAvisoLivre(); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => (S.caixa['i:kamala'] || []).map(i => i.t + (i.quando ? '@' + i.quando : '')));
  conf(r.includes('Aviso agendado@2026-12-16T08:00'), `aviso agendado entra no sino marcado para a hora: ${r.join(' | ')}`);
  /* divulgar o evento: push de verdade para alunos e equipe */
  await p.evaluate(() => { UI.div.alvo = 'todosEq'; UI.div.canais = ['push', 'whatsapp']; UI.div.msg = null; folhaDivulgar('evZ1'); });   /* v34: alunos + equipe virou opção */ await p.waitForTimeout(150);
  await p.evaluate(() => ACT.enviarDivulgacao({v:'evZ1'})); await p.waitForTimeout(1300);
  r = await p.evaluate(() => { const v = S.avisosLivres[0]; return v && {titulo:v.titulo, canais:v.canais, eq:v.alvos.equipe.length, al:v.alvos.alunos.includes('aS01'), alvo:v.alvo}; });
  conf(r && r.titulo === 'Roda de Mantras Inventada' && r.canais.join() === 'push' && r.eq >= 3 && r.al && r.alvo === 'evento:evZ1', `divulgar evento cria o envio de verdade (push) para alunos e equipe: ${JSON.stringify(r)}`);
  /* sino da administração: evento + avisos enviados */
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  r = await p.evaluate(() => $('#sheet').innerText);
  conf(/Evento: Roda de Mantras Inventada/.test(r) && /Enviado: Teste do sino/.test(r), 'sino da administração mostra o evento e os avisos que saíram');
  await p.evaluate(() => fecharFolha());
  let guardado = await guardar(p); await c.close();

  /* 1) Kamala (sem instalar o app): sino com o aviso e o evento; agendado ainda não */
  ({c, p} = await abrir(KAMALA, '2026-12-15T19:10:00-03:00', guardado));
  let n = await sino(p);
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({h:$('#sheet').innerText, novos:document.querySelectorAll('#sheet .sino-novo').length}));
  conf(/Teste do sino/.test(r.h) && /[Ee]vento: Roda de Mantras Inventada/.test(r.h) && /inscritos|toque para ver e confirmar/.test(r.h),   /* v34: a equipe recebe o convite que abre o evento */ `sino da Kamala: aviso + evento (número no sino: ${n.n})`);
  conf(!/Aviso agendado/.test(r.h), 'aviso agendado para amanhã ainda não aparece');
  conf(+n.n === r.novos && r.novos >= 2, `número do sino = itens novos (${n.n} / ${r.novos})`);
  await p.evaluate(() => { fecharFolha(); reRender(); }); await p.waitForTimeout(150);
  n = await sino(p);
  conf(n.n === '0', `depois de abrir, o número some (${n.n})`);
  await c.close();
  ({c, p} = await abrir(KAMALA, '2026-12-16T08:05:00-03:00', guardado));
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  r = await p.evaluate(() => $('#sheet').innerText);
  conf(/Aviso agendado/.test(r) && /Amanhã cedo, Kamala/.test(r), 'na hora marcada o agendado aparece no sino');
  await c.close();

  /* 2) aluna: aviso, "Novo evento" (sem repetir o evento) */
  ({c, p} = await abrir(ALUNA, '2026-12-15T19:20:00-03:00', guardado));
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  r = await p.evaluate(() => $('#sheet').innerText);
  conf(/Teste do sino/.test(r) && /Oi, Aluna!/.test(r) && /Novo evento: Roda de Mantras Inventada/.test(r) && !/Evento: Roda de Mantras Inventada\n/.test(r.replace('Novo evento: Roda de Mantras Inventada', '')), 'sino da aluna: aviso com o nome dela e o evento uma vez só');
  await c.close();

  await b.close();
  console.log(ok.map(t => 'ok  ' + t).join('\n')); if (falhas.length) console.log(falhas.map(t => 'FALHOU  ' + t).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas, erros na página: ${erros.length ? [...new Set(erros)].join(' | ') : 'nenhum'}`);
})();
