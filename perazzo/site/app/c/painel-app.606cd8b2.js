"use strict";function parcelasCartao(){const a=typeof DB<"u"&&DB&&DB.settings||{},s=a.termos||{};for(const o of[s.pt,s.en,s.es,a.propCondicoes]){const e=String(o||"");if(!e.trim()||/^\s*MODELO/.test(e))continue;const l=e.match(/at[ée]\s*(\d{1,2})\s*x/i)||e.match(/up\s+to\s+(\d{1,2})\s*(?:x\b|card|instal)/i)||e.match(/hasta\s+(\d{1,2})\s*(?:x\b|cuotas)/i);if(l&&+l[1]>=2&&+l[1]<=48)return+l[1]}return 12}const ICONE_IG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none"/></svg>';function vcfLink(){const a=["BEGIN:VCARD","VERSION:3.0","FN:"+guiaNome(),"ORG:"+guiaNegocio(),"TEL;TYPE=CELL:"+DB.settings.whats,"URL:"+location.origin+location.pathname,"X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/"+DB.settings.insta,"END:VCARD"].join(`\r
`);return"data:text/vcard;charset=utf-8,"+encodeURIComponent(a)}function readImageResized(a,s=1100,o=.78){return new Promise((e,l)=>{if(!a.type.startsWith("image/"))return l(new Error("not image"));const d=new Image,c=URL.createObjectURL(a);d.onload=()=>{const u=Math.min(1,s/d.width),n=document.createElement("canvas");n.width=Math.round(d.width*u),n.height=Math.round(d.height*u),n.getContext("2d").drawImage(d,0,0,n.width,n.height),URL.revokeObjectURL(c),e(n.toDataURL("image/jpeg",o))},d.onerror=()=>{URL.revokeObjectURL(c),l(new Error("decode"))},d.src=c})}function langBar(a){const s={pt:["PT","Português"],en:["EN","English"],es:["ES","Español"]};return`<div class="langs ${a||""}">${linguasCliente().map((o,e)=>(e?'<span class="langsep" aria-hidden="true">|</span>':"")+`<button data-lang="${o}" class="${LANG===o?"on":""}" lang="${o}" aria-label="${(s[o]||[o,o])[1]}">${(s[o]||[o.toUpperCase()])[0]}</button>`).join("")}</div>`}function bindLang(a){$$("[data-lang]",a).forEach(s=>s.onclick=()=>{setLang(s.dataset.lang),route()})}const ICONE_YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>',ICONE_FB='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z"/></svg>',ICONE_BLOG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/></svg>',ICONE_TT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.3v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5a6 6 0 0 0-.8-.1 5.9 5.9 0 1 0 5.9 5.9V9a7.5 7.5 0 0 0 4.4 1.4V7.1a4.3 4.3 0 0 1-3.3-1.3Z"/></svg>',ICONE_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>';function fallbackPhoto(a,s){if(!a)return;const o=()=>{a.outerHTML=s};a.onerror=o,a.complete&&a.naturalWidth===0&&o()}function tipoOpts(a){const s=tiposTour().slice();return a&&!s.some(([o])=>o===a)&&s.push([a,tipoLabel(a)]),s.map(([o,e])=>`<option value="${esc(o)}" ${a===o?"selected":""}>${esc(e)}</option>`).join("")}function editaLista(a){const s=a==="tipos";let o=(s?tiposTour():regioes()).map(n=>[n[0],n[1],n[2]||n[1]]);const e=n=>Tours.all().filter(m=>(s?m.type:m.region)===n).length,l=n=>{const m=String(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,24)||"item";let w=m,f=2;for(;o.some(y=>y[0]===w);)w=m+"-"+f++;return w},d=opJanela(s?"Tipos de passeio":"Onde acontece",`<p class="why">${s?'Renomeie, acrescente ou tire. "Transfer" fica sempre: é ele que faz o transfer funcionar.':"As regiões que aparecem no passeio e no site. Renomeie, acrescente ou tire."} O que algum passeio usa não pode sair (só renomear).</p>
    <div class="edl"></div>
    <div class="frow"><label class="fld grow"><span class="sr">Novo</span><input class="edl-novo" placeholder="${s?"Ex.: Ingressos e atrações":"Ex.: Al Ain"}" aria-label="Nome novo"></label><button type="button" class="mini strong edl-add">+ acrescentar</button></div>
    <div class="btnrow"><button type="button" class="cta sm edl-ok">Salvar a lista</button></div>`),c=()=>{d.querySelector(".edl").innerHTML=o.map((n,m)=>{const w=e(n[0]),f=s&&n[0]==="transfer";return`<div class="edl-l"><input value="${esc(n[1])}" data-k="${m}" aria-label="Nome"><small>${w?w+(w>1?" passeios":" passeio"):"nenhum passeio"}</small>
        <button type="button" class="mini ghost danger" data-tira="${m}" ${w||f?"disabled":""} title="${f?"o transfer fica sempre":w?"em uso: troque nos passeios antes":"tirar"}">tirar</button></div>`}).join(""),d.querySelectorAll(".edl-l input").forEach(n=>n.oninput=()=>{const m=o[+n.dataset.k];m[1]=n.value,m[2]=n.value}),d.querySelectorAll("[data-tira]").forEach(n=>n.onclick=()=>{o.splice(+n.dataset.tira,1),c()})};c();const u=()=>{const n=d.querySelector(".edl-novo"),m=n.value.trim();if(!m)return n.focus();o.push([l(m),m,m]),n.value="",c(),n.focus()};d.querySelector(".edl-add").onclick=u,d.querySelector(".edl-novo").onkeydown=n=>{n.key==="Enter"&&(n.preventDefault(),u())},d.querySelector(".edl-ok").onclick=()=>{o=o.filter(m=>String(m[1]).trim()).map(m=>[m[0],String(m[1]).trim(),String(m[2]||m[1]).trim()]),s&&!o.some(m=>m[0]==="transfer")&&o.push(["transfer","Transfer","Transfer"]),s?DB.settings.tiposTour=o.map(m=>[m[0],m[1]]):DB.settings.regioes=o,save();const n=document.getElementById(s?"fType":"fRegion");if(n){const m=n.value;n.innerHTML=s?tipoOpts(m):regiaoOpts(m)}d.close(),toast("Lista salva")}}document.addEventListener("click",a=>{const s=a.target.closest&&a.target.closest("[data-edlista]");s&&(a.preventDefault(),editaLista(s.dataset.edlista))});const DIAS_CURTOS=["dom","seg","ter","qua","qui","sex","sáb"];function horariosTxt(a){const s=o=>{if(!Array.isArray(o)||!o.length||o.length>=7)return"";const e=new Set(o),l=o.find(d=>!e.has((d+6)%7));if(l!==void 0){let d=l,c=1;for(;e.has((d+1)%7)&&c<o.length;)d=(d+1)%7,c++;if(c===o.length)return o.length===1?DIAS_CURTOS[l]:DIAS_CURTOS[l]+"-"+DIAS_CURTOS[d]}return[...o].sort().map(d=>DIAS_CURTOS[d]).join("/")};return(a||[]).map(o=>typeof o=="string"?o:o.hora+(o.ate?"-"+o.ate:"")+(s(o.dias)?" ("+s(o.dias)+")":"")).join(", ")}function lerHorarios(a){const s=e=>DIAS_CURTOS.indexOf(String(e).toLowerCase().trim().replace("sab","sáb").slice(0,3)),o=(e,l)=>String(+e).padStart(2,"0")+":"+l;return String(a||"").split(/[,;|]/).map(e=>{const l=e.match(/(\d{1,2})[:h](\d{2})(?:\s*(?:-|–|a|até)\s*(\d{1,2})[:h](\d{2}))?/);if(!l||+l[1]>23)return null;const d={hora:o(l[1],l[2])};l[3]&&(d.ate=o(l[3],l[4]));const c=e.match(/\(([^)]*)\)/);if(c){const u=[];for(const n of c[1].split(/\/|\se\s/)){const m=n.split(/[-–]/).map(s);if(m.length===2&&m[0]>=0&&m[1]>=0)for(let w=m[0],f=0;f<7&&(u.push(w),w!==m[1]);w=(w+1)%7,f++);else m[0]>=0&&u.push(m[0])}u.length&&u.length<7&&(d.dias=[...new Set(u)])}return d.ate||d.dias?d:d.hora}).filter(Boolean)}function opcEdLinha(a,s){a=a||{};const o=(e,l,d,c)=>`<label class="ol ${e}"><small>${l}</small><input class="${e}" ${c||""} value="${esc(d)}"></label>`;return`<div class="opced" data-i="${s}">
    ${o("oNome",L3("Nome da opção","Option name","Nombre de la opción"),a.nome&&a.nome.pt||"")}
    ${o("oPreco",L3("Preço","Price","Precio"),+a.preco||"",'type="number" min="0" step="0.01"')}
    ${o("oCri",L3("Criança","Child","Niño"),+a.precoCrianca||"",'type="number" min="0" step="0.01"')}
    ${o("oIdade",L3("Criança até","Child up to","Niño hasta"),+a.idadeCrianca||"",'type="number" min="0" max="17"')}
    ${o("oMax",L3("Máx. pessoas","Max people","Máx. personas"),+a.max||"",'type="number" min="0"')}
    ${o("oLink",L3("Link de pagamento","Payment link","Enlace de pago"),a.link||"",'type="url" inputmode="url"')}
    ${o("oLinkCri",L3("Link de criança","Child link","Enlace de niño"),a.linkCrianca||"",'type="url" inputmode="url"')}
    <button type="button" class="opced-x" data-opcdel aria-label="${L3("Tirar opção","Remove option","Quitar opción")}">✕</button>
  </div>`}function grupoHtml(a){const s=Math.max(0,a);return`<div class="grupo">
    <b>${t("grpTitle")}</b>
    <small class="why">${t("grpWhy")}</small>
    <div id="grpRows">${Array.from({length:s},grupoLinha).join("")}</div>
    <button type="button" class="mini wide" id="grpAdd">${t("grpAdd")}</button>
  </div>`}function lerGrupo(){return $$(".grow").map(a=>({nome:(a.querySelector(".gnome")||{}).value||"",nasc:(a.querySelector(".gnasc")||{}).value||""})).map(a=>({nome:a.nome.trim(),nasc:a.nasc.trim()})).filter(a=>a.nome)}const ORDEM_TIPOS=["walk","day","barco","transfer","papal","trem","conexao","photo","session","bike"];function fxResumo(){const a=typeof fxTaxa=="function"&&fxTaxa();if(!a)return t("fxSemCotacao");const s=DB.tours[0]&&+DB.tours[0].price||195;return t("fxResumo",{moeda:moedaSigla(),taxa:a.toFixed(2).replace(".",","),eur:eur(s),brl:brl(emReais(s))})+(typeof fxVencida=="function"&&fxVencida()?" · "+t("fxVelha"):"")}function aplicaTema(a){DB.settings.temaSite=a==="dark"?"escuro":"claro",save();try{localStorage.setItem("perazzo_tema_site",a==="dark"?"dark":"light")}catch{}}async function viewPago(a){const s=(location.hash.split("?s=")[1]||"").split("&")[0];app.innerHTML=`<div class="wrap narrow"><div class="paybox">
    <h2 class="okh" id="pgTit">${t("pgConferindo")}</h2>
    <p class="hint center" id="pgMsg">${t("pgEspere")}</p>
    <a class="mini" href="${U("/tours")}">${t("backTours")}</a></div></div>`;let o=null;try{o=await pagarNoServidor({verificar:decodeURIComponent(s)},25)}catch{o=null}const e=$("#pgMsg"),l=$("#pgTit");!e||!l||(o&&o.pago?(l.textContent=t("pgOkTit"),e.innerHTML=t("pgOk",{code:esc(a)}),typeof cloudPull=="function"&&cloudPull()):(l.textContent=t("pgDuvidaTit"),e.innerHTML=t("pgDuvida",{code:esc(a)})))}const ADM_IC={hoje:'<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',vendas:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',clientes:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.6c1.5.7 2.6 2.3 3 4.9"/>',catalogo:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',dinheiro:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>',atend:'<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/>',ajustes:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'},ADM_MENU=[{id:"hoje",nome:"Agenda",subs:[["today","Hoje"],["agenda","Agenda"],["pipeline","Pipeline"]]},{id:"vendas",nome:"Vendas",subs:[["consulta","Orçamentos"],["planilha","Planilha"],["bookings","Reservas"],["transfer","Transfers"]]},{id:"clientes",nome:"Clientes",subs:[["clients","Clientes"]]},...typeof APP_CONFIG<"u"&&APP_CONFIG.atendimento?[{id:"atend",nome:"Conversas",subs:[["inbox","Atendimento"]]}]:[],{id:"catalogo",nome:"Catálogo",subs:[["tours","Passeios"],["transfers","Transfers"],["precos","Preços"],["guias","Guias e motoristas"],["parceiros","Fornecedores"]]},{id:"dinheiro",nome:"Dinheiro",subs:[["money","Contabilidade"],["reports","Dashboard"],["coupons","Indicações"]]},{id:"ajustes",nome:"Ajustes",subs:[["settings","Ajustes"],["look","Aparência"],["voucher","Voucher"]]}],admMenuDe=a=>ADM_MENU.find(s=>s.subs.some(([o])=>o===a))||null,ADM_NOMES={today:"admToday",agenda:"admAgenda",tarefas:"admTarefas",consulta:"admConsulta",pipeline:"admPipeline",planilha:"admPlanilha",bookings:"admBookings",transfer:"admTransfer",clients:"admClients",inbox:"admInbox",tours:"admTours",transfers:"admTransfers",precos:"admPrecos",guias:"admGuias",parceiros:"admParceiros",money:"admMoney",reports:"admReports",coupons:"admCoupons",settings:"admSettings",look:"temaTit",voucher:"admVoucher"},ADM_TABS=[...ADM_MENU.flatMap(a=>a.subs.map(([s])=>[s,ADM_NOMES[s]||s])),["tarefas","admTarefas"]];function subNav(a){const s=admMenuDe(a==="tarefas"?"agenda":a);if(!s||s.subs.length<2)return"";a==="tarefas"&&(a="agenda");const o=s.id==="hoje"&&typeof Tarefas<"u"?(()=>{const e=Tarefas.grupos(isoToday());return{n:e.atrasadas.length+e.hoje.length,atras:e.atrasadas.length}})():null;return`<nav class="subnav" aria-label="${esc(s.nome)}">${s.subs.map(([e,l])=>`<a href="#/adm/${e}" class="${e===a?"on":""}" ${e===a?'aria-current="page"':""}>${esc(l)}${e==="agenda"&&o&&o.n?` <span class="agBadge ${o.atras?"bad":""}" aria-label="${o.n} para fazer">${o.n}</span>`:""}</a>`).join("")}</nav>`}function noAuthBanner(){return typeof temNuvem=="function"&&!temNuvem()||typeof isLoggedIn=="function"&&isLoggedIn()?"":`<div class="alert bad nolog">
    <b>⚠ ${t("nlTitle")}</b>
    <p>${t("nlWhy")}</p>
    <p><b>${t("nlWrite")}</b></p>
    <button class="cta sm" id="goProtect">${t("nlCta")}</button>
  </div>`}function arrumaTextosPasseios(){if(typeof tourSeparaTextos!="function")return 0;let a=0;for(const s of Tours.all()){const o=tourSeparaTextos(s);o!==s&&(Tours.update(s.id,{desc:o.desc,includes:o.includes,notIncludes:o.notIncludes,dicas:o.dicas,...o.minHoras!==s.minHoras?{minHoras:o.minHoras}:{}}),a++)}return a&&typeof toast=="function"&&toast(a===1?"Arrumei 1 passeio: incluso e não incluso nos lugares certos":`Arrumei ${a} passeios: incluso e não incluso nos lugares certos`),a}function admShell(a,s){!admShell._textos&&typeof isLoggedIn=="function"&&isLoggedIn()&&(admShell._textos=!0,setTimeout(arrumaTextosPasseios,1200)),typeof cadastroEmDia=="function"&&cadastroEmDia(),typeof itLigar=="function"&&itLigar(()=>redesenhaSuave()),typeof visualAplica=="function"&&visualAplica(!0),app.innerHTML=`
  <div class="adm">
    <aside class="rail">
      <div class="brand">${GUIA_CFG.logoHorizontal?`<img class="rail-logo" src="${esc(GUIA_CFG.logoHorizontal)}" alt="${esc(guiaNegocio())}">`:logoFull({mark:26,sub:"ADM"})}</div>
      <button class="nb nb-ia" id="nbAssist" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:18px;height:18px"><path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9L12 3Z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/></svg>Assistente</button>
      <nav class="menu5">${ADM_MENU.map(e=>{const l=e.subs.some(([d])=>d===a);return`<button class="nb nb5 ${l?"on":""}" data-tab="${e.subs[0][0]}" id="nb-${e.subs[0][0]}" ${l?'aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ADM_IC[e.id]||""}</svg><span>${esc(e.nome)}</span></button>`}).join("")}</nav>
      <div class="railfoot">
        <button class="nb ghost" id="viewSite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:17px;height:17px;vertical-align:-3px;margin-right:6px"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>${t("viewSite")}</button>
        <button class="nb ghost" id="exitAdm">← ${t("exit")}</button>
      </div>
    </aside>
    <main class="stage" id="stage">${noAuthBanner()}${typeof atalhosHtml=="function"?atalhosHtml():""}${subNav(a)}${s}</main>
  </div>`;const o=$("#goProtect");o&&(o.onclick=()=>go("/login")),$$(".nb[data-tab]").forEach(e=>e.onclick=()=>go("/adm/"+e.dataset.tab)),$("#nbAssist")&&($("#nbAssist").onclick=()=>{try{typeof iaAbre=="function"&&iaAbre()}catch{}}),$("#viewSite").onclick=()=>go("/"),$("#exitAdm").onclick=async()=>{isLoggedIn()&&(await authSignOut(),toast(t("loginOut"))),go("/")}}function viewAdm(a,s){a==="today"?admToday(s):a==="pipeline"?admPipeline():a==="parceiros"?admParceiros():a==="guias"?admGuias(s):a==="planilha"?admConsulta(void 0,"planilha"):a==="transfer"?admTransfer():a==="precos"?admPrecos(s):a==="consulta"?admConsulta(s):a==="tarefas"?admTarefas(s):a==="voucher"&&s?opDocVoucher(s):a==="voucher"?admVoucher():a==="orcdoc"?opDocOrc(s):a==="servico"&&s?opDocServico(s):a==="clients"&&s?admFicha(s):a==="tours"&&s?admTourEdit(s):a==="tours"?admTours():a==="transfers"?admTours("transfer"):a==="bookings"?admBookings():a==="money"?admMoney():a==="agenda"?admAgenda():a==="reports"?admReports():a==="clients"?admClients():a==="coupons"?admParcerias():a==="look"?admAparencia():a==="settings"?admSettings():admToday()}function admToday(a){temNuvem()&&!DB.settings.authRequired&&!isLoggedIn()&&!admToday._asked&&(admToday._asked=!0,setTimeout(()=>{confirm(t("protectWhy")+`

`+t("protectNow")+"?")&&go("/login")},900)),admHoje(a)}const STATUS_PILL={live:["ok","live"],draft:["n","draft"],seasonal:["warn","seasonal"]},_tfN=a=>String(a||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),ehTransferX=a=>!!a&&(a.type==="transfer"||a.priceMode==="transfer");function fotosPendentes(){return Object.keys(typeof BIBLIOTECA<"u"?BIBLIOTECA:{}).map(a=>({id:a,e:BIBLIOTECA[a],x:Tours.get(a)})).filter(a=>/^(pending|pending_supplier|needs_retouch)$/.test(a.e.st)&&!(a.x&&/^(data:|https?:)/.test(a.x.photo||"")))}function fotosPendentesHtml(){const a=fotosPendentes(),s=Object.keys(typeof BIBLIOTECA<"u"?BIBLIOTECA:{}).length;if(!a.length)return"";const o={pending_supplier:"Pedir ao parceiro",pending:"Foto própria da Perazzo",needs_retouch:"Retoque (o site usa a foto alternativa)"};return`<details class="fotos-pend" style="margin:22px 0 8px"><summary style="cursor:pointer;padding:12px 0"><b>Fotos oficiais que faltam: ${a.length}</b> <small>(${s-a.length} de ${s} prontas)</small></summary>
    <p class="why">No site, estes serviços mostram a arte da marca com a frase “Fotografia oficial em atualização”. Para colocar a foto, toque em Editar e envie a imagem.</p>
    <div class="tlist">${a.map(e=>`<div class="trow"><div class="tinfo"><b>${esc(e.x?e.x.name.pt:e.id)}</b><small>${esc(e.e.c)} · ${o[e.e.st]}</small></div>${e.x?`<div class="tacts"><a class="mini" href="#/adm/tours/${esc(e.id)}">${t("edit")}</a></div>`:""}</div>`).join("")}</div></details>`}function admTours(a){const s=a==="transfer",o=()=>admTours(a),e=Tours.all().filter(f=>s?ehTransferX(f):!ehTransferX(f)),l=s?admTours._ft=admTours._ft||{q:"",st:"",reg:"",tipo:""}:admTours._f=admTours._f||{q:"",st:"",reg:"",tipo:""},d=[...new Set(e.map(f=>f.region).filter(Boolean))],c=[...new Set(e.map(f=>f.type).filter(Boolean))],u=(f,y,b)=>`<option value="${esc(f)}" ${b===f?"selected":""}>${esc(y)}</option>`;admShell(s?"transfers":"tours",`
    <div class="pagehead"><h1 class="pageh">${s?"Transfers":t("admTours")}</h1>
      <span class="imp-btns"><button class="cta sm soft" id="impAbre">⇪ Importar planilha</button>
      <button class="cta sm" id="newTour">${s?"+ Novo transfer":t("newTour")}</button></span></div>
    ${impHtml()}
    ${s?'<p class="why">Cada trajeto uma vez (ex.: Aeroporto CDG → hotel em Paris), com o preço por carro conforme o número de pessoas. No orçamento, o botão <b>Transfer</b> puxa daqui, igual ao Passeio.</p>':""}
    ${e.length>5?`<div class="tfiltro" role="search">
      <label class="fld tf-q"><span class="sr">Buscar passeio</span><input id="tfQ" type="search" value="${esc(l.q)}" placeholder="Buscar: Versalhes, CDG, Giverny…" autocomplete="off" aria-label="Buscar passeio"></label>
      <label class="fld"><span class="sr">Situação</span><select id="tfSt" aria-label="Situação">${u("","Todos",l.st)}${u("live","No ar",l.st)}${u("draft","Rascunho",l.st)}</select></label>
      ${d.length>1?`<label class="fld"><span class="sr">Onde</span><select id="tfReg" aria-label="Onde">${u("","Lugar",l.reg)}${d.map(f=>u(f,regiaoLabel(f),l.reg)).join("")}</select></label>`:""}
      ${c.length>1?`<label class="fld"><span class="sr">Tipo</span><select id="tfTipo" aria-label="Tipo">${u("","Tipo",l.tipo)}${c.map(f=>u(f,tipoLabel(f),l.tipo)).join("")}</select></label>`:""}
      <span class="tf-n" id="tfN" aria-live="polite"></span>
    </div>`:""}
    ${e.length?`<div class="tlist">${e.map(f=>{const[y,b]=STATUS_PILL[f.status]||STATUS_PILL.draft;return`<div class="trow trow-ph" data-busca="${esc(_tfN([f.name.pt,f.name.en,regiaoLabel(f.region),tipoLabel(f.type),f.id].join(" ")))}" data-st="${esc(f.status||"draft")}" data-reg="${esc(f.region||"")}" data-tipo="${esc(f.type||"")}">
        <span class="ph sm" style="background-image:url(${esc(f.photo)})"></span>
        <div class="tinfo"><b>${esc(f.name.pt)}</b>
          <small>${esc(tipoLabel(f.type))} · ${ehTransferX(f)&&f.priceMode==="transfer"?ehSobConsulta(f)?t("sobConsulta"):"a partir de "+eur(precoVitrine(f))+" por carro":`${ehSobConsulta(f)?t("sobConsulta"):eur(f.price)} ${f.priceMode==="session"?t("perSession"):f.priceMode==="hora"?t("perHour"):t("perPerson")}`} · ${regiaoLabel(f.region)}</small></div>
        <span class="pill ${y}">${t(b)}</span>
        <div class="tacts">
          <button class="mini" data-edit="${f.id}">${t("edit")}</button>
          <button class="mini" data-dup="${f.id}">${t("duplicate")}</button>
          <button class="mini ghost" data-togg="${f.id}">${f.status==="draft"?"▶":"⏸"}</button>
          <button class="mini danger" data-del="${f.id}">×</button>
        </div></div>`}).join("")}</div>`:`<div class="emptybox"><p>${s?"Nenhum transfer cadastrado ainda.":t("emptyTours")}</p><button class="cta" id="newTour2">${s?"Cadastrar o primeiro transfer":t("firstTour")}</button></div>`}
    <p class="why tf-nada" id="tfNada" hidden>Nenhum ${s?"transfer":"passeio"} com esse filtro. <button type="button" class="linkbtn" id="tfLimpa">Limpar o filtro</button></p>
    ${fotosPendentesHtml()}`);const n=()=>{const f=_tfN(l.q).split(/\s+/).filter(Boolean);let y=0;$$(".tlist .trow[data-busca]").forEach(C=>{const T=f.every(S=>C.dataset.busca.includes(S))&&(!l.st||(l.st==="draft"?C.dataset.st==="draft":C.dataset.st!=="draft"))&&(!l.reg||C.dataset.reg===l.reg)&&(!l.tipo||C.dataset.tipo===l.tipo);C.style.display=T?"":"none",T&&y++});const b=$("#tfN");b&&(b.textContent=y===e.length?`${y} ${s?"transfers":"passeios"}`:`${y} de ${e.length}`);const D=$("#tfNada");D&&(D.hidden=!!y||!e.length)},m=$("#tfQ");m&&(m.oninput=()=>{l.q=m.value,n()});for(const[f,y]of[["#tfSt","st"],["#tfReg","reg"],["#tfTipo","tipo"]]){const b=$(f);b&&(b.onchange=()=>{l[y]=b.value,n()})}const w=$("#tfLimpa");w&&(w.onclick=()=>{Object.assign(l,{q:"",st:"",reg:"",tipo:""}),o()}),n(),impLiga(o),$("#newTour")?.addEventListener("click",()=>admTourEdit("new",s?"transfer":"")),$("#newTour2")?.addEventListener("click",()=>admTourEdit("new",s?"transfer":"")),$$("[data-edit]").forEach(f=>f.onclick=()=>go("/adm/tours/"+f.dataset.edit)),$$("[data-dup]").forEach(f=>f.onclick=()=>{const y=Tours.duplicate(f.dataset.dup);toast(t("duplicated",{n:y.name.pt})),o()}),$$("[data-togg]").forEach(f=>f.onclick=()=>{const y=Tours.get(f.dataset.togg);Tours.update(y.id,{status:y.status==="draft"?"live":"draft"}),toast(y.status==="draft"?t("published"):t("unpublished")),o()}),$$("[data-del]").forEach(f=>f.onclick=()=>{const y=Tours.get(f.dataset.del),b=Tours.futureBookings(y.id).length,D=t("delTour",{n:y.name.pt})+(b?`
`+t("delTourN",{n:b}):"");confirm(D)&&(Tours.remove(y.id),o())})}const IMP_COLS=[["codigo","código"],["nome_pt","nome (português)"],["nome_en","nome (inglês)"],["nome_es","nome (espanhol)"],["categoria","categoria"],["tipo","tipo"],["regiao","região"],["chamada","chamada curta"],["descricao_pt","descrição (português)"],["descricao_en","descrição (inglês)"],["preco_1a2","valor 1–2 pessoas"],["preco_3a4","valor 3–4 pessoas"],["preco_5a7","valor 5–7 pessoas"],["preco_pessoa","valor por pessoa"],["sob_consulta","sob consulta (sim/não)"],["duracao","duração"],["encontro","ponto de encontro"],["antecedencia","antecedência (dias)"],["foto","foto (link)"],["situacao","situação (no ar/rascunho)"]];function _impNorm(a){return String(a||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim()}function _impCats(){return(typeof CONTEUDO<"u"&&CONTEUDO.categorias||[]).map(a=>[a.id,a.nome&&(a.nome.pt||tl(a.nome))||a.id])}function _impAcha(a,s){const o=_impNorm(a);if(!o)return"";const e=s.find(([l,...d])=>_impNorm(l)===o||d.some(c=>_impNorm(c)===o))||s.find(([l,...d])=>d.some(c=>_impNorm(c).startsWith(o)));return e?e[0]:null}function _impNum(a){const s=String(a||"").trim();return s?_valorPlanilha(s):null}function _impSim(a){return/^(s|sim|yes|y|x|1|true|oui)$/i.test(String(a||"").trim())}function _impLinha(a){const s=Array.isArray(a.tabela)?a.tabela:[],o=_impCats();return[a.codigo||a.id,a.name?.pt||"",a.name?.en||"",a.name?.es||"",(o.find(e=>e[0]===a.categoria)||[,a.categoria||""])[1],tipoLabel(a.type),regiaoLabel(a.region),a.tagline?.pt||"",a.desc?.pt||"",a.desc?.en||"",a.priceMode==="tabela"&&s[0]||"",a.priceMode==="tabela"&&s[2]||"",a.priceMode==="tabela"&&s[4]||"",a.priceMode!=="tabela"&&a.price||"",a.reserva==="consulta"?"sim":"não",a.duration||"",a.meeting||"",a.antecedencia||"",/^https?:/.test(a.photo||"")?a.photo:"",a.status==="live"?"no ar":"rascunho"]}function impBaixarModelo(){const a=IMP_COLS.map(e=>e[1]),s=["EXEMPLO-1","Transfer Aeroporto de Beauvais ↔ Paris","Beauvais Airport ↔ Paris transfer","Traslado Aeropuerto de Beauvais ↔ París","Transfers privativos","Transfer","Arredores","Porta a porta, com o motorista esperando no desembarque.","Transfer privativo entre o Aeroporto de Beauvais e o seu hotel em Paris.","Private transfer between Beauvais Airport and your hotel in Paris.","250","270","300","","não","Por trecho","Aeroporto de Beauvais ou o seu hotel","3","","rascunho"],o=["EXEMPLO-2","Cruzeiro com jantar no Sena","Seine dinner cruise","Crucero con cena en el Sena","Experiências em Paris e arredores","Experiência / city tour","Paris","Jantar navegando pelo Sena, com a cidade iluminada.","Jantar a bordo com vista para os monumentos de Paris.","Dinner on board with views of the Paris landmarks.","","","","95","sim","2h30","Porto de embarque no Sena","","https://…/foto.jpg","rascunho"];opBaixa("perazzo-planilha-de-servicos-EXEMPLO.csv",[a,s,o])}function impBaixarCatalogo(){opBaixa("perazzo-catalogo-"+isoToday()+".csv",[IMP_COLS.map(a=>a[1]),...Tours.all().map(_impLinha)])}function impPlano(a){const s=lerCsv(a);if(s.length<2)return{erro:"A planilha está vazia ou sem cabeçalho."};const o=s[0].map(_impNorm),e={};if(IMP_COLS.forEach(([c,u])=>{const n=o.findIndex(m=>m===_impNorm(u)||m===_impNorm(c));n>=0&&(e[c]=n)}),e.nome_pt==null&&e.codigo==null)return{erro:'Não achei as colunas "código" e "nome (português)". Use a planilha de exemplo.'};const l=[...tiposTour(),...TIPOS_PADRAO,...[...new Set(Tours.all().map(c=>c.type).filter(Boolean))].map(c=>[c,tipoLabel(c)])],d={novos:[],muda:[],erros:[],pulados:0};return s.slice(1).forEach((c,u)=>{const n=r=>e[r]==null?"":String(c[e[r]]??"").trim(),m=u+2,w=n("codigo");if(/^exemplo/i.test(w)){d.pulados++;return}const f=w?Tours.all().find(r=>_impNorm(r.codigo)===_impNorm(w)||_impNorm(r.id)===_impNorm(w)):null,y=n("nome_pt");if(!f&&!y){d.erros.push(`linha ${m}: falta o nome (português)`);return}const b={},D=d.erros.length;if((y||n("nome_en")||n("nome_es"))&&(b.name={...f?.name||{},...y?{pt:y}:{},...n("nome_en")?{en:n("nome_en")}:{},...n("nome_es")?{es:n("nome_es")}:{}}),n("categoria")){const r=_impAcha(n("categoria"),_impCats());r?b.categoria=r:d.erros.push(`linha ${m}: categoria "${n("categoria")}" não existe`)}if(n("tipo")){const r=_impAcha(n("tipo"),l);r?b.type=r:d.erros.push(`linha ${m}: tipo "${n("tipo")}" não existe`)}if(n("regiao")){const r=_impAcha(n("regiao"),regioes());r?b.region=r:d.erros.push(`linha ${m}: região "${n("regiao")}" não existe`)}n("chamada")&&(b.tagline={...f?.tagline||{},pt:n("chamada")}),(n("descricao_pt")||n("descricao_en"))&&(b.desc={...f?.desc||{},...n("descricao_pt")?{pt:n("descricao_pt")}:{},...n("descricao_en")?{en:n("descricao_en")}:{}});const C=_impNum(n("preco_1a2")),T=_impNum(n("preco_3a4")),S=_impNum(n("preco_5a7")),g=_impNum(n("preco_pessoa"));if(C!=null||T!=null||S!=null){const r=C||0,i=T??r,p=S??i,v=Array(20).fill(0);[0,1].forEach(h=>{v[h]=r}),[2,3].forEach(h=>{v[h]=i}),[4,5,6].forEach(h=>{v[h]=p}),Object.assign(b,{priceMode:"tabela",tabela:v,price:0})}else g!=null&&Object.assign(b,f&&f.priceMode!=="tabela"?{price:g}:{priceMode:"pp",price:g});if(n("sob_consulta")){const r=_impSim(n("sob_consulta"));r&&(!f||f.reserva!=="consulta")&&Object.assign(b,{reserva:"consulta",dataLivre:!1}),!r&&(!f||f.reserva==="consulta")&&Object.assign(b,{reserva:"imediata",dataLivre:!0})}n("duracao")&&(b.duration=n("duracao")),n("encontro")&&(b.meeting=n("encontro")),n("antecedencia")&&(b.antecedencia=Math.max(0,parseInt(n("antecedencia"),10)||0)),n("foto")&&(/^https?:\/\//.test(n("foto"))?b.photo=n("foto"):d.erros.push(`linha ${m}: a foto precisa ser um link (https://…)`)),n("situacao")&&(b.status=/no ar|ativo|live|publicad/i.test(n("situacao"))?"live":"draft"),!(d.erros.length>D)&&(f&&Object.keys(b).forEach(r=>{JSON.stringify(f[r]??null)===JSON.stringify(b[r])&&delete b[r]}),f?Object.keys(b).length&&d.muda.push({id:f.id,nome:f.name.pt,p:b}):d.novos.push({codigo:w,p:b}))}),d}function impAplica(a){a.muda.forEach(s=>Tours.update(s.id,s.p)),a.novos.forEach(({codigo:s,p:o})=>{const e={type:"day",region:(regioes()[0]||[""])[0],modalidade:"privativo",reserva:"imediata",dataLivre:!0,antecedencia:3,stops:[],fotos:[],includes:{pt:[],en:[]},notIncludes:{pt:[],en:[]},desc:{pt:""},tagline:{pt:""},price:0,priceMode:"tabela",tabela:Array(20).fill(0),min:1,max:7,payPolicy:"full",status:"draft",photo:"",duration:"",meeting:""},l=Object.assign(e,o,{codigo:s||""});l.name=Object.assign({pt:""},o.name||{}),l.reserva==="consulta"&&(l.dataLivre=!1),Tours.create(l)}),typeof cloudPushState=="function"&&cloudPushState()}function impLiga(a){const s=$("#impBox");s&&($("#impAbre").onclick=()=>{s.hidden=!s.hidden,s.hidden||s.scrollIntoView({block:"nearest",behavior:"smooth"})},$("#impModelo").onclick=impBaixarModelo,$("#impCat").onclick=impBaixarCatalogo,$("#impArq").onchange=async o=>{const e=o.target.files&&o.target.files[0];if(!e)return;if(!/\.csv$/i.test(e.name)&&!/csv|text/.test(e.type)){toast("Salve a planilha como CSV (Arquivo › Fazer download › .csv) e escolha de novo."),o.target.value="";return}const l=impPlano(await e.text());o.target.value="";const d=$("#impRes");if(l.erro){d.innerHTML=`<p class="why" style="color:#A33">${esc(l.erro)}</p>`;return}const c=(n,m)=>n.slice(0,8).map(m).join("")+(n.length>8?`<li>… e mais ${n.length-8}</li>`:"");d.innerHTML=`
      <p><b>${l.novos.length}</b> ${l.novos.length===1?"serviço novo":"serviços novos"} · <b>${l.muda.length}</b> ${l.muda.length===1?"atualizado":"atualizados"}${l.pulados?` · ${l.pulados} de exemplo ignorados`:""}${l.erros.length?` · <b style="color:#A33">${l.erros.length} com erro (ficam de fora)</b>`:""}</p>
      ${l.novos.length?`<ul class="imp-l">${c(l.novos,n=>`<li>＋ ${esc(n.p.name?.pt||n.codigo)}${n.p.status==="live"?" <small>(no ar)</small>":" <small>(rascunho)</small>"}</li>`)}</ul>`:""}
      ${l.muda.length?`<ul class="imp-l">${c(l.muda,n=>`<li>✎ ${esc(n.nome)} <small>(${Object.keys(n.p).length} ${Object.keys(n.p).length===1?"campo":"campos"})</small></li>`)}</ul>`:""}
      ${l.erros.length?`<ul class="imp-l imp-erro">${c(l.erros,n=>`<li>${esc(n)}</li>`)}</ul>`:""}
      ${l.novos.length||l.muda.length?'<button class="cta sm" id="impOk">Importar agora</button>':'<p class="why">Nada para importar.</p>'}`;const u=$("#impOk");u&&(u.onclick=()=>{impAplica(l),toast(`Pronto: ${l.novos.length} ${l.novos.length===1?"novo":"novos"}, ${l.muda.length} ${l.muda.length===1?"atualizado":"atualizados"}`),a()})})}function impHtml(){return`<section class="card imp-box" id="impBox" hidden>
      <h3>Importar serviços por planilha</h3>
      <ol class="imp-passos">
        <li><button class="mini" id="impModelo">Baixar a planilha de exemplo</button> ou <button class="mini" id="impCat">baixar o catálogo atual</button></li>
        <li>Preencha no Excel ou no Google Planilhas, uma linha por serviço. Os valores 1–2, 3–4 e 5–7 são por serviço; "valor por pessoa" é para experiências. As linhas EXEMPLO são ignoradas.</li>
        <li>Salve como <b>CSV</b> (Google Planilhas: Arquivo › Fazer download › .csv; Excel: Salvar como › CSV) e escolha o arquivo:
          <label class="cta sm soft imp-arq">Escolher a planilha<input type="file" id="impArq" accept=".csv,text/csv" hidden></label></li>
      </ol>
      <p class="why">Com o <b>código</b> de um serviço que já existe, a linha <b>atualiza</b> só as colunas preenchidas. Sem código (ou código novo), cria um serviço novo, como <b>rascunho</b>, a não ser que a situação diga "no ar". Nada é apagado. Você vê o resumo antes de confirmar.</p>
      <div id="impRes" aria-live="polite"></div>
    </section>`}function trfLinhaEd(a){const s=o=>a[o]===void 0||a[o]===null?"":esc(String(a[o]));return`<tr>
    <td><input class="tp" type="number" min="1" max="40" value="${s("pax")}" aria-label="${t("edTrfPax")}"></td>
    <td><input class="tv" value="${s("veiculo")}" placeholder="carro" aria-label="${t("edTrfVeic")}"></td>
    <td><input class="tm" value="${s("malas")}" placeholder="2 malas médias e 2 bordo" aria-label="${t("edTrfMalas")}"></td>
    <td><input class="td" type="number" min="0" value="${s("dia")}" aria-label="${t("trfDay")}"></td>
    <td><input class="tn" type="number" min="0" value="${s("noite")}" aria-label="${t("trfNight")}"></td>
    <td><input class="ts" type="number" min="0" value="${s("sinal")}" aria-label="${t("edTrfSinal")}"></td>
    <td><button type="button" class="mini ico" data-trfdel aria-label="${t("edRemove")}">×</button></td>
  </tr>`}function ingLinhaEd(a){const s=o=>o==null?"":esc(String(o));return`<tr>
    <td><input class="in" value="${s(a.nome&&a.nome.pt)}" placeholder="Museu (ingresso)" aria-label="${t("edIngNome")}"></td>
    <td><input class="ig" type="number" min="0" max="99" value="${s(a.gratisAte)}" placeholder="—" aria-label="${t("edIngGratis")}"></td>
    <td><input class="ir" type="number" min="0" step="0.5" value="${s(a.reduzido)}" placeholder="—" aria-label="${t("edIngRed")}"></td>
    <td><input class="ira" type="number" min="0" max="99" value="${s(a.reduzidoAte)}" placeholder="—" aria-label="${t("edIngRedAte")}"></td>
    <td><input class="ii" type="number" min="0" step="0.5" value="${s(a.inteiro)}" aria-label="${t("edIngInteiro")}"></td>
    <td><input class="igu" type="number" min="0" step="0.5" value="${s(a.guia)}" placeholder="—" aria-label="${t("edIngGuia")}"></td>
    <td style="text-align:center"><input class="idia" type="checkbox" ${a.noDia?"checked":""} aria-label="${t("edIngDia")}"></td>
    <td><button type="button" class="mini ico" data-ingdel aria-label="${t("edRemove")}">×</button></td>
  </tr>`}function lerIngLinhas(){const a=s=>s===""?null:+s;return $$("#ingRows tr").map(s=>{const o=l=>(s.querySelector("."+l)||{}).value??"",e=String(o("in")).trim();return{nome:{pt:e,en:e},gratisAte:a(o("ig")),reduzido:+o("ir")||0,reduzidoAte:a(o("ira")),inteiro:+o("ii")||0,guia:+o("igu")||0,noDia:!!(s.querySelector(".idia")||{}).checked}}).filter(s=>s.nome.pt&&(s.inteiro>0||s.reduzido>0))}function lerTrfLinhas(){return $$("#trfRows tr").map(a=>{const s=o=>(a.querySelector("."+o)||{}).value||"";return{pax:+s("tp")||0,veiculo:s("tv").trim(),malas:s("tm").trim(),dia:+s("td")||0,noite:+s("tn")||0,sinal:+s("ts")||0}}).filter(a=>a.pax>0&&(a.dia>0||a.noite>0)).sort((a,s)=>a.pax-s.pax||a.dia-s.dia)}function admTourEdit(a,s){const o=a==="new",e=o?s==="transfer"?{type:"transfer",region:regioes()[0][0],name:{pt:"",en:""},desc:{pt:"",en:""},meeting:{pt:"No hotel ou no desembarque do aeroporto, com o motorista",en:"At your hotel or at the airport arrivals, with the driver"},photo:"capa.jpg",price:0,priceMode:"transfer",min:1,max:7,transfer:{linhas:[]},payPolicy:"split",status:"draft"}:{type:"walk",region:regioes()[0][0],name:{pt:"",en:""},desc:{pt:"",en:""},meeting:{pt:"",en:""},photo:"capa.jpg",price:45,priceMode:"pp",min:2,max:12,payPolicy:"split",status:"draft"}:Tours.get(a),l=ehTransferX(e)?"/adm/transfers":"/adm/tours";if(!e)return go("/adm/tours");const d=(r,i)=>r.map(([p,v])=>`<option value="${p}" ${i===p?"selected":""}>${t(v)}</option>`).join("");admShell(ehTransferX(e)?"transfers":"tours",`
    <button class="linkbtn" id="bkT" aria-label="${ehTransferX(e)?"Transfers":t("admTours")}">← ${ehTransferX(e)?"Transfers":t("admTours")}</button>
    <h1 class="pageh">${o?ehTransferX(e)?"Novo transfer":t("newTour").replace("+ ",""):esc(e.name.pt)}</h1>
    <div class="formgrid">
      <section class="card">
        <label class="fld">${t("tType")}<select id="fType">${tipoOpts(e.type)}</select></label>
        <button type="button" class="linkbtn edl-lk" data-edlista="tipos">editar a lista de tipos</button>
        <label class="fld">${t("tRegion")}<select id="fRegion">${regiaoOpts(e.region)}</select></label>
        <button type="button" class="linkbtn edl-lk" data-edlista="regioes">editar a lista de lugares</button>
        ${typeof CONTEUDO<"u"&&(CONTEUDO.categorias||[]).length?(()=>{const r=(i,p)=>(CONTEUDO[i]||[]).map(v=>`<option value="${v[0]}" ${p===v[0]?"selected":""}>${esc(opcaoNome(v))}</option>`).join("");return`<div class="frow">
          <label class="fld">${L3("Categoria no site","Category on the site","Categoría en el sitio")}<select id="fCat"><option value="">${L3("— sem categoria —","— none —","— sin categoría —")}</option>
            ${CONTEUDO.categorias.map(i=>`<option value="${i.id}" ${e.categoria===i.id?"selected":""}>${esc(tl(i.nome))}</option>`).join("")}</select></label>
          <label class="fld">${L3("Modalidade","Type","Modalidad")}<select id="fModal"><option value="">—</option>${r("modalidades",e.modalidade)}</select></label>
        </div>
        <div class="frow">
          <label class="fld">${L3("Transfer","Transfer","Traslado")}<select id="fTrfInc"><option value="">—</option>${r("transfers",e.transferInc)}</select></label>
          <label class="fld">${L3("Como reserva","How it is booked","Cómo se reserva")}<select id="fReserva">
            <option value="imediata" ${e.reserva!=="consulta"?"selected":""}>${L3("Na hora, pelo calendário","Instantly, from the calendar","Al instante, por el calendario")}</option>
            <option value="consulta" ${e.reserva==="consulta"?"selected":""}>${L3("Consultar disponibilidade","Check availability","Consultar disponibilidad")}</option></select></label>
        </div>
        <label class="fld">${L3("Horários de início","Start times","Horarios de inicio")}<input id="fHorarios" value="${esc(horariosTxt(e.horarios))}" placeholder="09:00, 10:00, 08:00-08:45 (sáb-qui), 14:00-14:30 (sex)">
          <small class="why">${L3('Com "Na hora": o cliente escolhe a data e um destes horários e reserva direto. Janela de busca: 08:00-08:45. Só alguns dias: (sáb-qui), (sex), (seg/qua). Em branco, valem as saídas do calendário.','With "Instantly": the guest picks a date and one of these times. Pickup window: 08:00-08:45. Some days only: (sat-thu) in Portuguese day names. Blank = calendar departures.','Con "Al instante": el cliente elige la fecha y uno de estos horarios. Ventana: 08:00-08:45. Solo algunos días: (sáb-qui). En blanco, valen las salidas del calendario.')}</small></label>
        <div class="frow">
          <label class="fld">${L3("Idiomas do guia para escolher","Guide languages to choose from","Idiomas del guía para elegir")}<input id="fIdiomasGuia" value="${esc((e.idiomasGuia||[]).join(", "))}" placeholder="en, es"></label>
          <label class="fld">${L3("Preço de criança","Child price","Precio de niño")}<input id="fPrecoCri" type="number" min="0" value="${+e.precoCrianca||""}" placeholder="—"></label>
          <label class="fld">${L3("Criança até (anos)","Child up to (age)","Niño hasta (años)")}<input id="fIdadeCri" type="number" min="0" max="17" value="${+e.idadeCrianca||""}" placeholder="12"></label>
        </div>
        <small class="why">${L3('Se depende do parceiro confirmar, use "Consultar disponibilidade": o botão do site muda e o cliente vê que pedido não é reserva confirmada.','If a partner has to confirm, choose "Check availability": the button changes and the guest sees a request is not a confirmed booking.','Si depende de que el socio confirme, usa "Consultar disponibilidad": el botón cambia y el cliente ve que un pedido no es una reserva confirmada.')}</small>
        <label class="fld">${L3("Idioma do passeio","Tour language","Idioma del paseo")}<input id="fIdiomaPt" value="${esc(e.idioma&&(e.idioma.pt||(typeof e.idioma=="string"?e.idioma:""))||"")}" placeholder="${L3("ex.: Português (guia brasileiro)","e.g. Portuguese (Brazilian guide)","ej.: Portugués (guía brasileña)")}"></label>
        <label class="fld campo-en">${L3("Idioma do passeio","Tour language","Idioma del paseo")} (EN)<input id="fIdiomaEn" value="${esc(e.idioma&&e.idioma.en||"")}"></label>
        <div class="frow">
          <label class="fld">${L3("Moeda do preço","Price currency","Moneda del precio")}<select id="fMoeda">
            <option value="">${moedaCodigo()}</option>
            ${["USD","EUR","BRL"].filter(i=>i!==moedaCodigo()).map(i=>`<option value="${i}" ${e.moeda===i?"selected":""}>${i}</option>`).join("")}</select></label>
          <label class="fld">${L3("O preço vale","The price is","El precio es")}<input id="fUnidPt" value="${esc(e.unidade&&e.unidade.pt||"")}" placeholder="${L3("ex.: por veículo (até 5 pessoas)","e.g. per vehicle (up to 5 people)","ej.: por vehículo (hasta 5 personas)")}"></label>
        </div>
        <label class="fld campo-en">${L3("O preço vale","The price is","El precio es")} (EN)<input id="fUnidEn" value="${esc(e.unidade&&e.unidade.en||"")}"></label>
        <div class="fld" id="opcEd">${L3("Opções (preço e link de cada uma)","Options (price and link of each)","Opciones (precio y enlace de cada una)")}
          <div class="opced-l">${(e.opcoes||[]).map((i,p)=>opcEdLinha(i,p)).join("")}</div>
          <button type="button" class="cta soft sm" id="opcMais">+ ${L3("opção","option","opción")}</button>
          <small class="why">${L3("Ex.: sedan / van, 4 / 8 horas. Com opções, o preço de cada uma vale no lugar do preço base.","E.g. prime / non-prime. With options, each option price replaces the base price.","Ej.: prime / non-prime. Con opciones, el precio de cada una sustituye al precio base.")}</small></div>
        <label class="fld">${L3("Link de pagamento","Payment link","Enlace de pago")}<input id="fLinkPag" type="url" inputmode="url" value="${esc(e.linkPagamento||"")}" placeholder="https://…">
          <small class="why">${L3('Aparece como "Pagar pelo link seguro", para quem já combinou a data.','Shown as "Pay with the secure link", for guests who already agreed the date.','Aparece como "Pagar con el enlace seguro", para quien ya acordó la fecha.')}</small></label>
        <label class="fld">${L3("Para quem é","Who it is for","Para quién es")}<textarea id="fQuemPt" rows="2">${esc(e.paraQuem&&e.paraQuem.pt||"")}</textarea></label>
        <label class="fld campo-en">${L3("Para quem é","Who it is for","Para quién es")} (EN)<textarea id="fQuemEn" rows="2">${esc(e.paraQuem&&e.paraQuem.en||"")}</textarea></label>`})():""}
        <label class="fld">${t("tName")}<input id="fNamePt" value="${esc(e.name.pt)}"></label>
        <label class="optin enswitch"><input type="checkbox" id="verEn">
          <span><b>${t("enVer")}</b><small>${t("enAuto")}</small></span></label>
        <label class="fld campo-en">${t("tNameEn")}<input id="fNameEn" value="${esc(e.name.en)}"></label>
        <label class="fld">${t("edTagline")}<input id="fTagPt" value="${esc(e.tagline&&e.tagline.pt||"")}" placeholder="Entre vinhedos, castelos e vilarejos iluminados"><small class="why">${t("edTaglineWhy")}</small></label>
        <label class="fld campo-en">${t("edTagline")} (EN)<input id="fTagEn" value="${esc(e.tagline&&e.tagline.en||"")}"></label>
        <label class="fld">${t("tDesc")}<textarea id="fDescPt">${esc(e.desc.pt)}</textarea><small class="why">${t("tDescHelp")} ${L3("Só o programa — o incluso, o não incluso e os avisos têm campos próprios mais abaixo. Colou tudo junto? O app separa sozinho.","Just the programme — included, not included and notes have their own fields below. Pasted it all together? The app splits it for you.","Solo el programa — lo incluido, lo no incluido y los avisos tienen campos propios más abajo. ¿Pegaste todo junto? La app lo separa sola.")}</small><small class="why tsep-ok" id="fDescSep" aria-live="polite" hidden></small></label>
        <label class="fld campo-en">${t("tDescEn")}<textarea id="fDescEn">${esc(e.desc.en)}</textarea></label>
        <label class="fld">${t("tMeeting")}<input id="fMeetPt" value="${esc(noIdioma(e.meeting))}"></label>
        <label class="fld campo-en">${t("tMeeting")} (EN)<input id="fMeetEn" value="${esc(e.meeting&&e.meeting.en||"")}"></label>
        ${typeof Pontos<"u"&&Pontos.all().length?`<div class="fld tp-pontos">Pontos de encontro deste passeio <small class="why">marque os que valem; o ◉ é o normal. No voucher você escolhe o de cada cliente. (A lista fica em Ajustes.)</small>
          ${Pontos.all().map(r=>`<label class="tp-ponto"><input type="checkbox" data-tpponto="${esc(r.id)}" ${(e.pontos||[]).includes(r.id)?"checked":""}><span>${esc(r.nome)}</span>
            <input type="radio" name="tpPadrao" value="${esc(r.id)}" ${e.pontoPadrao===r.id?"checked":""} aria-label="ponto normal"></label>`).join("")}</div>`:""}
        <div class="fld">${t("tPhoto")}
          <div class="photopick">
            <span class="pprev" id="pPrev" style="background-image:url(${esc(e.photo||"")})">${e.photo?"":"<i>+</i>"}</span>
            <div class="ppinfo">
              <input type="file" accept="image/*" id="fPhoto">
              <small class="why">${t("tPhotoHelp")}</small>
            </div>
          </div>
        </div>
        ${`<div class="fld">${L3("Galeria","Gallery","Galería")} <small class="why">${L3('Todas aparecem na página do passeio. × tira a foto; "Capa" põe no topo.','All of them show on the tour page. × removes a photo; "Cover" puts it on top.','Todas aparecen en la página del paseo. × quita la foto; "Portada" la pone arriba.')}</small>
          <label class="mini galed-mais">${L3("+ fotos","+ photos","+ fotos")}<input type="file" accept="image/*" multiple id="fGal" hidden></label><small class="why" id="fGalSt" aria-live="polite"></small>
          <div class="galed" id="galEd">${(e.fotos||[]).map(r=>`<span class="galed-it ${r===e.photo?"capa":""}" data-f="${esc(r)}"><img src="${esc(r)}" alt="">
            <button type="button" class="galed-x" data-galdel aria-label="${L3("Tirar foto","Remove photo","Quitar foto")}">×</button>
            <button type="button" class="galed-capa" data-galcapa>${L3("Capa","Cover","Portada")}</button></span>`).join("")}</div></div>`}
      </section>
      <section class="card">
        <h3>${t("edMoney")}</h3>
        <div class="frow">
          <label class="fld">${t("tPrice")}<input id="fPrice" type="number" value="${e.price}"></label>
          <label class="fld">${t("tPriceMode")}<select id="fMode">${d([["pp","perPerson"],["session","perSession"],["hora","perHour"],["tabela","perTable"],["transfer","perTransfer"]],e.priceMode)}</select></label>
          <label class="fld ${e.priceMode==="hora"?"":"hide"}" id="fMinHorasWrap">${L3("Mínimo de horas","Minimum hours","Mínimo de horas")}<input id="fMinHoras" type="number" min="1" step="1" inputmode="numeric" value="${+e.minHoras||1}"></label>
        </div>

        <div id="tabWrap" class="${e.priceMode==="tabela"?"":"hide"}">
          <div class="rulesep"></div>
          <b>${t("edTable")}</b>
          <p class="why">${t("edTableWhy")}</p>
          <div class="ptabedit">
            ${Array.from({length:TABELA_MAX},(r,i)=>`
              <label class="fld sm"><span>${t("edTablePax",{n:i+1})}</span>
                <input class="ftab" data-i="${i}" type="number" min="0" inputmode="numeric"
                       value="${e.tabela&&+e.tabela[i]||""}"></label>`).join("")}
          </div>
        </div>

        <div id="trfWrap" class="${e.priceMode==="transfer"?"":"hide"}">
          <div class="rulesep"></div>
          <b>${t("edTrf")}</b>
          <p class="why">${t("edTrfWhy")}</p>
          <div class="trfedit-wrap"><table class="trfedit">
            <thead><tr><th>${t("edTrfPax")}</th><th>${t("edTrfVeic")}</th><th>${t("edTrfMalas")}</th><th>${t("trfDay")}</th><th>${t("trfNight")}</th><th>${t("edTrfSinal")}</th><th></th></tr></thead>
            <tbody id="trfRows">${(e.transfer&&e.transfer.linhas||[]).map(trfLinhaEd).join("")}</tbody>
          </table></div>
          <button type="button" class="mini" id="trfAdd">${t("edTrfAdd")}</button>
        </div>

        <div class="rulesep"></div>
        <b>${t("edIng")}</b>
        <p class="why">${t("edIngWhy")}</p>
        <div class="trfedit-wrap"><table class="trfedit ingedit">
          <thead><tr><th>${t("edIngNome")}</th><th>${t("edIngGratis")}</th><th>${t("edIngRed")}</th><th>${t("edIngRedAte")}</th><th>${t("edIngInteiro")}</th><th>${t("edIngGuia")}</th><th>${t("edIngDia")}</th><th></th></tr></thead>
          <tbody id="ingRows">${(e.ingressos||[]).map(ingLinhaEd).join("")}</tbody>
        </table></div>
        <button type="button" class="mini" id="ingAdd">${t("edIngAdd")}</button>

        <div class="rulesep"></div>
        <b>${t("edEarly")}</b>
        <p class="why">${t("edEarlyWhy")}</p>
        <div class="frow">
          <label class="fld">${t("edEarlySeats")}<input id="fEarlyN" type="number" min="0" value="${e.earlySeats||0}" placeholder="3"></label>
          <label class="fld">${t("edLatePrice")}<input id="fLate" type="number" min="0" value="${e.priceLate||0}" placeholder="225"></label>
        </div>
        <label class="fld">${t("edPriceNote")}<input id="fPNotePt" value="${esc(e.priceNote&&e.priceNote.pt||"")}" placeholder="Valor especial para as primeiras reservas, sujeito a disponibilidade."></label>
        <label class="fld campo-en">${t("edPriceNote")} (EN)<input id="fPNoteEn" value="${esc(e.priceNote&&e.priceNote.en||"")}"></label>

        <div class="rulesep"></div>
        <b>${t("edGroup")}</b>
        <div class="frow">
          <label class="fld">${t("tMin")}<input id="fMin" type="number" value="${e.min}"><small class="why">${t("edMinWhy")}</small></label>
          <label class="fld">${t("tMax")}<input id="fMax" type="number" value="${e.max}"></label>
        </div>
        <label class="optin"><input type="checkbox" id="fKids" ${e.criancas===!1?"":"checked"}>
          <span><b>${t("edKids")}</b><small>${t("edKidsWhy")}</small></span></label>
        <label class="fld">${t("edIdadeMin")}<input id="fIdadeMin" type="number" min="0" max="99" value="${+e.idadeMin||""}" placeholder="—"><small class="why">${t("edIdadeMinWhy")}</small></label>

        <div class="rulesep"></div>
        <b>${t("edTerms")}</b>
        <div class="frow">
          <label class="fld">${t("tPay")}<select id="fPay">${d([["full","tPayFull"],["split","tPaySplit"],["sinal","tPaySinal"]],e.payPolicy)}</select></label>
          <label class="fld">${t("edBalanceDays")}<input id="fBalDays" type="number" min="0" value="${e.balanceDays||1}"><small class="why">${t("edBalanceWhy")}</small></label>
        </div>
        <label class="fld">${t("edCancel")}<input id="fCancelPt" value="${esc(e.cancel&&e.cancel.pt||"")}" placeholder="Cancelamento gratis ate 48h antes"><small class="why">${t("edCancelWhy")}</small></label>
        <label class="fld campo-en">${t("edCancel")} (EN)<input id="fCancelEn" value="${esc(e.cancel&&e.cancel.en||"")}"></label>
        <label class="fld">${LANG==="en"?"Good to know (page and voucher)":"Orientações (na página e no voucher)"}<textarea id="fDicasPt" rows="3" placeholder="${LANG==="en"?"What the guest needs on the day: dress code, where to meet...":"O que o cliente precisa saber no dia: como se vestir, onde encontrar, o que levar..."}">${esc(e.dicas&&e.dicas.pt||"")}</textarea></label>
        <label class="fld campo-en">${LANG==="en"?"Tips for the voucher":"Dicas para o voucher"} (EN)<textarea id="fDicasEn" rows="3">${esc(e.dicas&&e.dicas.en||"")}</textarea></label>
        <div class="btnrow">
          <button class="cta sm" id="savePub">${t("savePub")}</button>
          <button class="mini" id="saveDraft">${t("saveDraft")}</button>
        </div>
      </section>
      <section class="card span2">
        <h3>${t("edRoute")}</h3>
        <p class="why">${t("edRouteWhy")}</p>
        <div class="frow">
          <label class="fld">${t("edDuration")}<input id="fDur" value="${esc(e.duration||"")}" placeholder="2h30"></label>
          <label class="fld">${t("edDistance")}<input id="fDist" value="${esc(e.distance||"")}" placeholder="3 km"></label>
        </div>
        <div id="stopList"></div>
        <button class="mini" id="addStop">+ ${t("edAddStop")}</button>
      </section>

      <section class="card span2">
        <h3>${t("included")}</h3>
        <p class="why">${t("edIncWhy")}</p>
        <div class="frow">
          <label class="fld">${t("included")} (PT)<textarea id="fIncPt" rows="4">${esc(linhas(e.includes,"pt"))}</textarea></label>
          <label class="fld campo-en">${t("included")} (EN)<textarea id="fIncEn" rows="4">${esc(linhas(e.includes,"en"))}</textarea></label>
        </div>
        <div class="frow">
          <label class="fld">${t("notIncluded")} (PT)<textarea id="fNincPt" rows="3">${esc(linhas(e.notIncludes,"pt"))}</textarea></label>
          <label class="fld campo-en">${t("notIncluded")} (EN)<textarea id="fNincEn" rows="3">${esc(linhas(e.notIncludes,"en"))}</textarea></label>
        </div>
        <div class="rulesep"></div>
        <b>${t("edClosing")}</b>
        <p class="why">${t("edClosingWhy")}</p>
        <label class="fld">PT<textarea id="fClosePt" rows="2">${esc(e.closing&&e.closing.pt||"")}</textarea></label>
        <label class="fld">EN<textarea id="fCloseEn" rows="2">${esc(e.closing&&e.closing.en||"")}</textarea></label>
      </section>

      ${o?"":`
      <section class="card span2" id="calCard">
        <h3>${t("whenRuns")}</h3>
        <p class="why autosave">${t("datesAutoSave")}</p>

        <div class="dtbloco">
          <span class="seclabel">${t("dtMarcadas")}</span>
          <div id="rulesList"></div>
        </div>

        <div class="dtbloco destaque">
          <span class="seclabel">${t("dtAdicionar")}</span>
          <div class="frow">
            <label class="fld">${t("dtDia")}<input id="oDate" type="date" value="${addDays(isoToday(),7)}"></label>
            <label class="fld">${t("dtHora")}<input id="oTime" value="10:00" placeholder="09:00"></label>
            <label class="fld">${t("dtVagas")}<input id="oCap" type="number" min="1" value="${e.max}"></label>
          </div>
          <button class="cta sm" id="addOne">${t("dtBotao")}</button>
        </div>

        <details class="dtbloco">
          <summary><b>${t("dtRepetir")}</b><small class="why">${t("dtRepetirOpc")}</small></summary>
          <div class="ruleform">
            <label class="fld nolabel">${t("dtEscolhaDia")}</label>
            <div class="wdrow" id="wdRow">${t("wd").map((r,i)=>`<button class="wd" data-w="${i}">${r}</button>`).join("")}</div>
            <div class="frow">
              <label class="fld">${t("dtHora")}<input id="rTime" value="16:30"></label>
              <label class="fld">${t("dtVagas")}<input id="rCap" type="number" min="1" value="${e.max}"></label>
            </div>
            <label class="fld nolabel">${t("dtPeriodo")}</label>
            <div class="frow">
              <label class="fld">${t("fromLbl")}<input id="rFrom" type="date" value="${isoToday()}"></label>
              <label class="fld">${t("untilLbl")}<input id="rUntil" type="date" value="${addDays(isoToday(),60)}"></label>
            </div>
            <button class="mini" id="addRule">${t("addRule")}</button>
          </div>
        </details>
      </section>`}
    </div>

    <!-- O formulario e longo: os botoes de salvar ficavam la em cima e
         sumiam da vista. Esta barra acompanha a rolagem. -->
    <div class="savebar">
      <span class="sbwhat">${o?t("sbNew"):esc(e.name.pt||t("sbTour"))}</span>
      <button class="mini" id="saveDraft2">${t("saveDraft")}</button>
      <button class="cta sm" id="savePub2">${t("savePub")}</button>
    </div>`);let c=JSON.parse(JSON.stringify(e.stops||[]));function u(){const r=$("#stopList");r.innerHTML=c.length?c.map((i,p)=>`
      <div class="stopcard" data-i="${p}">
        <div class="sctop">
          <span class="scnum">${p+1}</span>
          <div class="scmove">
            <button class="mini ico" data-up="${p}" ${p===0?"disabled":""} aria-label="${t("edUp")}">↑</button>
            <button class="mini ico" data-dn="${p}" ${p===c.length-1?"disabled":""} aria-label="${t("edDown")}">↓</button>
            <button class="mini ico danger" data-rm="${p}" aria-label="${t("edRemove")}">✕</button>
          </div>
        </div>
        <div class="frow">
          <label class="fld">${t("edTime")}<input data-f="t" value="${esc(i.t||"")}" placeholder="17h00"></label>
          <label class="fld">${t("edPlace")}<input data-f="place" value="${esc(i.place||"")}" placeholder="Praça principal, cidade"></label>
        </div>
        <div class="frow">
          <label class="fld">${t("edStopName")} (PT)<input data-f="npt" value="${esc(i.n&&i.n.pt||"")}"></label>
          <label class="fld campo-en">${t("edStopName")} (EN)<input data-f="nen" value="${esc(i.n&&i.n.en||"")}"></label>
        </div>
        <div class="frow">
          <label class="fld">${t("edStopText")} (PT)<textarea data-f="dpt" rows="3">${esc(i.d&&i.d.pt||"")}</textarea></label>
          <label class="fld campo-en">${t("edStopText")} (EN)<textarea data-f="den" rows="3">${esc(i.d&&i.d.en||"")}</textarea></label>
        </div>
        <div class="photopick">
          <span class="pprev sm" style="background-image:url(${esc(i.ph||"")})">${i.ph?"":"<i>+</i>"}</span>
          <div class="ppinfo">
            <input type="file" accept="image/*" data-ph="${p}">
            <small class="why">${t("edStopPhoto")}</small>
          </div>
        </div>
      </div>`).join(""):`<p class="hint">${t("edNoStops")}</p>`,$$("[data-f]",r).forEach(i=>i.oninput=()=>{const p=+i.closest(".stopcard").dataset.i,v=i.value,h=c[p];i.dataset.f==="t"?h.t=v:i.dataset.f==="place"?h.place=v:(h.n=h.n||{},h.d=h.d||{},{npt:()=>h.n.pt=v,nen:()=>h.n.en=v,dpt:()=>h.d.pt=v,den:()=>h.d.en=v}[i.dataset.f]())}),$$("[data-up]",r).forEach(i=>i.onclick=()=>{const p=+i.dataset.up;[c[p-1],c[p]]=[c[p],c[p-1]],u()}),$$("[data-dn]",r).forEach(i=>i.onclick=()=>{const p=+i.dataset.dn;[c[p+1],c[p]]=[c[p],c[p+1]],u()}),$$("[data-rm]",r).forEach(i=>i.onclick=()=>{const p=+i.dataset.rm;confirm(t("edRemoveAsk"))&&(c.splice(p,1),u())}),$$("[data-ph]",r).forEach(i=>i.onchange=async p=>{const v=p.target.files[0];if(v)try{c[+i.dataset.ph].ph=await readImageResized(v,480,.72),i.closest(".photopick").querySelector(".pprev").style.backgroundImage=`url(${c[+i.dataset.ph].ph})`,i.closest(".photopick").querySelector(".pprev").innerHTML="",toast(t("tPhotoOk"))}catch{toast(t("tPhotoBad"))}})}u(),$("#addStop").onclick=()=>{c.push({t:"",place:"",n:{pt:"",en:""},d:{pt:"",en:""},ph:""}),u()};let n=null;$("#fMode").onchange=r=>{$("#trfWrap").classList.toggle("hide",r.target.value!=="transfer"),$("#tabWrap").classList.toggle("hide",r.target.value!=="tabela"),$("#fMinHorasWrap").classList.toggle("hide",r.target.value!=="hora")},$("#ingAdd").onclick=()=>$("#ingRows").insertAdjacentHTML("beforeend",ingLinhaEd({})),$("#ingRows").addEventListener("click",r=>{const i=r.target.closest("[data-ingdel]");i&&i.closest("tr").remove()}),$("#trfAdd").onclick=()=>$("#trfRows").insertAdjacentHTML("beforeend",trfLinhaEd({})),$("#trfRows").addEventListener("click",r=>{const i=r.target.closest("[data-trfdel]");i&&i.closest("tr").remove()}),$("#fPhoto").onchange=async r=>{const i=r.target.files[0];if(i)try{n=await readImageResized(i),typeof fotoNaNuvem=="function"&&(n=await fotoNaNuvem(n,e.id||"novo")),$("#pPrev").style.backgroundImage=`url(${n})`,$("#pPrev").innerHTML="",toast(t("tPhotoOk"))}catch{toast(t("tPhotoBad"))}},$("#bkT").onclick=()=>go(l);const m=$(".formgrid")||app,w=()=>m.classList.toggle("mostra-en",!!$("#verEn")?.checked);$("#verEn")?.addEventListener("change",w),w();const f=r=>{const i=$(r==="en"?"#fDescEn":"#fDescPt");if(!i||typeof separaDescricao!="function")return;const p=separaDescricao(i.value);if(!p.inclui.length&&!p.naoInclui.length)return;const v=r==="en"?"En":"Pt",h=$("#fInc"+v),k=$("#fNinc"+v),P=$("#fDicas"+v);i.value=p.desc,h&&!h.value.trim()&&(h.value=p.inclui.join(`
`)),k&&!k.value.trim()&&(k.value=p.naoInclui.join(`
`));const x=+($("#fMax")||{}).value||0,E=p.notas.filter(L=>!(/^\s*(capacidade|capacity|capacidad)\s*:/i.test(L)&&x>0&&new RegExp("\\b"+x+"\\b").test(L)));P&&E.length&&(P.value=[P.value.trim(),...E.filter(L=>!P.value.includes(L))].filter(Boolean).join(`
`));const N=$("#fDescSep");N&&(N.hidden=!1,N.textContent=L3(`✓ Separei: ${p.inclui.length} no "Está incluído", ${p.naoInclui.length} no "Não está incluído"${E.length?", "+E.length+" em Orientações":""}. Confira lá embaixo.`,`✓ Split: ${p.inclui.length} included, ${p.naoInclui.length} not included${E.length?", "+E.length+" in Good to know":""}. Check below.`,`✓ Separé: ${p.inclui.length} incluidos, ${p.naoInclui.length} no incluidos. Revisa abajo.`))};$("#fDescPt")&&$("#fDescPt").addEventListener("blur",()=>f("pt")),$("#fDescEn")&&$("#fDescEn").addEventListener("blur",()=>f("en"));const y=()=>{const r=String(($("#fDur")||{}).value||"").match(/m[ií]n(?:imo|\.)?\s*(?:de\s*)?(\d+)\s*h/i),i=$("#fMinHoras");r&&i&&$("#fMode").value==="hora"&&(+i.value||1)<+r[1]&&(i.value=r[1])};$("#fDur")&&$("#fDur").addEventListener("change",y),$("#fMode").addEventListener("change",y),y(),$("#fGal")&&($("#fGal").onchange=async r=>{const i=[...r.target.files];if(r.target.value="",!i.length)return;const p=$("#fGalSt");let v=0;for(const h of i){p&&(p.textContent=L3(`Subindo ${v+1} de ${i.length}…`,`Uploading ${v+1} of ${i.length}…`,`Subiendo ${v+1} de ${i.length}…`));try{let k=await readImageResized(h,1400,.82);typeof fotoNaNuvem=="function"&&(k=await fotoNaNuvem(k,e.id||"novo")),$("#galEd").insertAdjacentHTML("beforeend",`<span class="galed-it" data-f="${esc(k)}"><img src="${esc(k)}" alt=""><button type="button" class="galed-x" data-galdel aria-label="${L3("Tirar foto","Remove photo","Quitar foto")}">×</button><button type="button" class="galed-capa" data-galcapa>${L3("Capa","Cover","Portada")}</button></span>`),v++}catch{}}p&&(p.textContent=v?L3(`${v} foto(s) na galeria — toque em Salvar.`,`${v} photo(s) added — tap Save.`,`${v} foto(s) en la galería — toca Guardar.`):L3("Não consegui ler essas fotos.","Could not read these photos.","No pude leer esas fotos."))}),$("#galEd")&&$("#galEd").addEventListener("click",r=>{const i=r.target.closest(".galed-it");i&&(r.target.closest("[data-galdel]")?i.remove():r.target.closest("[data-galcapa]")&&($$("#galEd .galed-it").forEach(p=>p.classList.toggle("capa",p===i)),$("#galEd").prepend(i)))}),$("#opcEd")&&($("#opcMais").onclick=()=>$("#opcEd .opced-l").insertAdjacentHTML("beforeend",opcEdLinha({},$$("#opcEd .opced").length)),$("#opcEd").addEventListener("click",r=>{r.target.closest("[data-opcdel]")&&r.target.closest(".opced").remove()}));function b(){const r=e.opcoes||[];return $$("#opcEd .opced").map(i=>{const p=x=>(i.querySelector("input"+x).value||"").trim(),v=p(".oNome");if(!v)return null;const h=r.find(x=>x.nome&&x.nome.pt===v)||r[+i.dataset.i]||{},k=h.nome&&h.nome.pt===v?h.nome:{pt:v,en:v,es:v},P=Object.assign({},h,{nome:k,preco:+p(".oPreco")||0,precoCrianca:+p(".oCri")||0,idadeCrianca:+p(".oIdade")||0,max:+p(".oMax")||0,link:linkExterno(p(".oLink"))?p(".oLink"):"",linkCrianca:linkExterno(p(".oLinkCri"))?p(".oLinkCri"):""});return h.nome&&h.nome.pt!==v&&delete P.desc,P}).filter(Boolean)}$("#savePub2").onclick=()=>$("#savePub").click(),$("#saveDraft2").onclick=()=>$("#saveDraft").click();function D(r){return tourSeparaTextos({type:$("#fType").value,region:$("#fRegion").value,...$("#fCat")?{categoria:$("#fCat").value,modalidade:$("#fModal").value,transferInc:$("#fTrfInc").value,reserva:$("#fReserva").value,idioma:T("#fIdiomaPt","#fIdiomaEn"),moeda:$("#fMoeda").value,unidade:T("#fUnidPt","#fUnidEn"),paraQuem:T("#fQuemPt","#fQuemEn"),horarios:lerHorarios($("#fHorarios").value),idiomasGuia:($("#fIdiomasGuia").value.toLowerCase().match(/\b(pt|en|es)\b/g)||[]).filter((i,p,v)=>v.indexOf(i)===p),precoCrianca:+$("#fPrecoCri").value||0,idadeCrianca:+$("#fIdadeCri").value||0,linkPagamento:linkExterno($("#fLinkPag").value.trim())}:{},...$("#opcEd")?{opcoes:b()}:{},...$("#galEd")?{fotos:$$("#galEd .galed-it").map(i=>i.dataset.f)}:{},name:{pt:$("#fNamePt").value.trim(),en:$("#fNameEn").value.trim()||$("#fNamePt").value.trim()},desc:{pt:$("#fDescPt").value.trim(),en:$("#fDescEn").value.trim()||$("#fDescPt").value.trim()},meeting:T("#fMeetPt","#fMeetEn"),pontos:$$("[data-tpponto]").filter(i=>i.checked).map(i=>i.dataset.tpponto),pontoPadrao:($('input[name="tpPadrao"]:checked')||{}).value||"",price:+$("#fPrice").value||0,priceMode:$("#fMode").value,minHoras:Math.max(1,Math.round(+$("#fMinHoras").value||1)),tabela:$$(".ftab").sort((i,p)=>+i.dataset.i-+p.dataset.i).map(i=>+i.value||0),transfer:{linhas:lerTrfLinhas()},ingressos:lerIngLinhas(),criancas:$("#fKids").checked,idadeMin:Math.max(0,+$("#fIdadeMin").value||0),min:+$("#fMin").value||1,max:Math.max(0,+$("#fMax").value||0),payPolicy:$("#fPay").value,trSig:e.trSig||{},photo:n||(($("#galEd .galed-it.capa")||{}).dataset||{}).f||e.photo,status:r,duration:$("#fDur").value.trim(),distance:$("#fDist").value.trim(),tagline:T("#fTagPt","#fTagEn"),priceNote:T("#fPNotePt","#fPNoteEn"),cancel:T("#fCancelPt","#fCancelEn"),dicas:T("#fDicasPt","#fDicasEn"),closing:T("#fClosePt","#fCloseEn"),earlySeats:+$("#fEarlyN").value||0,priceLate:+$("#fLate").value||0,balanceDays:Math.max(0,+$("#fBalDays").value||1),includes:{pt:C("#fIncPt"),en:C("#fIncEn")},notIncludes:{pt:C("#fNincPt"),en:C("#fNincEn")},stops:c.filter(i=>(i.n&&i.n.pt||"").trim())})}function C(r){return $(r).value.split(`
`).map(i=>i.trim()).filter(Boolean)}function T(r,i){const p=$(r)&&$(r).value.trim()||"",v=$(i)&&$(i).value.trim()||"";return{pt:p,en:v||p}}function S(r){const i=[];if(r.name.pt||i.push(["fNamePt",t("vName")]),r.desc.pt||i.push(["fDescPt",t("vDesc")]),!r.meeting.pt&&r.reserva!=="consulta"&&i.push(["fMeetPt",t("vMeet")]),r.priceMode==="transfer"?(r.transfer&&r.transfer.linhas||[]).length||i.push(["fMode",t("vTrf")]):r.priceMode==="tabela"||!(r.price>0)&&!(r.opcoes||[]).some(p=>p.preco>0)&&i.push(["fPrice",t("vPrice")]),r.max>0&&r.min>r.max&&i.push(["fMin",t("vMinMax")]),$$(".fld .err").forEach(p=>p.remove()),$$(".fld input, .fld textarea").forEach(p=>p.classList.remove("invalid")),i.forEach(([p,v])=>{const h=$("#"+p);if(!h)return;h.classList.add("invalid");const k=document.createElement("small");k.className="err",k.textContent=v,h.insertAdjacentElement("afterend",k)}),i.length){const p=$("#"+i[0][0]);p?.scrollIntoView({block:"center",behavior:"smooth"}),p?.focus(),toast(t("vFix",{n:i.length}))}return i.length===0}async function g(){if(typeof traduzCampos!="function")return!0;const r={fNamePt:"fNameEn",fTagPt:"fTagEn",fDescPt:"fDescEn",fPNotePt:"fPNoteEn",fCancelPt:"fCancelEn",fIncPt:"fIncEn",fNincPt:"fNincEn",fMeetPt:"fMeetEn",fIdiomaPt:"fIdiomaEn",fDicasPt:"fDicasEn",fUnidPt:"fUnidEn",fQuemPt:"fQuemEn"},i={};for(const[P,x]of Object.entries(r)){const E=$("#"+P),N=$("#"+x);if(!E||!N)continue;const L=E.value.trim();L&&(i[x]=L)}if($$("#stopList .stopcard").forEach((P,x)=>{const E=P.querySelector('[data-f="npt"]'),N=P.querySelector('[data-f="nen"]'),L=P.querySelector('[data-f="dpt"]'),B=P.querySelector('[data-f="den"]');E&&N&&E.value.trim()&&(i["stop"+x+"n"]=E.value.trim()),L&&B&&L.value.trim()&&(i["stop"+x+"d"]=L.value.trim())}),!Object.keys(i).length)return!0;const p=$("#savePub"),v=p.textContent;p.disabled=!0,p.textContent=t("enTraduzindo");const h=e.trSig||{};let k;try{k=await traduzCampos(i,h)}catch{k={textos:{},assinaturas:h,falhas:Object.keys(i)}}p.disabled=!1,p.textContent=v;for(const[P,x]of Object.entries(k.textos))if(P.startsWith("stop")){const E=+P.match(/stop(\d+)/)[1],N=P.endsWith("n")?"nen":"den",L=$$("#stopList .stopcard")[E];if(L){const B=L.querySelector(`[data-f="${N}"]`);B&&(B.value=x)}}else{const E=$("#"+P);E&&(E.value=x)}return e.trSig=k.assinaturas,k.falhas.length?confirm(t("enFalhou")):(Object.keys(k.textos).length&&toast(t("enPronto")),!0)}if($("#savePub").onclick=async()=>{if(!await g())return;const r=D("live");if(S(r)){if(!r.name.pt)return toast(LANG==="pt"?"Dê um nome ao passeio.":"Give the tour a name.");if(o){const i=Tours.create(r);toast(t("published")),go("/adm/tours/"+i.id)}else Tours.update(e.id,r),toast(t("published")),go(ehTransferX(r)?"/adm/transfers":"/adm/tours")}},$("#saveDraft").onclick=()=>{if(!$("#fNamePt").value.trim())return $("#fNamePt").classList.add("invalid"),$("#fNamePt").focus(),toast(t("vName"));const r=D("draft");if(o){const i=Tours.create(r);go("/adm/tours/"+i.id)}else Tours.update(e.id,r),go(ehTransferX(r)?"/adm/transfers":"/adm/tours");toast(t("draft"))},!o){let i=function(){const p=Cal.rulesFor(e.id),v=DB.departures.filter(h=>h.tourId===e.id);$("#rulesList").innerHTML=p.length||v.length?p.map(h=>`<div class="deprow"><span>${h.weekdays.map(k=>t("wd")[k]).join(", ")} · <b class="mono">${h.time}</b> · ${h.from} → ${h.until}</span><button class="mini danger" data-rr="${h.id}">×</button></div>`).join("")+v.map(h=>`<div class="deprow"><span>${fmtDate(h.date)} · <b class="mono">${h.time}</b> · ${h.capacity} ${t("spotsLeft")}</span><button class="mini danger" data-rd="${h.id}">×</button></div>`).join(""):`<p class="empty">${t("noDates")}</p>`,$$("[data-rr]").forEach(h=>h.onclick=()=>{Cal.removeRule(h.dataset.rr),i()}),$$("[data-rd]").forEach(h=>h.onclick=()=>{Cal.removeDeparture(h.dataset.rd),i()})};const r=new Set;$$("#wdRow .wd").forEach(p=>p.onclick=()=>{const v=+p.dataset.w;r.has(v)?r.delete(v):r.add(v),p.classList.toggle("on",r.has(v))}),$("#addRule").onclick=()=>{if(!r.size)return toast(LANG==="pt"?"Escolha os dias da semana.":"Pick the weekdays.");Cal.addRule({tourId:e.id,weekdays:[...r],time:$("#rTime").value,capacity:+$("#rCap").value||e.max,from:$("#rFrom").value,until:$("#rUntil").value}),i(),toast("✓")},$("#addOne").onclick=()=>{Cal.addDeparture({tourId:e.id,date:$("#oDate").value,time:$("#oTime").value,capacity:+$("#oCap").value||e.max}),i(),toast("✓")},i()}}function situacaoPgto(a,s){const o=+a.total||0,e=Bookings.paid(a),l=Math.max(0,o-e),d=t("stDeTotal",{pago:valorReserva(a,e),total:valorReserva(a,o)})+(l>0?" · "+t("stFalta",{v:valorReserva(a,l)}):"");if(a.status==="cancelled")return{classe:"n",titulo:t("cancelled"),conta:d,aberta:!1};if(l<=0)return{classe:"ok",titulo:t("stPago"),conta:d,aberta:!1};const c=Bookings.dueDate(a);if(c<s){const u=Math.round((new Date(s)-new Date(c))/864e5);return{classe:"bad",titulo:t("stAtrasado",{n:u}),conta:d,aberta:!0}}return{classe:"warn",titulo:e>0?t("stSinal"):t("stEsperando"),conta:d+" · "+t("stAte",{d:fmtDate(c)}),aberta:!0}}function pedidosHtml(){const a=Roteiros.all(),s=a.filter(e=>!e.respondido).length,o=e=>e?fmtDate(e):"";return`<details class="card pedidos" ${s?"open":""}>
    <summary><b>🗺️ ${t("pdTit")}</b>${s?` <span class="pill warn">${s} ${t("pdNovo").toLowerCase()}</span>`:""}</summary>
    ${a.length?a.map(e=>`<div class="pedido ${e.respondido?"resp":""}">
      <div class="pdtop"><b>${esc(e.nome)}</b>
        <span class="pill ${e.respondido?"ok":"warn"}">${e.respondido?t("pdResp"):t("pdNovo")}</span></div>
      <small>${[o(e.ini),o(e.fim)].filter(Boolean).join(" → ")||"—"} · ${e.adultos} ${t("adultsLbl").toLowerCase()}${e.criancas?" + "+e.criancas+" "+t("kidsLbl").toLowerCase():""}</small>
      <pre class="pdmsg">${esc(msgRoteiro(e))}</pre>
      <div class="tacts">
        ${e.whats?`<a class="mini cta-ish" target="_blank" rel="noopener" href="${waLink(t("waHi",{name:e.nome.split(" ")[0],tour:"",when:""}),e.whats.replace(/\D/g,""))}">${t("pdAbrir")}</a>`:""}
        <button class="mini" data-pdm="${esc(e.id)}" data-v="${e.respondido?"0":"1"}">${e.respondido?t("pdDesmarca"):t("pdMarca")}</button>
        <button class="mini ghost danger" data-pdrm="${esc(e.id)}" aria-label="Apagar o pedido de ${esc(e.nome)}">apagar</button>
      </div>
    </div>`).join(""):`<p class="why">${t("pdVazio")}</p>`}
  </details>`}function admBookings(){const a=Bookings.all(),s=isoToday();admShell("bookings",`
    <h1 class="pageh">${t("admBookings")}</h1>
    ${pedidosHtml()}
    <details class="card novares">
      <summary><b>${t("novaResTit")}</b><small class="why">${t("novaResSub")}</small></summary>
      <div class="frow">
        <label class="fld">${t("nrPasseio")}<select id="nrTour">${Tours.all().map(e=>`<option value="${esc(e.id)}">${esc(e.name[LANG]||e.name.pt)}</option>`).join("")}</select></label>
        <label class="fld">${t("nrPessoas")}<input id="nrPax" type="number" min="1" value="2"></label>
      </div>
      <div class="frow">
        <label class="fld">${t("nrData")}<input id="nrData" type="date"></label>
        <label class="fld">${t("nrHora")}<input id="nrHora" value="09:00"></label>
      </div>
      <div class="frow">
        <label class="fld">${t("nrNome")}<input id="nrNome" placeholder="Maria Silva"></label>
        <label class="fld">${t("nrWhats")}<input id="nrWhats" placeholder="+55 11 ..."></label>
      </div>
      <label class="fld">${t("nrEmail")}<input id="nrEmail" type="email"></label>
      <div class="frow">
        <label class="fld">${t("nrValor")}<input id="nrValor" type="number" min="0" step="1"></label>
        <label class="fld">${t("nrRecebido")}<input id="nrRecebido" type="number" min="0" step="1" value="0"></label>
      </div>
      <p class="why">${t("nrValorAuto")}</p>
      <label class="fld">${t("nrComo")}<select id="nrComo">
        <option value="">${t("nrNada")}</option>
        ${[["pix","mPix"],["transfer","mTransfer"],["cash","mCash"],["card","mCard"],["other","mOther"]].map(([e,l])=>`<option value="${e}">${t(l)}</option>`).join("")}
      </select></label>
      <button class="cta sm" id="nrSalvar">${t("nrSalvar")}</button>
    </details>
    ${a.length?`<div class="tlist">${a.map(e=>{const l=Tours.get(e.tourId),d=Bookings.due(e),c=situacaoPgto(e,s),u=`<span class="pill conta ${c.classe}"><b>${c.titulo}</b><small>${c.conta}</small></span>`,n=c.aberta?`<button class="mini strong" data-got="${esc(e.id)}">${t("gotBalance")}</button>`:"",w=DB.settings.avisarClientes&&e.email&&e.status!=="cancelled"&&!e.clienteConfirmado?`<button class="mini strong" data-conf="${esc(e.id)}">${t("confCliente")}</button>`:e.clienteConfirmado?`<span class="mini done">${t("confClienteFeito")}</span>`:"",f=e.name.split(" ")[0],y=l?l.name[LANG]||l.name.pt:"",b=e.status!=="cancelled"&&d>0?t("waCharge",{name:f,v:valorReserva(e,d),tour:y,when:fmtDate(e.date)}):t("waHi",{name:f,tour:y,when:fmtDate(e.date)+" "+e.time}),D=waLink(b,(e.whats||"").replace(/\D/g,"")),C=e.whats?`<a class="mini cta-ish" target="_blank" rel="noopener" href="${D}">${d>0?t("askPay"):t("sendMsg")}</a>`:e.email?`<a class="mini cta-ish" href="mailto:${esc(e.email)}?subject=${encodeURIComponent(y)}&body=${encodeURIComponent(b)}">${t("askPayMail")}</a>`:"",T=e.group&&e.group.length?`<small class="grpline"><b>${t("grpInBooking")}:</b> `+e.group.map(g=>esc(g.nome)+(g.nasc?" ("+esc(g.nasc)+")":"")).join(" · ")+"</small>":"",S=e.veiculo?" · "+esc(e.veiculo):"";return`<div class="trow">
        <div class="tinfo"><b>${esc(e.name)}</b>
          <small>${esc(l?l.name.pt:"?")}${e.opcaoNome?" – "+esc(e.opcaoNome):""} · ${fmtDate(e.date)} ${esc(typeof opHora=="function"?opHora(e):e.time)} · ${esc(e.pax)}p${S} · <span class="mono">${esc(e.code)}</span></small>${T}</div>
        <b class="mono">${valorReserva(e,e.total)}</b>${e.idiomaGuia?`<span class="pill n" title="idioma do guia">${esc(e.idiomaGuia.toUpperCase())}</span>`:""}${u}
        <div class="tacts" id="ta-${esc(e.id)}">${C}${n}${w}${e.status!=="cancelled"?`<button class="mini ghost danger" data-tira="${esc(e.id)}" aria-label="Cancelar a reserva ${esc(e.code)}">cancelar</button>`:""}</div>
      </div>`}).join("")}</div>`:`<div class="emptybox"><p>${t("emptyBookings")}</p></div>`}`),$$("[data-pdm]").forEach(e=>e.onclick=()=>{Roteiros.marca(e.dataset.pdm,e.dataset.v==="1"),admBookings()}),$$("[data-pdrm]").forEach(e=>e.onclick=()=>{const l=(DB.pedidos||[]).find(d=>d.id===e.dataset.pdrm);l&&confirm(`Apagar o pedido de ${l.nome||"sem nome"}? Não dá para desfazer.`)&&(Roteiros.remove(l.id),toast("Pedido apagado"),admBookings())});const o=()=>{const e=Tours.get($("#nrTour").value),l=+$("#nrPax").value||1,d=$("#nrData").value,c=$("#nrHora").value;if(!e)return;const u=Bookings.precoDe(e,e.id,d,c,l);$("#nrValor").value=u.total};["#nrTour","#nrPax","#nrData","#nrHora"].forEach(e=>{const l=$(e);l&&l.addEventListener("change",o)}),$("#nrData")&&($("#nrData").value=isoToday(),o()),$("#nrSalvar").onclick=()=>{const e=$("#nrNome").value.trim();if(!e)return $("#nrNome").focus(),toast(t("nrFaltaNome"));const l=$("#nrTour").value,d=$("#nrData").value,c=$("#nrHora").value.trim();if(!d)return $("#nrData").focus(),toast(t("nrFaltaData"));const u=+$("#nrPax").value||1,n=Tours.get(l),m=Cal.seatsLeft(l,d,c,n?n.max:u);if(Number.isFinite(m)&&u>m)return toast(t("nrSemVaga",{n:Math.max(0,m)}));Bookings.criarManual({tourId:l,date:d,time:c,name:e,whats:$("#nrWhats").value.trim(),email:$("#nrEmail").value.trim(),pax:u,total:+$("#nrValor").value||0,recebido:+$("#nrRecebido").value||0,metodo:$("#nrComo").value||"other"}),toast(t("nrFeita")),admBookings()},$$("[data-conf]").forEach(e=>e.onclick=()=>{const l=Bookings.get(e.dataset.conf);l&&confirm(t("confClienteAsk",{email:l.email}))&&(Bookings.confirmarCliente(l.id),toast(t("confClienteOk",{name:l.name.split(" ")[0]})),admBookings())}),$$("[data-got]").forEach(e=>e.onclick=()=>{const l=e.dataset.got,d=document.getElementById("ta-"+l);if(!d)return;const c=[["pix","mPix"],["card","mCard"],["cash","mCash"],["transfer","mTransfer"],["other","mOther"]];d.innerHTML=`<span class="howgot">${t("howGot")}:</span>`+c.map(([u,n])=>`<button class="mini" data-m="${u}">${t(n)}</button>`).join("")+`<button class="mini ghost" data-m="">${t("cancelSm")}</button>`,$$("[data-m]",d).forEach(u=>u.onclick=()=>{if(!u.dataset.m)return admBookings();const n=Bookings.get(l);Bookings.payBalance(l,u.dataset.m),toast(t("charged",{v:valorReserva(n,n.payments.at(-1).amount),n:n.name.split(" ")[0]})),typeof podeAvisarPago=="function"&&Bookings.due(n)<=0&&podeAvisarPago(n)&&confirm(t("confClienteAsk",{email:n.email}))&&Bookings.confirmarCliente(n.id),admBookings()})})}const METODO={pix:"mPix",card:"mCard",cash:"mCash",transfer:"mTransfer",applepay:"mApple",other:"mOther"};function formaPg(a){return METODO[a]?t(METODO[a]):a||"—"}const PGTO_BRASIL=typeof CONTEUDO<"u"&&CONTEUDO.metodosBrasil||["pix"];function destinoPgto(a){return PGTO_BRASIL.includes(String(a||"").toLowerCase())?"brasil":"europa"}function admMoney(){admContabilidade()}function admCoupons(){const a=Coupons.all();admShell("coupons",`
    <div class="pagehead"><h1 class="pageh">${t("admCoupons")}</h1></div>
    <section class="card">
      <div class="frow">
        <label class="fld">${t("cCode")}<input id="cC" placeholder="VOLTA10"></label>
        <label class="fld">${t("cPct")}<input id="cP" type="number" value="10"></label>
        <label class="fld">${t("cUntil")}<input id="cU" type="date" value="${addDays(isoToday(),90)}"></label>
        <label class="fld chk"><input id="cO" type="checkbox" checked> ${t("cOnce")}</label>
        <button class="cta sm" id="cAdd">${t("create")}</button>
      </div>
    </section>
    ${a.length?`<div class="tlist">${a.map(s=>`
      <div class="trow"><div class="tinfo"><b class="mono">${esc(s.code)}</b>
        <small>−${s.pct}% · ${t("cUntil").toLowerCase()} ${s.until} · ${t("cUses",{n:s.uses.length})}</small></div>
        <button class="mini danger" data-cd="${esc(s.code)}">×</button></div>`).join("")}</div>`:`<div class="emptybox"><p>${t("emptyCoupons")}</p></div>`}`),$("#cAdd").onclick=()=>{const s=$("#cC").value.trim().toUpperCase();s&&(Coupons.create({code:s,pct:+$("#cP").value||10,until:$("#cU").value,oncePerPerson:$("#cO").checked,uses:[]}),admCoupons())},$$("[data-cd]").forEach(s=>s.onclick=()=>{Coupons.remove(s.dataset.cd),admCoupons()})}function linkEd(a){const s=o=>esc(o||"");return`<div class="edrow" data-id="${s(a.id)}">
    <div class="frow">
      <label class="fld sm">${t("apIcone")}<input class="li" value="${s(a.icone)}" placeholder="🏨" maxlength="4"></label>
      <label class="fld">${t("apTitulo")}<input class="lt" value="${s(a.titulo&&a.titulo.pt)}"></label>
      <button type="button" class="mini ico danger" data-del aria-label="${t("edRemove")}">✕</button>
    </div>
    <label class="fld">${t("apSub")}<input class="ls" value="${s(a.sub&&a.sub.pt)}"></label>
    <label class="fld">Link<input class="lu" value="${s(a.url)}" placeholder="https://…"></label>
    <div class="frow">
      <label class="fld">${t("apTitulo")} (EN)<input class="lte" value="${s(a.titulo&&a.titulo.en)}"></label>
      <label class="fld">${t("apSub")} (EN)<input class="lse" value="${s(a.sub&&a.sub.en)}"></label>
    </div>
  </div>`}function regEd(a){const s=e=>esc(e||""),o=a[0]?Tours.all().filter(e=>e.region===a[0]).length:0;return`<div class="edrow" data-cod="${s(a[0])}">
    <div class="frow">
      <label class="fld">${t("apRegNome")}<input class="rp" value="${s(a[1])}" placeholder="Normandia"></label>
      <label class="fld">${t("apRegNome")} (EN)<input class="re" value="${s(a[2])}" placeholder="Florence"></label>
      ${o?`<small class="why regn">${o} ${t("apRegUsos")}</small>`:`<button type="button" class="mini ico danger" data-del aria-label="${t("edRemove")}">✕</button>`}
    </div>
  </div>`}function admAparencia(){const a=Array.isArray(DB.settings.faq)&&DB.settings.faq.length?DB.settings.faq:(typeof CONTEUDO<"u"&&CONTEUDO.faq||[]).map(e=>({p:{pt:e[0],en:e[1],es:e[2]},r:{pt:""}})),s=e=>`<div class="edrow faqrow" data-p="${esc(JSON.stringify(e.p||{}))}" data-r="${esc(JSON.stringify(e.r||{}))}">
    <label class="fld">${L3("Pergunta","Question","Pregunta")}<input class="fp" value="${esc(e.p&&e.p.pt||"")}"></label>
    <label class="fld">${L3("Resposta","Answer","Respuesta")}<textarea class="fr" rows="3" placeholder="${L3("Em branco = não aparece no site","Blank = not shown on the site","En blanco = no aparece en el sitio")}">${esc(e.r&&e.r.pt||"")}</textarea></label>
    <button type="button" class="mini" data-del>${L3("Remover","Remove","Quitar")}</button></div>`,o=(e,l,d)=>`
    <button class="lookcard ${temaAtual()===e?"on":""}" data-tema="${e}">
      <span class="lookprev ${e}"><i></i><i></i><i></i></span>
      <b>${t(l)}</b><small>${d}</small>
    </button>`;admShell("look",`
    <h1 class="pageh">${t("temaTit")}</h1>
    <p class="why">${t("temaHelp")}</p>
    <section class="card">
      <div class="lookgrid">
        ${o("light","temaClaro",t("temaClaroSub"))}
        ${o("dark","temaEscuro",t("temaEscuroSub"))}
      </div>
    </section>

    <section class="card">
      <h3>${t("apRedes")}</h3>
      <p class="why">${t("apRedesWhy")}</p>
      <div class="frow">
        <label class="fld">Instagram<input id="apInsta" value="${esc(DB.settings.insta||"")}" placeholder="perazzo_experiences"></label>
        <label class="fld">YouTube<input id="apYt" value="${esc(DB.settings.youtube||"")}" placeholder="https://youtube.com/…"></label>
      </div>
      <div class="frow">
        <label class="fld">Instagram 2<input id="apInsta2" value="${esc(DB.settings.insta2||"")}" placeholder="perazzotours"></label>
        <label class="fld">TikTok<input id="apTt" value="${esc(DB.settings.tiktok||"")}" placeholder="https://tiktok.com/@…"></label>
      </div>
      <div class="frow">
        <label class="fld">${t("apDestaque")}<input id="apDestUrl" value="${esc((DB.settings.destaque||{}).url||"")}" placeholder="https://youtube.com/shorts/…"></label>
        <label class="fld">${t("apDestaqueTit")}<input id="apDestTit" value="${esc(noIdioma((DB.settings.destaque||{}).titulo)||"")}"></label>
      </div>
      <label class="fld">${t("apFbIg")}<input id="apFbIg" value="${esc(DB.settings.feedbackIg||"")}" placeholder="https://www.instagram.com/stories/highlights/…"></label>
      <div class="frow">
        <label class="fld">Blog / site<input id="apBlog" value="${esc(DB.settings.blog||"")}" placeholder="https://…"></label>
        <label class="fld">Facebook<input id="apFb" value="${esc(DB.settings.facebook||"")}" placeholder="https://facebook.com/…"></label>
      </div>
    </section>

    ${typeof CONTEUDO<"u"&&CONTEUDO.faq?`<section class="card">
      <h3>${L3("Perguntas frequentes do site","Site FAQ","Preguntas frecuentes del sitio")}</h3>
      <p class="why">${L3("As perguntas já vêm do seu documento. Escreva as respostas com as condições reais: pergunta sem resposta não aparece no site.","The questions come from your brief. Write the answers with the real conditions: a question without an answer does not show on the site.","Las preguntas vienen de tu documento. Escribe las respuestas con las condiciones reales: una pregunta sin respuesta no aparece en el sitio.")}</p>
      <div id="apFaqRows">${a.map(s).join("")}</div>
      <button type="button" class="mini" id="apFaqAdd">${L3("+ Pergunta","+ Question","+ Pregunta")}</button>
    </section>

    <section class="card">
      <h3>${L3("Vídeo de apresentação","Introduction video","Video de presentación")}</h3>
      <p class="why">${L3('Cole o link do vídeo em que você se apresenta (YouTube, Instagram, Vimeo ou arquivo .mp4). Ele aparece na capa, logo depois de "Conheça a '+guiaNome()+'!", e na sua página.','Paste the link to the video where you introduce yourself (YouTube, Instagram, Vimeo or an .mp4 file). It shows on the home page, right after "Meet '+guiaNome()+'!", and on your page.','Pega el enlace del video en el que te presentas (YouTube, Instagram, Vimeo o archivo .mp4). Aparece en la portada, justo después de "¡Conoce a '+guiaNome()+'!", y en tu página.')}</p>
      <label class="fld">${L3("Link do vídeo","Video link","Enlace del video")}<input id="apVideo" type="url" inputmode="url" value="${esc(DB.settings.videoApresentacao||"")}" placeholder="https://youtube.com/shorts/…"></label>
    </section>

    <section class="card">
      <h3>${L3("Rodapé do site","Site footer","Pie del sitio")}</h3>
      <p class="why">${L3("Só aparece no site o que estiver preenchido.","Only what is filled in shows on the site.","Solo aparece en el sitio lo que esté completo.")}</p>
      <label class="fld">${L3("E-mail de contato","Contact e-mail","E-mail de contacto")}<input id="apEmailPub" type="email" value="${esc(DB.settings.emailPublico||"")}" placeholder="${esc(GUIA_CFG.email||"")}"></label>
      <div class="frow">
        <label class="fld">${L3("Razão social","Company name","Razón social")}<input id="apRazao" value="${esc(DB.settings.razaoSocial||"")}"></label>
        <label class="fld">${L3("Nº da licença","Licence no.","Nº de licencia")}<input id="apLicenca" value="${esc(DB.settings.licenca||"")}"></label>
      </div>
    </section>`:""}

    <section class="card">
      <h3>${t("apLinks")}</h3>
      <p class="why">${t("apLinksWhy")}</p>
      <div id="apLinkRows">${(DB.settings.links||[]).map(linkEd).join("")}</div>
      <button type="button" class="mini" id="apLinkAdd">${t("apLinkAdd")}</button>
    </section>

    <section class="card">
      <h3>${t("apRegs")}</h3>
      <p class="why">${t("apRegsWhy")}</p>
      <div id="apRegRows">${regioes().map(regEd).join("")}</div>
      <button type="button" class="mini" id="apRegAdd">${t("apRegAdd")}</button>
    </section>

    <button class="cta" id="apSalvar">${t("apSalvar")}</button>`),$("#apLinkAdd").onclick=()=>$("#apLinkRows").insertAdjacentHTML("beforeend",linkEd({})),$("#apRegAdd").onclick=()=>$("#apRegRows").insertAdjacentHTML("beforeend",regEd([])),$("#apFaqAdd")&&($("#apFaqAdd").onclick=()=>$("#apFaqRows").insertAdjacentHTML("beforeend",s({}))),[$("#apLinkRows"),$("#apRegRows"),$("#apFaqRows")].filter(Boolean).forEach(e=>e.addEventListener("click",l=>{const d=l.target.closest("[data-del]");d&&d.closest(".edrow").remove()})),$("#apSalvar").onclick=()=>{const e=DB.settings;e.insta=$("#apInsta").value.trim().replace(/^@/,""),e.youtube=$("#apYt").value.trim(),e.blog=$("#apBlog").value.trim(),e.facebook=$("#apFb").value.trim(),e.insta2=$("#apInsta2").value.trim().replace(/^@/,""),e.tiktok=$("#apTt").value.trim(),e.feedbackIg=$("#apFbIg").value.trim();{const d=$("#apDestUrl").value.trim(),c=$("#apDestTit").value.trim(),u=e.destaque||{};e.destaque=d?Object.assign({},u,{url:d,titulo:Object.assign({},u.titulo||{},{pt:c||(u.titulo||{}).pt||""})}):null}e.links=$$("#apLinkRows .edrow").map(d=>{const c=u=>(d.querySelector("."+u)||{}).value||"";return{id:d.dataset.id||uid(),icone:c("li").trim()||"🔗",url:c("lu").trim(),titulo:{pt:c("lt").trim(),en:c("lte").trim()||c("lt").trim()},sub:{pt:c("ls").trim(),en:c("lse").trim()||c("ls").trim()}}}).filter(d=>d.url&&d.titulo.pt);const l=new Set;if(e.regioes=$$("#apRegRows .edrow").map(d=>{const c=(d.querySelector(".rp")||{}).value.trim(),u=(d.querySelector(".re")||{}).value.trim();let n=d.dataset.cod||c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");for(;n&&l.has(n);)n+="-2";return l.add(n),[n,c,u||c]}).filter(d=>d[0]&&d[1]),$("#apFaqRows")){const d=(c,u)=>c.pt===u?c:{pt:u};e.faq=$$("#apFaqRows .faqrow").map(c=>{let u={},n={};try{u=JSON.parse(c.dataset.p||"{}"),n=JSON.parse(c.dataset.r||"{}")}catch{}return{p:d(u,c.querySelector(".fp").value.trim()),r:d(n,c.querySelector(".fr").value.trim())}}).filter(c=>c.p.pt),e.videoApresentacao=linkExterno($("#apVideo").value.trim()),e.emailPublico=$("#apEmailPub").value.trim(),e.razaoSocial=$("#apRazao").value.trim(),e.licenca=$("#apLicenca").value.trim()}save(),toast(t("apSalvo")),admAparencia()},$$("[data-tema]").forEach(e=>e.onclick=()=>{aplicaTema(e.dataset.tema),$$("[data-tema]").forEach(l=>l.classList.toggle("on",l===e)),toast(t("temaSalvo"))})}function cartaoEmail(a){const s=DB.settings,o=a==="recibo",e=o?"emailReciboIntro":"emailConfIntro",l=o?"emailReciboPS":"emailConfPS",d=(u,n)=>esc((s[u]||{})[n]||""),c=u=>`<p class="emfixo">${u}</p>`;return`
    <div class="emcard">
      <b class="emtit">${t(o?"emRecTit":"emConfTit")}</b>
      <small class="why">${t(o?"emRecQuando":"emConfQuando")}</small>

      ${c(t("emOla"))}
      <label class="fld">${t("emIntro")} (PT)
        <textarea id="${a}IntroPt" rows="2" placeholder="${esc(t(o?"emRecIntroPad":"emConfIntroPad"))}">${d(e,"pt")}</textarea></label>
      <label class="fld">${t("emIntro")} (EN)
        <textarea id="${a}IntroEn" rows="2" placeholder="${esc(t(o?"emRecIntroPadEn":"emConfIntroPadEn"))}">${d(e,"en")}</textarea></label>

      ${c(t("emDados"))}
      ${o?c(t("emPix")):""}
      ${o?`<p class="emtrava">${t("emAviso")}</p>`:""}

      <label class="fld">${t("emPS")} (PT)
        <textarea id="${a}PsPt" rows="2" placeholder="${esc(t("emPSex"))}">${d(l,"pt")}</textarea></label>
      <label class="fld">${t("emPS")} (EN)
        <textarea id="${a}PsEn" rows="2" placeholder="${esc(t("emPSexEn"))}">${d(l,"en")}</textarea></label>

      ${c(t("emAssina"))}
      <small class="why">${t("emVazio")}</small>
    </div>`}function admSettings(){admShell("settings",`
    <h1 class="pageh">${t("admSettings")}</h1>
    ${typeof visualHtml=="function"?visualHtml():""}
    <section class="card">
      <h3>${t("language")}</h3>
      ${langBar()}
    </section>
    ${DB.demo?`<div class="demobar">
      <b>🧪 ${t("demoOn")}</b>
      <p>${t("demoWhat")}</p>
      <button class="cta sm" id="demoClear">${t("demoClear")}</button>
    </div>`:`<div class="demobar">
      <b>${t("demoRestore")}</b>
      <p>${t("demoWhat")}</p>
      <button class="mini" id="demoRestore">${t("demoRestore")}</button>
    </div>`}
    <section class="card">
      <h3>${t("yourContact")}</h3>
      ${DB.settings.placeholderContact?`<div class="alert warn">⚠ ${t("placeholderWarn")}</div>`:""}
      <p class="why">${t("contactHelp")}</p>
      <div class="frow">
        <label class="fld">${t("yourWhats")}<input id="setWhats" value="${esc(DB.settings.whats)}" placeholder="+33 6 12 34 56 78"></label>
        <label class="fld">2º WhatsApp <small class="why">(aparece no botão WhatsApp da proposta e do kit)</small><input id="setWhats2" value="${esc(DB.settings.whats2||typeof APP_CONFIG<"u"&&APP_CONFIG.guia&&APP_CONFIG.guia.whats2||"")}" placeholder="+33 6 00 00 00 00"></label>
        <label class="fld">${t("yourInsta")}<input id="setInsta" value="${esc(DB.settings.insta)}" placeholder="seu.instagram"></label>
        <button class="cta sm" id="setContactSave">${t("saveBtn")}</button>
      </div>
    </section>
    <section class="card">
      <h3>${t("admHome")}</h3>
      <p class="why">${t("admHomeHelp")}</p>
      <div class="ph-edit">
        <img id="hmThumb" src="${esc(DB.settings.homePhoto||"home.jpg")}" alt="">
        <div>
          <label class="fld">${t("admHomePhoto")}<input type="file" id="hmFoto" accept="image/*"></label>
        </div>
      </div>
      <label class="fld">${t("admHomeText")} (PT)<textarea id="hmTxtPt" rows="2">${esc(DB.settings.homeText&&DB.settings.homeText.pt||"")}</textarea></label>
      <label class="fld">${t("admHomeText")} (EN)<textarea id="hmTxtEn" rows="2">${esc(DB.settings.homeText&&DB.settings.homeText.en||"")}</textarea></label>
      <div class="btnrow">
        <button class="cta sm" id="hmSave">${t("saveBtn")}</button>
        <button class="mini" id="hmSee">${t("admPreview")}</button>
      </div>
    </section>
    <section class="card">
      <h3>${t("admPay")}</h3>
      <p class="why">${t("admPayHelp")}</p>
      <div class="frow">
        <label class="fld">${t("admPixKey")}<input id="pgPix" value="${esc(DB.settings.pixKey||"")}" placeholder="e-mail, telefone ou chave aleatória"></label>
        <label class="fld">${t("admPixName")}<input id="pgPixName" value="${esc(DB.settings.pixName||"")}" placeholder="NOME COMO NO BANCO"></label>
      </div>
      <div class="frow">
        <label class="fld">${t("admPixCity")}<input id="pgPixCity" value="${esc(DB.settings.pixCity||"")}" placeholder="SAO PAULO"></label>
        <div class="fld"><small class="why">${t("admPixHelp")}</small></div>
      </div>
      <div class="frow">
        <label class="fld">${t("admIban")}<input id="pgIban" value="${esc(DB.settings.iban||"")}" placeholder="FR76 …"></label>
        <label class="fld">${t("admIbanName")}<input id="pgIbanName" value="${esc(DB.settings.ibanName||"")}" placeholder="Nome como no banco"></label>
      </div>
      <label class="fld">${t("admWise")}<input id="pgWise" value="${esc(DB.settings.wiseLink||"")}" placeholder="https://wise.com/pay/…"><small class="why">${t("admWiseHelp")}</small></label>
      <label class="optin"><input type="checkbox" id="pgCash" ${DB.settings.dinheiroNoDia?"checked":""}>
        <span><b>${t("admCash")}</b><small>${t("admCashHelp")}</small></span></label>
      <label class="fld">${t("admPayNote")}<textarea id="pgNote" rows="3">${esc(DB.settings.payNote||"")}</textarea></label>
      <div class="rulesep"></div>
      <label class="optin"><input type="checkbox" id="pgFx" ${DB.settings.exibirCotacao?"checked":""}>
        <span><b>${t("admFx")}</b><small>${t("admFxHelp")}</small></span></label>
      <div class="frow">
        <label class="fld">${t("admFxMargem")}<input id="pgMargem" type="number" min="0" max="30" step="0.5" value="${esc(DB.settings.fxMargem??4)}"></label>
        <div class="fld"><small class="why">${fxResumo()}</small></div>
      </div>
      <button class="cta sm" id="pgSave">${t("saveBtn")}</button>
    </section>
    ${opAjustesHtml()}
    <section class="card">
      <h3>${t("admAviso")}</h3>
      <p class="why">${t("admAvisoHelp")}</p>
      <label class="fld">${t("admAvisoMail")}<input id="avEmail" type="email"
        value="${esc(DB.settings.admEmail||"")}" placeholder="voce@exemplo.com"></label>
      <small class="why">${t("admAvisoNota")}</small>
      <div class="rulesep"></div>
      <label class="optin"><input type="checkbox" id="avCli" ${DB.settings.avisarClientes?"checked":""}>
        <span><b>${t("admCli")}</b><small>${t("admCliHelp")}</small></span></label>
      <small class="why">${t("admCliNota")}</small>
      <label class="optin"><input type="checkbox" id="avPorCli" ${DB.settings.reservaPorCliente?"checked":""}>
        <span><b>Uma reserva por cliente</b><small>A reserva da viagem vai num e-mail só, com todos os serviços, quando você manda (no kit da viagem, no "Fechou" do orçamento ou ao registrar o pagamento). O que você lança no painel não manda e-mail sozinho, nem para você nem para o cliente. As reservas feitas no site continuam avisando os dois.</small></span></label>
      ${cartaoEmail("recibo")}
      ${cartaoEmail("conf")}
      <div class="btnrow"><button class="cta sm" id="avSave">${t("saveBtn")}</button></div>
    </section>
    <section class="card">
      <h3>${t("admAbout")}</h3>
      <p class="why">${t("admAboutHelp")}</p>
      <div class="ph-edit">
        <img id="abThumb" src="${esc(DB.settings.photo||"guia.jpg")}" alt="">
        <div>
          <label class="fld">${t("admPhoto")}<input type="file" id="abPhoto" accept="image/*"></label>
          <p class="why">${t("admPhotoHelp")}</p>
        </div>
      </div>
      <div class="rulesep"></div>
      <div class="frow">
        <label class="fld">${t("admBadge")}<input id="abBadge" value="${esc(DB.settings.badge||"")}" placeholder="Guia credenciado · associação"></label>
        <label class="fld">${t("admBase")}<input id="abBase" value="${esc(DB.settings.base||"")}" placeholder="Cidade, país"></label>
      </div>
      <label class="fld">${t("admBio")} (PT)<textarea id="abBioPt" rows="6">${esc(DB.settings.bio&&DB.settings.bio.pt||"")}</textarea></label>
      <label class="fld">${t("admBio")} (EN)<textarea id="abBioEn" rows="6">${esc(DB.settings.bio&&DB.settings.bio.en||"")}</textarea></label>
      <p class="why">${t("admBioHelp")}</p>
      <div class="btnrow">
        <button class="cta sm" id="abSave">${t("saveBtn")}</button>
        <button class="mini" id="abSee">${t("admPreview")}</button>
      </div>
    </section>
    <section class="card">
      <h3>${t("share")}</h3>
      <label class="fld">${t("shareLink")}
        <div class="crow"><input id="shLink" readonly value="${esc(location.origin+location.pathname)}">
        <button class="mini" id="shCopy">${t("copyLink")}</button></div></label>
      <div class="qrbox">
        ${typeof qrSvg=="function"?qrSvg(location.origin+location.pathname,{tamanho:150,alt:"QR"}):""}
        <div><b>${t("qrTitle")}</b><p class="why">${t("qrHelp")}</p></div>
      </div>
      <div class="rulesep"></div>
      <b>${t("installTitle")}</b>
      <p class="why">${t("installHelp")}</p>
      <div class="btnrow">
        <button class="cta sm" id="shInstall">${t("installBtn")}</button>
      </div>
      <p class="why">${t("installIos")}</p>
      <p class="why">✓ ${t("autoUpd")}</p>
      <p class="why">⚠ ${t("syncNote")}</p>
    </section>
    <section class="card">
      <h3>${t("sndTitle")}</h3>
      <p class="why">${t("sndWhy")}</p>
      <div class="btnrow">
        <button class="mini" id="sndToggle">${localStorage.getItem("perazzo_som")==="off"?"🔇 "+t("sndOff"):"🔔 "+t("sndOn")}</button>
        <button class="mini" id="sndTest">${t("sndTest")}</button>
      </div>
    </section>
    <section class="card">
      <h3>${t("tutorial")}</h3>
      <button class="mini" id="tutAgain">${t("tutorialOn")}</button>
    </section>
    <section class="card">
      <h3>${t("bkpTit")}</h3>
      <p class="why">${t("bkpHelp")}</p>
      <p class="why">${(()=>{const c=localStorage.getItem("perazzo_bkp_em");return c?t("bkpUltimo",{d:new Date(+c).toLocaleString(LANG==="pt"?"pt-BR":"en-GB")}):t("bkpNunca")})()}</p>
      <div class="btnrow">
        <button class="cta sm" id="bkpTudo">${t("bkpTudo")}</button>
        <button class="mini" id="bkpCli">${t("bkpClientes")}</button>
      </div>
    </section>
    <section class="card">
      <h3>${t("ressyncTit")}</h3>
      <p class="why">${t("ressyncHelp")}</p>
      <button class="cta sm" id="ressync">${t("ressyncBtn")}</button>
    </section>
    <section class="card">
      <button class="mini danger" id="reset">${t("resetDemo")}</button>
    </section>`),bindLang(app);const a=$("#demoClear");a&&(a.onclick=()=>{confirm(t("demoConfirm"))&&(clearAll(),cloudPushState(),toast(t("demoCleared")),go("/adm/tours"))});const s=$("#demoRestore");s&&(s.onclick=()=>{restoreDemo(),cloudPushState(),toast(t("demoRestored")),admSettings()}),$("#setContactSave").onclick=()=>{DB.settings.whats=$("#setWhats").value.trim(),$("#setWhats2")&&(DB.settings.whats2=$("#setWhats2").value.trim()),DB.settings.insta=$("#setInsta").value.trim().replace(/^@/,""),DB.settings.placeholderContact=!1,save(),toast(t("contactSaved")),admSettings()};let o=null;$("#hmFoto").onchange=async c=>{const u=c.target.files[0];u&&(o=await readImageResized(u,1400,.78),$("#hmThumb").src=o)},$("#hmSave").onclick=()=>{o&&(DB.settings.homePhoto=o),DB.settings.homeText={pt:$("#hmTxtPt").value.trim(),en:$("#hmTxtEn").value.trim()},save(),cloudPushState(),toast(t("homeSaved"))},$("#hmSee").onclick=()=>go("/");const e=(c,u,n)=>{const m=document.createElement("a");m.href=URL.createObjectURL(new Blob(["\uFEFF"+c],{type:n})),m.download=u,m.click(),setTimeout(()=>URL.revokeObjectURL(m.href),2e3);try{localStorage.setItem("perazzo_bkp_em",String(Date.now()))}catch{}},l=()=>new Date().toISOString().slice(0,10);$("#bkpTudo").onclick=()=>{if(!DB.bookings.length&&!DB.tours.length)return toast(t("bkpVazio"));const c=pacoteBackup();e(JSON.stringify(c,null,2),Backup.nome(l()),"application/json"),Backup.marca("download",Backup.nome(l())),toast(t("bkpFeito"))},$("#bkpCli").onclick=()=>{if(!DB.bookings.length)return toast(t("bkpVazio"));const c=["Codigo","Nome","Email","WhatsApp","Instagram","Passeio","Data","Horario","Pessoas","Total "+moedaCodigo(),"Pago "+moedaCodigo(),"Falta "+moedaCodigo(),"Situacao","Consentimento","Criada em"],u=m=>'"'+String(m??"").replace(/"/g,'""')+'"',n=Bookings.all().map(m=>{const w=Tours.get(m.tourId),f=Bookings.paid(m),y=Math.max(0,(+m.total||0)-f);return[m.code,m.name,m.email,m.whats,m.insta,w&&w.name.pt||"",m.date,m.time,m.pax,m.total,f,y,m.status==="cancelled"?"Cancelada":y<=0?"Paga":"Em aberto",m.consent&&m.consent.ok?"Sim":"Nao",(m.createdAt||"").slice(0,10)].map(u).join(";")});e([c.join(";")].concat(n).join(`
`),"clientes-"+l()+".csv","text/csv;charset=utf-8"),toast(t("bkpFeito"))},$("#ressync").onclick=async()=>{if(confirm(t("ressyncPerg"))){try{const c=await caches.keys();await Promise.all(c.map(u=>caches.delete(u)))}catch{}try{localStorage.removeItem(DB_KEY),localStorage.removeItem("perazzo_queue_v1"),localStorage.removeItem("vi_migr_naNuvem")}catch{}location.reload()}},$("#pgSave").onclick=()=>{DB.settings.pixKey=$("#pgPix").value.trim(),DB.settings.pixName=$("#pgPixName").value.trim(),DB.settings.pixCity=$("#pgPixCity").value.trim(),DB.settings.iban=$("#pgIban").value.trim(),DB.settings.ibanName=$("#pgIbanName").value.trim(),DB.settings.wiseLink=linkExterno($("#pgWise").value.trim()),DB.settings.dinheiroNoDia=$("#pgCash").checked,DB.settings.payNote=$("#pgNote").value.trim(),DB.settings.stripeAtivo=!1,DB.settings.exibirCotacao=$("#pgFx").checked,DB.settings.fxMargem=Math.max(0,Math.min(30,+$("#pgMargem").value||0)),save(),cloudPushState(),toast(t("payFieldsSaved"))},$("#avSave").onclick=()=>{const c=$("#avEmail").value.trim();if(c&&!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(c))return toast(t("admAvisoBad"));DB.settings.admEmail=c,DB.settings.avisarClientes=$("#avCli").checked,DB.settings.avisoClientesEscolhido=!0,$("#avPorCli")&&(DB.settings.reservaPorCliente=$("#avPorCli").checked,DB.settings.reservaPorClienteV1=!0);const u=n=>$("#"+n).value.trim();DB.settings.emailReciboIntro={pt:u("reciboIntroPt"),en:u("reciboIntroEn")},DB.settings.emailReciboPS={pt:u("reciboPsPt"),en:u("reciboPsEn")},DB.settings.emailConfIntro={pt:u("confIntroPt"),en:u("confIntroEn")},DB.settings.emailConfPS={pt:u("confPsPt"),en:u("confPsEn")},save(),cloudPushState(),toast(t("admAvisoSaved"))};let d=null;fallbackPhoto($("#abThumb"),'<div class="none">☺</div>'),$("#abPhoto").onchange=async c=>{const u=c.target.files[0];if(!u)return;d=await readImageResized(u,700,.82);const n=$(".ph-edit img")||$(".ph-edit .none");n.tagName==="IMG"?n.src=d:n.outerHTML=`<img src="${d}" alt="">`},$("#abSave").onclick=()=>{d&&(DB.settings.photo=d),DB.settings.badge=$("#abBadge").value.trim(),DB.settings.base=$("#abBase").value.trim(),DB.settings.bio={pt:$("#abBioPt").value,en:$("#abBioEn").value},save(),cloudPushState(),toast(t("aboutSaved")),admSettings()},$("#abSee").onclick=()=>go("/about"),$("#shCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#shLink").value)}catch{$("#shLink").select(),document.execCommand("copy")}toast(t("copied"))},$("#shInstall").onclick=async()=>{window.__installEvt?(window.__installEvt.prompt(),(await window.__installEvt.userChoice).outcome==="accepted"&&(toast(t("installed")),window.__installEvt=null)):toast(t("installIos"))},$("#sndToggle").onclick=()=>{const c=localStorage.getItem("perazzo_som")==="off";localStorage.setItem("perazzo_som",c?"on":"off"),admSettings()},$("#sndTest").onclick=()=>{if(localStorage.getItem("perazzo_som")==="off")return toast(t("sndOff"));const c=Date.now();assinaturaSonora(),setTimeout(()=>{Date.now()-c<50&&toast(t("sndBlocked"))},10)},$("#tutAgain").onclick=()=>{DB.settings.tutorialAdm=!0,DB.settings.tutorialClient=!0,save(),go("/adm/today")},$("#reset").onclick=()=>{confirm(t("resetWarn"))&&(resetDemo(),route())},opAjustesLiga()}function admAgenda(){const a=admAgenda._m||isoToday().slice(0,7),[s,o]=a.split("-").map(Number),e=`${a}-01`,l=new Date(s,o,0).getDate(),d=`${a}-${String(l).padStart(2,"0")}`,c=(new Date(e+"T12:00:00").getDay()+6)%7,u=[];for(const g of Tours.all())for(const r of Cal.departures(g.id,e,d)){const i=Cal.seatsLeft(g.id,r.date,r.time,r.capacity);u.push({...r,tour:g,left:i,booked:r.capacity-i})}const n={};u.forEach(g=>(n[g.date]=n[g.date]||[]).push(g)),Bookings.all().filter(g=>g.status!=="cancelled"&&g.date>=e&&g.date<=d).forEach(g=>{const r=n[g.date]=n[g.date]||[];if(r.some(h=>h.time===g.time&&h.tour&&h.tour.id===g.tourId))return;const i=Tours.get(g.tourId);if(!i)return;const p=i.max||0,v=Cal.seatsLeft(i.id,g.date,g.time,p);r.push({date:g.date,time:g.time,capacity:p,tour:i,left:v,booked:p-v,pastOnly:!0})});const m=admAgenda._d&&admAgenda._d.slice(0,7)===a?admAgenda._d:a===isoToday().slice(0,7)?isoToday():Object.keys(n).sort()[0]||isoToday(),w=LANG==="pt"?["seg","ter","qua","qui","sex","sáb","dom"]:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],f=LANG==="pt"?["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"]:["January","February","March","April","May","June","July","August","September","October","November","December"];let y="";for(let g=0;g<c;g++)y+='<span class="agc empty"></span>';for(let g=1;g<=l;g++){const r=`${a}-${String(g).padStart(2,"0")}`,i=(n[r]||[]).filter(k=>k.booked>0),p=r===isoToday(),v=i.slice(0,4).map(k=>`<i class="${k.left===0?"full":k.left<=2?"low":""}"></i>`).join(""),h=Tarefas.doDia(r).filter(k=>k.tipo==="tarefa"&&!k.feita).length;y+=`<button class="agc ${i.length?"has":""} ${r===m?"on":""} ${p?"today":""}" data-d="${r}">
      <b>${g}</b>${i.length?`<span class="agdots">${v}</span>`:""}${h?`<span class="ag-tf" title="${h} tarefa(s)">✓${h>1?h:""}</span>`:""}</button>`}const b=(n[m]||[]).filter(g=>g.booked>0).sort((g,r)=>g.time.localeCompare(r.time)),D=Tarefas.doDia(m).filter(g=>g.tipo==="tarefa"),C=[...b.map(g=>{const r=DB.bookings.filter(p=>p.tourId===g.tour.id&&p.date===g.date&&p.time===g.time&&p.status!=="cancelled"),i=g.tour.type==="transfer";return[g.time||"",`<div class="deprow ag-sv"><div class="tinfo"><span class="ag-k ${i?"trf":""}">${i?"Transfer":"Passeio"}</span><b>${esc(g.time)} · ${esc(g.tour.name[LANG]||g.tour.name.pt)}</b>
          <small>${t("agBooked",{n:g.booked})}${g.capacity?" · "+t("agFree",{n:g.left}):""}</small></div>
        ${r.length?`<div class="paxlist">${r.map(p=>`<span class="pill ${Bookings.due(p)>0?"warn":"ok"}">${esc(String(p.name||"").split(" ")[0])} ×${p.pax}${Bookings.due(p)>0?" · deve "+valorReserva(p,Bookings.due(p)):""}</span>`).join("")}</div>`:""}</div>`]}),...D.map(g=>[g.hora||"",tfLinha(g,isoToday())])].sort((g,r)=>(g[0]||"99:99").localeCompare(r[0]||"99:99")),T=D.filter(g=>!g.feita).length;admShell("agenda",`
    <div class="pagehead agHead"><h1 class="pageh">${t("agTitle")}</h1>${agSeg("cal")}</div>
    <div class="chips agMesNav">
        <button class="mini" id="agPrev" aria-label="${t("agPrev")}">←</button>
        <button class="chip on">${f[o-1]} ${s}</button>
        <button class="mini" id="agNext" aria-label="${t("agNext")}">→</button>
        <button class="mini" id="agNow">${t("agToday")}</button>
      </div>
    <div class="two-col">
      <section class="card">
        <div class="agrid head">${w.map(g=>`<span class="agwd">${g}</span>`).join("")}</div>
        <div class="agrid" id="agGrid">${y}</div>
        <p class="why ag-leg"><span><i class="ag-ponto"></i>passeio com reserva</span><span><b class="ag-tfm">✓</b>tarefa</span></p>
      </section>
      <section class="card ag-diacard" aria-live="polite">
        <div class="ag-diacab"><h3>${m===isoToday()?"Hoje":"O dia"} · ${esc(fmtDate(m))}</h3><small>${[b.length?b.length+(b.length>1?" passeios":" passeio"):"",T?T+(T>1?" tarefas":" tarefa"):""].filter(Boolean).join(" · ")}</small></div>
        <form class="ag-anota" id="agTfForm"><label class="fld grow"><span class="sr">Anotar para ${esc(fmtDate(m))}</span><input id="agTf" autocomplete="off" placeholder="Anotar para ${esc(fmtDate(m))}: ex. ligar para o hotel 10h"></label><button class="mini strong" id="agTfAdd" type="submit">+ anotar</button></form>
        <div class="ag-lista">${C.length?C.map(g=>g[1]).join(""):'<p class="empty">Nada neste dia. Anote uma tarefa no campo acima.</p>'}</div>
        <a class="mini" href="#/adm/today/${m}">ver o dia completo (clientes, guias, pagamentos)</a>
      </section>
    </div>
    ${(()=>{const g=Tarefas.grupos(isoToday()),r=isoToday(),i=(v,h,k)=>h.length?`<div class="ag-tfg ${k||""}"><h4>${v} <span class="tf-n">${h.length}</span></h4>${h.map(P=>tfLinha(P,r)).join("")}</div>`:"";return`<section class="card ag-fazer" id="agFazer">
        <div class="ag-diacab"><h3>Para fazer</h3><a class="mini" href="#/adm/tarefas">anotações e filtros</a></div>
        ${i("Atrasadas",g.atrasadas,"bad")+i("Hoje",g.hoje,"hoje")+i("Próximos 7 dias",g.semana)+i("Mais para frente",g.depois)+i("Sem data",g.semData)||'<p class="empty">Nada para fazer. Anote no dia do calendário, acima.</p>'}
        ${g.feitas.length?`<details class="ag-feitas"><summary>Feitas · ${g.feitas.length}</summary>${g.feitas.slice(0,15).map(v=>tfLinha(v,r)).join("")}</details>`:""}
      </section>`})()}`),tfLigaMini(()=>admAgenda()),$("#agTfForm").onsubmit=g=>{g.preventDefault();const r=$("#agTf").value.trim();if(!r)return $("#agTf").focus();const i=lerPrazo(r,m);Tarefas.cria({texto:r,prazo:m,hora:i.hora}),toast("Anotado para "+fmtDate(m)),admAgenda._d=m,admAgenda(),setTimeout(()=>{const p=$("#agTf");p&&p.focus()},30)};const S=g=>{const r=new Date(s,o-1+g,1);admAgenda._m=r.toISOString().slice(0,7),admAgenda._d=null,admAgenda()};$("#agPrev").onclick=()=>S(-1),$("#agNext").onclick=()=>S(1),$("#agNow").onclick=()=>{admAgenda._m=isoToday().slice(0,7),admAgenda._d=isoToday(),admAgenda()},$$("#agGrid .agc[data-d]").forEach(g=>g.onclick=()=>{admAgenda._d=g.dataset.d,admAgenda()})}function admReports(){admRelatorios()}const ICO={whats:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 13.8l.9-3A5.9 5.9 0 1 1 5.5 13l-3.3.8Z"/><path d="M6 6.1c.2 1.5 2.4 3.7 3.9 3.9l.9-1 1.3.8-.5 1.1c-1.9.5-5.5-3.1-5-5l1.1-.5.8 1.3-.9.9"/></svg>',mail:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.6" y="3.4" width="12.8" height="9.2" rx="1.6"/><path d="m2.2 4.6 5.8 4.4 5.8-4.4"/></svg>',insta:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.9" y="1.9" width="12.2" height="12.2" rx="3.6"/><circle cx="8" cy="8" r="2.9"/><circle cx="11.6" cy="4.4" r=".95" fill="currentColor" stroke="none"/></svg>'};function admClients(){admClientes()}function viewNewPass(){app.innerHTML=`
  <div class="loginwrap">
    <div class="logincard">
      <div class="loginlogo">${GUIA_CFG.logoHorizontalEscuro?`<img class="login-logo-of" src="${esc(GUIA_CFG.logoHorizontalEscuro)}" alt="${esc(guiaNegocio())}">`:logoMark(46,"var(--brand-assinatura)")}</div>
      <h1>${t("npTitle")}</h1>
      <p class="why center">${t("npSub")}</p>
      <label class="fld">${t("npNew")}
        <input id="npA" type="password" autocomplete="new-password"></label>
      <label class="fld">${t("npAgain")}
        <input id="npB" type="password" autocomplete="new-password"></label>
      <button class="cta" id="npGo">${t("npSave")}</button>
      <p class="fine center">🔒 ${t("loginSafe")}</p>
    </div>
  </div>`;const a=$("#npGo");a.onclick=async()=>{const s=$("#npA").value,o=$("#npB").value;if(s.length<8)return $("#npA").focus(),toast(t("loginWeak"));if(s!==o)return $("#npB").focus(),toast(t("npMismatch"));a.disabled=!0,a.textContent=t("loginWait");const e=await authSetPassword(s);if(!e.ok)return a.disabled=!1,a.textContent=t("npSave"),toast(e.error||t("npFail"));const l=await claimOwnership();if(a.disabled=!1,a.textContent=t("npSave"),l.taken)return await authSignOut(),toast(t("loginTaken"));DB.settings.authRequired=!0,save(),toast(t("npOk")),go("/adm/today")},$("#npA").focus()}function viewLogin(a){const s=a||viewLogin._m||"in";viewLogin._m=s,app.innerHTML=`
  <div class="loginwrap">
    <div class="logincard">
      <div class="loginlogo">${GUIA_CFG.logoHorizontalEscuro?`<img class="login-logo-of" src="${esc(GUIA_CFG.logoHorizontalEscuro)}" alt="${esc(guiaNegocio())}">`:logoMark(46,"var(--brand-assinatura)")}</div>
      <h1>${t("loginTitle")}</h1>
      <p class="why center">${s==="up"?t("protectWhy"):t("loginSub")}</p>
      <label class="fld">${t("loginEmail")}
        <input id="lgEmail" type="email" autocomplete="email" inputmode="email" placeholder="voce@exemplo.com"></label>
      <label class="fld">${t("loginPass")}
        <input id="lgPass" type="password" autocomplete="${s==="up"?"new-password":"current-password"}"></label>
      <p class="lgerro" id="lgErro" hidden></p>
      <button class="cta" id="lgGo">${s==="up"?t("loginCreate"):t("loginBtn")}</button>
      <button class="linkbtn center" id="lgSwap">${s==="up"?t("loginBack"):t("loginFirst")}</button>
      ${s==="in"?`<button class="linkbtn center" id="lgForgot">${t("loginForgot")}</button>`:""}
      <p class="fine center">🔒 ${t("loginSafe")}</p>
      <button class="linkbtn center" id="lgHome">← ${t("viewSite")}</button>
    </div>
  </div>`;const o=c=>{const u=$("#lgGo");u.disabled=c,u.textContent=c?t("loginWait"):s==="up"?t("loginCreate"):t("loginBtn")},e=c=>{const u=$("#lgErro");u&&(u.textContent=c,u.hidden=!c)},l=c=>{const u=String(c||"").toLowerCase();return u.includes("invalid login")||u.includes("invalid credentials")?t("lgErrSenha")+" "+t("lgEsqueci"):u.includes("not confirmed")||u.includes("email not confirmed")?t("lgErrConfirm"):u.includes("rate")||u.includes("too many")?t("lgErrMuitas"):u.includes("failed to fetch")||u.includes("networkerror")?t("lgErrRede"):c||t("loginWrong")};$("#lgGo").onclick=async()=>{const c=$("#lgEmail").value.trim(),u=$("#lgPass").value;if(!c)return $("#lgEmail").focus(),toast(t("loginNoEmail"));if(s==="up"&&u.length<8)return $("#lgPass").focus(),toast(t("loginWeak"));e(""),o(!0);let n;try{n=s==="up"?await authSignUp(c,u):await authSignIn(c,u)}catch{n={ok:!1,error:"failed to fetch"}}if(o(!1),!n.ok){e(l(n.error));return}if(n.needsConfirm)return toast(t("loginConfirm",{e:c}));o(!0);const m=await claimOwnership();if(o(!1),m.taken){await authSignOut(),e(t("loginTaken"));return}o(!0);try{await Promise.race([cloudPull(),new Promise(w=>setTimeout(w,4e3))])}catch{}o(!1),DB.settings.authRequired=!0,localStorage.setItem(DB_KEY,JSON.stringify(DB)),toast(t("loginHi")),go("/adm/today")},$("#lgSwap").onclick=()=>viewLogin(s==="up"?"in":"up");const d=$("#lgForgot");d&&(d.onclick=async()=>{const c=$("#lgEmail").value.trim();if(!c)return $("#lgEmail").focus(),toast(t("loginNoEmail"));await authReset(c),toast(t("loginSent",{e:c}))}),$("#lgHome").onclick=()=>go("/"),$("#lgEmail").focus()}
