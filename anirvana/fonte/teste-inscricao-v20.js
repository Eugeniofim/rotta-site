// v20: inscrição pede quantas vezes por semana (sem plano marcado), termo e privacidade por extenso,
// "inscrever em outra atividade", formulários editáveis pela administração e o catálogo de verdade para quem não entrou
const { chromium } = require('playwright'), fs = require('fs');
const CAT = JSON.parse(fs.readFileSync(__dirname + '/catalogo.json'));
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
(async () => { const b = await chromium.launch();
  const ctx = async (rotas) => { const c = await b.newContext({viewport:{width:390, height:844}});
    await c.route('**/*supabase.co/**', async r => { const u = r.request().url(), nome = (u.match(/rpc\/([a-z_]+)/) || [])[1];
      if (rotas && rotas[nome]) return r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(await rotas[nome](r.request()))});
      return r.abort(); });
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); return {c, p}; };
  const toque = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);

  /* ---------- 1) visitante pelo link: catálogo de verdade, plano obrigatório, termo, privacidade, outra atividade ---------- */
  let enviado = null;
  let {c, p} = await ctx({catalogo: () => CAT, inscrever: req => { enviado = JSON.parse(req.postData()); return {ok:true, id:'inTESTE'}; }});
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL + '#inscricao'); await p.reload(); await p.waitForTimeout(900);
  conf(await p.evaluate(() => !nuvemLigada() && NUVEM.catalogo === 'ok'), 'visitante: buscou o catálogo do banco');
  conf(await p.evaluate(() => ATIV.yoga.nome === 'Yoga e Movimento Consciente' && TURMAS.some(t => t.id === 'yoga-qui1730-cujq') && !TURMAS.some(t => t.id === 'qua1830')), 'visitante: atividades e horários de verdade (turmas novas entram, as tiradas saem)');
  conf(await p.evaluate(() => S.regras.planos['1x'] === 110 && S.regras.aulaVazia !== undefined && S.regras.planos.wellhub !== undefined), 'visitante: valores do banco, sem apagar o resto das regras');
  conf(await p.evaluate(() => !!document.querySelector('#sheet.on .atv-card')), 'inscrição abriu pelo link');
  await toque(p, '.atv-card[data-v="yoga"]'); await p.waitForTimeout(700);
  conf(await p.evaluate(() => $('#iPlano') && $('#iPlano').value === '' && !document.querySelector('.opt.on[data-grp="iPlano"]')), 'yoga: nenhum plano vem marcado');
  conf(await p.evaluate(() => /Quantas vezes por semana/.test($('[data-campo="iPlano"]').innerText)), 'yoga: pergunta "Quantas vezes por semana?"');
  conf(await p.evaluate(() => { const sh = $('#sheet').getBoundingClientRect(), e = $('.insc-escolhas').getBoundingClientRect(); return e.top < sh.top + sh.height * 0.6; }), 'celular: depois de escolher, a tela desce até o plano');
  conf(await p.evaluate(() => [...document.querySelectorAll('.opt[data-grp="iTur"]')].some(o => o.dataset.v === 'yoga-qui1730-cujq')), 'horários da inscrição são os da grade de verdade');
  await toque(p, '[data-act="inscPasso"][data-v="1"]'); await p.waitForTimeout(300);
  conf(await p.evaluate(() => UI.insc.passo === 0 && $('[data-campo="iPlano"]').classList.contains('falta') && /quantas vezes/.test(document.body.innerText)), 'sem plano não continua e mostra onde falta');
  await toque(p, '.opt[data-grp="iPlano"][data-v="1x"]'); await toque(p, '.opt[data-grp="iTur"][data-v="yoga-qui1730-cujq"]');
  await toque(p, '[data-act="inscPasso"][data-v="1"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => UI.insc.passo === 1 && UI.insc.d.plano === '1x'), 'com 1x escolhido segue para o passo 2');
  await p.evaluate(() => { $('#f_nome').value = 'Visitante Teste'; $('#f_nasc').value = '1990-05-10'; $('#f_tel').value = '(41) 99999-0000'; $('#f_cpf').value = '529.982.247-25'; });
  await toque(p, '[data-act="inscPasso"][data-v="1"]'); await p.waitForTimeout(200);
  await p.evaluate(() => { ['motivo','praticou','coluna','dores','intestino','labirintite','saudeGeral','maisInfo','emergNome'].forEach(k => { $('#f_' + k).value = 'Não'; }); $('#f_emergTel').value = '(41) 98888-0000'; document.querySelector('.opt[data-grp="f_pressao"][data-v="Normal"]').click(); });
  await toque(p, '[data-act="inscPasso"][data-v="1"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => UI.insc.passo === 3), 'chega nos Combinados');
  conf(await p.evaluate(() => { const t = document.querySelector('[data-campo="termos"] .termo-txt'); return !!t && /REGRAS BÁSICAS/.test(t.innerText) && /10 minutos/.test(t.innerText) && /Li o termo acima/.test(document.querySelector('[data-campo="termos"]').innerText); }), 'termo de responsabilidade aparece por extenso no primeiro aceite');
  conf(await p.evaluate(() => { const t = document.querySelector('[data-campo="priv"] .termo-txt'); return !!t && /LGPD/.test(t.innerText) && /espacoanirvana@gmail\.com/.test(t.innerText); }), 'política de privacidade aparece por extenso');
  await p.evaluate(() => document.querySelector('.opt[data-grp="f_imagem"][data-v="sim"]').click());
  await toque(p, '[data-act="inscEnviar"]'); await p.waitForTimeout(300);
  conf(!enviado && await p.evaluate(() => /termo|privacidade/.test(document.body.innerText)), 'sem marcar o termo e a privacidade não envia');
  await p.evaluate(() => { $('#f_termos').checked = true; $('#f_priv').checked = true; });
  await toque(p, '[data-act="inscEnviar"]'); await p.waitForTimeout(800);
  conf(enviado && enviado.p_dados.plano === '1x' && enviado.p_dados.termos === true && enviado.p_dados.priv === true, 'enviou ao banco com 1x, termo e privacidade aceitos');
  conf(await p.evaluate(() => !!document.querySelector('[data-act="inscOutra"]')), 'tela final: botão "Inscrever em outra atividade"');
  await toque(p, '[data-act="inscOutra"]'); await p.waitForTimeout(300);
  conf(await p.evaluate(() => UI.insc.passo === 0 && !UI.insc.d.atv && UI.insc.d.nome === 'Visitante Teste' && UI.insc.d.tel === '(41) 99999-0000'), 'outra atividade: volta para a escolha com os dados pessoais');
  await toque(p, '.atv-card[data-v="musicalizacao"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => UI.insc.d.nome === '' && UI.insc.d.respNome === 'Visitante Teste' && UI.insc.d.tel === '(41) 99999-0000'), 'para criança: quem se inscreveu vira o responsável');
  await toque(p, '.atv-card[data-v="yoga"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => UI.insc.d.nome === 'Visitante Teste' && $('#iPlano').value === ''), 'voltou para adulto: nome volta, plano em branco');
  await p.screenshot({path:__dirname + '/v20-insc-plano.png'});
  await c.close();

  /* ---------- 2) administração: editar formulários ---------- */
  ({c, p} = await ctx({}));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(500);
  await p.evaluate(ls => { aplicarLinhas(ls.map(l => ({...l, t:'2026-12-04T15:00:00Z'})), true); religar(); ir('admin', 'inscricoes'); }, CAT.linhas);
  conf(await p.evaluate(() => !!document.querySelector('.insc-atalho[data-act="formsEditar"]')), 'Inscrições: cartão "Editar formulários"');
  await toque(p, '.insc-atalho[data-act="formsEditar"]'); await p.waitForTimeout(300);
  conf(await p.evaluate(() => !!$('#feCorpo') && !!$('#fe_l_motivo') && !!$('#fe_t_termos') && !!$('#fe_priv')), 'editor abre com perguntas, termo e privacidade');
  conf(await p.evaluate(() => !$('#fe_v_nome') && !!$('#fe_v_praticou')), 'nome não dá para esconder; as outras sim');
  await p.evaluate(() => { $('#fe_l_motivo').value = 'O que te trouxe ao yoga?'; $('#fe_v_praticou').checked = false; });
  await toque(p, '[data-act="formAdd"][data-v="0"]'); await p.waitForTimeout(200);
  await p.evaluate(() => { const k = UI.formEd.forms.yoga.extra[0].k; $('#fe_xl_' + k).value = 'Como conheceu o Espaço?'; $('#fe_xt_' + k).value = 'escolha'; $('#fe_xo_' + k).value = 'Instagram, Amigos, Passando na rua'; $('#fe_xr_' + k).checked = true;
    $('#fe_t_termos').value = $('#fe_t_termos').value + '\nNovo item de teste.'; $('#fe_priv').value = 'Privacidade editada de teste.'; });
  await toque(p, '[data-act="formQual"][data-v="arte"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !!$('#fe_l_endereco') && UI.formEd.forms.yoga.rot.motivo === 'O que te trouxe ao yoga?'), 'trocar para Aquarela e violão guarda o rascunho do yoga');
  await p.evaluate(() => { $('#fe_o_endereco').checked = false; });
  await toque(p, '[data-act="formSalvar"]'); await p.waitForTimeout(300);
  const aj = await p.evaluate(() => JSON.parse(JSON.stringify(S.formsAjuste)));
  conf(aj.yoga && aj.yoga.rot.motivo && aj.yoga.fora.includes('praticou') && aj.yoga.extra.length === 1 && aj.yoga.extra[0].tipo === 'escolha' && aj.yoga.texto.termos && aj.arte.obr.endereco === false && aj.geral.priv, 'salvou só o que mudou (yoga, aquarela e privacidade)');
  conf(await p.evaluate(() => { enfileirar(); return Object.values(FILA).some(it => it.c === 'formsAjuste'); }), 'a edição vai para a nuvem');
  await p.evaluate(() => ACT.inscricaoBalcao()); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !!document.querySelector('#sheet [data-act="formsEditar"]')), 'inscrição no balcão: atalho para editar perguntas');
  await toque(p, '.atv-card[data-v="yoga"]'); await toque(p, '.opt[data-grp="iPlano"][data-v="2x"]'); await toque(p, '[data-act="inscPasso"][data-v="1"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /Como conheceu o Espaço/.test($('#inscCorpo').innerText) && !!document.querySelector('.opt[data-grp^="f_x"][data-v="Instagram"]')), 'pergunta nova aparece no formulário');
  conf(await p.evaluate(() => { const falta = inscValida(1); return falta.some(f => /como conheceu/i.test(f)); }), 'pergunta nova obrigatória é cobrada');
  await p.evaluate(() => { UI.insc.passo = 2; folhaInscricao(); });
  conf(await p.evaluate(() => /O que te trouxe ao yoga/.test($('#inscCorpo').innerText) && !$('#f_praticou')), 'pergunta renomeada e a escondida some');
  await p.evaluate(() => { UI.insc.passo = 3; folhaInscricao(); });
  conf(await p.evaluate(() => /Novo item de teste/.test(document.querySelector('[data-campo="termos"]').innerText) && /Privacidade editada de teste/.test(document.querySelector('[data-campo="priv"]').innerText)), 'termo e privacidade editados aparecem');
  conf(await p.evaluate(() => { UI.insc.d.atv = 'aquarela'; UI.insc.passo = 1; folhaInscricao(); return !!$('#f_endereco') && !camposDoPasso(1).find(c => c.k === 'endereco').obr; }), 'aquarela: endereço virou opcional');
  await p.evaluate(() => { fecharFolha(); ACT.formsEditar({v:'yoga'}); });
  await toque(p, '[data-act="formOriginal"]'); await toque(p, '[data-act="formSalvar"]'); await p.waitForTimeout(300);
  conf(await p.evaluate(() => !S.formsAjuste.yoga && !S.formsAjuste.geral && !!S.formsAjuste.arte && camposDoPasso.length >= 0 && FORMULARIOS.yoga.passos[1].campos.some(c => c.k === 'praticou' && !c.fora)), 'voltar ao original desfaz só o yoga');
  await p.screenshot({path:__dirname + '/v20-admin.png'});
  await p.evaluate(() => ACT.formsEditar({v:'yoga'})); await p.waitForTimeout(200); await p.screenshot({path:__dirname + '/v20-editor.png'});
  await c.close();

  /* ---------- 3) instrutora / aluna recebem o formulário editado ---------- */
  ({c, p} = await ctx({}));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(ls => { aplicarLinhas([...ls, {c:'formsAjuste', i:'yoga', d:{rot:{motivo:'Motivo novo'}, extra:[{k:'xq1', passo:1, l:'Pergunta extra', tipo:'texto', ops:[], obr:false}]}, o:0, x:false}].map(l => ({...l, t:'2026-12-04T15:00:00Z'})), true); religar(); }, CAT.linhas);
  conf(await p.evaluate(() => FORMULARIOS.yoga.passos[1].campos.some(c => c.k === 'xq1') && camposTodos(FORMULARIOS.yoga).find(c => c.k === 'motivo').l === 'Motivo novo'), 'instrutora: formulário editado chega pelo banco');
  conf(await p.evaluate(() => { const html = blocoFicha({id:'z', nome:'Z', mats:[{atv:'yoga'}], ficha:{form:'yoga', respostas:{xq1:'resposta extra', praticou:'sim'}, saudeOk:true}}, 'instrutor'); return /resposta extra/.test(html); }), 'ficha mostra a resposta da pergunta nova');
  await c.close();

  /* ---------- 4) aparelho do visitante que depois entra: começa do zero ---------- */
  ({c, p} = await ctx({catalogo: () => CAT, entrar: () => ({token:'tok', papel:'aluno', quem:'aZ', nome:'Aluna Z', alunos:[{id:'aZ', nome:'Aluna Z'}]})}));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  conf(await p.evaluate(() => S.turmasNovas.length === 40), 'antes de entrar: catálogo no aparelho');
  await p.evaluate(() => entrarNaNuvem('aluno', '41999990000', '1990-01-01'));
  conf(await p.evaluate(() => S.turmasNovas.length === 0 && Object.keys(SOMBRA).length === 0 && !!SESSAO && SESSAO.quem === 'aZ'), 'ao entrar: limpa o catálogo e busca tudo do banco do zero');
  await c.close();

  /* ---------- 5) planilha antiga do Google Forms: a coluna do termo continua entrando ---------- */
  ({c, p} = await ctx({}));
  await p.goto('file:///home/user/anirvana-app/dist/anirvana-demo/index.html'); await p.waitForTimeout(400);
  conf(await p.evaluate(() => { const n0 = (S.inscricoes || []).length; const rel = importarLinhas([['Carimbo', 'Nome completo', 'Telefone (WhatsApp de preferência)', 'Declaro estar ciente e concordar com os termos de responsabilidade que me foram enviados.'], ['x', 'Pessoa Planilha', '41999887766', 'Sim, declaro']], 'yoga'); const i = S.inscricoes[S.inscricoes.length - 1]; return rel.n === 1 && i.dados.termos === true; }), 'importar: coluna "Declaro estar ciente…" vira o aceite do termo');
  /* demo continua escolhendo plano na mão também */
  await p.evaluate(() => ACT.inscricao()); await toque(p, '.atv-card[data-v="particular"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => $('#iPlano').value === '' && inscValida(0).length === 1), 'particular: plano também é obrigatório');
  await c.close(); await b.close();
  console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1), '\nERROS', JSON.stringify([...new Set(erros)]));
})();
