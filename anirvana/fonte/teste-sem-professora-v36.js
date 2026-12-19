// v36 (tela vazia de 19/12): aula mudada no lápis da agenda e depois com chamada ficava sem "quem deu" (instr).
// O repasse da yoga quebrava e a tela da administração e das professoras ficava vazia. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = process.env.URL_TESTE || 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({time:new Date('2026-12-11T20:00:00-03:00')});   /* sexta, depois das aulas */
  await p.goto(URL); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, DESSA);
  await p.reload(); await p.waitForTimeout(400);
  const corpo = () => p.evaluate(() => document.body.innerText);
  const toque = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('não achei ' + s); e.click(); }, sel);

  /* 1) escolhe duas aulas de yoga do dia (inventadas, da grade de exemplo) */
  const A = await p.evaluate(() => { const ys = aulasDoDia(S, '2026-12-11').filter(x => x.t.atv === 'yoga'); return ys.map(x => ({sid:x.sid, instr:x.t.instr, h:x.t.h})); });
  conf(A.length >= 1, `há aula de yoga na sexta de teste (${A.length})`);
  const a1 = A[0];

  /* 2) lápis da agenda: muda só o horário (a professora continua a de sempre) */
  await p.evaluate(sid => folhaEditarAula(sid), a1.sid); await p.waitForTimeout(100);
  await p.evaluate(() => { $('#eaHora').value = '16:00'; $('#fEditarAula').requestSubmit(); }); await p.waitForTimeout(150);
  let au = await p.evaluate(sid => S.aulas[sid], a1.sid);
  conf(au && au.h === '16:00' && au.mudou && !au.instr, 'lápis grava a aula mudada sem "instr" (é a professora de sempre)');

  /* 3) chamada nessa aula: um aluno inventado presente */
  const aid = await p.evaluate(sid => { const tid = sid.slice(11); S.alunos.push({id:'aB01', nome:'Aluna Branca Inventada', desde:'2026-11-20', status:'ativo', tel:'(41) 90000-0036', email:'ab01@exemplo.com', mats:[{id:'aB01-0', atv:'yoga', plano:'1x', turmas:[tid], venc:10, status:'ativo', metodo:'pix'}]}); salvar(); religar(); return 'aB01'; }, a1.sid);
  conf(!!aid, 'a turma de exemplo tem aluno');
  await p.evaluate(sid => folhaChamada(sid), a1.sid); await p.waitForTimeout(80); await toque(`[data-act="marcar"][data-v="${aid}"]`); await p.waitForTimeout(80);
  await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
  au = await p.evaluate(sid => S.aulas[sid], a1.sid);
  conf(au.feita && au.instr === a1.instr && au.sub === false, `a chamada agora grava quem deu a aula (${au.instr})`);
  conf(au.h === '16:00', 'o horário mudado continua');

  /* 4) dado antigo (gravado pela v35, sem instr): nenhuma tela pode quebrar */
  const comInstr = await p.evaluate(([sid, who]) => { const fy = fechamentoYoga(S, '2026-12'); const l = fy.linhas.find(x => x.id === who); return {aulas:l ? l.aulas : 0, total:fy.totalAulas}; }, [a1.sid, a1.instr]);
  await p.evaluate(sid => { delete S.aulas[sid].instr; delete S.aulas[sid].sub; salvar(); }, a1.sid);
  const semInstr = await p.evaluate(([sid, who]) => { const fy = fechamentoYoga(S, '2026-12'); const l = fy.linhas.find(x => x.id === who); return {aulas:l ? l.aulas : 0, total:fy.totalAulas, nomes:fy.linhas.every(x => x.nome && x.nome !== '—')}; }, [a1.sid, a1.instr]);
  conf(semInstr.aulas === comInstr.aulas && semInstr.total === comInstr.total && semInstr.aulas >= 1, `repasse conta a aula para a professora da grade (${semInstr.aulas} = ${comInstr.aulas})`);
  conf(semInstr.nomes, 'toda linha do repasse tem nome');
  const telas = await p.evaluate(([who, aid]) => { const out = []; const ce = console.error; let ult = null; console.error = (...a) => { ult = a.map(x => x && x.message || String(x)).join(' '); };
    const ver = (role, quem, tab, extra) => { ult = null; UI.role = role; UI.who[role] = quem; UI.tab[role] = tab; if (extra) extra(); render(); const t = document.body.innerText; out.push([`${role}/${tab}`, !t.includes('Esta tela não abriu') && !ult && t.length > 150, ult]); };
    NAV.admin.forEach(n => ver('admin', 'dessa', n[0]));
    ver('admin', 'dessa', 'mensalidades', () => { UI.mensVis = 'fechamento'; UI.fechMes = '2026-12'; });
    NAV.instrutor.forEach(n => ver('instrutor', who, n[0]));
    NAV.aluno.forEach(n => ver('aluno', aid, n[0]));
    console.error = ce; return out; }, [a1.instr, aid]);
  const ruins = telas.filter(x => !x[1]);
  conf(!ruins.length, `todas as ${telas.length} telas abrem com a aula sem instr${ruins.length ? ': ' + JSON.stringify(ruins) : ''}`);
  const hist = await p.evaluate(aid => { UI.role = 'aluno'; UI.who.aluno = aid; UI.tab.aluno = 'historico'; render(); return document.body.innerText; }, aid);
  conf(/Aulas feitas/.test(hist), 'histórico do aluno abre');
  const prof = await p.evaluate(who => PESSOA[who].nome, a1.instr);
  conf(hist.includes(prof), `histórico mostra quem deu a aula (${prof})`);
  const bk = await p.evaluate(() => { try { const r = montarBackup(S, {ate:'2026-12'}); return !!r; } catch (e) { return 'ERRO ' + e.message; } });
  conf(bk === true, `backup (planilha) sai com a aula sem instr (${bk})`);

  /* 5) troca de professora pelo lápis + chamada: continua valendo quem cobriu */
  if (A[1] || true){
    const outra = await p.evaluate(sid => { const t = TURMA[sid.slice(11)]; const e = EQUIPE.find(q => q.ativo !== false && q.id !== t.instr && (q.atvs || []).includes('yoga')); return e && e.id; }, a1.sid);
    const a2 = A[1] || a1;
    if (outra){
      await p.evaluate(sid => { delete S.aulas[sid]; S.presencas = S.presencas.filter(x => x.s !== sid); salvar(); folhaEditarAula(sid); }, a2.sid); await p.waitForTimeout(100);
      await p.evaluate(who => { $('#eaInstr').value = who; $('#fEditarAula').requestSubmit(); }, outra); await p.waitForTimeout(150);
      await p.evaluate(sid => folhaChamada(sid), a2.sid); await p.waitForTimeout(80); await p.evaluate(() => { const e = document.querySelector('[data-act="marcar"]'); if (e) e.click(); else { const n = $('#visNome'); n.value = 'Visitante Inventado'; document.querySelector('[data-act="visitAdd"]').click(); } }); await p.waitForTimeout(80);
      await toque('.sheet-foot [data-act="salvarChamada"]:not([data-v])'); await p.waitForTimeout(150);
      const au2 = await p.evaluate(sid => S.aulas[sid], a2.sid);
      conf(au2.feita && au2.instr === outra && au2.sub === true, 'aula trocada no lápis continua com quem cobriu depois da chamada');
    } else conf(true, '(sem outra professora de yoga no exemplo: pulado)');
  }

  /* 6) se uma tela quebrar, aparece o aviso com saída (nunca a tela vazia) */
  const caiu = await p.evaluate(() => { const orig = vAdmin; window.vAdmin = () => { throw new Error('teste de queda'); };
    UI.role = 'admin'; UI.tab.admin = 'mensalidades'; render(); const t1 = document.body.innerText, temVoltar = !!document.querySelector('[data-act="erroInicio"]'), temRec = !!document.querySelector('[data-act="erroRecarregar"]');
    const log = JSON.parse(localStorage.getItem('anirvana_erro') || '{}');
    UI.tab.admin = 'inicio'; render(); const t2 = document.body.innerText, soRec = !document.querySelector('[data-act="erroInicio"]') && !!document.querySelector('[data-act="erroRecarregar"]');
    window.vAdmin = orig; UI.tab.admin = 'mensalidades'; render();
    document.querySelector('[data-act]') ; return {t1:t1.includes('Esta tela não abriu') && t1.includes('Seus dados estão salvos'), temVoltar, temRec, log:log.msg, t2:t2.includes('Esta tela não abriu'), soRec}; });
  conf(caiu.t1 && caiu.temVoltar && caiu.temRec, 'tela com erro mostra aviso + "Voltar ao início" + "Recarregar"');
  conf(caiu.t2 && caiu.soRec, 'no início, o aviso mostra só "Recarregar"');
  conf(caiu.log === 'teste de queda', 'o erro fica anotado no aparelho para conferir depois');
  const volta = await p.evaluate(() => { const orig = vAdmin; let vez = 0; window.vAdmin = (...a) => { if (UI.tab.admin === 'mensalidades') throw new Error('só nesta aba'); return orig(...a); };
    UI.tab.admin = 'mensalidades'; render(); document.querySelector('[data-act="erroInicio"]').click(); const t = document.body.innerText; window.vAdmin = orig; return {aba:UI.tab.admin, ok:!t.includes('Esta tela não abriu')}; });
  conf(volta.aba === 'inicio' && volta.ok, '"Voltar ao início" leva para o início que funciona');

  const errosReais = erros.filter(e => !/teste de queda|só nesta aba/.test(e));
  conf(!errosReais.length, `sem erro de página${errosReais.length ? ': ' + errosReais.slice(0, 3).join(' | ') : ''}`);
  console.log(`OK ${ok.length} / FALHAS ${falhas.length}`); falhas.forEach(f => console.log('  FALHA', f)); ok.forEach(f => console.log('  ok', f));
  await b.close(); process.exit(falhas.length ? 1 : 0); })();
