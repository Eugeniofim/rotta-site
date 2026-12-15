// v29: "Baixar o app" bem visível (pedido da Dessa, 15/12: as pessoas não achavam o botão para baixar o app)
//  - faixa grande na entrada, cartão no topo do painel, botão "App" no topo (celular), item no menu (computador)
//  - passo a passo do aparelho de quem abriu (iPhone Safari, iPhone Chrome, Android, Samsung, Instagram, computador com QR)
//  - "Instalar agora" com um toque quando o Chrome oferece; link direto rottaguide.com/anirvana/#baixar
//  - administração: cartão "Divulgar o app" com link, WhatsApp e QR code
// Só dados inventados.
const { chromium, devices } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html', DEMO = 'file:///home/user/anirvana-app/dist/anirvana-demo/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const ALUNA = {token:'x', papel:'aluno', quem:'aZ09', alunos:[{id:'aZ09', nome:'Aluna Inventada Nove'}]};
const IPHONE = devices['iPhone 13'], ANDROID = devices['Pixel 7'];
const UA_CHROME_IOS = IPHONE.userAgent.replace(/Version\/[\d.]+ Mobile\/\w+ Safari\/[\d.]+/, 'CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1');
const UA_INSTA = ANDROID.userAgent + ' Instagram 300.0.0.0 Android';
const UA_SAMSUNG = ANDROID.userAgent.replace('Chrome/', 'SamsungBrowser/23.0 Chrome/');
const STANDALONE = () => { const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode:\s*standalone/.test(q) ? {matches:true, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}} : mm(q); };

(async () => { const b = await chromium.launch();
  const abrir = async ({disp = {viewport:{width:1280, height:860}}, ua, sessao, url = URL, hash = '', instalado = false} = {}) => {
    const c = await b.newContext({...disp, ...(ua ? {userAgent:ua} : {}), timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    if (instalado) await c.addInitScript(STANDALONE);
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date('2026-12-15T18:00:00-03:00')});
    await p.goto(url); await p.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, sessao || null);
    if (sessao && sessao.papel === 'aluno') await p.evaluate(() => { if (!alunoPor(S, 'aZ09')){ const t = TURMAS.find(x => x.atv === 'yoga' && !x.aluno && !x.periodo); S.alunos.push({id:'aZ09', nome:'Aluna Inventada Nove', desde:'2026-11-20', status:'ativo', tel:'(41) 90000-0009', mats:[{id:'aZ09-0', atv:'yoga', plano:'1x', turmas:[t.id], venc:10, status:'ativo', metodo:'pix'}]}); salvar(); } });
    await p.goto(url + hash); await p.waitForTimeout(600); return {c, p};
  };
  const folha = p => p.evaluate(() => { const s = document.querySelector('#sheet.on'); return s ? s.innerText : ''; });
  const semRolagem = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const shot = (p, n) => p.screenshot({path:`${__dirname}/v29-${n}.png`});

  /* 1) iPhone (Safari), entrada sem login: faixa grande e passo a passo do iPhone */
  let {c, p} = await abrir({disp:IPHONE});
  let r = await p.evaluate(() => { const f = document.querySelector('.baixar-faixa'); return f ? {txt:f.innerText, topo:f.getBoundingClientRect().top} : null; });
  conf(r && /Baixe o app no seu celular/.test(r.txt) && r.topo < 900, `entrada no iPhone: faixa "Baixar o app" logo no começo (topo ${r && Math.round(r.topo)}px)`);
  await shot(p, 'entrada-iphone');
  await p.click('.baixar-faixa [data-act=baixarApp]'); await p.waitForTimeout(400);
  r = await folha(p);
  conf(/Compartilhar/.test(r) && /Adicionar à Tela de Início/.test(r) && /entre de novo/.test(r) && !/Instalar agora/.test(r), 'iPhone Safari: passo a passo Compartilhar → Adicionar à Tela de Início');
  conf(/Passo a passo no Android/.test(r) && /WhatsApp/.test(r) && /Copiar link/.test(r), 'tem o passo a passo do outro aparelho e "mandar para alguém"');
  conf(await semRolagem(p), 'iPhone: folha sem rolagem para o lado');
  await shot(p, 'folha-iphone'); await c.close();

  /* 2) Android (Chrome): sem o pedido do Chrome mostra os três pontinhos; com o pedido, "Instalar agora" num toque */
  ({c, p} = await abrir({disp:ANDROID}));
  await p.click('.baixar-faixa [data-act=baixarApp]'); await p.waitForTimeout(400);
  r = await folha(p);
  conf(/três pontinhos/.test(r) && /Instalar app/.test(r) && !/Instalar agora/.test(r), 'Android sem pedido do Chrome: passo a passo dos três pontinhos');
  await p.evaluate(() => { fecharFolha(); const e = new Event('beforeinstallprompt'); e.prompt = () => { window.__promptChamado = true; }; e.userChoice = Promise.resolve({outcome:'accepted'}); dispatchEvent(e); });
  await p.waitForTimeout(400); await p.click('.baixar-faixa [data-act=baixarApp]'); await p.waitForTimeout(400);
  r = await folha(p);
  conf(/Instalar agora/.test(r), 'Android com pedido do Chrome: botão "Instalar agora"');
  await shot(p, 'folha-android');
  await p.click('#sheet [data-act=instalarAgora]'); await p.waitForTimeout(600);
  r = await p.evaluate(() => ({chamou:!!window.__promptChamado, toast:document.querySelector('#toast').innerText, folha:!!document.querySelector('#sheet.on')}));
  conf(r.chamou && /ícone do Anirvana/.test(r.toast) && !r.folha, `"Instalar agora" abre a instalação do Chrome e confirma (${r.toast})`);
  await c.close();

  /* 3) link direto #baixar: abre o passo a passo sozinho e limpa o endereço */
  ({c, p} = await abrir({disp:IPHONE, hash:'#baixar'}));
  r = await p.evaluate(() => ({folha:(document.querySelector('#sheet.on') || {}).innerText || '', hash:location.hash}));
  conf(/Baixe o app/.test(r.folha) && /Adicionar à Tela de Início/.test(r.folha) && r.hash === '', 'link rottaguide.com/anirvana/#baixar abre o passo a passo sozinho');
  await c.close();

  /* 4) outros navegadores: Chrome no iPhone, Samsung, Instagram */
  ({c, p} = await abrir({disp:IPHONE, ua:UA_CHROME_IOS, hash:'#baixar'}));
  r = await folha(p); conf(/no alto, ao lado do endereço/.test(r) && /Safari/.test(r), 'Chrome no iPhone: Compartilhar no alto (ou abrir no Safari)'); await c.close();
  ({c, p} = await abrir({disp:ANDROID, ua:UA_SAMSUNG, hash:'#baixar'}));
  r = await folha(p); conf(/Adicionar página a/.test(r) && /Tela inicial/.test(r), 'Samsung Internet: menu → Adicionar página a → Tela inicial'); await c.close();
  ({c, p} = await abrir({disp:ANDROID, ua:UA_INSTA, hash:'#baixar'}));
  r = await folha(p); conf(/Abra no navegador/.test(r) && /Copiar o link/.test(r), 'aberto pelo Instagram: pede para abrir no navegador e copiar o link'); await c.close();

  /* 5) computador: faixa com QR code para o celular */
  ({c, p} = await abrir({}));
  conf(await p.$('.baixar-faixa') !== null, 'computador: faixa na entrada também');
  await p.click('.baixar-faixa [data-act=baixarApp]'); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({txt:document.querySelector('#sheet.on').innerText, qr:!!document.querySelector('#sheet.on svg.qr path')}));
  conf(r.qr && /Aponte a câmera do celular/.test(r.txt) && /rottaguide\.com\/anirvana\//.test(r.txt), 'computador: QR code e endereço para abrir no celular');
  await shot(p, 'folha-pc'); await c.close();

  /* 6) aluna logada no iPhone: cartão no topo do Início, botão "App" no alto, "Agora não" adia 3 dias */
  ({c, p} = await abrir({disp:IPHONE, sessao:ALUNA}));
  r = await p.evaluate(() => ({card:(document.querySelector('.card-baixar') || {}).innerText || '', topo:!!document.querySelector('.topbar .baixar-btn'), push:!!document.querySelector('.card-push'), larg:document.documentElement.scrollWidth <= innerWidth + 1}));
  conf(/Baixe o app neste celular/.test(r.card) && /iPhone/.test(r.card) && r.topo && !r.push && r.larg, 'aluna no iPhone: cartão "Baixe o app" no topo (antes do de avisos) e botão "App" no alto, sem rolagem para o lado');
  await shot(p, 'aluna-iphone');
  await p.click('.card-baixar [data-act=baixarAdiar]'); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({card:!!document.querySelector('.card-baixar'), topo:!!document.querySelector('.topbar .baixar-btn'), adia:localStorage.getItem('anirvana_baixar_adia')}));
  conf(!r.card && r.topo && /2026-12-18/.test(r.adia || ''), `"Agora não": some o cartão por 3 dias, o botão "App" fica (${r.adia})`);
  await p.click('.topbar .baixar-btn'); await p.waitForTimeout(400);
  r = await folha(p); conf(/\+50 pontos/.test(r) && /Adicionar à Tela de Início/.test(r), 'botão "App" do alto abre o passo a passo (aluna: +50 pontos)');
  await p.evaluate(() => fecharFolha()); await p.waitForTimeout(300);
  await p.click('.topbar .rolebtn'); await p.waitForTimeout(400);
  r = await folha(p); conf(/Baixar o app neste celular/.test(r), 'menu da conta tem "Baixar o app neste celular"');
  await c.close();

  /* 7) já instalado (aberto pelo ícone): nada de faixa, cartão ou botão; o cartão de avisos volta */
  ({c, p} = await abrir({disp:IPHONE, sessao:ALUNA, instalado:true}));
  r = await p.evaluate(() => ({card:!!document.querySelector('.card-baixar'), topo:!!document.querySelector('.baixar-btn')}));
  conf(!r.card && !r.topo, 'aberto pelo ícone: sem cartão e sem botão de baixar');
  await p.evaluate(() => folhaBaixar()); await p.waitForTimeout(300);
  r = await folha(p); conf(/já está neste aparelho/.test(r), 'aberto pelo ícone: a folha diz que o app já está no aparelho');
  await c.close();
  ({c, p} = await abrir({disp:IPHONE, instalado:true}));
  conf(await p.$('.baixar-faixa') === null, 'entrada aberta pelo ícone: sem faixa'); await c.close();

  /* 8) administração no computador: item no menu e "Divulgar o app" em Avisos */
  ({c, p} = await abrir({sessao:DESSA}));
  r = await p.evaluate(() => ({rail:(document.querySelector('.rail .navi-baixar') || {}).innerText || '', topo:!!document.querySelector('.topbar .baixar-btn'), card:!!document.querySelector('.card-baixar')}));
  conf(/Baixar o app/.test(r.rail) && !r.topo && !r.card, 'computador da administração: "Baixar o app" no menu lateral (sem cartão no topo)');
  await p.evaluate(() => { UI.tab.admin = 'divulgar'; UI.div.vis = 'escrever'; render(); }); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const d = document.querySelector('.baixar-divulgar'); if (!d) return null; const w = d.querySelector('a[href^="https://wa.me/"]'); return {txt:d.innerText, qr:!!d.querySelector('svg.qr path'), wa:w ? decodeURIComponent(w.href) : ''}; });
  conf(r && r.qr && /rottaguide\.com\/anirvana\/#baixar/.test(r.txt) && /#baixar/.test(r.wa) && /Ligar avisos/.test(r.wa), 'Divulgar → "Divulgar o app": QR code, link #baixar e mensagem pronta para o WhatsApp');
  await shot(p, 'divulgar-pc'); await c.close();

  /* 9) celular da administração: botão "App" cabe no alto junto com Inscrições */
  ({c, p} = await abrir({disp:ANDROID, sessao:DESSA}));
  r = await p.evaluate(() => { const t = document.querySelector('.topbar'), btn = t.querySelector('.baixar-btn'); return {btn:!!btn, larg:document.documentElement.scrollWidth <= innerWidth + 1, dentro:btn ? btn.getBoundingClientRect().right <= innerWidth : false, card:!!document.querySelector('.card-baixar')}; });
  conf(r.btn && r.dentro && r.larg && r.card, 'celular da administração: cartão no Início e botão "App" cabendo no alto');
  await shot(p, 'admin-android'); await c.close();

  /* 10) demonstração: o fluxo de pontos da aluna continua (Instalar → Já instalei) */
  ({c, p} = await abrir({url:DEMO}));
  await p.evaluate(() => { S.config = {...(S.config || {}), pontos:true}; ACT.entrar({v:'aluno', who:'a01'}); }); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const b = document.querySelector('[data-act=instalarApp]'); if (b) b.click(); return !!b; }); await p.waitForTimeout(400);
  const temDemo = await p.$('#sheet.on [data-act=instalouDemo]') !== null;
  conf(r && temDemo, 'demonstração: "Instalar" dos pontos abre o passo a passo com "Já instalei (demonstração)"');
  await c.close();

  await b.close();
  console.log(ok.map(x => 'ok  ' + x).join('\n')); console.log(falhas.map(x => 'FALHA ' + x).join('\n'));
  console.log(`\n${ok.length} ok, ${falhas.length} falhas, erros na página: ${erros.length ? erros.join(' | ') : 'nenhum'}`);
  process.exit(falhas.length || erros.length ? 1 : 0);
})();
