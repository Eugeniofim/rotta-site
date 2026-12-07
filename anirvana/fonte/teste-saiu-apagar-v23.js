// v23: "Saiu do Espaço" sai de verdade (lista, chamada, cobrança), apagar cadastro repetido, inscrição repetida avisada e descartável
// Dados inventados: nada de aluno de verdade aqui.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
(async () => { const b = await chromium.launch(); const c = await b.newContext({viewport:{width:390, height:844}}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(400);
  /* o caso: a mesma pessoa se inscreveu duas vezes no yoga e as duas foram confirmadas */
  const tid = await p.evaluate(() => {
    const t = TURMAS.find(x => x.atv === 'yoga' && !x.aluno && !x.periodo);
    S.alunos = S.alunos.filter(a => !/Teste/.test(a.nome));
    const ficha = {form:'yoga', respostas:{}, saudeOk:true, completa:true};
    S.alunos.push({id:'aT1', nome:'Fulana Teste', desde:HOJE_ISO, status:'ativo', tel:'(41) 99999-0000', cpf:'111.222.333-44', nasc:'1990-01-01', ficha, mats:[{id:'aT1-0', atv:'yoga', plano:'2x', turmas:[t.id], venc:10, status:'ativo', metodo:'pix'}]});
    S.alunos.push({id:'aT2', nome:'Fulana Teste', desde:HOJE_ISO, status:'ativo', tel:'(41) 99999-0000', cpf:'111.222.333-44', nasc:'1990-01-01', ficha, mats:[{id:'aT2-0', atv:'yoga', plano:'2x', turmas:[t.id], venc:10, status:'ativo', metodo:'pix'}]});
    (S.consent = S.consent || {}).aT1 = {whatsapp:true}; S.consent.aT2 = {whatsapp:true};
    (S.caixa = S.caixa || {})['a:aT1'] = [{t:'Boas-vindas'}];
    S.inscricoes = [...(S.inscricoes || []), {id:'inT1', d:HOJE_ISO, estado:'confirmada', origem:'app', aluno:'aT1', dados:{nome:'Fulana Teste', atv:'yoga'}}, {id:'inT2', d:HOJE_ISO, estado:'confirmada', origem:'app', aluno:'aT2', dados:{nome:'Fulana Teste', atv:'yoga'}}];
    salvar(); return t.id; });
  conf(await p.evaluate(t => matriculadosNaTurma(S, t).filter(a => a.nome === 'Fulana Teste').length === 2, tid), 'antes: as duas aparecem na chamada');
  /* marcar uma como "Saiu do Espaço" pela tela */
  await p.evaluate(() => folhaEditarAluno('aT1'));
  await p.evaluate(() => document.querySelector('.opt[data-grp="eaSt"][data-v="inativo"]').click());
  await p.evaluate(() => $('#fEdAluno').requestSubmit()); await p.waitForTimeout(200);
  let r = await p.evaluate(t => { const a = alunoPor(S, 'aT1'); return {st:a.status, mats:a.mats.map(m => m.status + '/' + m.saiuDe), chamada:matriculadosNaTurma(S, t).filter(x => x.nome === 'Fulana Teste').map(x => x.id), pag:statusPagamento(S, a, a.mats[0]).st, freq:freqStatus(S, a).st, toast:document.body.innerText.includes('saiu do Espaço')}; }, tid);
  conf(r.st === 'inativo' && r.mats[0] === 'cancelado/ativo', `saiu: matrícula para (e lembra que estava ativa) — ${JSON.stringify(r.mats)}`);
  conf(JSON.stringify(r.chamada) === '["aT2"]', `saiu: sai da chamada (fica só a outra) — ${JSON.stringify(r.chamada)}`);
  conf(r.pag === 'cancelado' && r.freq === 'ok', 'saiu: não cobra e não aparece como "sumindo"');
  conf(r.toast, 'aviso na tela: "saiu do Espaço"');
  /* lista de alunos: some da lista normal, aparece no filtro "Saíram do Espaço" */
  await p.evaluate(() => { fecharFolha(); UI.escolaVis = 'alunos'; UI.escAtv = 'todas'; UI.busca = 'fulana'; ir('admin', 'escola'); }); await p.waitForTimeout(250);
  r = await p.evaluate(() => [...document.querySelectorAll('.li.tap[data-act="verAluno"]')].map(e => e.dataset.v));
  conf(JSON.stringify(r) === '["aT2"]', `lista de alunos: só a que ficou — ${JSON.stringify(r)}`);
  conf(await p.evaluate(() => !!document.querySelector('.chip[data-v="sairam"]')), 'filtro "Saíram do Espaço" aparece');
  await p.evaluate(() => ACT.escAtv({v:'sairam'})); await p.waitForTimeout(200);
  r = await p.evaluate(() => [...document.querySelectorAll('.li.tap[data-act="verAluno"]')].map(e => e.dataset.v + ':' + /saiu/.test(e.innerText)));
  conf(JSON.stringify(r) === '["aT1:true"]', `no filtro "Saíram": ela, com a marca "saiu" — ${JSON.stringify(r)}`);
  await p.screenshot({path:__dirname + '/v23-sairam.png'});
  /* a professora também não vê mais */
  conf(await p.evaluate(() => { const pr = EQUIPE.find(x => x.atvs.includes('yoga')); return !alunosVisiveis(S, pr.id).some(a => a.id === 'aT1') && alunosVisiveis(S, pr.id).some(a => a.id === 'aT2'); }), 'lista da professora: sem quem saiu');
  /* voltar para o Espaço: matrícula volta como estava */
  await p.evaluate(() => { folhaEditarAluno('aT1'); document.querySelector('.opt[data-grp="eaSt"][data-v="ativo"]').click(); $('#fEdAluno').requestSubmit(); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const a = alunoPor(S, 'aT1'); return [a.status, a.mats[0].status, 'saiuDe' in a.mats[0], 'saiuEm' in a]; });
  conf(JSON.stringify(r) === '["ativo","ativo",false,false]', `voltou: matrícula ativa de novo — ${JSON.stringify(r)}`);
  /* apagar o cadastro repetido */
  await p.evaluate(() => folhaEditarAluno('aT1'));
  conf(await p.evaluate(() => !!document.querySelector('[data-act="apagarAluno"]')), 'editar cadastro: botão "Apagar cadastro"');
  await p.evaluate(() => document.querySelector('[data-act="apagarAluno"]').click()); await p.waitForTimeout(150);
  r = await p.evaluate(() => $('#sheet').innerText);
  conf(/Tem outro cadastro igual/.test(r) && /Apagar cadastro/.test(r), 'confirmação mostra que tem outro cadastro igual');
  await p.screenshot({path:__dirname + '/v23-apagar.png'});
  await p.evaluate(() => document.querySelector('[data-act="confirmarApagarAluno"]').click()); await p.waitForTimeout(200);
  r = await p.evaluate(t => ({tem:!!alunoPor(S, 'aT1'), outra:!!alunoPor(S, 'aT2'), consent:'aT1' in (S.consent || {}), caixa:'a:aT1' in (S.caixa || {}), insc:(S.inscricoes || []).map(i => i.id).filter(x => /inT/.test(x)), chamada:matriculadosNaTurma(S, t).filter(x => x.nome === 'Fulana Teste').length}), tid);
  conf(!r.tem && r.outra && !r.consent && !r.caixa && JSON.stringify(r.insc) === '["inT2"]' && r.chamada === 1, `apagado: some o cadastro, a inscrição e os aceites; a outra fica — ${JSON.stringify(r)}`);
  conf(await p.evaluate(() => { const n = linhasDe(S); return !('aT1' in n.alunos) && 'aT2' in n.alunos && !('a:aT1' in (n.caixa || {})); }), 'para o banco: a linha do cadastro apagado sai (vira "apagado" na nuvem)');
  await p.evaluate(() => { UI.escAtv = 'todas'; ir('admin', 'inscricoes'); }); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !document.querySelector('[data-act="verAluno"][data-v="aT1"]')), 'inscrições confirmadas: não fica link para o cadastro apagado');
  /* com histórico não apaga: oferece "Saiu do Espaço" */
  await p.evaluate(() => { S.pagamentos.push({id:'pgT', a:'aT2', mat:'aT2-0', mes:MES_ATUAL, valor:200, metodo:'pix', d:HOJE_ISO}); folhaApagarAluno('aT2'); }); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({txt:$('#sheet').innerText, apagar:!!document.querySelector('[data-act="confirmarApagarAluno"]'), sair:!!document.querySelector('[data-act="marcarSaiu"]')}));
  conf(/tem histórico/.test(r.txt) && /1 pagamento/.test(r.txt) && !r.apagar && r.sair, 'com pagamento: não apaga, oferece "Marcar que saiu"');
  await p.evaluate(() => ACT.confirmarApagarAluno({v:'aT2'}));
  conf(await p.evaluate(() => !!alunoPor(S, 'aT2')), 'mesmo chamando direto, não apaga quem tem histórico');
  await p.evaluate(() => document.querySelector('[data-act="marcarSaiu"]').click()); await p.waitForTimeout(150);
  conf(await p.evaluate(() => alunoPor(S, 'aT2').status === 'inativo' && S.pagamentos.some(x => x.id === 'pgT')), '"Marcar que saiu": saiu e o pagamento ficou no histórico');
  /* inscrição nova repetida: avisa e dá para descartar */
  await p.evaluate(() => { fecharFolha(); const t = TURMAS.find(x => x.atv === 'yoga' && !x.aluno && !x.periodo);
    S.alunos.push({id:'aT3', nome:'Beltrana Teste', desde:'2026-11-01', status:'ativo', tel:'(41) 98888-0000', cpf:'', nasc:'1985-05-05', ficha:{form:'yoga', respostas:{}}, mats:[{id:'aT3-0', atv:'yoga', plano:'1x', turmas:[t.id], venc:5, status:'ativo', metodo:'pix'}]});
    S.inscricoes.push({id:'inN1', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'beltrana  teste', atv:'yoga', tel:'41988880000', nasc:'1985-05-05', plano:'1x'}});
    S.inscricoes.push({id:'inN2', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'Nova Pessoa', atv:'aquarela', tel:'41977770000', cpf:'555.666.777-88', plano:''}});
    S.inscricoes.push({id:'inN3', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'Nova Pessoa', atv:'aquarela', tel:'41977770000', cpf:'55566677788', plano:''}});
    S.inscricoes.push({id:'inN4', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'Beltrana Teste', atv:'aquarela', tel:'41988880000', nasc:'1985-05-05'}});
    salvar(); reRender(); });
  r = await p.evaluate(() => ['inN1', 'inN2', 'inN3', 'inN4'].map(id => { const r = inscRepetida(S.inscricoes.find(i => i.id === id)); return r ? (r.aluno ? 'aluno:' + r.aluno.id : 'insc:' + r.insc.id) : '-'; }));
  conf(JSON.stringify(r) === '["aluno:aT3","-","insc:inN2","-"]', `detecta repetida: já é aluna do yoga; segunda inscrição igual; outra atividade não é repetida — ${JSON.stringify(r)}`);
  await p.waitForTimeout(150);
  r = await p.evaluate(() => [...document.querySelectorAll('.li')].filter(e => e.querySelector('[data-act="verInscricao"]')).map(e => e.querySelector('[data-act="verInscricao"]').dataset.v + ':' + /repetida/i.test(e.innerText) + ':' + !!e.querySelector('[data-act="descartarInsc"]') + ':' + !!e.querySelector('[data-act="confirmarInscricao"]')));
  conf(JSON.stringify(r) === '["inN1:true:true:false","inN2:false:false:true","inN3:true:true:false","inN4:false:false:true"]', `lista: "repetida" com Descartar no lugar de Confirmar — ${JSON.stringify(r)}`);
  await p.screenshot({path:__dirname + '/v23-inscricoes.png', fullPage:false});
  await p.evaluate(() => ACT.verInscricao({v:'inN1'})); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({txt:$('#sheet').innerText, desc:!!$('#sheet [data-act="descartarInsc"]'), conf:($('#sheet [data-act="confirmarInscricao"]') || {}).innerText}));
  conf(/Parece repetida/.test(r.txt) && /já é aluno de Yoga/.test(r.txt) && r.desc && /mesmo assim/.test(r.conf), 'ficha da inscrição: "Parece repetida", Descartar e "Confirmar mesmo assim"');
  await p.evaluate(() => { const e = document.querySelector('#sheet .sheet-foot'); e && e.scrollIntoView({block:'end'}); }); await p.waitForTimeout(100);
  await p.screenshot({path:__dirname + '/v23-ficha-repetida.png'});
  await p.evaluate(() => $('#sheet [data-act="descartarInsc"]').click()); await p.waitForTimeout(120);
  await p.evaluate(() => $('#sheet [data-act="confirmarDescarte"]').click()); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !S.inscricoes.some(i => i.id === 'inN1') && alunoPor(S, 'aT3').status === 'ativo'), 'descartada: a inscrição sai e o cadastro da aluna fica');
  conf(await p.evaluate(() => { S.inscricoes.push({id:'inK1', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'Irmão Um', atv:'musicalizacao', tel:'41966660000', cpf:'52998224725', nasc:'2018-01-01'}}, {id:'inK2', d:HOJE_ISO, estado:'nova', origem:'app', dados:{nome:'Irmã Dois', atv:'musicalizacao', tel:'41966660000', cpf:'52998224725', nasc:'2019-01-01'}});
    return !inscRepetida(S.inscricoes.find(i => i.id === 'inK2')); }), 'irmãos com o CPF e o celular da mãe: não é repetida');
  /* inscrição normal: também dá para descartar (teste, engano), sem ser o botão principal */
  await p.evaluate(() => ACT.verInscricao({v:'inN2'})); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({d:($('#sheet [data-act="descartarInsc"]') || {}).className, c:($('#sheet [data-act="confirmarInscricao"]') || {}).innerText}));
  conf(/ghost/.test(r.d || '') && /Confirmar matrícula/.test(r.c || ''), `inscrição normal: Descartar discreto, "Confirmar matrícula" principal — ${JSON.stringify(r)}`);
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
