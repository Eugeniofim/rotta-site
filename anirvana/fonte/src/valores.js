/* ---------- v33: mais valores do yoga (pedido da Dessa: férias, visitante, casal) ----------
   Ficam em S.regras.avulsasExtra = [{id, nome, valor, pessoas, de, ate}].
   Aparecem na chamada da yoga (no período, se tiver) para a instrutora escolher quanto o visitante pagou.
   No fechamento, a presença vale a % da equipe sobre o que a pessoa pagou (casal: dividido por 2),
   mas nunca mais que a avulsa normal: v35, nas férias a instrutora segue com 70% de R$ 45 e a sobra fica com o Espaço. */
const valoresExtra = () => (S.regras && S.regras.avulsasExtra) || [];
const valorExtraVale = (v, dia) => (!v.de || dia >= v.de) && (!v.ate || dia <= v.ate);
const valoresDoDia = (atv, dia) => atv === 'yoga' ? valoresExtra().filter(v => valorExtraVale(v, dia)) : [];
const valorExtraTxt = v => `${brl(v.valor)}${v.pessoas > 1 ? ` para ${v.pessoas} pessoas` : ' por pessoa'}`;
const periodoTxt = v => v.de && v.ate ? `de ${dataBR(v.de)} a ${dataBR(v.ate)}` : v.de ? `a partir de ${dataBR(v.de)}` : v.ate ? `até ${dataBR(v.ate)}` : 'o ano todo';
/* valor de uma aula avulsa registrada (presença ou visitante da chamada) */
const valorDaAvulsa = (p, sid) => p && p.valor > 0 ? +p.valor : valorAvulsa(atvDoSid(sid));

/* lista dentro de "Planos de yoga" (Mensalidades → Regras) */
function blocoValoresExtra(){
  const vs = valoresExtra();
  return `<div class="eyebrow" style="margin:16px 0 4px">Mais valores · aula avulsa e visitante</div>
    <p class="small muted" style="margin:0 0 8px">Férias, casal, visitante… A instrutora escolhe o valor na chamada, quando marca quem veio de fora. Ela recebe no máximo a avulsa normal (${brl((S.regras.pct.yoga ?? .7) * S.regras.planos.avulsa)}): o que a pessoa pagar a mais fica com o Espaço.</p>
    <div class="list">${vs.map(v => `<div class="li tap" data-act="valorExtra" data-v="${v.id}" role="button" tabindex="0"><span class="ico-b" style="color:${ATIV.yoga.hex}">${ic('ticket')}</span><div class="main-c"><span class="t">${escapeH(v.nome)}</span><span class="s">${valorExtraTxt(v)} · ${periodoTxt(v)}${v.ate && v.ate < HOJE_ISO ? ' · <b>já passou</b>' : ''}</span></div>${ic('pencil','sm')}</div>`).join('')}</div>
    <button class="btn sec sm" data-act="valorExtra" style="margin-top:8px">${ic('plus','sm')}Incluir valor</button>`;
}
function folhaValorExtra(id){
  const v = valoresExtra().find(x => x.id === id) || {nome:'', valor:'', pessoas:1, de:'', ate:''};
  abrirFolha(`${folhaCab(id ? 'Editar valor' : 'Incluir valor', 'Aula avulsa ou visitante da yoga. Aparece na chamada para a instrutora escolher.')}
  <form class="stack" id="fValorExtra" data-id="${id || ''}">
    <div class="field"><label for="vxNome">Nome</label><input class="inp" id="vxNome" maxlength="40" required value="${escapeH(v.nome)}" placeholder="Ex.: Férias · visitante"></div>
    <div class="grid g2"><div class="field"><label for="vxValor">Valor</label><input class="inp money num" id="vxValor" inputmode="decimal" required value="${v.valor ? (+v.valor).toFixed(2).replace('.', ',') : ''}" placeholder="Ex.: 70,00"></div>
      <div class="field"><label>Vale para</label><div class="optgrid" style="grid-template-columns:repeat(4,1fr)">${[1,2,3,4].map(n => `<button type="button" class="opt ${+v.pessoas === n ? 'on' : ''}" data-act="opt" data-grp="vxPessoas" data-v="${n}">${n === 1 ? '1 pessoa' : n + ' pessoas'}</button>`).join('')}</div><input type="hidden" id="vxPessoas" value="${v.pessoas || 1}"></div></div>
    <div class="grid g2"><div class="field"><label for="vxDe">Vale de (opcional)</label><input class="inp" id="vxDe" type="date" value="${v.de || ''}"></div>
      <div class="field"><label for="vxAte">Até (opcional)</label><input class="inp" id="vxAte" type="date" value="${v.ate || ''}"></div></div>
    <p class="small muted" style="margin:0">Com as datas, o valor só aparece na chamada nesses dias. Sem datas, aparece sempre. A instrutora recebe ${Math.round((S.regras.pct.yoga ?? .7) * 100)}% do que a pessoa pagar.</p>
    <div class="sheet-foot">${id ? `<button type="button" class="btn ghost" data-act="valorExtraDel" data-v="${id}">${ic('x','sm')}Tirar valor</button>` : `<button type="button" class="btn sec" data-act="fechar">Cancelar</button>`}<button class="btn pri" type="submit">${ic('check')}Salvar</button></div>
  </form>`);
}
function salvarValorExtra(f){
  const nome = $('#vxNome').value.trim(), valor = num($('#vxValor').value), pessoas = Math.max(1, Math.min(4, +$('#vxPessoas').value || 1)), de = $('#vxDe').value || '', ate = $('#vxAte').value || '';
  if (!nome || !(valor > 0)){ avisar('Dê um nome e o valor', 'circle-alert'); return; }
  if (de && ate && ate < de){ $('#vxAte').focus(); avisar('A data final está antes da inicial', 'circle-alert'); return; }
  const R = S.regras, lista = R.avulsasExtra = (R.avulsasExtra || []).slice(), dados = {nome, valor, pessoas, ...(de ? {de} : {}), ...(ate ? {ate} : {})};
  const i = lista.findIndex(x => x.id === f.dataset.id);
  if (i >= 0) lista[i] = {id:lista[i].id, ...dados}; else lista.push({id:'vx' + novoId(), ...dados});
  salvar(); fecharFolha(); reRender(); avisar(`${nome}: ${valorExtraTxt(dados)} · aparece na chamada da yoga`, 'ticket');
}
const ACT_V33 = {
  valorExtra:(d) => folhaValorExtra(d.v),
  valorExtraDel:(d) => { S.regras.avulsasExtra = valoresExtra().filter(v => v.id !== d.v); salvar(); fecharFolha(); reRender(); avisar('Valor tirado. O que já foi registrado na chamada continua com o valor da época.'); },
};
