/* ---------- v34: eventos (pedidos da Dessa: confraternização de 19/12) ----------
   1) A reserva vai para a nuvem como um "Vou" do evento: S.vou {id:'ev-<id>~<quem>', sid:'ev-<id>', ev, a, vai, pago?, aviso?}.
      Antes o aluno gravava dentro do evento, que só a administração pode gravar: a reserva ficava só no celular dele.
      quem = id do aluno, ou 'eq:<id>' para alguém da equipe (o banco deixa cada um gravar só o seu).
   2) Professores: tocar no evento do sino abre o convite e dá para marcar presença, igual aos alunos.
   3) Convite para "Alunos + equipe" e "Só a equipe"; os grupos de atividade levam os professores delas.
   4) Imagem no convite: o app diminui a foto no celular (até ~150 KB) e guarda no evento (e.img). */

const sidEv = id => 'ev-' + id;
const quemEv = () => UI.role === 'aluno' ? UI.who.aluno : UI.role === 'instrutor' && UI.who.instrutor ? 'eq:' + UI.who.instrutor : null;
const ehEquipeEv = k => String(k || '').startsWith('eq:');
const pessoaEv = k => ehEquipeEv(k) ? PESSOA[String(k).slice(3)] : alunoPor(S, k);
const nomeQuemEv = k => (pessoaEv(k) || {nome:ehEquipeEv(k) ? 'Equipe' : 'Aluno'}).nome;
/* inscritos = os da lista do evento (antigos ou postos pela administração) + os "Vou" da nuvem */
function inscritosEv(e){
  if (!e) return [];
  const L = (e.inscritos || []).map(i => ({...i, via:'ev'}));
  listaVou(S).filter(v => v.ev === e.id).forEach(v => {
    const i = L.find(x => x.a === v.a);
    if (i){ if (v.pago) i.pago = true; if (v.aviso && !i.aviso) i.aviso = v.aviso; i.vid = v.id; return; }
    if (v.vai) L.push({a:v.a, d:String(v.em || '').slice(0, 10) || HOJE_ISO, pago:!!v.pago, ...(v.aviso ? {aviso:v.aviso} : {}), via:'vou', vid:v.id});
  });
  return L;
}
const minhaVagaEv = (e, k) => k ? inscritosEv(e).find(i => i.a === k) : null;
const nInscritosEv = e => inscritosEv(e).length + ((e && e.externos) || 0);
const vagasLivresEv = e => e.vagas - nInscritosEv(e);
function vouEv(e, k){ if (!Array.isArray(S.vou)) S.vou = []; const id = `${sidEv(e.id)}~${k}`; let v = S.vou.find(x => x.id === id);
  if (!v){ v = {id, sid:sidEv(e.id), ev:e.id, d:e.data, a:k, vai:true, em:new Date().toISOString()}; S.vou.push(v); } return v; }

/* o convite (alunos e equipe) */
function folhaEventoVer(id){
  const e = (S.eventos || []).find(x => x.id === id); if (!e){ avisar('Esse evento não está mais marcado', 'circle-alert'); return; }
  const k = quemEv(), eu = minhaVagaEv(e, k), livres = vagasLivresEv(e), pago = e.valor > 0, passou = e.data < HOJE_ISO;
  const podeSair = eu && (eu.via === 'vou' || eu.vid);
  abrirFolha(`${folhaCab(escapeH(e.nome), `${DIAS_L[pd(e.data).getDay()]}, ${dataBR(e.data)} às ${e.h}`)}
  <div class="stack">
    ${e.img ? `<img class="ev-img" src="${e.img}" alt="Convite: ${escapeH(e.nome)}">` : ''}
    ${e.desc ? `<p style="margin:0;font-size:16px">${escapeH(e.desc)}</p>` : ''}
    <div class="list"><div class="li"><span class="ico-b">${ic(e.icon || 'ticket')}</span><div class="main-c"><span class="t">${DIAS_L[pd(e.data).getDay()]}, ${dataBR(e.data)} às ${e.h}</span><span class="s">${pago ? brl(e.valor) + ' por pessoa' : 'Sem custo'} · ${livres > 0 ? `${livres} ${livres === 1 ? 'vaga' : 'vagas'}` : 'lotado'}</span></div></div></div>
    ${eu ? `<div class="row wrap" style="gap:6px"><span class="pill ok">${ic('check')}Você vai${eu.pago ? ' · pago' : ''}</span>${pago && !eu.pago && eu.aviso ? `<span class="pill pri">${ic('clock')}Pagamento em análise</span>` : ''}</div>` : ''}
    ${!passou && pago && (eu ? !eu.pago && !eu.aviso : livres > 0) ? `${blocoPix(e.valor, 'EV' + id)}<p class="tiny muted" style="margin:0">${ic('check','sm')} A administração confere o Pix e confirma.</p>` : ''}
    <div class="sheet-foot">${podeSair && !passou ? `<button class="btn ghost" data-act="naoVouEv" data-v="${id}">${ic('x','sm')}Não vou mais</button>` : `<button class="btn sec" data-act="fechar">Fechar</button>`}
      ${passou ? '' : !eu && livres > 0 ? (pago ? `<button class="btn sec" data-act="reservaEv" data-v="${id}" data-x="0">Vou · pago no dia</button><button class="btn sol" data-act="reservaEv" data-v="${id}" data-x="1">${ic('send')}Paguei ${brl(e.valor)}</button>` : `<button class="btn sol" data-act="reservaEv" data-v="${id}" data-x="0">${ic('check')}Vou</button>`)
        : eu && pago && !eu.pago && !eu.aviso ? `<button class="btn sol" data-act="reservaEv" data-v="${id}" data-x="1">${ic('send')}Paguei ${brl(e.valor)}, avisar</button>` : ''}</div>
  </div>`);
}

/* imagem do convite: diminui no próprio celular antes de guardar */
function lerImagemConvite(arq){
  return new Promise((ok, erro) => {
    if (!arq || !/^image\//.test(arq.type)){ erro(new Error('escolha uma foto ou imagem')); return; }
    const url = URL.createObjectURL(arq), img = new Image();
    img.onload = () => {
      let lado = 1000, q = .8, out = '';
      for (let i = 0; i < 8; i++){
        const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q);
        if (out.length <= 200000) break;   /* ~150 KB */
        if (q > .55) q -= .1; else lado = Math.round(lado * .8);
      }
      URL.revokeObjectURL(url); out.length <= 260000 ? ok(out) : erro(new Error('a imagem ficou grande demais'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); erro(new Error('não consegui abrir essa imagem')); };
    img.src = url;
  });
}
function campoImagemEv(img){
  return `<div class="field"><label>Imagem do convite (opcional)</label>
    <div class="row wrap" style="gap:10px;align-items:center" id="eImgCampo">${img ? `<img class="ev-img mini" src="${img}" alt="Imagem do convite">` : ''}
      <label class="btn sec sm" style="cursor:pointer">${ic('image','sm')}${img ? 'Trocar imagem' : 'Escolher imagem'}<input type="file" id="eImgArq" accept="image/*" hidden></label>
      ${img ? `<button type="button" class="btn ghost sm" data-act="evImgTirar">${ic('x','sm')}Tirar</button>` : ''}</div>
    <input type="hidden" id="eImg" value="${img ? '1' : ''}"><span class="help">Aparece no convite do app para alunos e equipe. Para o WhatsApp e o Instagram, baixe a imagem na tela de divulgar.</span></div>`;
}
let IMG_EV = null;   /* a imagem escolhida enquanto a folha do evento está aberta (null = não mexeu, '' = tirou) */
document.addEventListener('change', ev => {
  if (ev.target.id !== 'eImgArq' || !ev.target.files[0]) return;
  lerImagemConvite(ev.target.files[0]).then(d => { IMG_EV = d; const c = $('#eImgCampo'); if (c) c.outerHTML = campoImagemEv(d).match(/<div class="row wrap"[\s\S]*?<\/div>/)[0]; avisar('Imagem pronta. Toque em Salvar.', 'image'); })
    .catch(e => avisar('Não deu: ' + e.message, 'circle-alert'));
});

const ACT_V34_EV = {
  queroIr:(d) => folhaEventoVer(d.v),
  verEvento:(d) => folhaEventoVer(d.v),
  reservaEv:(d) => { const e = (S.eventos || []).find(x => x.id === d.v), k = quemEv(); if (!e || !k) return;
    if (!minhaVagaEv(e, k) && vagasLivresEv(e) <= 0){ avisar('Acabaram as vagas', 'circle-alert'); return; }
    const v = vouEv(e, k); v.vai = true; v.em = new Date().toISOString(); if (d.x === '1') v.aviso = HOJE_ISO;
    salvar(); fecharFolha(); reRender();
    avisar(d.x === '1' ? 'Presença confirmada. A administração confere o Pix.' : e.valor > 0 ? `Presença confirmada. Leve ${brl(e.valor)} no dia.` : 'Presença confirmada. Até lá!', 'check'); },
  naoVouEv:(d) => { const e = (S.eventos || []).find(x => x.id === d.v), k = quemEv(); if (!e || !k) return;
    const v = listaVou(S).find(x => x.ev === e.id && x.a === k); if (v){ v.vai = false; v.em = new Date().toISOString(); }
    salvar(); fecharFolha(); reRender(); avisar('Tudo bem, avisamos a administração.', 'undo-2'); },
  evPago:(d) => { const e = S.eventos.find(x => x.id === d.v); if (!e) return;
    const i = (e.inscritos || []).find(x => x.a === d.x); if (i) i.pago = true;
    const v = listaVou(S).find(x => x.ev === e.id && x.a === d.x); if (v) v.pago = true;
    salvar(); folhaInscritosEv(d.v); reRender(); avisar(`Recebido de ${nomeQuemEv(d.x).split(' ')[0]}`); },
  evImgTirar:() => { IMG_EV = ''; const c = $('#eImgCampo'); if (c) c.outerHTML = campoImagemEv('').match(/<div class="row wrap"[\s\S]*?<\/div>/)[0]; },
  baixarImgEv:(d) => { const e = (S.eventos || []).find(x => x.id === d.v); if (!e || !e.img) return; const a = document.createElement('a'); a.href = e.img; a.download = `convite-${String(e.nome).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.jpg`; document.body.appendChild(a); a.click(); a.remove(); },
};
