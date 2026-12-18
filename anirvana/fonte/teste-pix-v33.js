// v33: QR do Pix de verdade (lido por um leitor de QR), chave no formato do Banco Central. Dados INVENTADOS.
const { chromium } = require('playwright');
const ok = [], falhas = [], erros = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const URL = 'file:///home/user/anirvana-app/dist/anirvana/index.html';
const JSQR = require.resolve('jsqr/dist/jsQR.js');   /* npm install jsqr@1.4.0 */
const DESSA = {token:'x', papel:'dono', quem:'dessa', nome:'Andressa'};
const ALUNA = {token:'x', papel:'aluno', quem:'aP01', alunos:[{id:'aP01', nome:'Aluna Pix Inventada'}]};
(async () => { const b = await chromium.launch();
  const abrir = async (sessao, guardado) => {
    const c = await b.newContext({viewport:{width:390, height:844}, timezoneId:'America/Sao_Paulo'}); await c.route('**/*supabase.co/**', r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.clock.install({time:new Date('2026-12-18T10:00:00-03:00')});
    await p.goto(URL); await p.evaluate(([s, g]) => { localStorage.clear(); localStorage.setItem('anirvana_sessao', JSON.stringify(s)); localStorage.setItem('anirvana_emdia', 'true'); if (g) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, [sessao, guardado]);
    await p.reload(); await p.waitForTimeout(400); await p.addScriptTag({path:JSQR});
    return {c, p};
  };
  /* lê o QR que está na tela: desenha o SVG num canvas e passa no leitor */
  const lerQR = (p, sel) => p.evaluate(async sel => {
    const svg = document.querySelector(sel); if (!svg) return null;
    const s = new XMLSerializer().serializeToString(svg), img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await img.decode();
    const cv = document.createElement('canvas'); cv.width = cv.height = 420; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 420, 420); g.drawImage(img, 0, 0, 420, 420);
    const r = jsQR(g.getImageData(0, 0, 420, 420).data, 420, 420); return r ? r.data : '';
  }, sel);
  const lerTexto = (p, txt) => p.evaluate(async t => { const d = document.createElement('div'); d.id = 'qrT'; d.innerHTML = qrSVG(t); document.body.appendChild(d); return true; }, txt).then(() => lerQR(p, '#qrT svg')).then(async r => { await p.evaluate(() => document.querySelector('#qrT').remove()); return r; });
  const folha = p => p.evaluate(() => $('#sheet').classList.contains('on') ? $('#sheet').innerText : '');
  const crcOk = cod => cod && cod.slice(-4) === (t => { let c = 0xFFFF; for (let i = 0; i < t.length; i++){ c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); })(cod.slice(0, -4));

  /* 1) Dessa: aluna inventada, evento pago, e a chave Pix no campo das regras */
  let {c, p} = await abrir(DESSA);
  await p.evaluate(() => {
    const t = TURMAS.find(t => t.atv === 'yoga' && !t.periodo && !t.aluno);
    S.alunos.push({id:'aP01', nome:'Aluna Pix Inventada', desde:'2026-10-01', status:'ativo', tel:'(41) 90000-0002', mats:[{id:'aP01-0', atv:'yoga', plano:'2x', turmas:[t.id], venc:20, status:'ativo', metodo:'pix'}]});
    S.eventos = [{id:'evP1', nome:'Vivência Inventada', data:'2026-12-27', h:'09:00', valor:50, vagas:20, desc:'', icon:'sparkles', alvo:'todos', criado:'2026-12-18', divulgado:'2026-12-18', inscritos:[], externos:0}];
    S.config = {...(S.config || {}), chavePix:''}; salvar(); reRender();
  });
  /* sem chave: nada de QR falso */
  await p.evaluate(() => { UI.who.aluno = 'aP01'; }); 
  const semChave = await p.evaluate(() => blocoPix(100, 'x'));
  conf(/Pix ainda não cadastrado/.test(semChave) && !/class="qr"/.test(semChave), 'sem chave: aviso claro, sem QR de enfeite');
  /* campo da chave nas regras */
  await p.evaluate(() => { const n = NAV.admin.find(x => /mens/i.test(x[0])); ir('admin', n[0]); UI.mensVis = 'regras'; reRender(); }); await p.waitForTimeout(200);
  conf(!!(await p.$('#cfgPix')), 'campo da chave Pix aparece em Mensalidades → Regras');
  await p.fill('#cfgPix', '41 900000003'); await p.waitForTimeout(50);
  let tipo = await p.textContent('#cfgPixTipo');
  conf(/Celular \+55 \(41\) 90000-0003/.test(tipo), 'celular sem +55 é entendido como celular +55 (mostra na hora): ' + tipo.trim());
  await p.fill('#cfgPix', 'abc'); await p.waitForTimeout(50);
  conf(/Não reconheci/.test(await p.textContent('#cfgPixTipo')), 'chave que não existe aparece em vermelho');
  await p.fill('#cfgPix', '(41) 90000-0003'); await p.dispatchEvent('#cfgPix', 'change'); await p.waitForTimeout(100);
  conf(await p.evaluate(() => S.config.chavePix === '(41) 90000-0003'), 'chave salva como a Dessa escreveu');
  conf(/Chave Pix salva · Celular \+55/.test(await p.evaluate(() => document.body.innerText)), 'aviso confirma como a chave foi entendida');
  /* cartazes: QR com o link de verdade */
  const qInsc = await lerTexto(p, 'https://rottaguide.com/anirvana#inscricao');
  conf(qInsc === 'https://rottaguide.com/anirvana#inscricao', 'QR da inscrição abre o link da inscrição');
  const qApp = await lerTexto(p, await p.evaluate(() => LINK_APP));
  conf(qApp === 'https://rottaguide.com/anirvana/', 'QR do cartaz abre o app');
  const guard = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k !== 'anirvana_sessao' && !k.startsWith('anirvana_sino_') && k !== 'anirvana_fila' && k !== 'anirvana_sombra') o[k] = localStorage.getItem(k); } return o; });
  await c.close();

  /* 2) aluna: pagar a mensalidade com o QR */
  ({c, p} = await abrir(ALUNA, guard));
  await p.evaluate(() => folhaPagar('aP01-0', 'pix')); await p.waitForTimeout(200);
  const cod = await p.inputValue('#pixCod'), lido = await lerQR(p, '#sheet .qr svg'), valor = await p.evaluate(() => valorMat(S, alunoPor(S, 'aP01').mats[0]));
  conf(lido === cod, 'o QR da mensalidade é lido e traz o mesmo código do copia e cola');
  conf(cod.includes('0114+5541900000003'), 'chave vai no padrão do Banco Central (+55...)');
  conf(cod.includes('54' + String(valor.toFixed(2).length).padStart(2, '0') + valor.toFixed(2)), `valor certo no Pix (${valor.toFixed(2)})`);
  conf(crcOk(cod), 'CRC do Pix confere');
  conf(/ESPACO ANIRVANA/.test(cod), 'nome do recebedor no Pix');
  conf(/Ler QR code/.test(await folha(p)), 'instrução de como ler no app do banco');
  await p.evaluate(() => fecharFolha());
  /* evento pago */
  await p.evaluate(() => folhaReservaEv('evP1')); await p.waitForTimeout(200);
  const codE = await p.inputValue('#pixCod'), lidoE = await lerQR(p, '#sheet .qr svg');
  conf(lidoE === codE && codE.includes('540550.00') && crcOk(codE), 'reserva de evento: QR de verdade com o valor do evento');
  conf(!/QR de exemplo/.test(await folha(p)), 'reserva de evento sem "QR de exemplo"');
  await c.close();

  /* 3) outras chaves */
  ({c, p} = await abrir(DESSA));
  const chaves = await p.evaluate(() => ['000.000.001-91', 'Exemplo@Inventado.com', '00.000.000/0001-91', '123e4567-e12b-12d1-a456-426655440000'].map(k => (pixChave(k) || {}).valor));
  conf(JSON.stringify(chaves) === JSON.stringify(['00000000191', 'exemplo@inventado.com', '00000000000191', '123e4567-e12b-12d1-a456-426655440000']), 'CPF, e-mail, CNPJ e chave aleatória no formato certo');
  await c.close();
  await b.close();
  ok.forEach(t => console.log('ok  ', t)); falhas.forEach(t => console.log('FALHA', t)); erros.forEach(t => console.log('ERRO', t));
  console.log(`\n${ok.length} ok · ${falhas.length} falhas · ${erros.length} erros`);
})();
