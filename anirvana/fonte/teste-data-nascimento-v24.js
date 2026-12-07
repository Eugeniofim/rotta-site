// v24: data de nascimento com o ano errado (ficou o ano de hoje). O cadastro corrigido vale em todo lugar,
// a idade é calculada na hora e o formulário avisa antes de mandar. Dados inventados.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
(async () => { const b = await chromium.launch(); const c = await b.newContext({viewport:{width:390, height:844}}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(400);
  const ANO = await p.evaluate(() => HOJE.getFullYear());
  /* 1) a inscrição chegou com o ano de hoje: o formulário achou que era menor e ela pôs a si mesma como responsável */
  await p.evaluate(ANO => {
    S.inscricoes = [...(S.inscricoes || []), {id:'inX', d:HOJE_ISO, estado:'nova', origem:'app', dados:{atv:'yoga', plano:'2x', nome:'Fulana Ano Errado', nasc:`${ANO}-02-05`, tel:'(41) 97777-0000', cpf:'529.982.247-25', respNome:'Fulana Ano Errado', respTel:'(41) 97777-0000', saudeOk:true, whats:true, priv:true, termos:true}}];
    const r = confirmarInscricao('inX'); window.__aid = r.aid; salvar(); }, ANO);
  let r = await p.evaluate(() => { const a = alunoPor(S, window.__aid); return {obs:a.obs, resp:a.resp, nasc:a.ficha.respostas.nasc}; });
  conf(!/anos/.test(r.obs), `confirmar: a observação não guarda idade — "${r.obs}"`);
  /* 2) a administração corrige a data no cadastro → a ficha acompanha, e o "responsável" que era ela mesma sai */
  await p.evaluate(() => folhaEditarAluno(window.__aid));
  await p.evaluate(() => { $('#eaNasc').value = '1982-02-05'; $('#fEdAluno').requestSubmit(); }); await p.waitForTimeout(250);
  r = await p.evaluate(() => { const a = alunoPor(S, window.__aid); return {nasc:a.nasc, fnasc:a.ficha.respostas.nasc, obs:a.obs, resp:a.resp || '', respTel:a.respTel || '', rn:'respNome' in a.ficha.respostas, txt:$('#sheet').innerText}; });
  conf(r.nasc === '1982-02-05' && r.fnasc === '1982-02-05', `corrigiu no cadastro: a ficha da inscrição acompanha — ${r.fnasc}`);
  conf(r.obs === '' && r.resp === '' && r.respTel === '' && !r.rn, `adulta: some o "Responsável" que era ela mesma — ${JSON.stringify([r.obs, r.resp, r.respTel, r.rn])}`);
  conf(!/\b0 anos\b/.test(r.txt) && /05\/02\/1982 · \d\d anos/.test(r.txt), 'ficha do aluno: nascimento 05/02/1982 com a idade certa, sem "0 anos"');
  await p.screenshot({path:__dirname + '/v24-ficha-corrigida.png'});
  /* 3) cadastros antigos (corrigidos antes desta versão): acertados sozinhos ao abrir */
  await p.evaluate(ANO => {
    S.alunos.push({id:'aV1', nome:'Beltrana Antiga', desde:HOJE_ISO, status:'ativo', tel:'(41) 96666-0000', nasc:'1995-08-14', resp:'Beltrana', respTel:'(41) 96666-0000', obs:'Responsável: Beltrana · 0 anos',
      ficha:{form:'yoga', respostas:{nome:'Beltrana Antiga', nasc:`${ANO}-08-14`, tel:'(41) 96666-0000', respNome:'Beltrana', respTel:'(41) 96666-0000'}, saudeOk:true, completa:true}, mats:[{id:'aV1-0', atv:'yoga', plano:'2x', turmas:[], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push({id:'aK1', nome:'Criança Teste', desde:HOJE_ISO, status:'ativo', tel:'(41) 95555-0000', nasc:'2017-12-14', resp:'Mãe Teste', respTel:'(41) 95555-0000', obs:'Responsável: Mãe Teste · 8 anos',
      ficha:{form:'arte', respostas:{nome:'Criança Teste', nasc:'2017-12-14', tel:'(41) 95555-0000', respNome:'Mãe Teste'}, saudeOk:true, completa:true}, mats:[{id:'aK1-0', atv:'aquarela', turmas:[], venc:10, status:'ativo', metodo:'pix'}]});
  }, ANO);
  const n = await p.evaluate(() => alinharCadastros());
  r = await p.evaluate(() => { const v = alunoPor(S, 'aV1'), k = alunoPor(S, 'aK1'); return {n:0, vf:v.ficha.respostas.nasc, vo:v.obs, vr:v.resp, ko:k.obs, kr:k.resp, kt:k.respTel, krn:k.ficha.respostas.respNome}; });
  conf(n === 2 && r.vf === '1995-08-14' && r.vo === '' && r.vr === '', `ao abrir: o cadastro antigo é acertado (ficha 1995, sem "responsável" ela mesma) — ${JSON.stringify(r)}`);
  conf(r.ko === 'Responsável: Mãe Teste' && r.kr === 'Mãe Teste' && r.kt && r.krn === 'Mãe Teste', `criança: o responsável fica, só sai a idade gravada — ${r.ko}`);
  conf(await p.evaluate(() => alinharCadastros() === 0), 'acertar de novo não muda nada (só uma vez)');
  await p.evaluate(() => folhaAluno('aK1')); await p.waitForTimeout(100);
  const sub = await p.evaluate(() => $('#sheet .sheet-h').innerText);
  conf(/Responsável: Mãe Teste · \d+ anos/.test(sub), `criança: a idade aparece no topo, calculada na hora — "${sub.replace(/\n/g, ' ')}"`);
  /* 4) a ficha mostra o dado do cadastro mesmo que a ficha guardada esteja velha (outro aparelho) */
  conf(await p.evaluate(ANO => { const a = alunoPor(S, 'aV1'); a.ficha.respostas.nasc = `${ANO}-08-14`; folhaAluno('aV1'); return /14\/08\/1995/.test($('#sheet').innerText) && !/\b0 anos\b/.test($('#sheet').innerText); }, ANO), 'ficha: vale a data do cadastro');
  /* 5) editar cadastro com o ano de hoje: não salva, pede para conferir */
  await p.evaluate(ANO => { folhaEditarAluno('aV1'); $('#eaNasc').value = `${ANO}-08-14`; $('#fEdAluno').requestSubmit(); }, ANO); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({nasc:alunoPor(S, 'aV1').nasc, toast:($('#toast') || {}).innerText || ''}));
  conf(r.nasc === '1995-08-14' && /Confira o ano/.test(r.toast), `editar cadastro com ano de hoje: não salva e avisa — ${r.toast}`);
  /* 6) formulário de inscrição: mostra a idade embaixo da data e não deixa passar o ano de hoje */
  await p.evaluate(() => { fecharFolha(); const F = FORMULARIOS[formDe('yoga')], passo = F.passos.findIndex(x => x.campos.some(c => c.k === 'nasc')) + 1; UI.insc = {passo, d:{atv:'yoga', plano:'2x'}}; folhaInscricao(); }); await p.waitForTimeout(150);
  await p.fill('#f_nasc', `${ANO}-08-14`); await p.dispatchEvent('#f_nasc', 'input'); await p.waitForTimeout(80);
  r = await p.evaluate(() => $('#nascIdade').innerText);
  conf(/Confira o ano de nascimento/.test(r), `inscrição: aviso vermelho embaixo da data — "${r}"`);
  await p.evaluate(() => { const e = $('#f_nasc'); e.scrollIntoView({block:'center'}); }); await p.waitForTimeout(80);
  await p.screenshot({path:__dirname + '/v24-insc-ano.png'});
  r = await p.evaluate(() => { inscSalvar(); return inscValida(UI.insc.passo).join(' | '); });
  conf(/conferir o ano de nascimento/.test(r), `inscrição: não passa com o ano de hoje — ${r}`);
  await p.fill('#f_nasc', '1995-08-14'); await p.dispatchEvent('#f_nasc', 'input'); await p.waitForTimeout(80);
  r = await p.evaluate(() => { inscSalvar(); return {aviso:$('#nascIdade').innerText, falta:inscValida(UI.insc.passo).join(' | '), menor:$$('.menor-f').every(f => f.hidden)}; });
  conf(/^\d\d anos$/.test(r.aviso) && !/ano de nascimento/.test(r.falta) && r.menor, `inscrição: com o ano certo mostra a idade e esconde "responsável" — ${JSON.stringify(r)}`);
  /* criança pequena na aquarela continua valendo (3 anos) */
  await p.evaluate(() => { fecharFolha(); const F = FORMULARIOS[formDe('aquarela')], passo = F.passos.findIndex(x => x.campos.some(c => c.k === 'nasc')) + 1; UI.insc = {passo, d:{atv:'aquarela'}}; folhaInscricao(); });
  r = await p.evaluate(ANO => { const v = `${ANO - 3}-01-10`; return [idadeEstranha(v, FORMULARIOS[formDe('aquarela')]), idadeEstranha(`${ANO}-01-10`, FORMULARIOS[formDe('aquarela')]), idadeEstranha(v, FORMULARIOS[formDe('yoga')])]; }, ANO);
  conf(JSON.stringify(r) === '[false,true,true]', `aquarela aceita criança de 3 anos (o ano de hoje não); no yoga 3 anos é erro — ${JSON.stringify(r)}`);
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
