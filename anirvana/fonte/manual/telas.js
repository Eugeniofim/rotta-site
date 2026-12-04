// Fotos das telas para o manual. Entrada e inscrição: app valendo (sem login). Painéis: demonstração (dados fictícios).
const { chromium } = require('playwright');
const path = require('path');
const IMG = path.join(__dirname, 'img'), VAL = 'file:///home/user/anirvana-app/dist/anirvana/index.html', DEMO = 'file:///home/user/anirvana-app/dist/anirvana-demo/index.html';
const falhas = [];
(async () => {
  const b = await chromium.launch();
  const ctx = async (w, h) => { const c = await b.newContext({viewport:{width:w, height:h}, deviceScaleFactor:2}); await c.route('**/*supabase.co/**', r => r.abort()); return c; };
  const foto = async (p, nome, js, {espera = 450, el = null} = {}) => {
    try {
      if (js) await p.evaluate(js);
      await p.waitForTimeout(espera);
      const alvo = el ? await p.$(el) : null;
      if (el && alvo) await alvo.screenshot({path:path.join(IMG, nome + '.jpg'), type:'jpeg', quality:72});
      else await p.screenshot({path:path.join(IMG, nome + '.jpg'), type:'jpeg', quality:72});
    } catch(e){ falhas.push(nome + ': ' + e.message.split('\n')[0]); }
  };

  /* ---------- APP VALENDO, SEM LOGIN (celular) ---------- */
  let c = await ctx(390, 844), p = await c.newPage();
  await p.goto(VAL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await foto(p, 'v-porta', () => scrollTo(0, 0));
  await foto(p, 'v-porta-aluno', () => document.querySelector('.dcard-aluno').scrollIntoView({block:'center'}));
  await foto(p, 'v-porta-instrutor', () => document.querySelector('[data-login="instrutor"]').closest('.dcard').scrollIntoView({block:'center'}));
  await foto(p, 'v-porta-adm', () => document.querySelector('[data-login="adminCodigo"]').closest('.dcard').scrollIntoView({block:'center'}));
  await foto(p, 'v-insc-1', () => ACT.inscricao(), {espera:700});
  await foto(p, 'v-insc-2', () => { UI.insc.d.atv = 'yoga'; UI.insc.d.plano = '2x'; UI.insc.passo = 1; folhaInscricao(); $('#sheet').scrollTop = 0; }, {espera:600});
  await foto(p, 'v-insc-3', () => { UI.insc.passo = 2; folhaInscricao(); $('#sheet').scrollTop = 0; }, {espera:600});
  await p.evaluate(() => fecharFolha()); await p.waitForTimeout(300);
  await p.fill('#loginCel', '41999990000');
  await foto(p, 'v-aluno-nasc', () => loginAluno(), {espera:700});
  await c.close();

  /* ---------- APP VALENDO COM SESSÃO DE EXEMPLO (sem internet): cartão dos avisos e a conta ---------- */
  c = await ctx(390, 844); p = await c.newPage();
  await p.goto(VAL); await p.evaluate(() => { localStorage.setItem('anirvana_sessao', JSON.stringify({token:'x', papel:'dono', quem:'dessa', nome:'Andressa'})); localStorage.setItem('anirvana_emdia', 'true'); });
  await p.reload(); await p.waitForTimeout(700);
  await p.evaluate(() => { NUVEM.estado = 'ok'; Object.defineProperty(window, 'Notification', {value:{permission:'default', requestPermission:async () => 'granted'}, configurable:true}); window.PushManager = function(){}; reRender(); });
  await foto(p, 'v-card-avisos', () => scrollTo(0, 0), {espera:500});
  await foto(p, 'v-conta', () => folhaConta(), {espera:600});
  await c.close();

  /* ---------- DEMONSTRAÇÃO: ALUNO (celular) ---------- */
  c = await ctx(390, 844); p = await c.newPage();
  await p.goto(DEMO); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await foto(p, 'a-inicio', () => { UI.who.aluno = 'a12'; UI.alunoAtv = 'pratica'; ir('aluno', 'inicio'); });
  await foto(p, 'a-aulas', () => ir('aluno', 'aulas'));
  await foto(p, 'a-plano', () => ir('aluno', 'plano'));
  await foto(p, 'a-pagar', () => folhaPagar(alunoPor(S, 'a12').mats[0].id, 'pix'), {espera:700});
  await foto(p, 'a-historico', () => { fecharFolha(); ir('aluno', 'historico'); });
  /* ---------- DEMONSTRAÇÃO: INSTRUTOR (celular) ---------- */
  await foto(p, 'i-hoje', () => { UI.codigoOk.kamala = S.codigos.kamala.v; UI.who.instrutor = 'kamala'; ir('instrutor', 'hoje'); });
  await foto(p, 'i-chamada', () => folhaChamada('2026-10-29_qui1900'), {espera:700});
  await foto(p, 'i-chamada-visitante', () => { const v = document.querySelector('#sheet .visit-box') || document.querySelector('#visNome'); if (v) v.scrollIntoView({block:'center'}); }, {espera:500});
  await foto(p, 'i-agenda', () => { fecharFolha(); ir('instrutor', 'agenda'); });
  await foto(p, 'i-alunos', () => ir('instrutor', 'alunos'));
  await foto(p, 'i-mes', () => ir('instrutor', 'mes'));
  await c.close();

  /* ---------- DEMONSTRAÇÃO: ADMINISTRAÇÃO (computador) ---------- */
  c = await ctx(1280, 800); p = await c.newPage();
  await p.goto(DEMO); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => {
    UI.who.admin = 'dessa';
    S.periodos = [{id:'peF', nome:'Férias de verão', de:'2026-12-21', ate:'2027-01-03', para:'todas'}];
    S.turmasNovas.push({id:'esp-1', atv:'yoga', dia:2, h:'08:00', sala:'CasAmor', instr:'kamala', desde:'2026-12-21', ate:'2027-01-03', periodo:'peF', nome:'Yoga de férias'},
                       {id:'esp-2', atv:'musicalizacao', dia:6, h:'09:30', sala:'CasAmor', instr:'brunos', desde:'2026-12-26', ate:'2027-01-02', periodo:'peF', nome:'Musicalização de férias'});
    ligarAtividades(); ligarEquipe(); salvar();
  });
  await foto(p, 'd-inicio', () => ir('admin', 'inicio'));
  await foto(p, 'd-inscricoes', () => ir('admin', 'inscricoes'));
  await foto(p, 'd-importar', () => folhaImportar(), {espera:600});
  await foto(p, 'd-escola-alunos', () => { fecharFolha(); UI.escolaVis = 'alunos'; ir('admin', 'escola'); });
  await foto(p, 'd-ficha', () => folhaAluno('a05', 'admin'), {espera:600});
  await foto(p, 'd-editar-aluno', () => folhaEditarAluno('a05'), {espera:600});
  await foto(p, 'd-combinado', () => { const a = S.alunos.find(x => x.mats.some(m => m.atv === 'aquarela')); folhaMat(a.id, a.mats.find(m => m.atv === 'aquarela').id); }, {espera:600});
  await foto(p, 'd-grade', () => { fecharFolha(); UI.escolaVis = 'horarios'; ir('admin', 'escola'); });
  await foto(p, 'd-lapis', () => folhaTurma('ter1900'), {espera:600});
  await foto(p, 'd-casas', () => folhaCasas(), {espera:600});
  await foto(p, 'd-periodos', () => { fecharFolha(); document.querySelector('.periodo').scrollIntoView({block:'center'}); }, {espera:500});
  await foto(p, 'd-periodo', () => folhaPeriodo('peF'), {espera:600});
  await foto(p, 'd-especial', () => folhaAulaEspecial(null, 'peF'), {espera:600});
  await foto(p, 'd-agenda-google', () => folhaAgendaGoogle('peF'), {espera:600});
  await foto(p, 'd-feriados', () => { fecharFolha(); const h = [...document.querySelectorAll('.card h3')].find(x => /Feriados/.test(x.textContent)); h && h.scrollIntoView({block:'start'}); scrollBy(0, -90); }, {espera:500});
  await foto(p, 'd-equipe', () => { UI.escolaVis = 'equipe'; ir('admin', 'escola'); });
  await foto(p, 'd-mens-alunos', () => { UI.mensVis = 'alunos'; ir('admin', 'mensalidades'); });
  await foto(p, 'd-receber', () => folhaReceber(S.alunos[0].mats[0].id), {espera:600});
  await foto(p, 'd-regras', () => { fecharFolha(); UI.mensVis = 'regras'; ir('admin', 'mensalidades'); });
  await foto(p, 'd-regras-outras', () => { const h = [...document.querySelectorAll('.card h3')].find(x => /outras atividades/.test(x.textContent)); h && h.scrollIntoView({block:'start'}); scrollBy(0, -90); }, {espera:500});
  await foto(p, 'd-atividades', () => ir('admin', 'atividades'));
  await foto(p, 'd-balanco', () => { UI.balVis = 'mes'; ir('admin', 'balanco'); });
  await foto(p, 'd-lancar', () => folhaLancar('saida'), {espera:600});
  await foto(p, 'd-lojinha', () => { fecharFolha(); UI.lojaVis = 'vender'; ir('admin', 'lojinha'); });
  await foto(p, 'd-divulgar', () => { UI.div.vis = 'escrever'; ir('admin', 'divulgar'); });
  await foto(p, 'd-avisos-auto', () => { UI.div.vis = 'avisos'; ir('admin', 'divulgar'); });
  await c.close();
  await b.close();
  console.log('falhas:', JSON.stringify(falhas, null, 1));
})();
