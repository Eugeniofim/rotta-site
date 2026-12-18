/* ---------- v33: QR code de verdade + chave Pix no formato do Banco Central ---------- */
/* QR code (ISO 18004): modo byte, correção M, versão escolhida pelo tamanho do texto */
function qrMatriz(texto){
  const dados = Array.from(new TextEncoder().encode(String(texto)));
  const ECC = [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  const BLC = [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  const bruto = v => { let r = (16 * v + 128) * v + 64; if (v >= 2){ const na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if (v >= 7) r -= 36; } return r; };
  const cwDados = v => Math.floor(bruto(v) / 8) - ECC[v] * BLC[v];
  let ver = 1;
  while (4 + (ver < 10 ? 8 : 16) + dados.length * 8 > cwDados(ver) * 8){ if (++ver > 40) throw new Error('texto grande demais para QR'); }
  /* bits: modo byte (0100), tamanho, dados, terminador, enchimento */
  const bits = [], por = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  por(4, 4); por(dados.length, ver < 10 ? 8 : 16); dados.forEach(b => por(b, 8));
  const cap = cwDados(ver) * 8;
  por(0, Math.min(4, cap - bits.length)); por(0, (8 - bits.length % 8) % 8);
  for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) por(p, 8);
  const cws = []; for (let i = 0; i < bits.length; i += 8){ let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cws.push(b); }
  /* Reed-Solomon em GF(256), polinômio 0x11D */
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const grau = ECC[ver], div = new Array(grau).fill(0); div[grau - 1] = 1;
  for (let i = 0, raiz = 1; i < grau; i++){ for (let j = 0; j < grau; j++){ div[j] = mul(div[j], raiz); if (j + 1 < grau) div[j] ^= div[j + 1]; } raiz = mul(raiz, 2); }
  const resto = d => { const r = new Array(grau).fill(0); d.forEach(b => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); return r; };
  const nb = BLC[ver], tot = Math.floor(bruto(ver) / 8), curtos = nb - tot % nb, tamCurto = Math.floor(tot / nb), blocos = [];
  for (let i = 0, k = 0; i < nb; i++){ const d = cws.slice(k, k + tamCurto - grau + (i < curtos ? 0 : 1)); k += d.length; const e = resto(d); if (i < curtos) d.push(0); blocos.push(d.concat(e)); }
  const fim = [];
  for (let i = 0; i < blocos[0].length; i++) blocos.forEach((b, j) => { if (i !== tamCurto - grau || j >= curtos) fim.push(b[i]); });
  /* desenho: padrões fixos, dados e máscara */
  const n = ver * 4 + 17, M = [...Array(n)].map(() => new Array(n).fill(false)), F = [...Array(n)].map(() => new Array(n).fill(false));
  const pf = (x, y, v) => { M[y][x] = v; F[y][x] = true; };
  for (let i = 0; i < n; i++){ pf(6, i, i % 2 === 0); pf(i, 6, i % 2 === 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++){ const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) pf(x, y, d !== 2 && d !== 4); } });
  const al = [];
  if (ver > 1){ const na = Math.floor(ver / 7) + 2, passo = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2; for (let p = n - 7; al.length < na - 1; p -= passo) al.unshift(p); al.unshift(6); }
  al.forEach((y, i) => al.forEach((x, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pf(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const formato = mask => { const d = mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;   /* correção M = 00 */
    for (let i = 0; i <= 5; i++) pf(8, i, g(i)); pf(8, 7, g(6)); pf(8, 8, g(7)); pf(7, 8, g(8)); for (let i = 9; i < 15; i++) pf(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) pf(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) pf(8, n - 15 + i, g(i)); pf(8, n - 8, true); };
  formato(0);
  if (ver >= 7){ let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (ver << 12) | r; for (let i = 0; i < 18; i++){ const c = ((b >>> i) & 1) === 1, a = n - 11 + i % 3, k = Math.floor(i / 3); pf(a, k, c); pf(k, a, c); } }
  let bi = 0;
  for (let dir = n - 1; dir >= 1; dir -= 2){ if (dir === 6) dir = 5;
    for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++){ const x = dir - j, sobe = ((dir + 1) & 2) === 0, y = sobe ? n - 1 - v : v;
      if (!F[y][x] && bi < fim.length * 8){ M[y][x] = ((fim[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; } } }
  const inv = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const mascarar = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && inv[k](x, y)) M[y][x] = !M[y][x]; };
  const penal = () => { let p = 0, esc = 0;
    const linha = get => { for (let a = 0; a < n; a++){ let run = 1; for (let b = 1; b <= n; b++){ if (b < n && get(a, b) === get(a, b - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; } }
      for (let b = 0; b + 10 < n; b++){ const s = [...Array(11)].map((_, i) => get(a, b + i) ? 1 : 0).join(''); if (s === '10111010000' || s === '00001011101') p += 40; } } };
    linha((a, b) => M[a][b]); linha((a, b) => M[b][a]);
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++){ const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
    M.forEach(l => l.forEach(c => { if (c) esc++; })); p += Math.floor(Math.abs(esc * 20 - n * n * 10) / (n * n)) * 10; return p; };
  let melhor = 0, menor = Infinity;
  for (let k = 0; k < 8; k++){ mascarar(k); formato(k); const p = penal(); if (p < menor){ menor = p; melhor = k; } mascarar(k); }
  mascarar(melhor); formato(melhor);
  return {n, m:M};
}
/* SVG com borda branca de 4 módulos (a câmera precisa dessa margem) */
function qrSVG(texto, rotulo = 'QR code'){
  const {n, m} = qrMatriz(texto); let d = '';
  m.forEach((l, y) => { let x = 0; while (x < n){ if (!l[x]){ x++; continue; } let w = 0; while (x + w < n && l[x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } });
  return `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="${escapeH(rotulo)}"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path fill="#1F1B45" d="${d}"/></svg>`;
}

/* chave Pix: o BR Code exige celular com +55, CPF e CNPJ só com números e e-mail em minúsculas */
function cpfValido(d){
  if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
  const dv = t => { let s = 0; for (let i = 0; i < t; i++) s += +d[i] * (t + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
}
function pixChave(bruta){
  const k = String(bruta || '').trim(); if (!k) return null;
  const dig = k.replace(/\D/g, ''), cel = v => ({tipo:'celular', valor:'+' + v, mostra:`Celular +55 (${v.slice(2, 4)}) ${v.slice(4, -4)}-${v.slice(-4)}`});
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return {tipo:'aleatoria', valor:k.toLowerCase(), mostra:'Chave aleatória'};
  if (k.includes('@')){ const e = k.toLowerCase().replace(/\s/g, ''); return /^[^@]+@[^@]+\.[^@]+$/.test(e) ? {tipo:'email', valor:e, mostra:'E-mail ' + e} : null; }
  if (/[a-z]/i.test(k)) return null;
  const DDD = '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
  const pareceCel = d => DDD.includes(d.slice(0, 2)) && d[2] === '9';
  if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(k) || (/^\d{11}$/.test(k) && cpfValido(k) && !pareceCel(k))) return cpfValido(dig) ? {tipo:'cpf', valor:dig, mostra:`CPF ${dig.slice(0, 3)}.${dig.slice(3, 6)}.${dig.slice(6, 9)}-${dig.slice(9)}`} : null;
  if (dig.length === 14 && !k.startsWith('+')) return {tipo:'cnpj', valor:dig, mostra:`CNPJ ${dig.slice(0, 2)}.${dig.slice(2, 5)}.${dig.slice(5, 8)}/${dig.slice(8, 12)}-${dig.slice(12)}`};
  if ((dig.length === 12 || dig.length === 13) && dig.startsWith('55')) return cel(dig);
  if (dig.length === 10 || dig.length === 11) return cel('55' + dig);
  return null;
}
/* Pix copia e cola (BR Code do Banco Central, com o CRC no fim) */
function crc16(t){ let c = 0xFFFF; for (let i = 0; i < t.length; i++){ c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function pixCopiaECola(chave, valor, txid){
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const semAc = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '').toUpperCase();
  const ch = (pixChave(chave) || {}).valor || String(chave || '').trim();
  const corpo = f('00','01') + f('26', f('00','br.gov.bcb.pix') + f('01', ch)) + f('52','0000') + f('53','986') + (valor > 0 ? f('54', (+valor).toFixed(2)) : '') + f('58','BR') + f('59', semAc('Espaco Anirvana').slice(0, 25)) + f('60', semAc('Pontal do Parana').slice(0, 15)) + f('62', f('05', String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
  return corpo + crc16(corpo);
}
/* bloco pronto: QR + copia e cola, ou o aviso de que falta a chave */
function blocoPix(valor, txid){
  let ch = pixChave((S.config || {}).chavePix), demo = false;
  /* demonstração sem chave: chave aleatória "zerada", que não existe em banco nenhum */
  if (!ch && !VALENDO){ ch = {valor:'00000000-0000-0000-0000-000000000000'}; demo = true; }
  if (!ch) return `<div class="li" style="padding:12px;border-radius:14px;background:var(--warn-bg, var(--surface-2));border:1px solid var(--line)"><span class="ico-b">${ic('circle-alert')}</span><div class="main-c"><span class="t">Pix ainda não cadastrado</span><span class="s">${UI.role === 'admin' ? 'Ponha a chave Pix do Espaço em Mensalidades → Regras.' : 'Pague direto com a administração do Espaço.'}</span></div></div>`;
  const codigo = pixCopiaECola(ch.valor, valor, txid);
  return `<div class="qr">${qrSVG(codigo, 'QR code do Pix')}</div><p class="tiny muted" style="text-align:center">${demo ? '<b>Demonstração:</b> este Pix é de exemplo, com uma chave que não existe. ' : ''}Abra o app do banco, escolha <b>Pix → Ler QR code</b> e aponte a câmera. Ou copie o código abaixo.</p>
    <div class="field"><label>Pix copia e cola · ${brl(valor)}</label><div class="row"><input class="inp num" readonly value="${codigo}" id="pixCod" style="font-size:16px;text-overflow:ellipsis"><button class="btn sec" data-act="copiar" data-v="${codigo}">${ic('copy','sm')}Copiar</button></div></div>`;
}
/* texto embaixo do campo da chave: como o app entendeu */
function pixTipoTxt(bruta){
  if (!String(bruta || '').trim()) return 'Com a chave, o app monta o QR code e o Pix copia e cola com o valor certo de cada aluno.';
  const ch = pixChave(bruta);
  return ch ? `${ic('check','sm')} O app vai usar: <b>${escapeH(ch.mostra)}</b>${ch.tipo === 'celular' ? '. Se for CPF, escreva com os pontos (000.000.000-00).' : ''}` : `${ic('circle-alert','sm')} <b style="color:var(--bad)">Não reconheci essa chave.</b> Use CPF, CNPJ, celular com DDD, e-mail ou a chave aleatória do banco.`;
}
