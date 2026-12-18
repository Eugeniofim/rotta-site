// Gera a base do carteiro (grade de fábrica, feriados, atividades, regras de aviso) a partir do próprio app valendo
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(); const c = await b.newContext(); await c.setOffline(true); const p = await c.newPage();
  await p.goto('file:///home/user/anirvana-app/dist/anirvana/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const base = await p.evaluate(() => ({
    turmas: BASE.turmasLista.map(t => ({id:t.id, atv:t.atv, dia:t.dia, h:t.h, instr:t.instr, sala:t.sala, ...(t.nome ? {nome:t.nome} : {}), ...(t.desde ? {desde:t.desde} : {})})),
    feriados: FERIADOS_BASE,
    ativ: Object.fromEntries(Object.entries(BASE.ativ).map(([k, a]) => [k, {nome:a.nome, curto:a.curto}])),
    regras: REGRAS_AVISO.map(r => ({id:r.id, nome:r.nome, ...(r.q ? {q:r.q} : {}), canais:r.canais, modelo:r.modelo, ...(r.pontos ? {pontos:true} : {}), ...(r.aluno ? {aluno:true} : {}), ...(r.fora ? {fora:r.fora} : {})})),
    espaco: {email:ESPACO.email, tel:ESPACO.tel, endereco:ESPACO.endereco, cidade:ESPACO.cidade, whats:ESPACO.whats},
    planosYoga: Object.fromEntries(Object.entries(PLANOS_YOGA).map(([k, x]) => [k, {nome:x.nome, ...(x.plataforma ? {plataforma:x.plataforma} : {})}])),
    app: 'https://rottaguide.com/anirvana/',
  }));
  fs.writeFileSync('/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts', `// GERADO a partir do app (gerar-base.js): grade de fábrica, feriados, atividades e regras de aviso. Não editar à mão.\nexport default ${JSON.stringify(base, null, 1)};\n`);
  console.log('turmas', base.turmas.length, 'regras', base.regras.length, 'feriados', Object.keys(base.feriados).length, 'particulares de exemplo fora:', !base.turmas.some(t => t.id.endsWith('p')));
  await b.close(); })();
