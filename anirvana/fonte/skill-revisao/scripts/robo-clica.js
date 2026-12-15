// Robô que clica em tudo: cada papel, cada aba, cada botão (e os botões das folhas que abrem, um nível),
// e envia cada formulário de folha. Volta o estado ao original antes de cada clique. Dados de demonstração/inventados.
// uso: node robo-clica.js [arquivo.html]   ·   SO=aluno node robo-clica.js (só um papel)   ·   APP=/caminho node robo-clica.js
const { chromium } = require('playwright');
const URL = 'file://' + (process.argv[2] || (process.env.APP || '/home/user/anirvana-app') + '/dist/anirvana/index.html');
const PULA = ['sair','sairAparelho','driveSair','reset','entrar','entrarAluno','conferirCodigo','apagarAluno','confirmarApagarAluno','excluirAtividade','excluirEvento','confirmarExcluirEvento','excluirInstrutor',
  'novoCodigo','trocarPinAdm','verPinAdm','verCodigo','instalarAgora','instalarApp','ativarAvisos','baixarApp','baixarAdiar','instalouDemo','baixarBackup','baixarArte','imprimir','print'];
const SESS = {
  admin:{token:'x', papel:'dono', quem:'dessa', nome:'Andressa'},
  instrutor:{token:'x', papel:'instrutor', quem:'kamala', nome:'Kamala', v:1},
};
(async () => {
  const b = await chromium.launch(), rel = [];
  for (const [papel, sessao0] of Object.entries(process.env.SO ? {[process.env.SO]:SESS[process.env.SO] || null} : {...SESS, aluno:null})) {
    for (const largura of [390, 1280]) {
      const c = await b.newContext({viewport:{width:largura, height:844}, timezoneId:'America/Sao_Paulo', acceptDownloads:false}); await c.route('**/*supabase.co/**', r => r.abort());
      const p = await c.newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) erros.push('console: ' + m.text().slice(0, 160)); });
      await p.clock.install({time:new Date('2026-12-15T10:30:00-03:00')});
      await p.goto(URL);
      let sessao = sessao0;
      /* o app valendo começa vazio: põe os dados de demonstração (inventados) para ter listas cheias */
      await p.evaluate(s => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, SESS.admin); await p.reload(); await p.waitForTimeout(400);
      await p.evaluate(() => { const sx = semear(); S = sx; religar(); salvar(); });
      if (papel === 'aluno') sessao = await p.evaluate(() => { const a = S.alunos.find(a => a.status !== 'inativo' && a.mats.some(m => m.status === 'ativo')); return {token:'x', papel:'aluno', quem:a.id, alunos:[{id:a.id, nome:a.nome}]}; });
      await p.evaluate(s => { localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); }, sessao);
      await p.reload(); await p.waitForTimeout(500);
      const res = await p.evaluate(async ([papel, PULA, largura]) => {
        const espera = ms => new Promise(r => setTimeout(r, ms));
        window.open = () => null; window.print = () => {}; window.confirm = () => true; window.alert = () => {}; window.prompt = () => '';
        try { navigator.share = async () => {}; navigator.canShare = () => false; } catch(e){}
        HTMLAnchorElement.prototype.click = function(){};   /* downloads e links de fora não saem */
        let rotulo = ''; const errosPorClique = [];
        window.addEventListener('error', e => errosPorClique.push(`${rotulo} → ${e.message}`));
        window.addEventListener('unhandledrejection', e => errosPorClique.push(`${rotulo} → (promessa) ${e.reason && e.reason.message || e.reason}`));
        const role = UI.role, abas = NAV[role].map(x => x[0]);
        const snapS = JSON.stringify(S); let snapUI; try { snapUI = JSON.stringify(UI); } catch(e){ snapUI = null; }
        const restaura = aba => { try { fecharFolha(); } catch(e){} S = JSON.parse(snapS); if (snapUI){ const u = JSON.parse(snapUI); Object.keys(u).forEach(k => { UI[k] = u[k]; }); } religar(); UI.role = role; UI.tab[role] = aba; render(); };
        const visivel = el => el.offsetParent !== null || el.closest('.sheet.on');
        const assin = el => [el.dataset.act, el.dataset.v || '', el.dataset.x || '', el.dataset.grp || ''].join('|');
        const candidatos = raiz => { const vistos = {}, out = []; for (const el of raiz.querySelectorAll('[data-act]')) { if (!visivel(el) || el.disabled || PULA.includes(el.dataset.act)) continue; const a = el.dataset.act; vistos[a] = (vistos[a] || 0) + 1; if (vistos[a] > 3) continue; const s = assin(el); if (!out.includes(s)) out.push(s); } return out; };
        const acha = (raiz, s) => [...raiz.querySelectorAll('[data-act]')].find(el => assin(el) === s && !el.disabled);
        const rel = {abas:{}, cliques:0, folhas:0, forms:0, largo:[]};
        for (const aba of abas) {
          restaura(aba); await espera(30);
          if (document.documentElement.scrollWidth > innerWidth + 1) rel.largo.push(aba);
          const lista = candidatos(document);
          rel.abas[aba] = lista.length;
          for (const s of lista) {
            restaura(aba); const el = acha(document, s); if (!el) continue;
            rotulo = `${papel}/${aba}/${s}`; el.click(); rel.cliques++; await espera(40);
            const folha = document.querySelector('#sheet.on');
            if (!folha) continue;
            if (document.documentElement.scrollWidth > innerWidth + 1) rel.largo.push(rotulo + ' (folha)');
            rel.folhas++;
            const dentro = candidatos(folha).filter(x => !/^fechar\|/.test(x));
            for (const s2 of dentro) {
              restaura(aba); const el1 = acha(document, s); if (!el1) continue; el1.click(); await espera(30);
              const f2 = document.querySelector('#sheet.on'); if (!f2) continue; const el2 = acha(f2, s2); if (!el2) continue;
              rotulo = `${papel}/${aba}/${s} » ${s2}`; el2.click(); rel.cliques++; await espera(40);
            }
            const forms = [...folha.querySelectorAll('form')].map(f => f.id).filter(Boolean);
            for (const fid of forms) {
              restaura(aba); const el1 = acha(document, s); if (!el1) continue; el1.click(); await espera(30);
              const f = document.getElementById(fid); if (!f) continue;
              rotulo = `${papel}/${aba}/${s} » enviar #${fid}`; try { f.requestSubmit(); } catch(e){ errosPorClique.push(rotulo + ' → ' + e.message); } rel.forms++; await espera(40);
            }
          }
        }
        restaura(abas[0]);
        return {...rel, errosPorClique};
      }, [papel, PULA, largura]);
      rel.push({papel, largura, ...res, erros});
      console.log(`${papel} ${largura}px: ${res.cliques} cliques, ${res.folhas} folhas, ${res.forms} formulários · abas ${JSON.stringify(res.abas)} · erros ${res.errosPorClique.length + erros.length}${res.largo.length ? ' · LARGO: ' + res.largo.join(', ') : ''}`);
      [...new Set([...res.errosPorClique, ...erros])].slice(0, 25).forEach(e => console.log('   ✗ ' + e.slice(0, 260)));
      await c.close();
    }
  }
  await b.close();
  const tot = rel.reduce((s, r) => s + r.errosPorClique.length + r.erros.length, 0);
  console.log(tot ? `TOTAL: ${tot} erros` : 'TOTAL: nenhum erro');
})();
