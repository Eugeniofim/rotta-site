// App valendo: cartão "Ligue os avisos", ligar/desligar, aviso escrito com a lista de quem recebe, histórico do carteiro (servidor simulado)
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
(async () => { const b = await chromium.launch(); const c = await b.newContext({viewport:{width:390, height:844}}); const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await c.route('**/*supabase.co/**', r => r.abort());
  await p.goto('file:///home/user/anirvana-app/dist/anirvana/index.html');
  await p.evaluate(() => { localStorage.setItem('anirvana_sessao', JSON.stringify({token:'tok123', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => {
    window.__rpc = [];
    rpc = async (nome, corpo) => { window.__rpc.push([nome, corpo]); if (nome === 'push_chave') return 'BLbh2FbsW5xrAAAA'; if (nome === 'carteiro_historico') return [{canal:'email', para:'adm', email:'espacoanirvana@gmail.com', titulo:'Nova inscrição: Pessoa', texto:'Nova inscrição: Pessoa quer Yoga.', regra:'inscricao', status:'ok', em:new Date().toISOString()}, {canal:'push', para:'aluno:x', titulo:'Aula às 19:00', texto:'Namaskar!', regra:'lembrete', status:'sem_aparelho', em:new Date().toISOString()}, {aparelhos:{dono:1, aluno:3}}]; return {ok:true}; };
    b64uBytes = () => new Uint8Array(65);
    Object.defineProperty(window, 'Notification', {value:{permission:'default', requestPermission:async () => { window.Notification.permission = 'granted'; return 'granted'; }}, configurable:true});
    const pm = {sub:null, getSubscription:async () => pm.sub, subscribe:async () => (pm.sub = {endpoint:'https://fcm.googleapis.com/fcm/send/abc', toJSON:() => ({endpoint:'https://fcm.googleapis.com/fcm/send/abc', keys:{p256dh:'P', auth:'A'}}), unsubscribe:async () => { pm.sub = null; }})};
    Object.defineProperty(navigator, 'serviceWorker', {value:{ready:Promise.resolve({pushManager:pm, waiting:null}), register:async () => ({}), addEventListener:() => {}, controller:null}, configurable:true});
    window.PushManager = function(){};
    reRender();
  });
  conf(await p.evaluate(() => !!document.querySelector('.card-push') && /Inscrição nova/.test(document.querySelector('.card-push').textContent)), 'cartão "Ligue os avisos" no início da administração');
  await p.click('.card-push [data-act="pushLigar"]'); await p.waitForTimeout(400);
  const ass = await p.evaluate(() => window.__rpc.find(x => x[0] === 'push_assinar'));
  conf(ass && ass[1].p_token === 'tok123' && ass[1].p_endpoint.startsWith('https://fcm') && ass[1].p_p256dh === 'P' && ass[1].p_auth === 'A', 'ligar: o aparelho é registrado no banco com o token de quem entrou');
  conf(await p.evaluate(() => !document.querySelector('.card-push') && pushLigadoAqui()), 'depois de ligar, o cartão some');
  await p.evaluate(() => folhaConta()); conf(await p.evaluate(() => !!document.querySelector('#sheet [data-act="pushDesligar"]')), 'na conta: "Desligar os avisos neste aparelho"');
  await p.click('#sheet [data-act="pushDesligar"]'); await p.waitForTimeout(300);
  conf(await p.evaluate(() => window.__rpc.some(x => x[0] === 'push_desligar' && x[1].p_endpoint.startsWith('https://fcm')) && !pushLigadoAqui() && !!document.querySelector('.card-push')), 'desligar: sai do banco e o cartão volta');
  await p.click('.card-push [data-act="pushAdiar"]'); conf(await p.evaluate(() => !document.querySelector('.card-push')), '"Agora não" esconde o cartão por uma semana');
  /* aviso escrito: leva a lista de quem recebe; no app de verdade não simula o push na tela */
  await p.evaluate(() => { S.alunos.push({id:'aX', nome:'Aluna Fictícia', status:'ativo', email:'x@exemplo.com', mats:[{id:'aX-0', atv:'yoga', plano:'2x', turmas:[], venc:10, status:'ativo'}]}); Object.assign(UI.av, {alvo:'todos', canais:['push', 'email'], quando:'agora'}); UI.div.vis = 'escrever'; ir('admin', 'divulgar'); });
  await p.fill('#avTexto', 'Oi, {nome}! Teste.'); await p.evaluate(() => enviarAvisoLivre()); await p.waitForTimeout(300);
  const al = await p.evaluate(() => S.avisosLivres[0]);
  conf(al && al.alvos && al.alvos.alunos.includes('aX') && Array.isArray(al.alvos.equipe), 'aviso escrito leva a lista de quem recebe (o carteiro usa)');
  conf(await p.evaluate(() => !document.querySelector('.push-demo, .fake-push')), 'no app de verdade não aparece aviso simulado na tela');
  /* histórico do carteiro na tela de avisos */
  await p.evaluate(() => { UI.div.vis = 'avisos'; ir('admin', 'divulgar'); }); await p.waitForTimeout(500);
  conf(await p.evaluate(() => /O que o app mandou/.test(document.body.innerText) && /Nova inscrição: Pessoa/.test(document.querySelector('#histCarteiro').textContent) && /ninguém com aviso ligado/.test(document.querySelector('#histCarteiro').textContent)), 'histórico: o que saiu, por qual canal e se chegou');
  /* instrutor e aluno também veem o cartão no painel deles */
  await p.evaluate(() => { localStorage.removeItem('anirvana_push_adia'); SESSAO.papel = 'instrutor'; SESSAO.quem = 'kamala'; UI.role = null; render(); });
  conf(await p.evaluate(() => UI.role === 'instrutor' && /Lembrete das suas aulas/.test((document.querySelector('.card-push') || {}).textContent || '')), 'instrutora vê o cartão com o texto dela');
  conf(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1), 'nada vaza para o lado (390 px)');
  await p.screenshot({path:'v15-card-push-390.png'});
  await b.close(); console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
