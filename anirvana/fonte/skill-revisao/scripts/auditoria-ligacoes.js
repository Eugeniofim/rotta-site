// Auditoria estática + runtime das ligações do app: botões (data-act) x ações (ACT), campos (data-act-in), formulários, #ids
// e "botões de mentira" (ação que só mostra um aviso de sucesso e não grava nem manda nada).
// uso: APP=/caminho/do/app node auditoria-ligacoes.js   (padrão: /home/user/anirvana-app; precisa do build feito)
const fs = require('fs'), path = require('path');
const APP = process.env.APP || '/home/user/anirvana-app';
const { chromium } = require('playwright');
const SRC = path.join(APP, 'src');
const arquivos = fs.readdirSync(SRC).filter(f => f.endsWith('.js'));
const txt = Object.fromEntries(arquivos.map(f => [f, fs.readFileSync(path.join(SRC, f), 'utf8')]));
const tudo = Object.values(txt).join('\n');

/* lê o valor de um atributo dentro de template string, respeitando ${...} */
function valoresAttr(attr){
  const out = [];   // {arq, lit:[...], dinamico:bool}
  for (const [arq, s] of Object.entries(txt)){
    let i = 0; const pat = attr + '="';
    while ((i = s.indexOf(pat, i)) !== -1){
      let j = i + pat.length, dep = 0, buf = '';
      while (j < s.length){
        if (s[j] === '$' && s[j + 1] === '{'){ dep++; buf += '${'; j += 2; continue; }
        if (dep && s[j] === '}'){ dep--; buf += '}'; j++; continue; }
        if (!dep && s[j] === '"') break;
        buf += s[j]; j++;
      }
      if (!buf.includes('${')) out.push({arq, lit:[buf], din:false, raw:buf});
      else { const lits = [...buf.matchAll(/'([A-Za-z][A-Za-z0-9_]*)'/g)].map(m => m[1]); out.push({arq, lit:lits, din:true, raw:buf}); }
      i = j;
    }
  }
  return out;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('file://' + path.join(APP, 'dist/anirvana-demo/index.html')); await p.waitForTimeout(500);
  const ACT = await p.evaluate(() => Object.keys(ACT));
  await b.close();
  const act = new Set(ACT);

  /* 1) botões */
  const acts = valoresAttr('data-act');
  const faltam = {}, usados = new Set();
  for (const a of acts){ for (const n of a.lit){ usados.add(n); if (!act.has(n)) (faltam[n] = faltam[n] || new Set()).add(a.arq); } if (a.din && !a.lit.length) console.log('data-act dinâmico sem literal:', a.arq, a.raw.slice(0, 80)); }
  /* ações chamadas por código (ACT.x( / ACT[x]) também contam como usadas */
  for (const m of tudo.matchAll(/ACT\.([A-Za-z0-9_]+)/g)) usados.add(m[1]);
  for (const m of tudo.matchAll(/\[data-act="?([A-Za-z0-9_]+)/g)) usados.add(m[1]);
  for (const m of tudo.matchAll(/act:\s*'([A-Za-z0-9_]+)'/g)) usados.add(m[1]);
  console.log('\n== BOTÕES SEM AÇÃO (data-act sem ACT) ==');
  Object.entries(faltam).filter(([n]) => !['fechar'].includes(n) || !act.has(n)).forEach(([n, a]) => console.log(' ', n, '←', [...a].join(', ')));
  console.log('\n== AÇÕES QUE NENHUM BOTÃO CHAMA (pode ser normal) ==');
  console.log(' ', ACT.filter(n => !usados.has(n)).join(', '));

  /* 2) campos data-act-in */
  const ins = valoresAttr('data-act-in').flatMap(a => a.lit);
  const tratados = new Set([...txt['main.js'].matchAll(/k === '([A-Za-z0-9_]+)'/g)].map(m => m[1]));
  console.log('\n== CAMPOS (data-act-in) SEM TRATAMENTO ==');
  console.log(' ', [...new Set(ins)].filter(n => !tratados.has(n)).join(', ') || 'nenhum');

  /* 3) formulários */
  const forms = [...tudo.matchAll(/<form[^>]*\bid="([A-Za-z0-9_]+)"/g)].map(m => m[1]);
  const subm = new Set([...txt['main.js'].matchAll(/f\.id === '([A-Za-z0-9_]+)'/g)].map(m => m[1]));
  for (const m of tudo.matchAll(/getElementById\('([A-Za-z0-9_]+)'\)\.addEventListener\('submit'/g)) subm.add(m[1]);
  for (const m of tudo.matchAll(/\$\('#([A-Za-z0-9_]+)'\)\??\.(addEventListener\('submit'|onsubmit)/g)) subm.add(m[1]);
  console.log('\n== FORMULÁRIOS SEM QUEM SALVE ==');
  const fSem = [...new Set(forms)].filter(f => !subm.has(f));
  for (const f of fSem){ const temBtnSubmit = new RegExp(`id="${f}"[\\s\\S]{0,4000}?type="submit"`).test(tudo); console.log(' ', f, temBtnSubmit ? '(tem botão submit!)' : '(sem botão submit: salva por botão de ação)'); }
  if (!fSem.length) console.log('  nenhum');

  /* 4) #ids usados que não existem em nenhum lugar */
  const def = new Set([...tudo.matchAll(/\bid="([A-Za-z0-9_-]+)"/g)].map(m => m[1]));
  const defPref = [...tudo.matchAll(/\bid="([A-Za-z0-9_-]+)\$\{/g)].map(m => m[1]);
  const html = fs.readFileSync(path.join(APP, 'dist/anirvana/index.html'), 'utf8');
  for (const m of html.matchAll(/\bid="([A-Za-z0-9_-]+)"/g)) def.add(m[1]);
  const usa = {};
  for (const [arq, s] of Object.entries(txt)) for (const m of s.matchAll(/\$\$?\('#([A-Za-z0-9_-]+)/g)) (usa[m[1]] = usa[m[1]] || new Set()).add(arq);
  for (const [arq, s] of Object.entries(txt)) for (const m of s.matchAll(/getElementById\('([A-Za-z0-9_-]+)'\)/g)) (usa[m[1]] = usa[m[1]] || new Set()).add(arq);
  console.log('\n== #IDS PROCURADOS QUE NÃO EXISTEM ==');
  const semId = Object.entries(usa).filter(([id]) => !def.has(id) && !defPref.some(p => id.startsWith(p)));
  semId.forEach(([id, a]) => console.log(' ', id, '←', [...a].join(', ')));
  if (!semId.length) console.log('  nenhum');

  /* 5) data-grp de opt sem input hidden */
  const grps = new Set(valoresAttr('data-grp').flatMap(a => a.din ? [] : a.lit));
  console.log('\n== GRUPOS DE OPÇÃO (data-grp) SEM CAMPO ESCONDIDO ==');
  const semH = [...grps].filter(g => !def.has(g) && !defPref.some(p => g.startsWith(p)));
  console.log(' ', semH.join(', ') || 'nenhum');

  /* 6) botões de mentira: ação que só chama avisar(...) (sem salvar, sem abrir folha, sem mandar nada) ou que fala em protótipo/demonstração */
  console.log('\n== POSSÍVEIS BOTÕES DE MENTIRA (conferir um por um) ==');
  let nMentira = 0;
  for (const [arq, s] of Object.entries(txt)) for (const m of s.matchAll(/^\s*([A-Za-z0-9_]+):\s*\(([^)]*)\)\s*=>\s*(.+)$/gm)) {
    const corpo = m[3];
    const soAviso = /^\{?\s*(fecharFolha\(\);\s*)?avisar\(/.test(corpo) && !/salvar\(|folha|abrir|fetch|window\.open|location|S\.[A-Za-z]+\s*=|push\(|ir\(|render/.test(corpo);
    const fala = /protótipo|demonstração|ainda não está ligado/i.test(corpo);
    if (soAviso || fala){ nMentira++; console.log(`  ${m[1]} (${arq})${fala ? ' · fala em protótipo/demonstração' : ' · só mostra aviso'}`); }
  }
  if (!nMentira) console.log('  nenhum');
  console.log('\nerros ao carregar:', erros.length ? erros.join(' | ') : 'nenhum', `· ${ACT.length} ações, ${usados.size} nomes usados`);
})();
