/* =====================================================
   SERVIÇOS (30/11/2026) — o que a Perazzo Paris oferece, para a equipe consultar.
   No lugar da aba de imóveis do app da Milla. Só leitura: a lista vem de dados/servicos.json,
   tirada do site (perazzoparis.com). O site não publica preço: aqui tudo é "sob consulta".
   Para mudar um serviço, muda o dados/servicos.json e publica de novo.

   Os mesmos grupos servem à Gestão (relatorios.js): cada lead cai num grupo pelas etiquetas
   do Resumo Perazzo (transfer, passeio…) ou pelo texto da conversa (svGrupoDe).
   ===================================================== */
'use strict';

const SV = { pronto: false, grupos: [], erro: '' };
async function carregarServicos(versao) {
  try {
    const r = await fetch('dados/servicos.json?v=' + encodeURIComponent(versao || ''));
    if (!r.ok) throw new Error('servicos ' + r.status);
    const j = await r.json();
    SV.grupos = Array.isArray(j.grupos) ? j.grupos : [];
    SV.erro = '';
  } catch (e) { SV.erro = 'Não consegui abrir a lista de serviços agora.'; }
  SV.pronto = true;
}
const svTodos = () => SV.grupos.flatMap(g => (g.itens || []).map(s => Object.assign({ grupo: g.id }, s)));

/* os grupos da Gestão, em ordem fixa (ordem fixa = cor fixa nos gráficos) */
const SV_GRUPOS = [['transfer', 'Traslados e motorista'], ['paris', 'Passeios em Paris'], ['fora', 'Fora de Paris'], ['concierge', 'Concierge e ocasiões'], ['outro', 'Outros pedidos']];
/* em que grupo cai um lead: primeiro as etiquetas do Resumo Perazzo, depois o texto */
function svGrupoDe(p) {
  const ex = (p && p.extra) || {};
  const et = String(ex.Etiquetas || ex.etiquetas || '').toLowerCase();
  const txt = (et + ' ' + (p.rotulo || '') + ' ' + (ex.Oportunidade || '') + ' ' + (ex.Pedido || '') + ' ' + (ex['Serviço'] || '') + ' ' + (p.mensagem || '')).toLowerCase();
  if (/transfer|traslado|aeroporto|cdg|orly|bourget|meet|motorista|à disposição|a disposicao|esta[çc][ãa]o/.test(et || txt)) return 'transfer';
  if (/versalhes|giverny|castelo|champagne|reims|[ée]pernay|normandia|loire|saint-michel|borgonha|als[áa]cia|fontainebleau|chantilly/.test(txt)) return 'fora';
  if (/passeio|city tour|by night|tour/.test(txt)) return 'paris';
  if (/concierge|restaurante|evento|ocasi|lua de mel|anivers|casamento|luxo/.test(txt)) return 'concierge';
  return 'outro';
}

/* ---------- a tela ---------- */
const SV_ICO = {
  traslados: 'M3 13l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4a1 1 0 0 1-1 1h-1.5M5.5 18H4a1 1 0 0 1-1-1v-4h18M7 18a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0zM14 18a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z',
  paris: 'M12 2l-1.2 7h2.4L12 2zM9.6 13h4.8M8 21l2.8-12M16 21l-2.8-12M6.5 21h11',
  fora: 'M3 20h18M5 20V10l3-2 3 2v10M13 20V7l3-3 3 3v13M8 13h.01M16 10h.01M16 14h.01',
  concierge: 'M4 18h16M6 18a6 6 0 0 1 12 0M12 12V10M10.5 10h3',
};
function vServicos() {
  const topo = `${faixaCel()}<div class="topo"><div><span class="olho">O que a ${esc(MARCA)} oferece</span><h1>Serviços</h1>
    <p class="sm topo-sub">A mesma lista do site. Preço sempre sob consulta: a cotação sai da equipe.</p></div>
    ${SITE ? `<div class="acoes"><a class="btn btn-line" href="${esc(SITE)}" target="_blank" rel="noopener">${svg(ICO.site)}Ver no site</a></div>` : ''}</div>`;
  if (!SV.pronto) return topo + '<div class="sm">Carregando os serviços…</div>';
  if (SV.erro || !SV.grupos.length) return topo + `<div class="box vazio"><b>A lista de serviços não abriu.</b><span class="sm">${esc(SV.erro || 'Nenhum serviço no arquivo.')} Tente de novo em alguns segundos.</span></div>`;
  const total = svTodos().length;
  const card = (s, i) => `<article class="sv" style="--i:${i}">
      <div class="sv-cab"><h3 class="sv-nome">${esc(s.nome)}</h3><span class="sv-preco">Sob consulta</span></div>
      ${s.resumo ? `<p class="sv-resumo">${esc(s.resumo)}</p>` : ''}
      ${(s.detalhes || []).length ? `<ul class="sv-det">${s.detalhes.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    </article>`;
  let i = 0;
  return topo + `<div class="sv-resumo-topo sm"><b class="num">${total}</b> serviços em ${SV.grupos.length} grupos</div>
    ${SV.grupos.map(g => `<section class="sv-grupo" aria-labelledby="sv-${esc(g.id)}">
      <div class="sv-grupo-cab"><span class="sv-ico" aria-hidden="true">${svg(SV_ICO[g.id] || SV_ICO.concierge)}</span><h2 id="sv-${esc(g.id)}">${esc(g.nome)}</h2><span class="sm num">${(g.itens || []).length}</span></div>
      <div class="sv-lista">${(g.itens || []).map(s => card(s, i++)).join('')}</div>
    </section>`).join('')}
    <div class="sm rl-pe">Para mudar um serviço ou o texto dele aqui, fale com o studio Ti Artes.</div>`;
}
