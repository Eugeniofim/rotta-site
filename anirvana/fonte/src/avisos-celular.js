/* ============================================================
   AVISOS NO CELULAR (Web Push) — de verdade, no app valendo
   Cada aparelho liga uma vez. Quem manda é o carteiro do servidor
   (função anirvana-carteiro, a cada minuto), mesmo com o app fechado.
   ============================================================ */
const PUSH_K = 'anirvana_push', PUSH_ADIA = 'anirvana_push_adia';
const pushPossivel = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushLigadoAqui = () => { const p = lerJ(PUSH_K, null); return !!(p && typeof Notification !== 'undefined' && Notification.permission === 'granted'); };
const ehIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function b64uBytes(s){ const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }

async function assinarPush(pedir){
  if (!nuvemLigada() || !pushPossivel()) return false;
  if (pedir){ const perm = await Notification.requestPermission(); if (perm !== 'granted') return 'bloqueado'; }
  else if (Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready;
  if (reg.waiting) reg.waiting.postMessage({tipo:'assumir'});          /* o service worker novo é quem sabe mostrar o aviso */
  let sub = await reg.pushManager.getSubscription();
  if (!sub){ const chave = await rpc('push_chave', {}); if (!chave) throw new Error('sem chave'); sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64uBytes(chave)}); }
  const j = sub.toJSON();
  const r = await rpc('push_assinar', {p_token:SESSAO.token, p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth});
  if (r && r.erro) throw new Error(r.erro);
  gravarJ(PUSH_K, {em:HOJE_ISO, endpoint:j.endpoint, quem:SESSAO.quem});
  return true;
}
async function ligarAvisosCelular(){
  if (!nuvemLigada()) return;
  if (!pushPossivel()){ folhaPushSemSuporte(); return; }
  try {
    const r = await assinarPush(true);
    if (r === 'bloqueado'){ avisar('Os avisos ficaram bloqueados. Libere nas configurações do navegador para este site.', 'bell-off'); return; }
    fecharFolha(); reRender(); avisar('Avisos ligados neste aparelho', 'bell');
  } catch(e){ console.warn(e); avisar('Não deu para ligar os avisos agora. Confira a internet e tente de novo.', 'circle-alert'); }
}
async function desligarAvisosCelular(silencio){
  const p = lerJ(PUSH_K, null);
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.ready : null, sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
    const endpoint = (sub && sub.endpoint) || (p && p.endpoint);
    if (endpoint && SESSAO) await rpc('push_desligar', {p_token:SESSAO.token, p_endpoint:endpoint}, 6000).catch(() => {});
    if (sub) await sub.unsubscribe().catch(() => {});
  } catch(e){}
  try { localStorage.removeItem(PUSH_K); } catch(e){}
  if (!silencio){ fecharFolha(); reRender(); avisar('Avisos desligados neste aparelho', 'bell-off'); }
}
function folhaPushSemSuporte(){
  abrirFolha(`${folhaCab('Avisos no celular', ehIphone() ? 'No iPhone, primeiro ponha o app na tela de início' : 'Este navegador não recebe avisos')}
  <div class="stack">${ehIphone() && !instalado() ? `<ol class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">
      <li>No Safari, toque no botão <b>Compartilhar</b> (o quadrado com a setinha).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o app pelo ícone novo e toque em <b>Ligar avisos</b> de novo.</li></ol>
      <p class="tiny muted">O iPhone só deixa mandar avisos para app instalado (iOS 16.4 ou mais novo).</p>`
    : '<p class="small">Use o Chrome (Android ou computador) ou o app instalado no iPhone para receber os avisos.</p>'}
    <div class="sheet-foot"><button class="btn pri" data-act="fechar">Entendi</button></div></div>`);
}
/* cartão no topo do painel: aparece até a pessoa ligar (ou adiar) */
function mostrarCardPush(){
  if (!VALENDO || !nuvemLigada() || pushLigadoAqui()) return false;
  const adia = lerJ(PUSH_ADIA, null); if (adia && adia > HOJE_ISO) return false;
  return UI.role === papelPainel(SESSAO.papel) && UI.tab[UI.role] === NAV[UI.role][0][0];
}
function cardPush(){
  const txt = {admin:'Inscrição nova e aluno avisando que pagou chegam na hora, mesmo com o app fechado.', instrutor:'Lembrete das suas aulas e pedidos de troca chegam no celular.', aluno:'Lembrete da aula, recibo do pagamento e os avisos do Espaço chegam no celular.'}[UI.role];
  return `<div class="alert pri card-push"><span class="ib">${ic('bell')}</span><div style="flex:1 1 200px;min-width:0"><div class="t">Ligue os avisos neste aparelho</div><div class="s">${txt}</div></div>
    <div class="row wrap" style="gap:6px"><button class="btn ghost sm" data-act="pushAdiar">Agora não</button><button class="btn pri sm" data-act="pushLigar">${ic('bell','sm')}Ligar avisos</button></div></div>`;
}
/* o que o carteiro mandou (só a administração vê) */
async function carregarHistoricoCarteiro(){
  const el = $('#histCarteiro'); if (!el || !nuvemLigada() || el.dataset.ok) return;
  el.dataset.ok = '1';
  try {
    const lista = await rpc('carteiro_historico', {p_token:SESSAO.token}), meta = lista.pop() || {}, ap = meta.aparelhos || {};
    const nAp = (ap.dono || 0) + (ap.adm || 0), linhas = lista.filter(x => x.regra !== 'teste').slice(0, 25);
    const st = {ok:['check', 'ok', 'entregue'], sem_aparelho:['bell-off', 'neu', 'ninguém com aviso ligado'], erro:['circle-alert', 'bad', 'não foi'], fila:['clock', 'neu', 'na fila']};
    /* quem ligou e quem da equipe ainda falta (pedido da Dessa, 15/12: "quero confirmação") */
    const lig = Array.isArray(meta.ligados) ? meta.ligados : [];
    const nomeLig = x => x.papel === 'aluno' ? (x.alunos || []).map(id => (alunoPor(S, id) || {nome:'Aluno'}).nome.split(' ').slice(0, 2).join(' ')).join(', ') : x.papel === 'instrutor' ? (PESSOA[x.quem] || {nome:x.quem}).nome : ((ADMINS.find(a => a.id === x.quem) || {}).nome || 'Administração');
    const nomesLig = [...new Set(lig.map(x => `${nomeLig(x)}${x.papel === 'aluno' ? ' (aluno)' : ''}`))];
    const faltam = EQUIPE.filter(p => p.ativo !== false && !lig.some(x => x.papel === 'instrutor' && x.quem === p.id)).map(p => p.nome);
    const quemTem = lig.length ? `<div class="list" style="margin-bottom:10px"><div class="li"><span class="ico-b" style="background:var(--ok-bg);color:var(--ok)">${ic('bell')}</span><div class="main-c"><span class="t">Com aviso ligado</span><span class="s">${escapeH(nomesLig.join(', '))}</span></div></div>${faltam.length ? `<div class="li"><span class="ico-b">${ic('bell-off')}</span><div class="main-c"><span class="t">Equipe que ainda não ligou</span><span class="s">${escapeH(faltam.join(', '))} · no celular de cada uma: abrir o app e tocar em "Ligar avisos". Sem isso o aviso não chega.</span></div></div>` : ''}</div>` : '';
    el.innerHTML = quemTem + `<div class="grid g3" style="margin-bottom:10px">${[['Administração', nAp], ['Instrutores', ap.instrutor || 0], ['Alunos', ap.aluno || 0]].map(([k, n]) => `<div class="stat"><span class="k">${ic('bell','sm')}${k}</span><span class="v">${n}</span><span class="d">${n === 1 ? 'aparelho' : 'aparelhos'} com aviso ligado</span></div>`).join('')}</div>
      ${(() => { const li = x => { const s = st[x.status] || st.fila; return `<div class="li"><span class="ico-b">${ic(x.canal === 'email' ? 'mail' : 'bell')}</span><div class="main-c"><span class="t">${escapeH(x.titulo || '')}</span><span class="s">${escapeH(String(x.texto || '').slice(0, 110))}</span><span class="s">${new Date(x.em).toLocaleString('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'})} · ${x.canal === 'email' ? escapeH(x.email || 'e-mail') : 'celular'} · <b class="pill ${s[1]}" style="font-size:11px">${s[2]}</b></span></div></div>`; };
        if (!linhas.length) return '<p class="small muted">Ainda não saiu nenhum aviso. Assim que alguém se inscrever, pagar ou tiver aula, aparece aqui.</p>';
        const resto = linhas.slice(3);   /* v34: só as 3 últimas; a setinha abre o resto */
        return `<div class="list">${linhas.slice(0, 3).map(li).join('')}</div>${resto.length ? `<details class="mais-hist"><summary class="btn ghost sm" style="list-style:none;cursor:pointer;margin-top:6px">${ic('chevron-down','sm')}Ver mais ${resto.length}</summary><div class="list">${resto.map(li).join('')}</div></details>` : ''}`; })()}`;
  } catch(e){ el.innerHTML = '<p class="small muted">Sem conexão para ver o histórico agora.</p>'; }
}
