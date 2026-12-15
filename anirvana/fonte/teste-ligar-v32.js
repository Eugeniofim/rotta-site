// v32 (ligar o que faltava): sino sem botão quebrado; WhatsApp de um toque (aviso, evento, WhatsApp de hoje);
// pedidos de verdade (experimental, formação, LGPD); reposição vira "Vou"; teste de aviso de verdade; e-mail para quem não tem app.
// Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const ALUNA = {token:'x', papel:'aluno', quem:'aZ01', alunos:[{id:'aZ01', nome:'Aluna Zap Inventada'}]};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, quando, guardado, largura = 390) => {
    const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date(quando)});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400);
    await p.evaluate(() => { window.__abriu = []; window.open = u => { window.__abriu.push(u); return null; }; });
    return {c, p};
  };
  const guardar = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && !k.startsWith('anirvana_sino_') && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  const folha = p => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');

  /* 0) Dessa: aluna inventada (aniversário hoje, mensalidade vence em 3 dias), evento */
  let {c, p} = await abrir(DESSA, '2026-12-15T10:00:00-03:00');
  await p.evaluate(() => {
    const t = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    S.alunos.push({id:'aZ01', nome:'Aluna Zap Inventada', desde:'2026-10-01', status:'ativo', nasc:'1990-12-15', tel:'(41) 90000-0001', email:'az01@exemplo.com', mats:[{id:'aZ01-0', atv:'yoga', plano:'1x', turmas:[t.id], venc:18, status:'ativo', metodo:'pix'}]});
    (S.consent = S.consent || {}).aZ01 = {whatsapp:true};
    S.avisos = {...(S.avisos || {}), aniver:{canais:['whatsapp', 'push']}};
    S.eventos = [{id:'evQ1', nome:'Confra Inventada', data:'2026-12-20', h:'17:00', valor:0, vagas:30, desc:'', icon:'sparkles', alvo:'todos', canais:['whatsapp'], criado:'2026-12-15', divulgado:null, inscritos:[], externos:0}];
    S.avisosLivres = []; S.caixa = {}; S.pedidos = []; S.zapFeitos = {}; salvar(); reRender();
  });
  /* sino: sem o botão "Configurar avisos automáticos" */
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  let h = await folha(p);
  conf(!/Configurar avisos automáticos/.test(h), 'sino da administração sem o botão que não funcionava');
  conf(/WhatsApp de hoje: \d+ para mandar/.test(h), 'sino da administração lembra do WhatsApp de hoje');
  conf(/Backup de novembro: guarde no Drive/.test(h), 'sino lembra do backup do mês no dia 15');
  await p.evaluate(() => fecharFolha());

  /* WhatsApp de hoje: aniversário + vencimento da aluna inventada */
  await p.evaluate(() => { UI.tab.admin = 'inicio'; render(); }); await p.waitForTimeout(150);
  h = await p.evaluate(() => (document.querySelector('.zap-hoje') || {}).innerText || '');
  conf(/WhatsApp de hoje/.test(h) && /Aniversário/.test(h) && /Mensalidade vai vencer/.test(h), `card WhatsApp de hoje no Início: ${h.replace(/\n/g, ' ').slice(0, 120)}`);
  let r = await p.evaluate(() => whatsHoje().filter(x => x.pid.includes('aZ01')).map(x => x.regra + '|' + x.txt));
  conf(r.some(x => x.startsWith('aniver|Feliz aniversário, Aluna!')) && r.some(x => x.startsWith('vence|') && x.includes('18/12')), `mensagens prontas da aluna: ${r.join(' / ')}`);
  await p.evaluate(() => ACT.zapAbrir({v:'hoje'})); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/O WhatsApp não sai sozinho/.test(h) && /Aluna Zap Inventada/.test(h), 'lista do WhatsApp de hoje abre com a aluna');
  r = await p.evaluate(() => { const a = [...document.querySelectorAll('#sheet [data-act="zapMandar"]')].find(x => x.dataset.v.includes('aniver:aZ01')); a.click(); return a.href; });
  await p.waitForTimeout(500);
  conf(/^https:\/\/wa\.me\/5541900000001\?text=Feliz%20anivers%C3%A1rio%2C%20Aluna!/.test(r), `link do WhatsApp com número e texto: ${r.slice(0, 80)}`);
  r = await p.evaluate(() => ({abriu:window.__abriu.slice(-1)[0] || '', marcado:Object.keys(S.zapFeitos || {}).some(k => k.startsWith('hoje:2026-12-15|aniver:aZ01')), txt:$('#sheet').innerText}));
  conf(r.abriu.startsWith('https://wa.me/5541900000001') && r.marcado && /De novo/.test(r.txt), 'tocar em Mandar abre o WhatsApp e risca a pessoa');
  await p.evaluate(() => fecharFolha());

  /* aviso escrito com WhatsApp: depois de enviar abre a lista de um toque */
  await p.evaluate(() => { UI.tab.admin = 'divulgar'; UI.div.vis = 'escrever'; UI.av.alvo = 'todos'; UI.av.canais = ['push', 'whatsapp']; render(); }); await p.waitForTimeout(150);
  await p.evaluate(() => { $('#avTitulo').value = 'Aula especial'; $('#avTexto').value = 'Oi, {nome}! Sábado tem aula especial.'; enviarAvisoLivre(); }); await p.waitForTimeout(800);
  h = await folha(p);
  conf(/WhatsApp · Aula especial/.test(h) && /Aluna Zap Inventada/.test(h), 'depois de enviar aviso com WhatsApp, abre a lista para mandar');
  r = await p.evaluate(() => { const a = [...document.querySelectorAll('#sheet [data-act="zapMandar"]')].find(x => x.dataset.v.endsWith('|aZ01')); return decodeURIComponent(a.href.split('text=')[1]); });
  conf(r === '*Aula especial*\nOi, Aluna! Sábado tem aula especial.', `mensagem do aviso com o nome da pessoa: ${JSON.stringify(r)}`);
  await p.evaluate(() => fecharFolha()); await p.waitForTimeout(100);
  h = await p.evaluate(() => document.body.innerText);
  conf(/WhatsApp: 0 de \d+/.test(h), 'histórico de avisos tem o botão do WhatsApp com a contagem');

  /* evento só por WhatsApp: não cria envio automático, abre a lista e o card mostra o botão */
  await p.evaluate(() => { UI.div.alvo = 'todos'; UI.div.canais = ['whatsapp']; UI.div.msg = null; folhaDivulgar('evQ1'); }); await p.waitForTimeout(150);
  const antes = await p.evaluate(() => S.avisosLivres.length);
  await p.evaluate(() => ACT.enviarDivulgacao({v:'evQ1'})); await p.waitForTimeout(800);
  h = await folha(p);
  r = await p.evaluate(() => ({n:S.avisosLivres.length, sino:(S.caixa['a:aZ01'] || []).some(i => i.t === 'Novo evento: Confra Inventada'), toast:$('#toast').innerText}));
  conf(r.n === antes && r.sino && /WhatsApp: toque em cada nome/.test(r.toast), `evento só WhatsApp: sino dos alunos, sem envio automático, aviso honesto (${r.toast})`);
  conf(/WhatsApp · Confra Inventada/.test(h) && /Oi, Aluna!/.test(h), 'evento: lista do WhatsApp abre com a mensagem');
  await p.evaluate(() => { fecharFolha(); UI.div.vis = 'eventos'; render(); }); await p.waitForTimeout(150);
  h = await p.evaluate(() => document.body.innerText);
  conf(/WhatsApp: 0 de \d+/.test(h), 'card do evento tem o botão do WhatsApp');

  /* avisos automáticos: e-mail para quem não tem o app (liga/desliga) */
  await p.evaluate(() => { UI.div.vis = 'avisos'; render(); }); await p.waitForTimeout(150);
  h = await p.evaluate(() => document.body.innerText);
  conf(/Quem não tem o app recebe por e-mail/.test(h) && /Push e e-mail saem sozinhos/.test(h), 'avisos automáticos explicam e-mail e WhatsApp');
  await p.evaluate(() => document.querySelector('[data-act="emailSemApp"]').click()); await p.waitForTimeout(100);
  r = await p.evaluate(() => S.config.emailSemApp);
  await p.evaluate(() => document.querySelector('[data-act="emailSemApp"]').click()); await p.waitForTimeout(100);
  const r2 = await p.evaluate(() => S.config.emailSemApp);
  conf(r === false && r2 === true, 'chave do e-mail liga e desliga');
  /* "Enviar teste para mim" cria um envio de verdade para a administração */
  await p.evaluate(() => ACT.testeAviso({v:'aniver'})); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const v = S.avisosLivres[0]; return v && {adm:v.adm, canais:v.canais, titulo:v.titulo}; });
  conf(r && r.adm === true && r.canais.join() === 'push' && /Teste: Aniversário/.test(r.titulo), `teste de aviso vai de verdade para a administração: ${JSON.stringify(r)}`);
  /* equipe: e-mail no cadastro */
  r = await p.evaluate(() => { const id = EQUIPE[0].id; folhaInstrutor(id); $('#eqEmail').value = 'prof.inventada@exemplo.com'; $('#fEquipe').requestSubmit(); return PESSOA[id].email; });
  conf(r === 'prof.inventada@exemplo.com', 'cadastro da professora guarda o e-mail');
  /* backup: "Salvar no Drive" de verdade (no computador baixa e explica) */
  const nb = await p.evaluate(() => (S.backups || []).length);
  await p.evaluate(() => ACT.driveEnviar({})); await p.waitForTimeout(700);
  r = await p.evaluate(() => ({n:(S.backups || []).length, f:$('#sheet').innerText}));
  conf(r.n === nb + 1 && /Salvar no Google Drive/.test(r.f), 'Salvar no Drive gera o Excel de verdade');
  await p.evaluate(() => fecharFolha());
  let guardado = await guardar(p); await c.close();

  /* 1) Aluna: pedidos, reposição, cartão */
  ({c, p} = await abrir(ALUNA, '2026-12-15T10:30:00-03:00', guardado));
  r = await p.evaluate(() => { const k = Object.keys(ATIV).find(k => !ATIV[k].agendada && TURMAS.some(t => t.atv === k) && k !== 'yoga'); ACT.experimental({v:k}); return k; }); await p.waitForTimeout(150);
  const atvExp = r;
  r = await p.evaluate(() => { const t = $('.opt.on[data-grp="expT"]')?.dataset.v; document.querySelector('[data-act="expOk"]').click(); return t; }); await p.waitForTimeout(150);
  const turmaExp = r;
  r = await p.evaluate(() => S.pedidos.find(x => x.tipo === 'experimental'));
  conf(r && r.a === 'aZ01' && r.atv === atvExp && r.turma === turmaExp && r.estado === 'novo', `aula experimental vira pedido de verdade: ${JSON.stringify(r)}`);
  await p.evaluate(() => { ACT.formacaoInteresse({}); ACT.lgpd({v:'copia'}); }); await p.waitForTimeout(100);
  r = await p.evaluate(() => S.pedidos.map(x => x.tipo).sort().join());
  conf(r === 'experimental,formacao,lgpd-copia', `formação e LGPD também viram pedido: ${r}`);
  await p.evaluate(() => { ACT.formacaoInteresse({}); }); await p.waitForTimeout(50);
  r = await p.evaluate(() => S.pedidos.length);
  conf(r === 3, 'pedir de novo não duplica');
  /* reposição: vira "Vou" na próxima aula daquele horário */
  r = await p.evaluate(() => { const a = alunoPor(S, 'aZ01'); const t = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno && !a.mats.some(m => turmasDaMat(m).includes(t.id))); ACT.reposicao({v:t.id}); return {t:t.id, vou:S.vou.find(v => v.a === 'aZ01' && v.turma === t.id), di:proxDaTurma(t)}; });
  conf(r.vou && r.vou.vai && r.vou.repo && r.vou.d === r.di && r.vou.id === `${r.di}_${r.t}~aZ01`, `reposição marcada como "Vou": ${JSON.stringify(r.vou)}`);
  await p.evaluate(() => { UI.tab.aluno = 'aulas'; render(); }); await p.waitForTimeout(150);
  h = await p.evaluate(() => document.body.innerText);
  conf(/Vou \d\d\/\d\d/.test(h), 'na lista de outros horários aparece "Vou dd/mm"');
  /* cartão sem link: abre o WhatsApp do Espaço (antes dizia "no protótipo...") */
  await p.evaluate(() => ACT.semLinkCartao({})); await p.waitForTimeout(800);
  r = await p.evaluate(() => ({u:window.__abriu.slice(-1)[0] || '', t:$('#toast').innerText}));
  conf(r.u.startsWith('https://wa.me/5541998487892') && !/protótipo/.test(r.t), 'cartão sem link abre o WhatsApp do Espaço');
  guardado = await guardar(p); await c.close();

  /* 2) Dessa vê os pedidos e resolve */
  ({c, p} = await abrir(DESSA, '2026-12-15T11:00:00-03:00', guardado));
  h = await p.evaluate(() => document.body.innerText);
  conf(/Pedidos dos alunos/.test(h) && /quer uma aula experimental/.test(h), 'Início da administração mostra os pedidos');
  await p.evaluate(() => folhaCaixa()); await p.waitForTimeout(150);
  h = await folha(p);
  conf(/Aluna Zap Inventada quer saber da próxima turma de formação/.test(h) && /pediu uma cópia dos dados/.test(h), 'sino da administração mostra os pedidos');
  r = await p.evaluate(() => { const id = S.pedidos.find(x => x.tipo === 'experimental').id; ACT.irAviso({v:'pedido:' + id}); return id; }); await p.waitForTimeout(500);
  h = await folha(p);
  const link = await p.evaluate(() => (document.querySelector('#sheet a.btn.sol') || {}).href || '');
  conf(/Responder no WhatsApp/.test(h) && link.startsWith('https://wa.me/5541900000001'), 'pedido abre com o botão para responder no WhatsApp');
  await p.evaluate(() => document.querySelector('[data-act="pedidoFeito"]').click()); await p.waitForTimeout(150);
  r = await p.evaluate(id => S.pedidos.find(x => x.id === id).estado, r);
  conf(r === 'feito', 'Resolvido tira o pedido da lista');
  await c.close();

  /* 3) computador (1280): Início e lista do WhatsApp sem quebrar */
  ({c, p} = await abrir(DESSA, '2026-12-15T11:00:00-03:00', guardado, 1280));
  await p.evaluate(() => ACT.zapAbrir({v:'hoje'})); await p.waitForTimeout(150);
  r = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  conf(r, 'sem rolagem de lado no computador');
  await c.close();

  conf(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(`${ok.length} ok, ${falhas.length} falhas`); if (falhas.length){ console.log(falhas.join('\n')); process.exit(1); }
})();
