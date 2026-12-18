"use strict";function parcelasCartao(){const a=typeof DB<"u"&&DB&&DB.settings||{},s=a.termos||{};for(const o of[s.pt,s.en,s.es,a.propCondicoes]){const e=String(o||"");if(!e.trim()||/^\s*MODELO/.test(e))continue;const l=e.match(/at[ée]\s*(\d{1,2})\s*x/i)||e.match(/up\s+to\s+(\d{1,2})\s*(?:x\b|card|instal)/i)||e.match(/hasta\s+(\d{1,2})\s*(?:x\b|cuotas)/i);if(l&&+l[1]>=2&&+l[1]<=48)return+l[1]}return 12}const ICONE_IG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none"/></svg>';function vcfLink(){const a=["BEGIN:VCARD","VERSION:3.0","FN:"+guiaNome(),"ORG:"+guiaNegocio(),"TEL;TYPE=CELL:"+DB.settings.whats,"URL:"+location.origin+location.pathname,"X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/"+DB.settings.insta,"END:VCARD"].join(`\r
`);return"data:text/vcard;charset=utf-8,"+encodeURIComponent(a)}function readImageResized(a,s=1100,o=.78){return new Promise((e,l)=>{if(!a.type.startsWith("image/"))return l(new Error("not image"));const c=new Image,i=URL.createObjectURL(a);c.onload=()=>{const d=Math.min(1,s/c.width),n=document.createElement("canvas");n.width=Math.round(c.width*d),n.height=Math.round(c.height*d),n.getContext("2d").drawImage(c,0,0,n.width,n.height),URL.revokeObjectURL(i),e(n.toDataURL("image/jpeg",o))},c.onerror=()=>{URL.revokeObjectURL(i),l(new Error("decode"))},c.src=i})}function langBar(a){const s={pt:["PT","Português"],en:["EN","English"],es:["ES","Español"]};return`<div class="langs ${a||""}">${linguasCliente().map((o,e)=>(e?'<span class="langsep" aria-hidden="true">|</span>':"")+`<button data-lang="${o}" class="${LANG===o?"on":""}" lang="${o}" aria-label="${(s[o]||[o,o])[1]}">${(s[o]||[o.toUpperCase()])[0]}</button>`).join("")}</div>`}function bindLang(a){$$("[data-lang]",a).forEach(s=>s.onclick=()=>{setLang(s.dataset.lang),route()})}const ICONE_YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>',ICONE_FB='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z"/></svg>',ICONE_BLOG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/></svg>',ICONE_TT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.3v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5a6 6 0 0 0-.8-.1 5.9 5.9 0 1 0 5.9 5.9V9a7.5 7.5 0 0 0 4.4 1.4V7.1a4.3 4.3 0 0 1-3.3-1.3Z"/></svg>',ICONE_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>';function fallbackPhoto(a,s){if(!a)return;const o=()=>{a.outerHTML=s};a.onerror=o,a.complete&&a.naturalWidth===0&&o()}function tipoOpts(a){const s=tiposTour().slice();return a&&!s.some(([o])=>o===a)&&s.push([a,tipoLabel(a)]),s.map(([o,e])=>`<option value="${esc(o)}" ${a===o?"selected":""}>${esc(e)}</option>`).join("")}function editaLista(a){const s=a==="tipos";let o=(s?tiposTour():regioes()).map(n=>[n[0],n[1],n[2]||n[1]]);const e=n=>Tours.all().filter(u=>(s?u.type:u.region)===n).length,l=n=>{const u=String(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,24)||"item";let h=u,m=2;for(;o.some(b=>b[0]===h);)h=u+"-"+m++;return h},c=opJanela(s?"Tipos de passeio":"Onde acontece",`<p class="why">${s?'Renomeie, acrescente ou tire. "Transfer" fica sempre: é ele que faz o transfer funcionar.':"As regiões que aparecem no passeio e no site. Renomeie, acrescente ou tire."} O que algum passeio usa não pode sair (só renomear).</p>
    <div class="edl"></div>
    <div class="frow"><label class="fld grow"><span class="sr">Novo</span><input class="edl-novo" placeholder="${s?"Ex.: Ingressos e atrações":"Ex.: Al Ain"}" aria-label="Nome novo"></label><button type="button" class="mini strong edl-add">+ acrescentar</button></div>
    <div class="btnrow"><button type="button" class="cta sm edl-ok">Salvar a lista</button></div>`),i=()=>{c.querySelector(".edl").innerHTML=o.map((n,u)=>{const h=e(n[0]),m=s&&n[0]==="transfer";return`<div class="edl-l"><input value="${esc(n[1])}" data-k="${u}" aria-label="Nome"><small>${h?h+(h>1?" passeios":" passeio"):"nenhum passeio"}</small>
        <button type="button" class="mini ghost danger" data-tira="${u}" ${h||m?"disabled":""} title="${m?"o transfer fica sempre":h?"em uso: troque nos passeios antes":"tirar"}">tirar</button></div>`}).join(""),c.querySelectorAll(".edl-l input").forEach(n=>n.oninput=()=>{const u=o[+n.dataset.k];u[1]=n.value,u[2]=n.value}),c.querySelectorAll("[data-tira]").forEach(n=>n.onclick=()=>{o.splice(+n.dataset.tira,1),i()})};i();const d=()=>{const n=c.querySelector(".edl-novo"),u=n.value.trim();if(!u)return n.focus();o.push([l(u),u,u]),n.value="",i(),n.focus()};c.querySelector(".edl-add").onclick=d,c.querySelector(".edl-novo").onkeydown=n=>{n.key==="Enter"&&(n.preventDefault(),d())},c.querySelector(".edl-ok").onclick=()=>{o=o.filter(u=>String(u[1]).trim()).map(u=>[u[0],String(u[1]).trim(),String(u[2]||u[1]).trim()]),s&&!o.some(u=>u[0]==="transfer")&&o.push(["transfer","Transfer","Transfer"]),s?DB.settings.tiposTour=o.map(u=>[u[0],u[1]]):DB.settings.regioes=o,save();const n=document.getElementById(s?"fType":"fRegion");if(n){const u=n.value;n.innerHTML=s?tipoOpts(u):regiaoOpts(u)}c.close(),toast("Lista salva")}}document.addEventListener("click",a=>{const s=a.target.closest&&a.target.closest("[data-edlista]");s&&(a.preventDefault(),editaLista(s.dataset.edlista))});const DIAS_CURTOS=["dom","seg","ter","qua","qui","sex","sáb"];function horariosTxt(a){const s=o=>{if(!Array.isArray(o)||!o.length||o.length>=7)return"";const e=new Set(o),l=o.find(c=>!e.has((c+6)%7));if(l!==void 0){let c=l,i=1;for(;e.has((c+1)%7)&&i<o.length;)c=(c+1)%7,i++;if(i===o.length)return o.length===1?DIAS_CURTOS[l]:DIAS_CURTOS[l]+"-"+DIAS_CURTOS[c]}return[...o].sort().map(c=>DIAS_CURTOS[c]).join("/")};return(a||[]).map(o=>typeof o=="string"?o:o.hora+(o.ate?"-"+o.ate:"")+(s(o.dias)?" ("+s(o.dias)+")":"")).join(", ")}function lerHorarios(a){const s=e=>DIAS_CURTOS.indexOf(String(e).toLowerCase().trim().replace("sab","sáb").slice(0,3)),o=(e,l)=>String(+e).padStart(2,"0")+":"+l;return String(a||"").split(/[,;|]/).map(e=>{const l=e.match(/(\d{1,2})[:h](\d{2})(?:\s*(?:-|–|a|até)\s*(\d{1,2})[:h](\d{2}))?/);if(!l||+l[1]>23)return null;const c={hora:o(l[1],l[2])};l[3]&&(c.ate=o(l[3],l[4]));const i=e.match(/\(([^)]*)\)/);if(i){const d=[];for(const n of i[1].split(/\/|\se\s/)){const u=n.split(/[-–]/).map(s);if(u.length===2&&u[0]>=0&&u[1]>=0)for(let h=u[0],m=0;m<7&&(d.push(h),h!==u[1]);h=(h+1)%7,m++);else u[0]>=0&&d.push(u[0])}d.length&&d.length<7&&(c.dias=[...new Set(d)])}return c.ate||c.dias?c:c.hora}).filter(Boolean)}function opcEdLinha(a,s){a=a||{};const o=(e,l,c,i)=>`<label class="ol ${e}"><small>${l}</small><input class="${e}" ${i||""} value="${esc(c)}"></label>`;return`<div class="opced" data-i="${s}">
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
    <a class="mini" href="${U("/tours")}">${t("backTours")}</a></div></div>`;let o=null;try{o=await pagarNoServidor({verificar:decodeURIComponent(s)},25)}catch{o=null}const e=$("#pgMsg"),l=$("#pgTit");!e||!l||(o&&o.pago?(l.textContent=t("pgOkTit"),e.innerHTML=t("pgOk",{code:esc(a)}),typeof cloudPull=="function"&&cloudPull()):(l.textContent=t("pgDuvidaTit"),e.innerHTML=t("pgDuvida",{code:esc(a)})))}const ADM_IC={hoje:'<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',vendas:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',clientes:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.6c1.5.7 2.6 2.3 3 4.9"/>',catalogo:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',divulgar:'<path d="M3 10v4h3l7 4.5v-13L6 10H3Z"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',dinheiro:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>',atend:'<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/>',ajustes:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'},ADM_MENU=[{id:"hoje",nome:"Agenda",subs:[["today","Hoje"],["agenda","Agenda"],["pipeline","Pipeline"]]},{id:"vendas",nome:"Vendas",subs:[["consulta","Orçamentos"],["planilha","Planilha"],["bookings","Reservas"],["transfer","Transfers"]]},{id:"clientes",nome:"Clientes",subs:[["clients","Clientes"]]},...typeof APP_CONFIG<"u"&&APP_CONFIG.atendimento?[{id:"atend",nome:"Conversas",subs:[["inbox","Atendimento"]]}]:[],{id:"catalogo",nome:"Catálogo",subs:[["tours","Passeios"],["transfers","Transfers"],["precos","Preços"],["pontos","Pontos de encontro"],["guias","Guias e motoristas"],["parceiros","Fornecedores"]]},{id:"divulgar",nome:"Divulgar",subs:[["marketing","Marketing"],["avaliacoes","Avaliações"]]},{id:"dinheiro",nome:"Dinheiro",subs:[["money","Contabilidade"],["reports","Dashboard"],["coupons","Indicações"]]},{id:"ajustes",nome:"Ajustes",subs:[["settings","Ajustes"],["look","Aparência"],["voucher","Voucher"]]}],admMenuDe=a=>ADM_MENU.find(s=>s.subs.some(([o])=>o===a))||null,ADM_NOMES={today:"admToday",agenda:"admAgenda",tarefas:"admTarefas",consulta:"admConsulta",pipeline:"admPipeline",planilha:"admPlanilha",bookings:"admBookings",transfer:"admTransfer",clients:"admClients",inbox:"admInbox",tours:"admTours",transfers:"admTransfers",precos:"admPrecos",guias:"admGuias",parceiros:"admParceiros",money:"admMoney",reports:"admReports",coupons:"admCoupons",settings:"admSettings",look:"temaTit",voucher:"admVoucher",pontos:"admPontos",avaliacoes:"admAvaliacoes",marketing:"admMarketing"},ADM_TABS=[...ADM_MENU.flatMap(a=>a.subs.map(([s])=>[s,ADM_NOMES[s]||s])),["tarefas","admTarefas"]];function subNav(a){const s=admMenuDe(a==="tarefas"?"agenda":a);if(!s||s.subs.length<2)return"";a==="tarefas"&&(a="agenda");const o=s.id==="hoje"&&typeof Tarefas<"u"?(()=>{const e=Tarefas.grupos(isoToday());return{n:e.atrasadas.length+e.hoje.length,atras:e.atrasadas.length}})():null;return`<nav class="subnav" aria-label="${esc(s.nome)}">${s.subs.map(([e,l])=>`<a href="#/adm/${e}" class="${e===a?"on":""}" ${e===a?'aria-current="page"':""}>${esc(l)}${e==="agenda"&&o&&o.n?` <span class="agBadge ${o.atras?"bad":""}" aria-label="${o.n} para fazer">${o.n}</span>`:""}</a>`).join("")}</nav>`}function noAuthBanner(){return typeof temNuvem=="function"&&!temNuvem()||typeof isLoggedIn=="function"&&isLoggedIn()?"":`<div class="alert bad nolog">
    <b>⚠ ${t("nlTitle")}</b>
    <p>${t("nlWhy")}</p>
    <p><b>${t("nlWrite")}</b></p>
    <button class="cta sm" id="goProtect">${t("nlCta")}</button>
  </div>`}function arrumaTextosPasseios(){if(typeof tourSeparaTextos!="function")return 0;let a=0;for(const s of Tours.all()){const o=tourSeparaTextos(s);o!==s&&(Tours.update(s.id,{desc:o.desc,includes:o.includes,notIncludes:o.notIncludes,dicas:o.dicas,...o.minHoras!==s.minHoras?{minHoras:o.minHoras}:{}}),a++)}return a&&typeof toast=="function"&&toast(a===1?"Arrumei 1 passeio: incluso e não incluso nos lugares certos":`Arrumei ${a} passeios: incluso e não incluso nos lugares certos`),a}function admShell(a,s){!admShell._textos&&typeof isLoggedIn=="function"&&isLoggedIn()&&(admShell._textos=!0,setTimeout(arrumaTextosPasseios,1200)),typeof cadastroEmDia=="function"&&cadastroEmDia(),typeof itLigar=="function"&&itLigar(()=>redesenhaSuave()),typeof visualAplica=="function"&&visualAplica(!0),app.innerHTML=`
  <div class="adm">
    <aside class="rail">
      <div class="brand">${GUIA_CFG.logoHorizontal?`<img class="rail-logo" src="${esc(GUIA_CFG.logoHorizontal)}" alt="${esc(guiaNegocio())}">`:logoFull({mark:26,sub:"ADM"})}</div>
      <button class="nb nb-ia" id="nbAssist" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:18px;height:18px"><path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9L12 3Z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/></svg>Assistente</button>
      <nav class="menu5">${ADM_MENU.map(e=>{const l=e.subs.some(([c])=>c===a);return`<button class="nb nb5 ${l?"on":""}" data-tab="${e.subs[0][0]}" id="nb-${e.subs[0][0]}" ${l?'aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ADM_IC[e.id]||""}</svg><span>${esc(e.nome)}</span></button>`}).join("")}</nav>
      <div class="railfoot">
        <button class="nb ghost" id="viewSite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:17px;height:17px;vertical-align:-3px;margin-right:6px"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>${t("viewSite")}</button>
        <button class="nb ghost" id="exitAdm">← ${t("exit")}</button>
      </div>
    </aside>
    <main class="stage" id="stage">${noAuthBanner()}${typeof atalhosHtml=="function"?atalhosHtml():""}${subNav(a)}${s}</main>
  </div>`;const o=$("#goProtect");o&&(o.onclick=()=>go("/login")),$$(".nb[data-tab]").forEach(e=>e.onclick=()=>go("/adm/"+e.dataset.tab)),$("#nbAssist")&&($("#nbAssist").onclick=()=>{try{typeof iaAbre=="function"&&iaAbre()}catch{}}),$("#viewSite").onclick=()=>go("/"),$("#exitAdm").onclick=async()=>{isLoggedIn()&&(await authSignOut(),toast(t("loginOut"))),go("/")}}function viewAdm(a,s){a==="today"?admToday(s):a==="pipeline"?admPipeline():a==="parceiros"?admParceiros():a==="guias"?admGuias(s):a==="planilha"?admConsulta(void 0,"planilha"):a==="transfer"?admTransfer():a==="precos"?admPrecos(s):a==="consulta"?admConsulta(s):a==="tarefas"?admTarefas(s):a==="voucher"&&s?opDocVoucher(s):a==="voucher"?admVoucher():a==="orcdoc"?opDocOrc(s):a==="servico"&&s?opDocServico(s):a==="clients"&&s?admFicha(s):a==="tours"&&s==="new-datas"?admTourEdit("new","datas"):a==="tours"&&s?admTourEdit(s):a==="tours"?admTours():a==="transfers"?admTours("transfer"):a==="bookings"?admBookings():a==="money"?admMoney():a==="agenda"?admAgenda():a==="reports"?admReports():a==="clients"?admClients():a==="coupons"?admParcerias():a==="pontos"?admPontos():a==="avaliacoes"?admAvaliacoes():a==="look"?admAparencia():a==="settings"?admSettings():admToday()}function admToday(a){temNuvem()&&!DB.settings.authRequired&&!isLoggedIn()&&!admToday._asked&&(admToday._asked=!0,setTimeout(()=>{confirm(t("protectWhy")+`

`+t("protectNow")+"?")&&go("/login")},900)),admHoje(a)}const STATUS_PILL={live:["ok","live"],draft:["n","draft"],seasonal:["warn","seasonal"]},_tfN=a=>String(a||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),ehTransferX=a=>!!a&&(a.type==="transfer"||a.priceMode==="transfer");function fotosPendentes(){return Object.keys(typeof BIBLIOTECA<"u"?BIBLIOTECA:{}).map(a=>({id:a,e:BIBLIOTECA[a],x:Tours.get(a)})).filter(a=>/^(pending|pending_supplier|needs_retouch)$/.test(a.e.st)&&!(a.x&&/^(data:|https?:)/.test(a.x.photo||"")))}function fotosPendentesHtml(){const a=fotosPendentes(),s=Object.keys(typeof BIBLIOTECA<"u"?BIBLIOTECA:{}).length;if(!a.length)return"";const o={pending_supplier:"Pedir ao parceiro",pending:"Foto própria da Perazzo",needs_retouch:"Retoque (o site usa a foto alternativa)"};return`<details class="fotos-pend" style="margin:22px 0 8px"><summary style="cursor:pointer;padding:12px 0"><b>Fotos oficiais que faltam: ${a.length}</b> <small>(${s-a.length} de ${s} prontas)</small></summary>
    <p class="why">No site, estes serviços mostram a arte da marca com a frase “Fotografia oficial em atualização”. Para colocar a foto, toque em Editar e envie a imagem.</p>
    <div class="tlist">${a.map(e=>`<div class="trow"><div class="tinfo"><b>${esc(e.x?e.x.name.pt:e.id)}</b><small>${esc(e.e.c)} · ${o[e.e.st]}</small></div>${e.x?`<div class="tacts"><a class="mini" href="#/adm/tours/${esc(e.id)}">${t("edit")}</a></div>`:""}</div>`).join("")}</div></details>`}function admTours(a){const s=a==="transfer",o=()=>admTours(a),e=Tours.all().filter(m=>s?ehTransferX(m):!ehTransferX(m)),l=s?admTours._ft=admTours._ft||{q:"",st:"",reg:"",tipo:""}:admTours._f=admTours._f||{q:"",st:"",reg:"",tipo:""},c=[...new Set(e.map(m=>m.region).filter(Boolean))],i=[...new Set(e.map(m=>m.type).filter(Boolean))],d=(m,b,k)=>`<option value="${esc(m)}" ${k===m?"selected":""}>${esc(b)}</option>`;admShell(s?"transfers":"tours",`
    <div class="pagehead"><h1 class="pageh">${s?"Transfers":t("admTours")}</h1>
      <span class="imp-btns"><button class="cta sm soft" id="impAbre">⇪ Importar planilha</button>
      ${s?"":'<button class="cta sm soft" id="newDatas">+ Ingresso por data</button>'}
      <button class="cta sm" id="newTour">${s?"+ Novo transfer":t("newTour")}</button></span></div>
    ${impHtml()}
    ${s?'<p class="why">Cada trajeto uma vez (ex.: Aeroporto CDG → hotel em Paris), com o preço por carro conforme o número de pessoas. No orçamento, o botão <b>Transfer</b> puxa daqui, igual ao Passeio.</p>':""}
    ${e.length>5?`<div class="tfiltro" role="search">
      <label class="fld tf-q"><span class="sr">Buscar passeio</span><input id="tfQ" type="search" value="${esc(l.q)}" placeholder="Buscar: Versalhes, CDG, Giverny…" autocomplete="off" aria-label="Buscar passeio"></label>
      <label class="fld"><span class="sr">Situação</span><select id="tfSt" aria-label="Situação">${d("","Todos",l.st)}${d("live","No ar",l.st)}${d("draft","Rascunho",l.st)}</select></label>
      ${c.length>1?`<label class="fld"><span class="sr">Onde</span><select id="tfReg" aria-label="Onde">${d("","Lugar",l.reg)}${c.map(m=>d(m,regiaoLabel(m),l.reg)).join("")}</select></label>`:""}
      ${i.length>1?`<label class="fld"><span class="sr">Tipo</span><select id="tfTipo" aria-label="Tipo">${d("","Tipo",l.tipo)}${i.map(m=>d(m,tipoLabel(m),l.tipo)).join("")}</select></label>`:""}
      <span class="tf-n" id="tfN" aria-live="polite"></span>
    </div>`:""}
    ${e.length?`<div class="tlist">${e.map(m=>{const[b,k]=STATUS_PILL[m.status]||STATUS_PILL.draft;return`<div class="trow trow-ph" data-busca="${esc(_tfN([m.name.pt,m.name.en,regiaoLabel(m.region),tipoLabel(m.type),m.id].join(" ")))}" data-st="${esc(m.status||"draft")}" data-reg="${esc(m.region||"")}" data-tipo="${esc(m.type||"")}">
        <span class="ph sm"${m.photo&&m.photo!=="capa.jpg"?` style="background-image:url(${esc(m.photo)})"`:""}></span>
        <div class="tinfo"><b>${esc(m.name.pt)}</b>
          <small>${esc(tipoLabel(m.type))} · ${ehTransferX(m)&&m.priceMode==="transfer"?ehSobConsulta(m)?t("sobConsulta"):"a partir de "+eur(precoVitrine(m))+" por carro":`${ehSobConsulta(m)?t("sobConsulta"):(aPartirDe(m)?"a partir de ":"")+eur(precoVitrine(m))} ${ehSobConsulta(m)?"":m.priceMode==="tabela"?t("perGroup"):m.priceMode==="session"?t("perSession"):m.priceMode==="hora"?t("perHour"):t("perPerson")}`} · ${regiaoLabel(m.region)}</small></div>
        <span class="pill ${b}">${t(k)}</span>
        <div class="tacts">
          <button class="mini" data-edit="${m.id}">${t("edit")}</button>
          <button class="mini" data-dup="${m.id}">${t("duplicate")}</button>
          <button class="mini ghost" data-togg="${m.id}">${m.status==="draft"?"▶":"⏸"}</button>
          <button class="mini danger" data-del="${m.id}">×</button>
        </div></div>`}).join("")}</div>`:`<div class="emptybox"><p>${s?"Nenhum transfer cadastrado ainda.":t("emptyTours")}</p><button class="cta" id="newTour2">${s?"Cadastrar o primeiro transfer":t("firstTour")}</button></div>`}
    <p class="why tf-nada" id="tfNada" hidden>Nenhum ${s?"transfer":"passeio"} com esse filtro. <button type="button" class="linkbtn" id="tfLimpa">Limpar o filtro</button></p>
    ${fotosPendentesHtml()}`);const n=()=>{const m=_tfN(l.q).split(/\s+/).filter(Boolean);let b=0;$$(".tlist .trow[data-busca]").forEach(E=>{const L=m.every(A=>E.dataset.busca.includes(A))&&(!l.st||(l.st==="draft"?E.dataset.st==="draft":E.dataset.st!=="draft"))&&(!l.reg||E.dataset.reg===l.reg)&&(!l.tipo||E.dataset.tipo===l.tipo);E.style.display=L?"":"none",L&&b++});const k=$("#tfN");k&&(k.textContent=b===e.length?`${b} ${s?"transfers":"passeios"}`:`${b} de ${e.length}`);const S=$("#tfNada");S&&(S.hidden=!!b||!e.length)},u=$("#tfQ");u&&(u.oninput=()=>{l.q=u.value,n()});for(const[m,b]of[["#tfSt","st"],["#tfReg","reg"],["#tfTipo","tipo"]]){const k=$(m);k&&(k.onchange=()=>{l[b]=k.value,n()})}const h=$("#tfLimpa");h&&(h.onclick=()=>{Object.assign(l,{q:"",st:"",reg:"",tipo:""}),o()}),n(),impLiga(o),$("#newTour")?.addEventListener("click",()=>admTourEdit("new",s?"transfer":"")),$("#newDatas")?.addEventListener("click",()=>go("/adm/tours/new-datas")),$("#newTour2")?.addEventListener("click",()=>admTourEdit("new",s?"transfer":"")),$$("[data-edit]").forEach(m=>m.onclick=()=>go("/adm/tours/"+m.dataset.edit)),$$("[data-dup]").forEach(m=>m.onclick=()=>{const b=Tours.duplicate(m.dataset.dup);toast(t("duplicated",{n:b.name.pt})),o()}),$$("[data-togg]").forEach(m=>m.onclick=()=>{const b=Tours.get(m.dataset.togg);Tours.update(b.id,{status:b.status==="draft"?"live":"draft"}),toast(b.status==="draft"?t("published"):t("unpublished")),o()}),$$("[data-del]").forEach(m=>m.onclick=()=>{const b=Tours.get(m.dataset.del),k=Tours.futureBookings(b.id).length,S=t("delTour",{n:b.name.pt})+(k?`
`+t("delTourN",{n:k}):"");confirm(S)&&(Tours.remove(b.id),o())})}const IMP_COLS=[["codigo","código"],["nome_pt","nome (português)"],["nome_en","nome (inglês)"],["nome_es","nome (espanhol)"],["categoria","categoria"],["tipo","tipo"],["regiao","região"],["chamada","chamada curta"],["descricao_pt","descrição (português)"],["descricao_en","descrição (inglês)"],["preco_1a2","valor 1–2 pessoas"],["preco_3a4","valor 3–4 pessoas"],["preco_5a7","valor 5–7 pessoas"],["preco_pessoa","valor por pessoa"],["sob_consulta","sob consulta (sim/não)"],["duracao","duração"],["encontro","ponto de encontro"],["antecedencia","antecedência (dias)"],["foto","foto (link)"],["situacao","situação (no ar/rascunho)"]];function _impNorm(a){return String(a||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim()}function _impCats(){return(typeof CONTEUDO<"u"&&CONTEUDO.categorias||[]).map(a=>[a.id,a.nome&&(a.nome.pt||tl(a.nome))||a.id])}function _impAcha(a,s){const o=_impNorm(a);if(!o)return"";const e=s.find(([l,...c])=>_impNorm(l)===o||c.some(i=>_impNorm(i)===o))||s.find(([l,...c])=>c.some(i=>_impNorm(i).startsWith(o)));return e?e[0]:null}function _impNum(a){const s=String(a||"").trim();return s?_valorPlanilha(s):null}function _impSim(a){return/^(s|sim|yes|y|x|1|true|oui)$/i.test(String(a||"").trim())}function _impLinha(a){const s=Array.isArray(a.tabela)?a.tabela:[],o=_impCats();return[a.codigo||a.id,a.name?.pt||"",a.name?.en||"",a.name?.es||"",(o.find(e=>e[0]===a.categoria)||[,a.categoria||""])[1],tipoLabel(a.type),regiaoLabel(a.region),a.tagline?.pt||"",a.desc?.pt||"",a.desc?.en||"",a.priceMode==="tabela"&&s[0]||"",a.priceMode==="tabela"&&s[2]||"",a.priceMode==="tabela"&&s[4]||"",a.priceMode!=="tabela"&&a.price||"",a.reserva==="consulta"?"sim":"não",a.duration||"",a.meeting||"",a.antecedencia||"",/^https?:/.test(a.photo||"")?a.photo:"",a.status==="live"?"no ar":"rascunho"]}function impBaixarModelo(){const a=IMP_COLS.map(e=>e[1]),s=["EXEMPLO-1","Transfer Aeroporto de Beauvais ↔ Paris","Beauvais Airport ↔ Paris transfer","Traslado Aeropuerto de Beauvais ↔ París","Transfers privativos","Transfer","Arredores","Porta a porta, com o motorista esperando no desembarque.","Transfer privativo entre o Aeroporto de Beauvais e o seu hotel em Paris.","Private transfer between Beauvais Airport and your hotel in Paris.","250","270","300","","não","Por trecho","Aeroporto de Beauvais ou o seu hotel","3","","rascunho"],o=["EXEMPLO-2","Cruzeiro com jantar no Sena","Seine dinner cruise","Crucero con cena en el Sena","Experiências em Paris e arredores","Experiência / city tour","Paris","Jantar navegando pelo Sena, com a cidade iluminada.","Jantar a bordo com vista para os monumentos de Paris.","Dinner on board with views of the Paris landmarks.","","","","95","sim","2h30","Porto de embarque no Sena","","https://…/foto.jpg","rascunho"];opBaixa("perazzo-planilha-de-servicos-EXEMPLO.csv",[a,s,o])}function impBaixarCatalogo(){opBaixa("perazzo-catalogo-"+isoToday()+".csv",[IMP_COLS.map(a=>a[1]),...Tours.all().map(_impLinha)])}function impPlano(a){const s=lerCsv(a);if(s.length<2)return{erro:"A planilha está vazia ou sem cabeçalho."};const o=s[0].map(_impNorm),e={};if(IMP_COLS.forEach(([i,d])=>{const n=o.findIndex(u=>u===_impNorm(d)||u===_impNorm(i));n>=0&&(e[i]=n)}),e.nome_pt==null&&e.codigo==null)return{erro:'Não achei as colunas "código" e "nome (português)". Use a planilha de exemplo.'};const l=[...tiposTour(),...TIPOS_PADRAO,...[...new Set(Tours.all().map(i=>i.type).filter(Boolean))].map(i=>[i,tipoLabel(i)])],c={novos:[],muda:[],erros:[],pulados:0};return s.slice(1).forEach((i,d)=>{const n=v=>e[v]==null?"":String(i[e[v]]??"").trim(),u=d+2,h=n("codigo");if(/^exemplo/i.test(h)){c.pulados++;return}const m=h?Tours.all().find(v=>_impNorm(v.codigo)===_impNorm(h)||_impNorm(v.id)===_impNorm(h)):null,b=n("nome_pt");if(!m&&!b){c.erros.push(`linha ${u}: falta o nome (português)`);return}const k={},S=c.erros.length;if((b||n("nome_en")||n("nome_es"))&&(k.name={...m?.name||{},...b?{pt:b}:{},...n("nome_en")?{en:n("nome_en")}:{},...n("nome_es")?{es:n("nome_es")}:{}}),n("categoria")){const v=_impAcha(n("categoria"),_impCats());v?k.categoria=v:c.erros.push(`linha ${u}: categoria "${n("categoria")}" não existe`)}if(n("tipo")){const v=_impAcha(n("tipo"),l);v?k.type=v:c.erros.push(`linha ${u}: tipo "${n("tipo")}" não existe`)}if(n("regiao")){const v=_impAcha(n("regiao"),regioes());v?k.region=v:c.erros.push(`linha ${u}: região "${n("regiao")}" não existe`)}n("chamada")&&(k.tagline={...m?.tagline||{},pt:n("chamada")}),(n("descricao_pt")||n("descricao_en"))&&(k.desc={...m?.desc||{},...n("descricao_pt")?{pt:n("descricao_pt")}:{},...n("descricao_en")?{en:n("descricao_en")}:{}});const E=_impNum(n("preco_1a2")),L=_impNum(n("preco_3a4")),A=_impNum(n("preco_5a7")),g=_impNum(n("preco_pessoa"));if(E!=null||L!=null||A!=null){const v=E||0,P=L??v,C=A??P,p=Array(20).fill(0);[0,1].forEach(r=>{p[r]=v}),[2,3].forEach(r=>{p[r]=P}),[4,5,6].forEach(r=>{p[r]=C}),Object.assign(k,{priceMode:"tabela",tabela:p,price:0})}else g!=null&&Object.assign(k,m&&m.priceMode!=="tabela"?{price:g}:{priceMode:"pp",price:g});if(n("sob_consulta")){const v=_impSim(n("sob_consulta"));v&&(!m||m.reserva!=="consulta")&&Object.assign(k,{reserva:"consulta",dataLivre:!1}),!v&&(!m||m.reserva==="consulta")&&Object.assign(k,{reserva:"imediata",dataLivre:!0})}n("duracao")&&(k.duration=n("duracao")),n("encontro")&&(k.meeting=n("encontro")),n("antecedencia")&&(k.antecedencia=Math.max(0,parseInt(n("antecedencia"),10)||0)),n("foto")&&(/^https?:\/\//.test(n("foto"))?k.photo=n("foto"):c.erros.push(`linha ${u}: a foto precisa ser um link (https://…)`)),n("situacao")&&(k.status=/no ar|ativo|live|publicad/i.test(n("situacao"))?"live":"draft"),!(c.erros.length>S)&&(m&&Object.keys(k).forEach(v=>{JSON.stringify(m[v]??null)===JSON.stringify(k[v])&&delete k[v]}),m?Object.keys(k).length&&c.muda.push({id:m.id,nome:m.name.pt,p:k}):c.novos.push({codigo:h,p:k}))}),c}function impAplica(a){a.muda.forEach(s=>Tours.update(s.id,s.p)),a.novos.forEach(({codigo:s,p:o})=>{const e={type:"day",region:(regioes()[0]||[""])[0],modalidade:"privativo",reserva:"imediata",dataLivre:!0,antecedencia:3,stops:[],fotos:[],includes:{pt:[],en:[]},notIncludes:{pt:[],en:[]},desc:{pt:""},tagline:{pt:""},price:0,priceMode:"tabela",tabela:Array(20).fill(0),min:1,max:7,payPolicy:"full",status:"draft",photo:"",duration:"",meeting:""},l=Object.assign(e,o,{codigo:s||""});l.name=Object.assign({pt:""},o.name||{}),l.reserva==="consulta"&&(l.dataLivre=!1),Tours.create(l)}),typeof cloudPushState=="function"&&cloudPushState()}function impLiga(a){const s=$("#impBox");s&&($("#impAbre").onclick=()=>{s.hidden=!s.hidden,s.hidden||s.scrollIntoView({block:"nearest",behavior:"smooth"})},$("#impModelo").onclick=impBaixarModelo,$("#impCat").onclick=impBaixarCatalogo,$("#impArq").onchange=async o=>{const e=o.target.files&&o.target.files[0];if(!e)return;if(!/\.csv$/i.test(e.name)&&!/csv|text/.test(e.type)){toast("Salve a planilha como CSV (Arquivo › Fazer download › .csv) e escolha de novo."),o.target.value="";return}const l=impPlano(await e.text());o.target.value="";const c=$("#impRes");if(l.erro){c.innerHTML=`<p class="why" style="color:#A33">${esc(l.erro)}</p>`;return}const i=(n,u)=>n.slice(0,8).map(u).join("")+(n.length>8?`<li>… e mais ${n.length-8}</li>`:"");c.innerHTML=`
      <p><b>${l.novos.length}</b> ${l.novos.length===1?"serviço novo":"serviços novos"} · <b>${l.muda.length}</b> ${l.muda.length===1?"atualizado":"atualizados"}${l.pulados?` · ${l.pulados} de exemplo ignorados`:""}${l.erros.length?` · <b style="color:#A33">${l.erros.length} com erro (ficam de fora)</b>`:""}</p>
      ${l.novos.length?`<ul class="imp-l">${i(l.novos,n=>`<li>＋ ${esc(n.p.name?.pt||n.codigo)}${n.p.status==="live"?" <small>(no ar)</small>":" <small>(rascunho)</small>"}</li>`)}</ul>`:""}
      ${l.muda.length?`<ul class="imp-l">${i(l.muda,n=>`<li>✎ ${esc(n.nome)} <small>(${Object.keys(n.p).length} ${Object.keys(n.p).length===1?"campo":"campos"})</small></li>`)}</ul>`:""}
      ${l.erros.length?`<ul class="imp-l imp-erro">${i(l.erros,n=>`<li>${esc(n)}</li>`)}</ul>`:""}
      ${l.novos.length||l.muda.length?'<button class="cta sm" id="impOk">Importar agora</button>':'<p class="why">Nada para importar.</p>'}`;const d=$("#impOk");d&&(d.onclick=()=>{impAplica(l),toast(`Pronto: ${l.novos.length} ${l.novos.length===1?"novo":"novos"}, ${l.muda.length} ${l.muda.length===1?"atualizado":"atualizados"}`),a()})})}function impHtml(){return`<section class="card imp-box" id="impBox" hidden>
      <h3>Importar serviços por planilha</h3>
      <ol class="imp-passos">
        <li><button class="mini" id="impModelo">Baixar a planilha de exemplo</button> ou <button class="mini" id="impCat">baixar o catálogo atual</button></li>
        <li>Preencha no Excel ou no Google Planilhas, uma linha por serviço. Os valores 1–2, 3–4 e 5–7 são por serviço; "valor por pessoa" é para experiências. As linhas EXEMPLO são ignoradas.</li>
        <li>Salve como <b>CSV</b> (Google Planilhas: Arquivo › Fazer download › .csv; Excel: Salvar como › CSV) e escolha o arquivo:
          <label class="cta sm soft imp-arq">Escolher a planilha<input type="file" id="impArq" accept=".csv,text/csv" hidden></label></li>
      </ol>
      <p class="why">Com o <b>código</b> de um serviço que já existe, a linha <b>atualiza</b> só as colunas preenchidas. Sem código (ou código novo), cria um serviço novo, como <b>rascunho</b>, a não ser que a situação diga "no ar". Nada é apagado. Você vê o resumo antes de confirmar.</p>
      <div id="impRes" aria-live="polite"></div>
    </section>`}const PD_DIAS=[["","Todos os dias"],["1,2,3,4,5","Segunda a sexta"],["0,6","Sábado e domingo"],["0,5,6","Sexta a domingo"],["1","Só segunda"],["2","Só terça"],["3","Só quarta"],["4","Só quinta"],["5","Só sexta"],["6","Só sábado"],["0","Só domingo"]];function pdOpcoesPadrao(){return[{nome:{pt:"1 parque",en:"1 park",es:"1 parque"}},{nome:{pt:"2 parques",en:"2 parks",es:"2 parques"}}]}function pdModeloDisney(){return{type:"walk",region:(regioes().find(a=>a[0]==="arredores")||regioes()[0])[0],categoria:"concierge",reserva:"imediata",dataLivre:!0,name:{pt:"Ingressos Disneyland Paris",en:"Disneyland Paris tickets",es:"Entradas Disneyland París"},tagline:{pt:"Escolha o dia, 1 ou 2 parques e quem vai.",en:"Choose the day, 1 or 2 parks and who is going.",es:"Elija el día, 1 o 2 parques y quién va."},desc:{pt:"Ingressos para a Disneyland Paris com data marcada, para 1 ou 2 parques no mesmo dia. O preço muda conforme a data e é confirmado pela equipe antes da compra.",en:"Dated tickets for Disneyland Paris, for 1 or 2 parks on the same day. The price depends on the date and is confirmed by the team before purchase."},meeting:{pt:"Entrada dos parques da Disneyland Paris",en:"Entrance of the Disneyland Paris parks"},notIncludes:{pt:["Transporte até os parques","Alimentação"],en:["Transport to the parks","Meals"]},photo:"",price:0,priceMode:"datas",opcoes:pdOpcoesPadrao(),datasPreco:{idadeGratis:3,idadeCrianca:11,faixas:[]},min:1,max:20,payPolicy:"full",status:"draft"}}function pdFaixaEd(a,s){a=a||{};const o=(a.dias||[]).slice().sort().join(","),e=PD_DIAS.some(c=>c[0]===o)?PD_DIAS:[...PD_DIAS,[o,(a.dias||[]).map(pdDia).join(", ")]],l=c=>+c>0?+c:"";return`<div class="opced pdfaixa">
    <label class="ol"><small>De</small><input type="date" class="pdDe" value="${esc(a.de||"")}"></label>
    <label class="ol"><small>Até</small><input type="date" class="pdAte" value="${esc(a.ate||a.de||"")}"></label>
    <label class="ol pdDiasL"><small>Dias</small><select class="pdDias">${e.map(([c,i])=>`<option value="${c}" ${c===o?"selected":""}>${esc(i)}</option>`).join("")}</select></label>
    ${s.map((c,i)=>{const d=(a.v||[])[i]||[];return`<div class="pdop"><b>${esc(c)}</b>
      <label class="ol"><small>Adulto (€)</small><input type="number" min="0" step="0.01" inputmode="decimal" class="pdAd" value="${l(d[0])}"></label>
      <label class="ol"><small>Criança (€)</small><input type="number" min="0" step="0.01" inputmode="decimal" class="pdCr" value="${l(d[1])}"></label></div>`}).join("")}
    <button type="button" class="opced-x" data-pddel aria-label="Tirar este período">✕</button></div>`}function pdDia(a){return["dom","seg","ter","qua","qui","sex","sáb"][+a]||""}function pdDaPlanilha(a,s){const o=[],e=[],l=c=>{c=String(c||"").trim();let i=c.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(i)return c;if(i=c.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})$/),!i)return"";const d=`${i[3].length===2?"20"+i[3]:i[3]}-${i[2].padStart(2,"0")}-${i[1].padStart(2,"0")}`,n=new Date(d+"T12:00:00Z");return!isNaN(n)&&n.toISOString().slice(0,10)===d?d:""};return String(a||"").split(/\r?\n/).forEach((c,i)=>{if(!c.trim())return;const d=c.split(/\t|;|\|/).map(b=>b.trim()),n=l(d[0]);if(!n){(i>0||/^\d/.test(d[0]))&&e.push(c.trim());return}const u=l(d[1]),h=d.slice(u?2:1).map(_valorPlanilha),m=[];for(let b=0;b<s;b++)m.push([h[b*2]||0,h[b*2+1]||0]);if(!m.some(b=>b[0]>0)||u&&u<n)return e.push(c.trim());o.push({de:n,ate:u||n,dias:[],v:m})}),{faixas:o,ruins:e}}function pdWrapHtml(a){const s=a.priceMode==="datas"&&(a.opcoes||[]).length?a.opcoes:pdOpcoesPadrao(),o=cfgDatas(a),e=s.map(l=>l.nome&&l.nome.pt||"");return`<div id="pdWrap" class="${a.priceMode==="datas"?"":"hide"}">
    <div class="rulesep"></div><b>Preço por data</b>
    <p class="why">Um cartão para cada período. Se dois períodos pegam o mesmo dia, vale o mais curto (um feriado ganha do mês inteiro). Dia sem preço aparece como “Sob consulta”. O site sempre avisa que o preço é sujeito a confirmação.</p>
    <div class="frow"><label class="fld">Opção 1<input id="pdN0" value="${esc(e[0]||"")}"></label><label class="fld">Opção 2 <small class="why">(vazio = não tem)</small><input id="pdN1" value="${esc(e[1]||"")}"></label></div>
    <div class="frow"><label class="fld">Grátis para menores de (anos)<input id="pdGratis" type="number" min="0" max="17" value="${o.idadeGratis}"></label>
      <label class="fld">Criança até (anos)<input id="pdCri" type="number" min="0" max="17" value="${o.idadeCrianca}"></label></div>
    <div class="opced-l" id="pdFaixas">${o.faixas.map(l=>pdFaixaEd(l,e.filter(Boolean))).join("")}</div>
    <button type="button" class="cta soft sm" id="pdMais">+ período</button>
    <details class="dtbloco"><summary><b>Colar da planilha</b> <small class="why">para cadastrar muitos dias de uma vez</small></summary>
      <p class="why">Uma linha por dia (ou por período), nesta ordem: <b>data · até (se for período) · opção 1 adulto · opção 1 criança · opção 2 adulto · opção 2 criança</b>. Copie do Excel ou do Google Planilhas e cole aqui.</p>
      <label class="fld"><span class="sr">Linhas da planilha</span><textarea id="pdCola" rows="5" placeholder="dia/mês/ano ; adulto ; criança ; adulto ; criança"></textarea></label>
      <button type="button" class="mini" id="pdColaVai">Colocar estes dias</button> <small class="why" id="pdColaSt" aria-live="polite"></small></details>
    <div class="dtbloco"><label class="fld">Conferir um dia<input type="date" id="pdTeste"></label><p class="why" id="pdTesteR" aria-live="polite">Escolha um dia para ver o preço que o cliente vai encontrar.</p></div>
  </div>`}function pdLiga(a){const s=()=>["#pdN0","#pdN1"].map(i=>$(i).value.trim()).filter(Boolean),o=(i,d)=>$(i).value===""?d:Math.max(0,+$(i).value||0),e=()=>{const i=a.opcoes||[],d=pdOpcoesPadrao(),n=s().map(h=>{const m=[...i,...d].find(b=>b.nome&&b.nome.pt===h);return m?Object.assign({},m,{preco:0,precoCrianca:0}):{nome:{pt:h,en:h,es:h},preco:0}}),u=$$("#pdFaixas .pdfaixa").map(h=>{const m=h.querySelector(".pdDe").value,b=h.querySelector(".pdAte").value||m,k=h.querySelector(".pdDias").value,S=$$(".pdCr",h);return{de:m,ate:b,dias:k?k.split(",").map(Number):[],v:$$(".pdAd",h).map((E,L)=>[+E.value||0,+S[L].value||0])}});return{opcoes:n,datasPreco:{idadeGratis:o("#pdGratis",3),idadeCrianca:o("#pdCri",11),faixas:u}}},l=()=>{const i=$("#pdTeste").value;if(!i)return;const d=Object.assign({priceMode:"datas"},e());$("#pdTesteR").textContent=d.opcoes.map((n,u)=>{const h=precoDoDia(d,i,u);return`${n.nome.pt}: ${h?`adulto ${eur(h.adulto)}, criança ${eur(h.crianca)}`:"sob consulta (sem preço)"}`}).join(" · ")},c=i=>{$("#pdFaixas").innerHTML=i.map(d=>pdFaixaEd(d,s())).join(""),l()};return["#pdN0","#pdN1"].forEach(i=>{$(i).onchange=()=>c(e().datasPreco.faixas)}),$("#pdMais").onclick=()=>{const i=e().datasPreco.faixas,d=i[i.length-1],n=d&&d.ate?addDays(d.ate,1):addDays(isoToday(),1);$("#pdFaixas").insertAdjacentHTML("beforeend",pdFaixaEd({de:n,ate:n,dias:[]},s()))},$("#pdWrap").addEventListener("click",i=>{const d=i.target.closest("[data-pddel]");d&&(d.closest(".pdfaixa").remove(),l())}),$("#pdWrap").addEventListener("change",l),$("#pdColaVai").onclick=()=>{const i=pdDaPlanilha($("#pdCola").value,s().length),d=$("#pdColaSt");if(!i.faixas.length){d.textContent="Não reconheci nenhuma linha. Confira a ordem das colunas e a data (dia/mês/ano).";return}const n=h=>h.de+h.ate+(h.dias||[]).join(),u=new Set(i.faixas.map(n));c([...e().datasPreco.faixas.filter(h=>h.de&&!u.has(n(h))),...i.faixas].sort((h,m)=>h.de.localeCompare(m.de))),$("#pdCola").value=i.ruins.join(`
`),d.textContent=`${i.faixas.length} período(s) colocado(s)`+(i.ruins.length?`; ${i.ruins.length} linha(s) não entendi e deixei acima`:"")+". Falta salvar."},e}function pdProblemas(a){for(const s of a.faixas){if(!s.de)return"Há um período sem data.";if(s.ate<s.de)return`O período de ${isoParaBr(s.de)} termina antes de começar.`;if(!s.v.some(o=>o[0]>0))return`O período de ${isoParaBr(s.de)} está sem preço de adulto.`}return""}function trfLinhaEd(a){const s=o=>a[o]===void 0||a[o]===null?"":esc(String(a[o]));return`<tr>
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
  </tr>`}function lerIngLinhas(){const a=s=>s===""?null:+s;return $$("#ingRows tr").map(s=>{const o=l=>(s.querySelector("."+l)||{}).value??"",e=String(o("in")).trim();return{nome:{pt:e,en:e},gratisAte:a(o("ig")),reduzido:+o("ir")||0,reduzidoAte:a(o("ira")),inteiro:+o("ii")||0,guia:+o("igu")||0,noDia:!!(s.querySelector(".idia")||{}).checked}}).filter(s=>s.nome.pt&&(s.inteiro>0||s.reduzido>0))}function lerTrfLinhas(){return $$("#trfRows tr").map(a=>{const s=o=>(a.querySelector("."+o)||{}).value||"";return{pax:+s("tp")||0,veiculo:s("tv").trim(),malas:s("tm").trim(),dia:+s("td")||0,noite:+s("tn")||0,sinal:+s("ts")||0}}).filter(a=>a.pax>0&&(a.dia>0||a.noite>0)).sort((a,s)=>a.pax-s.pax||a.dia-s.dia)}function admTourEdit(a,s){const o=a==="new",e=o?s==="transfer"?{type:"transfer",region:regioes()[0][0],name:{pt:"",en:""},desc:{pt:"",en:""},meeting:{pt:"No hotel ou no desembarque do aeroporto, com o motorista",en:"At your hotel or at the airport arrivals, with the driver"},photo:"",price:0,priceMode:"transfer",min:1,max:7,transfer:{linhas:[]},payPolicy:"split",status:"draft"}:s==="datas"?pdModeloDisney():{type:"walk",region:regioes()[0][0],name:{pt:"",en:""},desc:{pt:"",en:""},meeting:{pt:"",en:""},photo:"",price:45,priceMode:"pp",min:2,max:12,payPolicy:"split",status:"draft"}:Tours.get(a),l=ehTransferX(e)?"/adm/transfers":"/adm/tours";if(!e)return go("/adm/tours");const c=(p,r)=>p.map(([f,y])=>`<option value="${f}" ${r===f?"selected":""}>${t(y)}</option>`).join("");admShell(ehTransferX(e)?"transfers":"tours",`
    <button class="linkbtn" id="bkT" aria-label="${ehTransferX(e)?"Transfers":t("admTours")}">← ${ehTransferX(e)?"Transfers":t("admTours")}</button>
    <h1 class="pageh">${o?ehTransferX(e)?"Novo transfer":t("newTour").replace("+ ",""):esc(e.name.pt)}</h1>
    <div class="formgrid">
      <section class="card">
        <label class="fld">${t("tType")}<select id="fType">${tipoOpts(e.type)}</select></label>
        <button type="button" class="linkbtn edl-lk" data-edlista="tipos">editar a lista de tipos</button>
        <label class="fld">${t("tRegion")}<select id="fRegion">${regiaoOpts(e.region)}</select></label>
        <button type="button" class="linkbtn edl-lk" data-edlista="regioes">editar a lista de lugares</button>
        ${typeof CONTEUDO<"u"&&(CONTEUDO.categorias||[]).length?(()=>{const p=(r,f)=>(CONTEUDO[r]||[]).map(y=>`<option value="${y[0]}" ${f===y[0]?"selected":""}>${esc(opcaoNome(y))}</option>`).join("");return`<div class="frow">
          <label class="fld">${L3("Categoria no site","Category on the site","Categoría en el sitio")}<select id="fCat"><option value="">${L3("— sem categoria —","— none —","— sin categoría —")}</option>
            ${CONTEUDO.categorias.map(r=>`<option value="${r.id}" ${e.categoria===r.id?"selected":""}>${esc(tl(r.nome))}</option>`).join("")}</select></label>
          <label class="fld">${L3("Modalidade","Type","Modalidad")}<select id="fModal"><option value="">—</option>${p("modalidades",e.modalidade)}</select></label>
        </div>
        <div class="frow">
          <label class="fld">${L3("Transfer","Transfer","Traslado")}<select id="fTrfInc"><option value="">—</option>${p("transfers",e.transferInc)}</select></label>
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
            ${["USD","EUR","BRL"].filter(r=>r!==moedaCodigo()).map(r=>`<option value="${r}" ${e.moeda===r?"selected":""}>${r}</option>`).join("")}</select></label>
          <label class="fld">${L3("O preço vale","The price is","El precio es")}<input id="fUnidPt" value="${esc(e.unidade&&e.unidade.pt||"")}" placeholder="${L3("ex.: por veículo (até 5 pessoas)","e.g. per vehicle (up to 5 people)","ej.: por vehículo (hasta 5 personas)")}"></label>
        </div>
        <label class="fld campo-en">${L3("O preço vale","The price is","El precio es")} (EN)<input id="fUnidEn" value="${esc(e.unidade&&e.unidade.en||"")}"></label>
        <div class="fld" id="opcEd">${L3("Opções (preço e link de cada uma)","Options (price and link of each)","Opciones (precio y enlace de cada una)")}
          <div class="opced-l">${(e.opcoes||[]).map((r,f)=>opcEdLinha(r,f)).join("")}</div>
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
          ${Pontos.all().map(p=>`<label class="tp-ponto"><input type="checkbox" data-tpponto="${esc(p.id)}" ${(e.pontos||[]).includes(p.id)?"checked":""}><span>${esc(p.nome)}</span>
            <input type="radio" name="tpPadrao" value="${esc(p.id)}" ${e.pontoPadrao===p.id?"checked":""} aria-label="ponto normal"></label>`).join("")}</div>`:""}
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
          <div class="galed" id="galEd">${(e.fotos||[]).map(p=>`<span class="galed-it ${p===e.photo?"capa":""}" data-f="${esc(p)}"><img src="${esc(p)}" alt="">
            <button type="button" class="galed-x" data-galdel aria-label="${L3("Tirar foto","Remove photo","Quitar foto")}">×</button>
            <button type="button" class="galed-capa" data-galcapa>${L3("Capa","Cover","Portada")}</button></span>`).join("")}</div></div>`}
      </section>
      <section class="card">
        <h3>${t("edMoney")}</h3>
        <div class="frow">
          <label class="fld">${t("tPrice")}<input id="fPrice" type="number" value="${e.price}"></label>
          <label class="fld">${t("tPriceMode")}<select id="fMode">${c([["pp","perPerson"],["session","perSession"],["hora","perHour"],["tabela","perTable"],["transfer","perTransfer"],["datas","perDatas"]],e.priceMode)}</select></label>
          <label class="fld ${e.priceMode==="hora"?"":"hide"}" id="fMinHorasWrap">${L3("Mínimo de horas","Minimum hours","Mínimo de horas")}<input id="fMinHoras" type="number" min="1" step="1" inputmode="numeric" value="${+e.minHoras||1}"></label>
        </div>

        <div id="tabWrap" class="${e.priceMode==="tabela"?"":"hide"}">
          <div class="rulesep"></div>
          <b>${t("edTable")}</b>
          <p class="why">${t("edTableWhy")}</p>
          <div class="ptabedit">
            ${Array.from({length:TABELA_MAX},(p,r)=>`
              <label class="fld sm"><span>${t("edTablePax",{n:r+1})}</span>
                <input class="ftab" data-i="${r}" type="number" min="0" inputmode="numeric"
                       value="${e.tabela&&+e.tabela[r]||""}"></label>`).join("")}
          </div>
        </div>

        ${pdWrapHtml(e)}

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
          <label class="fld">${t("tPay")}<select id="fPay">${c([["full","tPayFull"],["split","tPaySplit"],["sinal","tPaySinal"]],e.payPolicy)}</select></label>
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
            <div class="wdrow" id="wdRow">${t("wd").map((p,r)=>`<button class="wd" data-w="${r}">${p}</button>`).join("")}</div>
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
    </div>`);let i=JSON.parse(JSON.stringify(e.stops||[]));function d(){const p=$("#stopList");p.innerHTML=i.length?i.map((r,f)=>`
      <div class="stopcard" data-i="${f}">
        <div class="sctop">
          <span class="scnum">${f+1}</span>
          <div class="scmove">
            <button class="mini ico" data-up="${f}" ${f===0?"disabled":""} aria-label="${t("edUp")}">↑</button>
            <button class="mini ico" data-dn="${f}" ${f===i.length-1?"disabled":""} aria-label="${t("edDown")}">↓</button>
            <button class="mini ico danger" data-rm="${f}" aria-label="${t("edRemove")}">✕</button>
          </div>
        </div>
        <div class="frow">
          <label class="fld">${t("edTime")}<input data-f="t" value="${esc(r.t||"")}" placeholder="17h00"></label>
          <label class="fld">${t("edPlace")}<input data-f="place" value="${esc(r.place||"")}" placeholder="Praça principal, cidade"></label>
        </div>
        <div class="frow">
          <label class="fld">${t("edStopName")} (PT)<input data-f="npt" value="${esc(r.n&&r.n.pt||"")}"></label>
          <label class="fld campo-en">${t("edStopName")} (EN)<input data-f="nen" value="${esc(r.n&&r.n.en||"")}"></label>
        </div>
        <div class="frow">
          <label class="fld">${t("edStopText")} (PT)<textarea data-f="dpt" rows="3">${esc(r.d&&r.d.pt||"")}</textarea></label>
          <label class="fld campo-en">${t("edStopText")} (EN)<textarea data-f="den" rows="3">${esc(r.d&&r.d.en||"")}</textarea></label>
        </div>
        <div class="photopick">
          <span class="pprev sm" style="background-image:url(${esc(r.ph||"")})">${r.ph?"":"<i>+</i>"}</span>
          <div class="ppinfo">
            <input type="file" accept="image/*" data-ph="${f}">
            <small class="why">${t("edStopPhoto")}</small>
          </div>
        </div>
      </div>`).join(""):`<p class="hint">${t("edNoStops")}</p>`,$$("[data-f]",p).forEach(r=>r.oninput=()=>{const f=+r.closest(".stopcard").dataset.i,y=r.value,w=i[f];r.dataset.f==="t"?w.t=y:r.dataset.f==="place"?w.place=y:(w.n=w.n||{},w.d=w.d||{},{npt:()=>w.n.pt=y,nen:()=>w.n.en=y,dpt:()=>w.d.pt=y,den:()=>w.d.en=y}[r.dataset.f]())}),$$("[data-up]",p).forEach(r=>r.onclick=()=>{const f=+r.dataset.up;[i[f-1],i[f]]=[i[f],i[f-1]],d()}),$$("[data-dn]",p).forEach(r=>r.onclick=()=>{const f=+r.dataset.dn;[i[f+1],i[f]]=[i[f],i[f+1]],d()}),$$("[data-rm]",p).forEach(r=>r.onclick=()=>{const f=+r.dataset.rm;confirm(t("edRemoveAsk"))&&(i.splice(f,1),d())}),$$("[data-ph]",p).forEach(r=>r.onchange=async f=>{const y=f.target.files[0];if(y)try{i[+r.dataset.ph].ph=await readImageResized(y,480,.72),r.closest(".photopick").querySelector(".pprev").style.backgroundImage=`url(${i[+r.dataset.ph].ph})`,r.closest(".photopick").querySelector(".pprev").innerHTML="",toast(t("tPhotoOk"))}catch{toast(t("tPhotoBad"))}})}d(),$("#addStop").onclick=()=>{i.push({t:"",place:"",n:{pt:"",en:""},d:{pt:"",en:""},ph:""}),d()};let n=null;$("#fMode").onchange=p=>{$("#trfWrap").classList.toggle("hide",p.target.value!=="transfer"),$("#tabWrap").classList.toggle("hide",p.target.value!=="tabela"),$("#fMinHorasWrap").classList.toggle("hide",p.target.value!=="hora"),h()};const u=pdLiga(e);function h(){const p=$("#fMode").value==="datas";$("#pdWrap").classList.toggle("hide",!p);for(const r of[$("#opcEd"),$("#calCard"),$("#fPrice").closest(".fld")])r&&(r.style.display=p?"none":"")}h(),$("#ingAdd").onclick=()=>$("#ingRows").insertAdjacentHTML("beforeend",ingLinhaEd({})),$("#ingRows").addEventListener("click",p=>{const r=p.target.closest("[data-ingdel]");r&&r.closest("tr").remove()}),$("#trfAdd").onclick=()=>$("#trfRows").insertAdjacentHTML("beforeend",trfLinhaEd({})),$("#trfRows").addEventListener("click",p=>{const r=p.target.closest("[data-trfdel]");r&&r.closest("tr").remove()}),$("#fPhoto").onchange=async p=>{const r=p.target.files[0];if(r)try{n=await readImageResized(r),typeof fotoNaNuvem=="function"&&(n=await fotoNaNuvem(n,e.id||"novo")),$("#pPrev").style.backgroundImage=`url(${n})`,$("#pPrev").innerHTML="",toast(t("tPhotoOk"))}catch{toast(t("tPhotoBad"))}},$("#bkT").onclick=()=>go(l);const m=$(".formgrid")||app,b=()=>m.classList.toggle("mostra-en",!!$("#verEn")?.checked);$("#verEn")?.addEventListener("change",b),b();const k=p=>{const r=$(p==="en"?"#fDescEn":"#fDescPt");if(!r||typeof separaDescricao!="function")return;const f=separaDescricao(r.value);if(!f.inclui.length&&!f.naoInclui.length)return;const y=p==="en"?"En":"Pt",w=$("#fInc"+y),T=$("#fNinc"+y),x=$("#fDicas"+y);r.value=f.desc,w&&!w.value.trim()&&(w.value=f.inclui.join(`
`)),T&&!T.value.trim()&&(T.value=f.naoInclui.join(`
`));const N=+($("#fMax")||{}).value||0,D=f.notas.filter(B=>!(/^\s*(capacidade|capacity|capacidad)\s*:/i.test(B)&&N>0&&new RegExp("\\b"+N+"\\b").test(B)));x&&D.length&&(x.value=[x.value.trim(),...D.filter(B=>!x.value.includes(B))].filter(Boolean).join(`
`));const M=$("#fDescSep");M&&(M.hidden=!1,M.textContent=L3(`✓ Separei: ${f.inclui.length} no "Está incluído", ${f.naoInclui.length} no "Não está incluído"${D.length?", "+D.length+" em Orientações":""}. Confira lá embaixo.`,`✓ Split: ${f.inclui.length} included, ${f.naoInclui.length} not included${D.length?", "+D.length+" in Good to know":""}. Check below.`,`✓ Separé: ${f.inclui.length} incluidos, ${f.naoInclui.length} no incluidos. Revisa abajo.`))};$("#fDescPt")&&$("#fDescPt").addEventListener("blur",()=>k("pt")),$("#fDescEn")&&$("#fDescEn").addEventListener("blur",()=>k("en"));const S=()=>{const p=String(($("#fDur")||{}).value||"").match(/m[ií]n(?:imo|\.)?\s*(?:de\s*)?(\d+)\s*h/i),r=$("#fMinHoras");p&&r&&$("#fMode").value==="hora"&&(+r.value||1)<+p[1]&&(r.value=p[1])};$("#fDur")&&$("#fDur").addEventListener("change",S),$("#fMode").addEventListener("change",S),S(),$("#fGal")&&($("#fGal").onchange=async p=>{const r=[...p.target.files];if(p.target.value="",!r.length)return;const f=$("#fGalSt");let y=0;for(const w of r){f&&(f.textContent=L3(`Subindo ${y+1} de ${r.length}…`,`Uploading ${y+1} of ${r.length}…`,`Subiendo ${y+1} de ${r.length}…`));try{let T=await readImageResized(w,1400,.82);typeof fotoNaNuvem=="function"&&(T=await fotoNaNuvem(T,e.id||"novo")),$("#galEd").insertAdjacentHTML("beforeend",`<span class="galed-it" data-f="${esc(T)}"><img src="${esc(T)}" alt=""><button type="button" class="galed-x" data-galdel aria-label="${L3("Tirar foto","Remove photo","Quitar foto")}">×</button><button type="button" class="galed-capa" data-galcapa>${L3("Capa","Cover","Portada")}</button></span>`),y++}catch{}}f&&(f.textContent=y?L3(`${y} foto(s) na galeria — toque em Salvar.`,`${y} photo(s) added — tap Save.`,`${y} foto(s) en la galería — toca Guardar.`):L3("Não consegui ler essas fotos.","Could not read these photos.","No pude leer esas fotos."))}),$("#galEd")&&$("#galEd").addEventListener("click",p=>{const r=p.target.closest(".galed-it");r&&(p.target.closest("[data-galdel]")?r.remove():p.target.closest("[data-galcapa]")&&($$("#galEd .galed-it").forEach(f=>f.classList.toggle("capa",f===r)),$("#galEd").prepend(r)))}),$("#opcEd")&&($("#opcMais").onclick=()=>$("#opcEd .opced-l").insertAdjacentHTML("beforeend",opcEdLinha({},$$("#opcEd .opced").length)),$("#opcEd").addEventListener("click",p=>{p.target.closest("[data-opcdel]")&&p.target.closest(".opced").remove()}));function E(){const p=e.opcoes||[];return $$("#opcEd .opced").map(r=>{const f=N=>(r.querySelector("input"+N).value||"").trim(),y=f(".oNome");if(!y)return null;const w=p.find(N=>N.nome&&N.nome.pt===y)||p[+r.dataset.i]||{},T=w.nome&&w.nome.pt===y?w.nome:{pt:y,en:y,es:y},x=Object.assign({},w,{nome:T,preco:+f(".oPreco")||0,precoCrianca:+f(".oCri")||0,idadeCrianca:+f(".oIdade")||0,max:+f(".oMax")||0,link:linkExterno(f(".oLink"))?f(".oLink"):"",linkCrianca:linkExterno(f(".oLinkCri"))?f(".oLinkCri"):""});return w.nome&&w.nome.pt!==y&&delete x.desc,x}).filter(Boolean)}$("#savePub2").onclick=()=>$("#savePub").click(),$("#saveDraft2").onclick=()=>$("#saveDraft").click();function L(p){const r=A(p);return r.priceMode==="datas"?Object.assign(r,u(),{price:0,dataLivre:!0}):r}function A(p){return tourSeparaTextos({type:$("#fType").value,region:$("#fRegion").value,...$("#fCat")?{categoria:$("#fCat").value,modalidade:$("#fModal").value,transferInc:$("#fTrfInc").value,reserva:$("#fReserva").value,idioma:v("#fIdiomaPt","#fIdiomaEn"),moeda:$("#fMoeda").value,unidade:v("#fUnidPt","#fUnidEn"),paraQuem:v("#fQuemPt","#fQuemEn"),horarios:lerHorarios($("#fHorarios").value),idiomasGuia:($("#fIdiomasGuia").value.toLowerCase().match(/\b(pt|en|es)\b/g)||[]).filter((r,f,y)=>y.indexOf(r)===f),precoCrianca:+$("#fPrecoCri").value||0,idadeCrianca:+$("#fIdadeCri").value||0,linkPagamento:linkExterno($("#fLinkPag").value.trim())}:{},...$("#opcEd")?{opcoes:E()}:{},...$("#galEd")?{fotos:$$("#galEd .galed-it").map(r=>r.dataset.f)}:{},name:{pt:$("#fNamePt").value.trim(),en:$("#fNameEn").value.trim()||$("#fNamePt").value.trim()},desc:{pt:$("#fDescPt").value.trim(),en:$("#fDescEn").value.trim()||$("#fDescPt").value.trim()},meeting:v("#fMeetPt","#fMeetEn"),pontos:$$("[data-tpponto]").filter(r=>r.checked).map(r=>r.dataset.tpponto),pontoPadrao:($('input[name="tpPadrao"]:checked')||{}).value||"",price:+$("#fPrice").value||0,priceMode:$("#fMode").value,minHoras:Math.max(1,Math.round(+$("#fMinHoras").value||1)),tabela:$$(".ftab").sort((r,f)=>+r.dataset.i-+f.dataset.i).map(r=>+r.value||0),transfer:{linhas:lerTrfLinhas()},ingressos:lerIngLinhas(),criancas:$("#fKids").checked,idadeMin:Math.max(0,+$("#fIdadeMin").value||0),min:+$("#fMin").value||1,max:Math.max(0,+$("#fMax").value||0),payPolicy:$("#fPay").value,trSig:e.trSig||{},photo:n||(($("#galEd .galed-it.capa")||{}).dataset||{}).f||e.photo,status:p,duration:$("#fDur").value.trim(),distance:$("#fDist").value.trim(),tagline:v("#fTagPt","#fTagEn"),priceNote:v("#fPNotePt","#fPNoteEn"),cancel:v("#fCancelPt","#fCancelEn"),dicas:v("#fDicasPt","#fDicasEn"),closing:v("#fClosePt","#fCloseEn"),earlySeats:+$("#fEarlyN").value||0,priceLate:+$("#fLate").value||0,balanceDays:Math.max(0,+$("#fBalDays").value||1),includes:{pt:g("#fIncPt"),en:g("#fIncEn")},notIncludes:{pt:g("#fNincPt"),en:g("#fNincEn")},stops:i.filter(r=>(r.n&&r.n.pt||"").trim())})}function g(p){return $(p).value.split(`
`).map(r=>r.trim()).filter(Boolean)}function v(p,r){const f=$(p)&&$(p).value.trim()||"",y=$(r)&&$(r).value.trim()||"";return{pt:f,en:y||f}}function P(p){const r=[];if(p.name.pt||r.push(["fNamePt",t("vName")]),p.desc.pt||r.push(["fDescPt",t("vDesc")]),!p.meeting.pt&&p.reserva!=="consulta"&&r.push(["fMeetPt",t("vMeet")]),p.priceMode==="datas"){const f=pdProblemas(p.datasPreco);f?r.push(["pdMais",f]):p.opcoes.length||r.push(["pdN0","Dê um nome à opção (ex.: 1 parque)."])}else p.priceMode==="transfer"?(p.transfer&&p.transfer.linhas||[]).length||r.push(["fMode",t("vTrf")]):p.priceMode==="tabela"||!(p.price>0)&&!(p.opcoes||[]).some(f=>f.preco>0)&&r.push(["fPrice",t("vPrice")]);if(p.max>0&&p.min>p.max&&r.push(["fMin",t("vMinMax")]),$$(".fld .err").forEach(f=>f.remove()),$$(".fld input, .fld textarea").forEach(f=>f.classList.remove("invalid")),r.forEach(([f,y])=>{const w=$("#"+f);if(!w)return;w.classList.add("invalid");const T=document.createElement("small");T.className="err",T.textContent=y,w.insertAdjacentElement("afterend",T)}),r.length){const f=$("#"+r[0][0]);f?.scrollIntoView({block:"center",behavior:"smooth"}),f?.focus(),toast(t("vFix",{n:r.length}))}return r.length===0}async function C(){if(typeof traduzCampos!="function")return!0;const p={fNamePt:"fNameEn",fTagPt:"fTagEn",fDescPt:"fDescEn",fPNotePt:"fPNoteEn",fCancelPt:"fCancelEn",fIncPt:"fIncEn",fNincPt:"fNincEn",fMeetPt:"fMeetEn",fIdiomaPt:"fIdiomaEn",fDicasPt:"fDicasEn",fUnidPt:"fUnidEn",fQuemPt:"fQuemEn"},r={};for(const[x,N]of Object.entries(p)){const D=$("#"+x),M=$("#"+N);if(!D||!M)continue;const B=D.value.trim();B&&(r[N]=B)}if($$("#stopList .stopcard").forEach((x,N)=>{const D=x.querySelector('[data-f="npt"]'),M=x.querySelector('[data-f="nen"]'),B=x.querySelector('[data-f="dpt"]'),I=x.querySelector('[data-f="den"]');D&&M&&D.value.trim()&&(r["stop"+N+"n"]=D.value.trim()),B&&I&&B.value.trim()&&(r["stop"+N+"d"]=B.value.trim())}),!Object.keys(r).length)return!0;const f=$("#savePub"),y=f.textContent;f.disabled=!0,f.textContent=t("enTraduzindo");const w=e.trSig||{};let T;try{T=await traduzCampos(r,w)}catch{T={textos:{},assinaturas:w,falhas:Object.keys(r)}}f.disabled=!1,f.textContent=y;for(const[x,N]of Object.entries(T.textos))if(x.startsWith("stop")){const D=+x.match(/stop(\d+)/)[1],M=x.endsWith("n")?"nen":"den",B=$$("#stopList .stopcard")[D];if(B){const I=B.querySelector(`[data-f="${M}"]`);I&&(I.value=N)}}else{const D=$("#"+x);D&&(D.value=N)}return e.trSig=T.assinaturas,T.falhas.length?confirm(t("enFalhou")):(Object.keys(T.textos).length&&toast(t("enPronto")),!0)}if($("#savePub").onclick=async()=>{if(!await C())return;const p=L("live");if(P(p)){if(!p.name.pt)return toast(LANG==="pt"?"Dê um nome ao passeio.":"Give the tour a name.");if(o){const r=Tours.create(p);toast(t("published")),go("/adm/tours/"+r.id)}else Tours.update(e.id,p),toast(t("published")),go(ehTransferX(p)?"/adm/transfers":"/adm/tours")}},$("#saveDraft").onclick=()=>{if(!$("#fNamePt").value.trim())return $("#fNamePt").classList.add("invalid"),$("#fNamePt").focus(),toast(t("vName"));const p=L("draft");if(o){const r=Tours.create(p);go("/adm/tours/"+r.id)}else Tours.update(e.id,p),go(ehTransferX(p)?"/adm/transfers":"/adm/tours");toast(t("draft"))},!o){let r=function(){const f=Cal.rulesFor(e.id),y=DB.departures.filter(w=>w.tourId===e.id);$("#rulesList").innerHTML=f.length||y.length?f.map(w=>`<div class="deprow"><span>${w.weekdays.map(T=>t("wd")[T]).join(", ")} · <b class="mono">${w.time}</b> · ${w.from} → ${w.until}</span><button class="mini danger" data-rr="${w.id}">×</button></div>`).join("")+y.map(w=>`<div class="deprow"><span>${fmtDate(w.date)} · <b class="mono">${w.time}</b> · ${w.capacity} ${t("spotsLeft")}</span><button class="mini danger" data-rd="${w.id}">×</button></div>`).join(""):`<p class="empty">${t("noDates")}</p>`,$$("[data-rr]").forEach(w=>w.onclick=()=>{Cal.removeRule(w.dataset.rr),r()}),$$("[data-rd]").forEach(w=>w.onclick=()=>{Cal.removeDeparture(w.dataset.rd),r()})};const p=new Set;$$("#wdRow .wd").forEach(f=>f.onclick=()=>{const y=+f.dataset.w;p.has(y)?p.delete(y):p.add(y),f.classList.toggle("on",p.has(y))}),$("#addRule").onclick=()=>{if(!p.size)return toast(LANG==="pt"?"Escolha os dias da semana.":"Pick the weekdays.");Cal.addRule({tourId:e.id,weekdays:[...p],time:$("#rTime").value,capacity:+$("#rCap").value||e.max,from:$("#rFrom").value,until:$("#rUntil").value}),r(),toast("✓")},$("#addOne").onclick=()=>{Cal.addDeparture({tourId:e.id,date:$("#oDate").value,time:$("#oTime").value,capacity:+$("#oCap").value||e.max}),r(),toast("✓")},r()}}function situacaoPgto(a,s){const o=+a.total||0,e=Bookings.paid(a),l=Math.max(0,o-e),c=t("stDeTotal",{pago:valorReserva(a,e),total:valorReserva(a,o)})+(l>0?" · "+t("stFalta",{v:valorReserva(a,l)}):"");if(a.status==="cancelled")return{classe:"n",titulo:t("cancelled"),conta:c,aberta:!1};if(l<=0)return{classe:"ok",titulo:t("stPago"),conta:c,aberta:!1};const i=Bookings.dueDate(a);if(i<s){const d=Math.round((new Date(s)-new Date(i))/864e5);return{classe:"bad",titulo:t("stAtrasado",{n:d}),conta:c,aberta:!0}}return{classe:"warn",titulo:e>0?t("stSinal"):t("stEsperando"),conta:c+" · "+t("stAte",{d:fmtDate(i)}),aberta:!0}}function pedidosHtml(){const a=Roteiros.all(),s=a.filter(e=>!e.respondido).length,o=e=>e?fmtDate(e):"";return`<details class="card pedidos" ${s?"open":""}>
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
    ${a.length?`<div class="tlist">${a.map(e=>{const l=Tours.get(e.tourId),c=Bookings.due(e),i=situacaoPgto(e,s),d=`<span class="pill conta ${i.classe}"><b>${i.titulo}</b><small>${i.conta}</small></span>`,n=i.aberta?`<button class="mini strong" data-got="${esc(e.id)}">${t("gotBalance")}</button>`:"",h=DB.settings.avisarClientes&&e.email&&e.status!=="cancelled"&&!e.clienteConfirmado?`<button class="mini strong" data-conf="${esc(e.id)}">${t("confCliente")}</button>`:e.clienteConfirmado?`<span class="mini done">${t("confClienteFeito")}</span>`:"",m=e.name.split(" ")[0],b=l?l.name[LANG]||l.name.pt:"",k=e.status!=="cancelled"&&c>0?t("waCharge",{name:m,v:valorReserva(e,c),tour:b,when:fmtDate(e.date)}):t("waHi",{name:m,tour:b,when:fmtDate(e.date)+" "+e.time}),S=waLink(k,(e.whats||"").replace(/\D/g,"")),E=e.whats?`<a class="mini cta-ish" target="_blank" rel="noopener" href="${S}">${c>0?t("askPay"):t("sendMsg")}</a>`:e.email?`<a class="mini cta-ish" href="mailto:${esc(e.email)}?subject=${encodeURIComponent(b)}&body=${encodeURIComponent(k)}">${t("askPayMail")}</a>`:"",L=e.group&&e.group.length?`<small class="grpline"><b>${t("grpInBooking")}:</b> `+e.group.map(g=>esc(g.nome)+(g.nasc?" ("+esc(g.nasc)+")":"")).join(" · ")+"</small>":"",A=e.veiculo?" · "+esc(e.veiculo):"";return`<div class="trow">
        <div class="tinfo"><b>${esc(e.name)}</b>
          <small>${esc(l?l.name.pt:"?")}${e.opcaoNome?" – "+esc(e.opcaoNome):""} · ${fmtDate(e.date)} ${esc(typeof opHora=="function"?opHora(e):e.time)} · ${esc(e.pax)}p${A} · <span class="mono">${esc(e.code)}</span></small>${L}</div>
        <b class="mono">${valorReserva(e,e.total)}</b>${e.idiomaGuia?`<span class="pill n" title="idioma do guia">${esc(e.idiomaGuia.toUpperCase())}</span>`:""}${d}
        <div class="tacts" id="ta-${esc(e.id)}">${E}${n}${h}${e.status!=="cancelled"?`<button class="mini ghost danger" data-tira="${esc(e.id)}" aria-label="Cancelar a reserva ${esc(e.code)}">cancelar</button>`:""}</div>
      </div>`}).join("")}</div>`:`<div class="emptybox"><p>${t("emptyBookings")}</p></div>`}`),$$("[data-pdm]").forEach(e=>e.onclick=()=>{Roteiros.marca(e.dataset.pdm,e.dataset.v==="1"),admBookings()}),$$("[data-pdrm]").forEach(e=>e.onclick=()=>{const l=(DB.pedidos||[]).find(c=>c.id===e.dataset.pdrm);l&&confirm(`Apagar o pedido de ${l.nome||"sem nome"}? Não dá para desfazer.`)&&(Roteiros.remove(l.id),toast("Pedido apagado"),admBookings())});const o=()=>{const e=Tours.get($("#nrTour").value),l=+$("#nrPax").value||1,c=$("#nrData").value,i=$("#nrHora").value;if(!e)return;const d=Bookings.precoDe(e,e.id,c,i,l);$("#nrValor").value=d.total};["#nrTour","#nrPax","#nrData","#nrHora"].forEach(e=>{const l=$(e);l&&l.addEventListener("change",o)}),$("#nrData")&&($("#nrData").value=isoToday(),o()),$("#nrSalvar").onclick=()=>{const e=$("#nrNome").value.trim();if(!e)return $("#nrNome").focus(),toast(t("nrFaltaNome"));const l=$("#nrTour").value,c=$("#nrData").value,i=$("#nrHora").value.trim();if(!c)return $("#nrData").focus(),toast(t("nrFaltaData"));const d=+$("#nrPax").value||1,n=Tours.get(l),u=Cal.seatsLeft(l,c,i,n?n.max:d);if(Number.isFinite(u)&&d>u)return toast(t("nrSemVaga",{n:Math.max(0,u)}));Bookings.criarManual({tourId:l,date:c,time:i,name:e,whats:$("#nrWhats").value.trim(),email:$("#nrEmail").value.trim(),pax:d,total:+$("#nrValor").value||0,recebido:+$("#nrRecebido").value||0,metodo:$("#nrComo").value||"other"}),toast(t("nrFeita")),admBookings()},$$("[data-conf]").forEach(e=>e.onclick=()=>{const l=Bookings.get(e.dataset.conf);l&&confirm(t("confClienteAsk",{email:l.email}))&&(Bookings.confirmarCliente(l.id),toast(t("confClienteOk",{name:l.name.split(" ")[0]})),admBookings())}),$$("[data-got]").forEach(e=>e.onclick=()=>{const l=e.dataset.got,c=document.getElementById("ta-"+l);if(!c)return;const i=[["pix","mPix"],["card","mCard"],["cash","mCash"],["transfer","mTransfer"],["other","mOther"]];c.innerHTML=`<span class="howgot">${t("howGot")}:</span>`+i.map(([d,n])=>`<button class="mini" data-m="${d}">${t(n)}</button>`).join("")+`<button class="mini ghost" data-m="">${t("cancelSm")}</button>`,$$("[data-m]",c).forEach(d=>d.onclick=()=>{if(!d.dataset.m)return admBookings();const n=Bookings.get(l);Bookings.payBalance(l,d.dataset.m),toast(t("charged",{v:valorReserva(n,n.payments.at(-1).amount),n:n.name.split(" ")[0]})),typeof podeAvisarPago=="function"&&Bookings.due(n)<=0&&podeAvisarPago(n)&&confirm(t("confClienteAsk",{email:n.email}))&&Bookings.confirmarCliente(n.id),admBookings()})})}const METODO={pix:"mPix",card:"mCard",cash:"mCash",transfer:"mTransfer",applepay:"mApple",other:"mOther"};function formaPg(a){return METODO[a]?t(METODO[a]):a||"—"}const PGTO_BRASIL=typeof CONTEUDO<"u"&&CONTEUDO.metodosBrasil||["pix"];function destinoPgto(a){return PGTO_BRASIL.includes(String(a||"").toLowerCase())?"brasil":"europa"}function admMoney(){admContabilidade()}function admCoupons(){const a=Coupons.all();admShell("coupons",`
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
    <button type="button" class="mini" data-del>${L3("Remover","Remove","Quitar")}</button></div>`,o=(e,l,c)=>`
    <button class="lookcard ${temaAtual()===e?"on":""}" data-tema="${e}">
      <span class="lookprev ${e}"><i></i><i></i><i></i></span>
      <b>${t(l)}</b><small>${c}</small>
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

    <button class="cta" id="apSalvar">${t("apSalvar")}</button>`),$("#apLinkAdd").onclick=()=>$("#apLinkRows").insertAdjacentHTML("beforeend",linkEd({})),$("#apRegAdd").onclick=()=>$("#apRegRows").insertAdjacentHTML("beforeend",regEd([])),$("#apFaqAdd")&&($("#apFaqAdd").onclick=()=>$("#apFaqRows").insertAdjacentHTML("beforeend",s({}))),[$("#apLinkRows"),$("#apRegRows"),$("#apFaqRows")].filter(Boolean).forEach(e=>e.addEventListener("click",l=>{const c=l.target.closest("[data-del]");c&&c.closest(".edrow").remove()})),$("#apSalvar").onclick=()=>{const e=DB.settings;e.insta=$("#apInsta").value.trim().replace(/^@/,""),e.youtube=$("#apYt").value.trim(),e.blog=$("#apBlog").value.trim(),e.facebook=$("#apFb").value.trim(),e.insta2=$("#apInsta2").value.trim().replace(/^@/,""),e.tiktok=$("#apTt").value.trim(),e.feedbackIg=$("#apFbIg").value.trim();{const c=$("#apDestUrl").value.trim(),i=$("#apDestTit").value.trim(),d=e.destaque||{};e.destaque=c?Object.assign({},d,{url:c,titulo:Object.assign({},d.titulo||{},{pt:i||(d.titulo||{}).pt||""})}):null}e.links=$$("#apLinkRows .edrow").map(c=>{const i=d=>(c.querySelector("."+d)||{}).value||"";return{id:c.dataset.id||uid(),icone:i("li").trim()||"🔗",url:i("lu").trim(),titulo:{pt:i("lt").trim(),en:i("lte").trim()||i("lt").trim()},sub:{pt:i("ls").trim(),en:i("lse").trim()||i("ls").trim()}}}).filter(c=>c.url&&c.titulo.pt);const l=new Set;if(e.regioes=$$("#apRegRows .edrow").map(c=>{const i=(c.querySelector(".rp")||{}).value.trim(),d=(c.querySelector(".re")||{}).value.trim();let n=c.dataset.cod||i.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");for(;n&&l.has(n);)n+="-2";return l.add(n),[n,i,d||i]}).filter(c=>c[0]&&c[1]),$("#apFaqRows")){const c=(i,d)=>i.pt===d?i:{pt:d};e.faq=$$("#apFaqRows .faqrow").map(i=>{let d={},n={};try{d=JSON.parse(i.dataset.p||"{}"),n=JSON.parse(i.dataset.r||"{}")}catch{}return{p:c(d,i.querySelector(".fp").value.trim()),r:c(n,i.querySelector(".fr").value.trim())}}).filter(i=>i.p.pt),e.videoApresentacao=linkExterno($("#apVideo").value.trim()),e.emailPublico=$("#apEmailPub").value.trim(),e.razaoSocial=$("#apRazao").value.trim(),e.licenca=$("#apLicenca").value.trim()}save(),toast(t("apSalvo")),admAparencia()},$$("[data-tema]").forEach(e=>e.onclick=()=>{aplicaTema(e.dataset.tema),$$("[data-tema]").forEach(l=>l.classList.toggle("on",l===e)),toast(t("temaSalvo"))})}function cartaoEmail(a){const s=DB.settings,o=a==="recibo",e=o?"emailReciboIntro":"emailConfIntro",l=o?"emailReciboPS":"emailConfPS",c=(d,n)=>esc((s[d]||{})[n]||""),i=d=>`<p class="emfixo">${d}</p>`;return`
    <div class="emcard">
      <b class="emtit">${t(o?"emRecTit":"emConfTit")}</b>
      <small class="why">${t(o?"emRecQuando":"emConfQuando")}</small>

      ${i(t("emOla"))}
      <label class="fld">${t("emIntro")} (PT)
        <textarea id="${a}IntroPt" rows="2" placeholder="${esc(t(o?"emRecIntroPad":"emConfIntroPad"))}">${c(e,"pt")}</textarea></label>
      <label class="fld">${t("emIntro")} (EN)
        <textarea id="${a}IntroEn" rows="2" placeholder="${esc(t(o?"emRecIntroPadEn":"emConfIntroPadEn"))}">${c(e,"en")}</textarea></label>

      ${i(t("emDados"))}
      ${o?i(t("emPix")):""}
      ${o?`<p class="emtrava">${t("emAviso")}</p>`:""}

      <label class="fld">${t("emPS")} (PT)
        <textarea id="${a}PsPt" rows="2" placeholder="${esc(t("emPSex"))}">${c(l,"pt")}</textarea></label>
      <label class="fld">${t("emPS")} (EN)
        <textarea id="${a}PsEn" rows="2" placeholder="${esc(t("emPSexEn"))}">${c(l,"en")}</textarea></label>

      ${i(t("emAssina"))}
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
      <p class="why">${(()=>{const i=localStorage.getItem("perazzo_bkp_em");return i?t("bkpUltimo",{d:new Date(+i).toLocaleString(LANG==="pt"?"pt-BR":"en-GB")}):t("bkpNunca")})()}</p>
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
    </section>`),bindLang(app);const a=$("#demoClear");a&&(a.onclick=()=>{confirm(t("demoConfirm"))&&(clearAll(),cloudPushState(),toast(t("demoCleared")),go("/adm/tours"))});const s=$("#demoRestore");s&&(s.onclick=()=>{restoreDemo(),cloudPushState(),toast(t("demoRestored")),admSettings()}),$("#setContactSave").onclick=()=>{DB.settings.whats=$("#setWhats").value.trim(),$("#setWhats2")&&(DB.settings.whats2=$("#setWhats2").value.trim()),DB.settings.insta=$("#setInsta").value.trim().replace(/^@/,""),DB.settings.placeholderContact=!1,save(),toast(t("contactSaved")),admSettings()};let o=null;$("#hmFoto").onchange=async i=>{const d=i.target.files[0];d&&(o=await readImageResized(d,1400,.78),$("#hmThumb").src=o)},$("#hmSave").onclick=()=>{o&&(DB.settings.homePhoto=o),DB.settings.homeText={pt:$("#hmTxtPt").value.trim(),en:$("#hmTxtEn").value.trim()},save(),cloudPushState(),toast(t("homeSaved"))},$("#hmSee").onclick=()=>go("/");const e=(i,d,n)=>{const u=document.createElement("a");u.href=URL.createObjectURL(new Blob(["\uFEFF"+i],{type:n})),u.download=d,u.click(),setTimeout(()=>URL.revokeObjectURL(u.href),2e3);try{localStorage.setItem("perazzo_bkp_em",String(Date.now()))}catch{}},l=()=>new Date().toISOString().slice(0,10);$("#bkpTudo").onclick=()=>{if(!DB.bookings.length&&!DB.tours.length)return toast(t("bkpVazio"));const i=pacoteBackup();e(JSON.stringify(i,null,2),Backup.nome(l()),"application/json"),Backup.marca("download",Backup.nome(l())),toast(t("bkpFeito"))},$("#bkpCli").onclick=()=>{if(!DB.bookings.length)return toast(t("bkpVazio"));const i=["Codigo","Nome","Email","WhatsApp","Instagram","Passeio","Data","Horario","Pessoas","Total "+moedaCodigo(),"Pago "+moedaCodigo(),"Falta "+moedaCodigo(),"Situacao","Consentimento","Criada em"],d=u=>'"'+String(u??"").replace(/"/g,'""')+'"',n=Bookings.all().map(u=>{const h=Tours.get(u.tourId),m=Bookings.paid(u),b=Math.max(0,(+u.total||0)-m);return[u.code,u.name,u.email,u.whats,u.insta,h&&h.name.pt||"",u.date,u.time,u.pax,u.total,m,b,u.status==="cancelled"?"Cancelada":b<=0?"Paga":"Em aberto",u.consent&&u.consent.ok?"Sim":"Nao",(u.createdAt||"").slice(0,10)].map(d).join(";")});e([i.join(";")].concat(n).join(`
`),"clientes-"+l()+".csv","text/csv;charset=utf-8"),toast(t("bkpFeito"))},$("#ressync").onclick=async()=>{if(confirm(t("ressyncPerg"))){try{const i=await caches.keys();await Promise.all(i.map(d=>caches.delete(d)))}catch{}try{localStorage.removeItem(DB_KEY),localStorage.removeItem("perazzo_queue_v1"),localStorage.removeItem("vi_migr_naNuvem")}catch{}location.reload()}},$("#pgSave").onclick=()=>{DB.settings.pixKey=$("#pgPix").value.trim(),DB.settings.pixName=$("#pgPixName").value.trim(),DB.settings.pixCity=$("#pgPixCity").value.trim(),DB.settings.iban=$("#pgIban").value.trim(),DB.settings.ibanName=$("#pgIbanName").value.trim(),DB.settings.wiseLink=linkExterno($("#pgWise").value.trim()),DB.settings.dinheiroNoDia=$("#pgCash").checked,DB.settings.payNote=$("#pgNote").value.trim(),DB.settings.stripeAtivo=!1,DB.settings.exibirCotacao=$("#pgFx").checked,DB.settings.fxMargem=Math.max(0,Math.min(30,+$("#pgMargem").value||0)),save(),cloudPushState(),toast(t("payFieldsSaved"))},$("#avSave").onclick=()=>{const i=$("#avEmail").value.trim();if(i&&!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(i))return toast(t("admAvisoBad"));DB.settings.admEmail=i,DB.settings.avisarClientes=$("#avCli").checked,DB.settings.avisoClientesEscolhido=!0,$("#avPorCli")&&(DB.settings.reservaPorCliente=$("#avPorCli").checked,DB.settings.reservaPorClienteV1=!0);const d=n=>$("#"+n).value.trim();DB.settings.emailReciboIntro={pt:d("reciboIntroPt"),en:d("reciboIntroEn")},DB.settings.emailReciboPS={pt:d("reciboPsPt"),en:d("reciboPsEn")},DB.settings.emailConfIntro={pt:d("confIntroPt"),en:d("confIntroEn")},DB.settings.emailConfPS={pt:d("confPsPt"),en:d("confPsEn")},save(),cloudPushState(),toast(t("admAvisoSaved"))};let c=null;fallbackPhoto($("#abThumb"),'<div class="none">☺</div>'),$("#abPhoto").onchange=async i=>{const d=i.target.files[0];if(!d)return;c=await readImageResized(d,700,.82);const n=$(".ph-edit img")||$(".ph-edit .none");n.tagName==="IMG"?n.src=c:n.outerHTML=`<img src="${c}" alt="">`},$("#abSave").onclick=()=>{c&&(DB.settings.photo=c),DB.settings.badge=$("#abBadge").value.trim(),DB.settings.base=$("#abBase").value.trim(),DB.settings.bio={pt:$("#abBioPt").value,en:$("#abBioEn").value},save(),cloudPushState(),toast(t("aboutSaved")),admSettings()},$("#abSee").onclick=()=>go("/about"),$("#shCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#shLink").value)}catch{$("#shLink").select(),document.execCommand("copy")}toast(t("copied"))},$("#shInstall").onclick=async()=>{window.__installEvt?(window.__installEvt.prompt(),(await window.__installEvt.userChoice).outcome==="accepted"&&(toast(t("installed")),window.__installEvt=null)):toast(t("installIos"))},$("#sndToggle").onclick=()=>{const i=localStorage.getItem("perazzo_som")==="off";localStorage.setItem("perazzo_som",i?"on":"off"),admSettings()},$("#sndTest").onclick=()=>{if(localStorage.getItem("perazzo_som")==="off")return toast(t("sndOff"));const i=Date.now();assinaturaSonora(),setTimeout(()=>{Date.now()-i<50&&toast(t("sndBlocked"))},10)},$("#tutAgain").onclick=()=>{DB.settings.tutorialAdm=!0,DB.settings.tutorialClient=!0,save(),go("/adm/today")},$("#reset").onclick=()=>{confirm(t("resetWarn"))&&(resetDemo(),route())},opAjustesLiga()}function admAgenda(){const a=admAgenda._m||isoToday().slice(0,7),[s,o]=a.split("-").map(Number),e=`${a}-01`,l=new Date(s,o,0).getDate(),c=`${a}-${String(l).padStart(2,"0")}`,i=(new Date(e+"T12:00:00").getDay()+6)%7,d=[];for(const g of Tours.all())for(const v of Cal.departures(g.id,e,c)){const P=Cal.seatsLeft(g.id,v.date,v.time,v.capacity);d.push({...v,tour:g,left:P,booked:v.capacity-P})}const n={};d.forEach(g=>(n[g.date]=n[g.date]||[]).push(g)),Bookings.all().filter(g=>g.status!=="cancelled"&&g.date>=e&&g.date<=c).forEach(g=>{const v=n[g.date]=n[g.date]||[];if(v.some(r=>r.time===g.time&&r.tour&&r.tour.id===g.tourId))return;const P=Tours.get(g.tourId);if(!P)return;const C=P.max||0,p=Cal.seatsLeft(P.id,g.date,g.time,C);v.push({date:g.date,time:g.time,capacity:C,tour:P,left:p,booked:C-p,pastOnly:!0})});const u=admAgenda._d&&admAgenda._d.slice(0,7)===a?admAgenda._d:a===isoToday().slice(0,7)?isoToday():Object.keys(n).sort()[0]||isoToday(),h=LANG==="pt"?["seg","ter","qua","qui","sex","sáb","dom"]:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],m=LANG==="pt"?["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"]:["January","February","March","April","May","June","July","August","September","October","November","December"];let b="";for(let g=0;g<i;g++)b+='<span class="agc empty"></span>';for(let g=1;g<=l;g++){const v=`${a}-${String(g).padStart(2,"0")}`,P=(n[v]||[]).filter(f=>f.booked>0),C=v===isoToday(),p=P.slice(0,4).map(f=>`<i class="${f.left===0?"full":f.left<=2?"low":""}"></i>`).join(""),r=Tarefas.doDia(v).filter(f=>f.tipo==="tarefa"&&!f.feita).length;b+=`<button class="agc ${P.length?"has":""} ${v===u?"on":""} ${C?"today":""}" data-d="${v}">
      <b>${g}</b>${P.length?`<span class="agdots">${p}</span>`:""}${r?`<span class="ag-tf" title="${r} tarefa(s)">✓${r>1?r:""}</span>`:""}</button>`}const k=(n[u]||[]).filter(g=>g.booked>0).sort((g,v)=>g.time.localeCompare(v.time)),S=Tarefas.doDia(u).filter(g=>g.tipo==="tarefa"),E=[...k.map(g=>{const v=DB.bookings.filter(C=>C.tourId===g.tour.id&&C.date===g.date&&C.time===g.time&&C.status!=="cancelled"),P=g.tour.type==="transfer";return[g.time||"",`<div class="deprow ag-sv"><div class="tinfo"><span class="ag-k ${P?"trf":""}">${P?"Transfer":"Passeio"}</span><b>${esc(g.time)} · ${esc(g.tour.name[LANG]||g.tour.name.pt)}</b>
          <small>${t("agBooked",{n:g.booked})}${g.capacity?" · "+t("agFree",{n:g.left}):""}</small></div>
        ${v.length?`<div class="paxlist">${v.map(C=>`<span class="pill ${Bookings.due(C)>0?"warn":"ok"}">${esc(String(C.name||"").split(" ")[0])} ×${C.pax}${Bookings.due(C)>0?" · deve "+valorReserva(C,Bookings.due(C)):""}</span>`).join("")}</div>`:""}</div>`]}),...S.map(g=>[g.hora||"",tfLinha(g,isoToday())])].sort((g,v)=>(g[0]||"99:99").localeCompare(v[0]||"99:99")),L=S.filter(g=>!g.feita).length;admShell("agenda",`
    <div class="pagehead agHead"><h1 class="pageh">${t("agTitle")}</h1>${agSeg("cal")}</div>
    <div class="chips agMesNav">
        <button class="mini" id="agPrev" aria-label="${t("agPrev")}">←</button>
        <button class="chip on">${m[o-1]} ${s}</button>
        <button class="mini" id="agNext" aria-label="${t("agNext")}">→</button>
        <button class="mini" id="agNow">${t("agToday")}</button>
      </div>
    <div class="two-col">
      <section class="card">
        <div class="agrid head">${h.map(g=>`<span class="agwd">${g}</span>`).join("")}</div>
        <div class="agrid" id="agGrid">${b}</div>
        <p class="why ag-leg"><span><i class="ag-ponto"></i>passeio com reserva</span><span><b class="ag-tfm">✓</b>tarefa</span></p>
      </section>
      <section class="card ag-diacard" aria-live="polite">
        <div class="ag-diacab"><h3>${u===isoToday()?"Hoje":"O dia"} · ${esc(fmtDate(u))}</h3><small>${[k.length?k.length+(k.length>1?" passeios":" passeio"):"",L?L+(L>1?" tarefas":" tarefa"):""].filter(Boolean).join(" · ")}</small></div>
        <form class="ag-anota" id="agTfForm"><label class="fld grow"><span class="sr">Anotar para ${esc(fmtDate(u))}</span><input id="agTf" autocomplete="off" placeholder="Anotar para ${esc(fmtDate(u))}: ex. ligar para o hotel 10h"></label><button class="mini strong" id="agTfAdd" type="submit">+ anotar</button></form>
        <div class="ag-lista">${E.length?E.map(g=>g[1]).join(""):'<p class="empty">Nada neste dia. Anote uma tarefa no campo acima.</p>'}</div>
        <a class="mini" href="#/adm/today/${u}">ver o dia completo (clientes, guias, pagamentos)</a>
      </section>
    </div>
    ${(()=>{const g=Tarefas.grupos(isoToday()),v=isoToday(),P=(p,r,f)=>r.length?`<div class="ag-tfg ${f||""}"><h4>${p} <span class="tf-n">${r.length}</span></h4>${r.map(y=>tfLinha(y,v)).join("")}</div>`:"";return`<section class="card ag-fazer" id="agFazer">
        <div class="ag-diacab"><h3>Para fazer</h3><a class="mini" href="#/adm/tarefas">anotações e filtros</a></div>
        ${P("Atrasadas",g.atrasadas,"bad")+P("Hoje",g.hoje,"hoje")+P("Próximos 7 dias",g.semana)+P("Mais para frente",g.depois)+P("Sem data",g.semData)||'<p class="empty">Nada para fazer. Anote no dia do calendário, acima.</p>'}
        ${g.feitas.length?`<details class="ag-feitas"><summary>Feitas · ${g.feitas.length}</summary>${g.feitas.slice(0,15).map(p=>tfLinha(p,v)).join("")}</details>`:""}
      </section>`})()}`),tfLigaMini(()=>admAgenda()),$("#agTfForm").onsubmit=g=>{g.preventDefault();const v=$("#agTf").value.trim();if(!v)return $("#agTf").focus();const P=lerPrazo(v,u);Tarefas.cria({texto:v,prazo:u,hora:P.hora}),toast("Anotado para "+fmtDate(u)),admAgenda._d=u,admAgenda(),setTimeout(()=>{const C=$("#agTf");C&&C.focus()},30)};const A=g=>{const v=new Date(s,o-1+g,1);admAgenda._m=v.toISOString().slice(0,7),admAgenda._d=null,admAgenda()};$("#agPrev").onclick=()=>A(-1),$("#agNext").onclick=()=>A(1),$("#agNow").onclick=()=>{admAgenda._m=isoToday().slice(0,7),admAgenda._d=isoToday(),admAgenda()},$$("#agGrid .agc[data-d]").forEach(g=>g.onclick=()=>{admAgenda._d=g.dataset.d,admAgenda()})}function admReports(){admRelatorios()}const ICO={whats:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 13.8l.9-3A5.9 5.9 0 1 1 5.5 13l-3.3.8Z"/><path d="M6 6.1c.2 1.5 2.4 3.7 3.9 3.9l.9-1 1.3.8-.5 1.1c-1.9.5-5.5-3.1-5-5l1.1-.5.8 1.3-.9.9"/></svg>',mail:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.6" y="3.4" width="12.8" height="9.2" rx="1.6"/><path d="m2.2 4.6 5.8 4.4 5.8-4.4"/></svg>',insta:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.9" y="1.9" width="12.2" height="12.2" rx="3.6"/><circle cx="8" cy="8" r="2.9"/><circle cx="11.6" cy="4.4" r=".95" fill="currentColor" stroke="none"/></svg>'};function admClients(){admClientes()}function viewNewPass(){app.innerHTML=`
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
  </div>`;const o=i=>{const d=$("#lgGo");d.disabled=i,d.textContent=i?t("loginWait"):s==="up"?t("loginCreate"):t("loginBtn")},e=i=>{const d=$("#lgErro");d&&(d.textContent=i,d.hidden=!i)},l=i=>{const d=String(i||"").toLowerCase();return d.includes("invalid login")||d.includes("invalid credentials")?t("lgErrSenha")+" "+t("lgEsqueci"):d.includes("not confirmed")||d.includes("email not confirmed")?t("lgErrConfirm"):d.includes("rate")||d.includes("too many")?t("lgErrMuitas"):d.includes("failed to fetch")||d.includes("networkerror")?t("lgErrRede"):i||t("loginWrong")};$("#lgGo").onclick=async()=>{const i=$("#lgEmail").value.trim(),d=$("#lgPass").value;if(!i)return $("#lgEmail").focus(),toast(t("loginNoEmail"));if(s==="up"&&d.length<8)return $("#lgPass").focus(),toast(t("loginWeak"));e(""),o(!0);let n;try{n=s==="up"?await authSignUp(i,d):await authSignIn(i,d)}catch{n={ok:!1,error:"failed to fetch"}}if(o(!1),!n.ok){e(l(n.error));return}if(n.needsConfirm)return toast(t("loginConfirm",{e:i}));o(!0);const u=await claimOwnership();if(o(!1),u.taken){await authSignOut(),e(t("loginTaken"));return}o(!0);try{await Promise.race([cloudPull(),new Promise(h=>setTimeout(h,4e3))])}catch{}o(!1),DB.settings.authRequired=!0,localStorage.setItem(DB_KEY,JSON.stringify(DB)),toast(t("loginHi")),go("/adm/today")},$("#lgSwap").onclick=()=>viewLogin(s==="up"?"in":"up");const c=$("#lgForgot");c&&(c.onclick=async()=>{const i=$("#lgEmail").value.trim();if(!i)return $("#lgEmail").focus(),toast(t("loginNoEmail"));await authReset(i),toast(t("loginSent",{e:i}))}),$("#lgHome").onclick=()=>go("/"),$("#lgEmail").focus()}
