/* ============================================================
   MOTOR — gera a demonstração e faz todas as contas
   (as mesmas regras da planilha, agora automáticas)
   ============================================================ */
const VERSAO = VALENDO ? 'app-1.0' : 'proto-1.3';
const CHAVE = VALENDO ? 'anirvana_app_v1' : 'anirvana_proto_v1';   /* o app de verdade não mistura com a demonstração */
/* ids novos: aleatórios, para dois aparelhos nunca criarem o mesmo */
const novoId = () => Date.now().toString(36).slice(-7) + Math.random().toString(36).slice(2, 7);

/* ---------- utilidades ---------- */
const pad = n => String(n).padStart(2,'0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d||1); };
const addD = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const diasEntre = (a,b) => Math.round((pd(iso(b)) - pd(iso(a))) / 864e5);
const mesDe = s => s.slice(0,7);
const HOJE_ISO = iso(HOJE);
const r2 = v => Math.round(v*100)/100;
const brl = v => (v < -0.004 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const brl0 = v => (v < -0.004 ? '−' : '') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
const dataBR = s => { const d = pd(s); return `${pad(d.getDate())}/${pad(d.getMonth()+1)}`; };
const dataLonga = s => { const d = pd(s); return `${DIAS_L[d.getDay()].toLowerCase()}, ${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()}`; };
const nomeMes = m => MESES[+m.slice(5,7)-1];
const mesCurto = m => MESES_C[+m.slice(5,7)-1];
const fimDoMes = m => { const d = pd(m+'-01'); return iso(new Date(d.getFullYear(), d.getMonth()+1, 0)); };
const escapeH = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ini = nome => nome.split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
const corDe = nome => { let h = 0; for (const c of nome) h = (h*31 + c.charCodeAt(0)) >>> 0; const cs = ['#E5672A','#B9488E','#3E8E6E','#2F7FB8','#6A55C9','#C08A12','#1F8A9E','#A2563A','#5B8C2A','#8E5BB0']; return cs[h % cs.length]; };

const TURMA = Object.fromEntries(TURMAS.map(t => [t.id, t]));
const FORN = Object.fromEntries(FORNECEDORES.map(f => [f.id, f]));
const PESSOA = Object.fromEntries(EQUIPE.map(p => [p.id, p]));
/* feriados nacionais: a aula sai da agenda sozinha e os alunos recebem o aviso.
   A administração pode marcar "vai ter aula" ou acrescentar dias sem aula (recesso, feriado da cidade). */
const FERIADOS_BASE = {
  '2026-01-01':'Confraternização Universal', '2026-02-16':'Carnaval', '2026-02-17':'Carnaval', '2026-04-03':'Sexta-feira Santa',
  '2026-04-21':'Tiradentes', '2026-05-01':'Dia do Trabalho', '2026-06-04':'Corpus Christi', '2026-09-07':'Independência do Brasil',
  '2026-10-12':'Nossa Senhora Aparecida', '2026-11-02':'Finados', '2026-11-15':'Proclamação da República', '2026-11-20':'Dia da Consciência Negra',
  '2026-12-25':'Natal',
  '2027-01-01':'Confraternização Universal', '2027-02-08':'Carnaval', '2027-02-09':'Carnaval', '2027-03-26':'Sexta-feira Santa',
  '2027-04-21':'Tiradentes', '2027-05-01':'Dia do Trabalho', '2027-05-27':'Corpus Christi', '2027-09-07':'Independência do Brasil',
  '2027-10-12':'Nossa Senhora Aparecida', '2027-11-02':'Finados', '2027-11-15':'Proclamação da República', '2027-11-20':'Dia da Consciência Negra',
  '2027-12-25':'Natal',
};
const FERIADOS = Object.keys(FERIADOS_BASE);
/* null = tem aula; {nome} = sem aula (feriado ou dia que a administração fechou) */
function semAula(di, St){
  const X = (St || (typeof S !== 'undefined' ? S : null) || {}).feriados || {}, extra = (X.extra || []).find(x => x.d === di);
  if (extra) return {nome:extra.nome || 'Sem aula', extra:true};
  if (FERIADOS_BASE[di] && !(X.comAula || []).includes(di)) return {nome:FERIADOS_BASE[di]};
  return null;
}
function proximosSemAula(dias, St){ const out = []; for (let i = 0; i <= dias; i++){ const d = iso(addD(HOJE, i)), f = semAula(d, St); if (f) out.push({d, ...f}); } return out; }
const nomeTurma = t => t.nome || ATIV[t.atv].curto;

/* ============================================================
   SEMENTE — monta a demonstração (sempre igual pra todo mundo)
   ============================================================ */
const regrasIniciais = () => ({...REGRAS_PADRAO, planos:Object.fromEntries(Object.entries(PLANOS_YOGA).map(([k,p])=>[k,p.preco])), planosPart:Object.fromEntries(Object.entries(PLANOS_PART).map(([k,p])=>[k,p.preco])), planosAtv:Object.fromEntries(Object.entries(PLANOS_ATV).map(([a,ps]) => [a, Object.fromEntries(Object.keys(ps).map(k => [k, null]))])), taxaCartao:TAXA_CARTAO, pct:Object.fromEntries(Object.entries(ATIV).map(([k,a])=>[k,a.repasse]))});
const TERAPIAS_INICIAIS = () => [
  {id:'tp1', nome:'Terapias integrais', quem:'Kamala', desc:'Terapia sistêmica e integrativa, com hora marcada.', whats:ESPACO.whats, icon:'heart'},
  {id:'tp2', nome:'Massagem terapêutica', quem:'', desc:'Sessões com hora marcada, no Espaço.', whats:ESPACO.whats, icon:'hand-heart'},
];
/* ============================================================
   APP VALENDO — começa vazio: só as regras, a equipe, a grade e os fornecedores
   ============================================================ */
function semearVazio(){
  const S = {v:VERSAO, regras:regrasIniciais(), config:{pontos:false, linkCartao:'', chavePix:'', drive:null}, feriados:{extra:[], comAula:[]},
    pacotes:[], cats:{novas:[], fora:[]}, alunos:[], aulas:{}, presencas:[], pagamentos:[], sessoes:[], vendas:[], repLoja:[], fiado:[], lanc:[], repEquipe:[], subs:[], vou:[], seq:1000,
    formandos:[], consent:{}, pontosAcoes:{}, trocas:[], avisos:{}, caixa:{}, produtos:[], avisosPag:[], backups:[], enviados:[], inscricoes:[], eventos:[], descontos:[], avisosLivres:[], periodos:[], pedidos:[], zapFeitos:{},
    terapias:TERAPIAS_INICIAIS()};
  /* PIN de 6 números de cada instrutor: sorteado, um diferente do outro (a administração manda para cada um) */
  const usados = new Set(), sorteia = () => { let c; do { c = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); } while (usados.has(c)); usados.add(c); return c; };
  S.codigos = Object.fromEntries(EQUIPE.map(p => [p.id, {c:sorteia(), v:1, em:HOJE_ISO}]));
  return S;
}
function semear(){
  const R = rng(20261029);
  const S = {v:VERSAO, regras:regrasIniciais(),
    config:{pontos:false, linkCartao:'', chavePix:'', drive:null}, feriados:{extra:[], comAula:[]},
    pacotes:[], cats:{novas:[], fora:[]},
    alunos:[], aulas:{}, presencas:[], pagamentos:[], sessoes:[], vendas:[], repLoja:[], fiado:[], lanc:[], repEquipe:[], subs:[], vou:[], seq:1000};

  /* alunos */
  ALUNOS_BASE.forEach(([id,nome,desde,mats,obs]) => {
    S.alunos.push({id, nome, desde, obs:obs||'', status:'ativo', tel:'(41) 9'+String(8000+Math.floor(R()*1999))+'-'+String(1000+Math.floor(R()*8999)),
      mats: mats.map(([atv,plano,turmas,venc,metodo,instr],i) => ({id:`${id}-${i}`, atv, plano: typeof plano === 'string' ? plano : null, valor: typeof plano === 'number' ? plano : null, turmas, venc, metodo, cartaoFim: metodo==='cartao' ? String(1000+Math.floor(R()*8999)) : null, instr: instr||null, status:'ativo'}))});
  });

  /* aulas e presenças de 01/ago até hoje */
  const subsHist = {'2026-10-14_qua1830':'sara', '2026-09-24_qui1900':'kamala', '2026-08-29_sab0900':'stefy'};
  const vazias = ['2026-10-08_qui0800','2026-09-03_qui0800','2026-08-22_sab1030'];
  const agoraMin = HOJE.getHours()*60 + HOJE.getMinutes();
  for (let d = pd('2026-08-01'); d <= HOJE; d = addD(d,1)){
    const di = iso(d);
    if (FERIADOS.includes(di)) continue;
    TURMAS.filter(t => t.dia === d.getDay() && !(t.desde && t.desde > di)).forEach(t => {
      const [hh,mm] = t.h.split(':').map(Number);
      if (di === HOJE_ISO && hh*60+mm > agoraMin) return;          /* ainda não aconteceu */
      const sid = `${di}_${t.id}`;
      const pendente = di === HOJE_ISO;                              /* chamada de hoje ainda não feita */
      const instr = subsHist[sid] || t.instr;
      S.aulas[sid] = {id:sid, d:di, turma:t.id, instr, feita:!pendente, vazia:false, sub:!!subsHist[sid]};
      if (pendente) return;
      let n = 0;
      if (!vazias.includes(sid)){
        S.alunos.forEach(a => a.mats.forEach(m => {
          if (!m.turmas.includes(t.id) || di < a.desde) return;
          const ult = ULTIMA_VINDA[a.id];
          if (ult && di > ult) return;
          const recente = diasEntre(d, HOJE) <= 9 && !ult;               /* quem não está sumido veio nos últimos dias */
          const p = recente ? .97 : t.atv === 'particular' ? .95 : m.plano === '1x' ? .86 : .78;
          if ((ult && di === ult) || R() < p){ S.presencas.push({s:sid, a:a.id, t: m.plano || 'mensal'}); n++; }
        }));
        if (t.atv === 'yoga' && R() < .2){ S.presencas.push({s:sid, a:null, nome:'Visitante', t:'avulsa'}); n++; }
      }
      if (n === 0) S.aulas[sid].vazia = true;
    });
  }

  /* mensalidades pagas (ago–out) */
  ['2026-08','2026-09','2026-10'].forEach(mes => {
    S.alunos.forEach(a => a.mats.forEach(m => {
      if (a.desde > fimDoMes(mes)) return;
      const venc = `${mes}-${pad(Math.min(m.venc,28))}`;
      if (mes === MES_ATUAL && (venc > HOJE_ISO || SEM_PAGAR_OUT.includes(a.id))) return;
      let dia = m.metodo === 'cartao' ? venc : iso(addD(pd(venc), Math.floor(R()*4) - 1));
      if (a.desde.slice(0,7) === mes && a.desde > dia) dia = a.desde;
      if (dia > HOJE_ISO) dia = HOJE_ISO;
      if (ehPlataforma(m.plano)) return;                      /* Wellhub e GoGood: quem paga é a plataforma, por aula */
      S.pagamentos.push({id:'pg'+(S.seq++), a:a.id, mat:m.id, mes, valor:valorMat(S,m), d:dia, metodo:m.metodo==='cartao'?'cartao':'pix'});
    }));
  });

  /* massagem terapêutica e terapias integrais: não são atividade regular; entram à mão no balanço (ver lançamentos) */

  /* vendas reais da planilha (mar–jul) */
  const porMes = {};
  VENDAS_PLANILHA.forEach(v => (porMes[v[0]] = porMes[v[0]] || []).push(v));
  Object.entries(porMes).forEach(([mm, lista]) => {
    let normais = lista.filter(v => !v[5]), k = 0;
    lista.forEach(([m,desc,valor,forma,forn,evento]) => {
      const dia = evento ? 20 : 1 + Math.floor((k++) * 28 / normais.length);
      S.vendas.push({id:'v'+(S.seq++), d:`2026-${mm}-${pad(dia)}`, desc, valor, forma, forn, evento:evento||'', fonte:'planilha'});
    });
  });
  /* vendas de exemplo (ago–out) */
  const formas = ['pix','pix','pix','debito','credito','dinheiro','credito2x'];
  ['2026-08','2026-09','2026-10'].forEach((mes,k) => {
    const n = [13,11,14][k];
    for (let i=0;i<n;i++){
      const p = PRODUTOS[Math.floor(R()*PRODUTOS.length)];
      const q = R() < .2 ? 2 : 1;
      const dia = 1 + Math.floor(i * (k===2 ? 28 : 29) / n);
      S.vendas.push({id:'v'+(S.seq++), d:`${mes}-${pad(dia)}`, desc:`${q} ${p[1].toLowerCase()}`, valor:r2(p[2]*q), forma:formas[Math.floor(R()*formas.length)], forn:p[3], evento:'', fonte:'exemplo', itens:[{p:p[0], q}]});
    }
  });
  S.vendas = S.vendas.filter(v => v.d <= HOJE_ISO);

  /* repasses já feitos aos fornecedores: até julho tudo pago; agosto pago em 05/09; setembro só parte */
  const devido = (forn, ate) => S.vendas.filter(v => v.forn === forn && v.d <= ate).reduce((s,v) => s + partesVenda(v).forn, 0);
  FORNECEDORES.filter(f => f.pct > 0).forEach(f => {
    const ateJul = devido(f.id,'2026-07-31'), ateAgo = devido(f.id,'2026-08-31') - ateJul;
    if (ateJul > 0) S.repLoja.push({id:'rl'+(S.seq++), forn:f.id, valor:r2(ateJul), d:'2026-08-05'});
    if (ateAgo > 0) S.repLoja.push({id:'rl'+(S.seq++), forn:f.id, valor:r2(ateAgo), d:'2026-09-05'});
    if (['stefy','dada','valefadas'].includes(f.id)){
      const ateSet = devido(f.id,'2026-09-30') - ateJul - ateAgo;
      if (ateSet > 0) S.repLoja.push({id:'rl'+(S.seq++), forn:f.id, valor:r2(ateSet), d:'2026-10-05'});
    }
  });

  /* fiado: soma R$ 312,70, o mesmo "A RECEBER!" da planilha */
  S.fiado = [
    {id:'fi1', cliente:'Bianca Rocha',   desc:'Vestido — 2ª parcela', valor:62.40, d:'2026-09-12', pago:false},
    {id:'fi2', cliente:'Débora Martins', desc:'Bolsa indiana — 2ª parcela', valor:69.50, d:'2026-10-03', pago:false},
    {id:'fi3', cliente:'Juliana Alves',  desc:'Óleo essencial alecrim', valor:48.90, d:'2026-10-10', pago:false},
    {id:'fi4', cliente:'Kamala',         desc:'OE lavandin + cedro + verbena (descontar no repasse)', valor:131.90, d:'2026-10-21', pago:false},
  ];

  /* controle financeiro: lançamentos manuais jan–out (valores de exemplo) */
  const airbnb = [3200,2600,900,1100,700,900,2100,800,1300,1500];
  for (let mi = 1; mi <= 10; mi++){
    const mes = `2026-${pad(mi)}`;
    const L = (tipo, dia, valor, desc, cat, extra={}) => { const d = `${mes}-${pad(Math.min(dia,28))}`; if (d <= HOJE_ISO) S.lanc.push({id:'l'+(S.seq++), tipo, d, valor:r2(valor), desc, cat, ...extra}); };
    CONTAS_FIXAS.forEach(c => {
      if (mi === 10 && ['cf-son','cf-tx','cf-mei','cf-can'].includes(c.id)) return;      /* pendentes em outubro */
      const v = c.varia ? 250 + Math.round(R()*90) + .4 : c.valor;
      L('saida', c.dia, v, c.nome, c.cat, {conta:c.id});
    });
    if (mi % 2 === 1) L('saida', 18, 88 + Math.round(R()*20), 'Água', 'Despesa Fixa');
    for (let i=0;i<2+Math.floor(R()*3);i++) L('saida', 3+i*7, 40+Math.round(R()*180), ['Café da manhã hóspedes','Roupa de cama','Lavanderia','Amenities'][i%4], 'Airbnb');
    L('saida', 9+Math.floor(R()*15), 30+Math.round(R()*150), ['Lâmpadas','Papelaria','Conserto torneira','Tinta parede'][mi%4], 'Manutenção');
    L('saida', 6+Math.floor(R()*15), 60+Math.round(R()*140), 'Insumos cantina', 'Cantina');
    if (R() < .45) L('saida', 14, 120+Math.round(R()*480), ['Ventilador','Almofadas de meditação','Tapetes de yoga','Chaleira elétrica'][mi%4], 'Utensílios/eletro/melhorias');
    if (mi === 6) L('saida', 18, 1840, 'Festival — estrutura e materiais', 'Eventos');
    if ([4,8,10].includes(mi)) L('saida', 22, 140, 'Yoga & café — insumos', 'Eventos');
    /* entradas manuais */
    const nb = 1 + Math.floor(R()*3); for (let i=0;i<nb;i++) L('entrada', 2+i*9, airbnb[mi-1]/nb, 'Hospedagem Airbnb', 'Airbnb');
    L('entrada', 10, 300+Math.round(R()*6)*50, 'Coworking — mensalistas', 'Coworking');
    L('entrada', 25, 120+Math.round(R()*230), 'Cantina', 'Cantina');
    if (mi === 6) L('entrada', 20, 4200, 'Festival — ingressos', 'Eventos');
    if ([4,8,10].includes(mi)) L('entrada', 22, 380, 'Yoga & café', 'Eventos');
    if (mi === 7) L('entrada', 4, 400, '50% aluguel do espaço 04/07', 'Extra');
    /* inglês: não passa pela escola nem pelas mensalidades; a administração lança à mão a parte do Espaço (35%) */
    const ing = (FECH_PLANILHA[mes]?.outras?.ingles) ?? (MENSAL_EXEMPLO[mes]?.ingles) ?? 3000;
    L('entrada', 10, ing * .35, 'Inglês · parte do Espaço', 'Inglês');
    const mas = (FECH_PLANILHA[mes]?.outras?.massagem) ?? (MENSAL_EXEMPLO[mes]?.massagem) ?? [1750, 2250, 1500][mi - 8] ?? 0;
    const ter = (FECH_PLANILHA[mes]?.outras?.terapias) ?? (MENSAL_EXEMPLO[mes]?.terapias) ?? [440, 260, 480][mi - 8] ?? 0;
    if (mas) L('entrada', 26, mas * .3, 'Massagens do mês · parte do Espaço', 'Massagem terapêutica');
    if (ter) L('entrada', 27, ter * .3, 'Atendimentos do mês · parte do Espaço', 'Terapias integrais');
  }

  /* repasses da equipe já pagos (meses fechados) */
  ['2026-08','2026-09'].forEach(mes => EQUIPE.forEach(p => S.repEquipe.push({id:'re'+(S.seq++), p:p.id, mes, d:`${mes.slice(0,5)}${pad(+mes.slice(5)+1)}-05`})));

  /* formação de instrutores: presença por dia de módulo, estágio e monografia */
  S.formandos = FORMACAO.formandos.map(([nome, aluno, dias, estagio, mono], i) => ({id:'fo'+i, nome, aluno, dias, estagio, mono}));


  /* ---------- fichas (no lugar do Google Forms), pontos, avisos e eventos ---------- */
  const EMERG = ['Carlos (marido)','Ana (mãe)','Marcelo (irmão)','Rita (mãe)','Jorge (esposo)','Sônia (irmã)','Paulo (pai)','Lúcia (filha)'];
  const MOTIVO = ['Flexibilidade e alongamento','Ansiedade e estresse','Dor nas costas','Autoconhecimento','Indicação da fisioterapeuta','Respirar melhor e dormir melhor','Equilíbrio do corpo e da mente'];
  const PRATICOU = ['Nunca pratiquei','Já pratiquei há alguns anos','Sim, pratico há 2 anos','Fiz algumas aulas on-line','Pratico em casa'];
  const SAUDE_Y = {   /* respostas de saúde que não são "não" (o resto responde que está tudo bem) */
    a05:{coluna:'Sim, lombar (hérnia de disco L4-L5)', maisInfo:'Fisioterapia uma vez por semana. Evitar flexão profunda.'},
    a10:{dores:'Joelho direito, operei em 2024', maisInfo:'Cirurgia de menisco em 2024.'},
    a16:{pressao:'Alta', maisInfo:'Uso remédio para pressão todos os dias.'},
    a13:{labirintite:'Sim, labirintite de vez em quando'},
    a23:{maisInfo:'Gestante de 24 semanas, pré-natal em dia, liberada pela médica.', coluna:'Um pouco na lombar'},
    a24:{maisInfo:'Gestante de 16 semanas, liberada pela médica.'},
    a08:{intestino:'Funciona dia sim, dia não'},
  };
  const SAUDE_C = {a30:'Alergia a amendoim', a31:'Não'};
  const tel = () => '(41) 9' + String(8000+Math.floor(R()*1999)) + '-' + String(1000+Math.floor(R()*8999));
  const cpf = () => { const d = Array.from({length:9}, () => Math.floor(R()*10)); const dv = n => { let t = 0; for (let k = 0; k < n; k++) t += d[k] * (n + 1 - k); const r = (t * 10) % 11; return r === 10 ? 0 : r; }; d.push(dv(9)); d.push(dv(10)); const x = d.join(''); return `${x.slice(0,3)}.${x.slice(3,6)}.${x.slice(6,9)}-${x.slice(9)}`; };
  const KIDS = ['aquarela','musicalizacao','violao'];
  S.alunos.forEach((a, i) => {
    const kid = /Responsável: ([^·]+)·\s*(\d+) anos/.exec(a.obs);
    const anos = kid ? +kid[2] : 22 + Math.floor(R()*38);
    a.nasc = `${2026 - anos - (HOJE.getMonth() < 6 ? 1 : 0)}-${pad(1 + Math.floor(R()*12))}-${pad(1 + Math.floor(R()*27))}`;
    if (kid){ a.resp = kid[1].trim(); a.respTel = a.tel; }
    const pn = s_ => s_.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    const quem = kid ? a.resp : a.nome;
    a.email = i % 4 === 3 ? '' : `${pn(quem.split(' ')[0])}.${pn(quem.split(' ').slice(-1)[0])}@gmail.com`;
    const crianca = KIDS.includes(a.mats[0].atv);
    if (crianca){
      const fk = formDe(a.mats[0].atv);
      a.ficha = {form:fk, saudeOk:true, completa: a.id !== 'a33', respostas:{nome:a.nome, nasc:a.nasc, endereco:`Rua ${['das Gaivotas','Guaraqueçaba','Erva Cidreira','das Palmeiras'][i%4]}, ${10 + i*7} · Pontal do Sul`, saude: SAUDE_C[a.id] || 'Não', restricao: i % 5 === 0 ? 'Vegetariano' : 'Nenhuma',
        respNome:a.resp || '', respParentesco: i % 2 ? 'Mãe' : 'Pai', tel:a.tel, email:a.email, imagem: i % 3 ? 'sim' : 'nao', ciente:true, priv:true, whats:true}};
      if (fk === 'arte') Object.assign(a.ficha.respostas, {menor: a.resp ? 'sim' : 'nao', respTel: a.resp ? a.tel : ''});
    } else {
      const sy = SAUDE_Y[a.id] || {};
      a.cpf = cpf();
      a.ficha = {form:'yoga', saudeOk: a.id !== 'a13', completa: !['a12','a22'].includes(a.id), respostas:{nome:a.nome, nasc:a.nasc, tel:a.tel, cpf:a.cpf, email:a.email,
        motivo: MOTIVO[i % MOTIVO.length], praticou: PRATICOU[i % PRATICOU.length], pressao: sy.pressao || (i % 9 === 4 ? 'Baixa' : 'Normal'), coluna: sy.coluna || 'Não', dores: sy.dores || 'Não',
        intestino: sy.intestino || ['Funciona todos os dias','Todos os dias, às vezes mais de uma vez','Funciona todos os dias'][i % 3], labirintite: sy.labirintite || 'Não', saudeGeral: ['Boa','Muito boa','Física boa, mental cansada','Regular, quero melhorar'][i % 4],
        maisInfo: sy.maisInfo || 'Não', emergNome: EMERG[i % 8], emergTel: tel(), termos:true, imagem: i % 3 ? 'sim' : 'nao', priv:true, whats:true, indicou: i % 5 === 1 ? 'Luana Ferraz' : ''}};
      if (['a12','a22'].includes(a.id)) ['motivo','praticou','pressao','coluna','dores','intestino','labirintite','saudeGeral','maisInfo'].forEach(k => delete a.ficha.respostas[k]);
    }
  });
  S.consent = Object.fromEntries(S.alunos.map(a => [a.id, {whatsapp:a.ficha.respostas.whats !== false, imagem:a.ficha.respostas.imagem === 'sim', whatsappEm:a.desde, imagemEm:a.desde}]));
  /* quem já instalou o app e ligou os avisos (a Luana ainda não: é o exemplo da demonstração) */
  S.pontosAcoes = {};
  S.alunos.forEach((a, i) => { if (a.id !== 'a01' && i % 3 !== 2) S.pontosAcoes[a.id] = {instalar:'2026-10-0' + (1 + i%8), ...(i % 2 ? {notif:'2026-10-0' + (1 + i%8)} : {})}; });
  S.pontosAcoes.a07 = {...S.pontosAcoes.a07, indicar:'2026-09-14'};
  S.trocas = [{id:'tr1', a:'a07', premio:'pr2', custo:500, d:'2026-10-26', estado:'pendente'}, {id:'tr2', a:'a10', premio:'pr1', custo:300, d:'2026-10-12', estado:'entregue'}];
  S.avisos = {}; S.caixa = {};
  /* código de acesso pessoal de cada instrutor (no banco fica só o hash; aqui é demonstração) */
  S.codigos = Object.fromEntries(EQUIPE.map(p => [p.id, {c:String(100000 + Math.floor(R() * 900000)), v:1, em:'2026-10-01'}]));
  /* lojinha: os fornecedores ficam; os produtos a Dessa cadastra (o histórico de vendas continua) */
  S.produtos = [];
  /* alunos que avisaram que pagaram: só a administração dá baixa */
  S.avisosPag = [{id:'ap1', a:'a29', mat:'a29-0', mes:'2026-10', valor:130, d:'2026-10-28', h:'19:42', metodo:'pix', estado:'aguardando'}];
  S.backups = [{mes:'2026-08', d:'2026-09-15', h:'03:00', por:'automático'}, {mes:'2026-09', d:'2026-10-15', h:'03:00', por:'automático'}];
  /* terapias com hora marcada: aparecem na aba Terapias do aluno, com o contato de quem atende */
  S.terapias = TERAPIAS_INICIAIS();
  /* PIN do painel da administração (no app de verdade: Google + PIN, guardado embaralhado) */
  S.pinAdmin = {dessa:'2580', vitor:'3690', saraadm:'1470'};
  S.enviados = [
    {para:'Débora Martins', canal:'whatsapp', regra:'atraso', quando:'27/10 09:00'},
    {para:'Gabriel Lima', canal:'whatsapp', regra:'saudade', quando:'27/10 10:00'},
    {para:'Turma seg 18:30 · 9 alunos', canal:'push', regra:'lembrete', quando:'26/10 16:30'},
    {para:'Juliana Alves', canal:'email', regra:'recibo', quando:'28/10 08:12'},
    {para:'Turma qua 18:30 · 9 alunos', canal:'push', regra:'lembrete', quando:'28/10 16:30'},
    {para:'Turma qui 08:00 · 3 alunos', canal:'push', regra:'lembrete', quando:'29/10 06:00'},
  ];
  /* inscrições novas, como chegariam pelo link (no lugar do Google Forms) */
  S.inscricoes = [
    {id:'in1', d:'2026-10-28', estado:'nova', origem:'app', dados:{atv:'yoga', plano:'2x', turmas:'ter1900,qui1900', experimental:true, nome:'Marina Souto', nasc:'1991-04-12', tel:'(41) 99812-4410', cpf:'529.982.247-25', email:'marina.souto@gmail.com',
      motivo:'Ansiedade e estresse do trabalho', praticou:'Nunca pratiquei', pressao:'Normal', coluna:'Às vezes na cervical', dores:'Não', intestino:'Funciona todos os dias', labirintite:'Não', saudeGeral:'Física boa, mental cansada', maisInfo:'Não',
      emergNome:'Rui (marido)', emergTel:'(41) 99771-2030', termos:true, imagem:'sim', saudeOk:true, priv:true, whats:true, indicou:''}},
    {id:'in2', d:'2026-10-29', estado:'nova', origem:'app', dados:{atv:'violao', turmas:'', nome:'Pedro Alves', nasc:'2013-09-03', endereco:'Rua das Gaivotas, 210 · Pontal do Sul', saude:'Não', restricao:'Nenhuma',
      menor:'sim', respNome:'Sandra Alves', respParentesco:'Mãe', respTel:'(41) 99640-1180', tel:'(41) 99640-1180', email:'sandra.alves@gmail.com', imagem:'nao', ciente:true, saudeOk:true, priv:true, whats:true, indicou:'Rafael Pacheco'}},
    {id:'in3', d:'2026-10-29', estado:'nova', origem:'app', dados:{atv:'gestantes', turmas:'sab1030', nome:'Helena Ribeiro', nasc:'1995-01-27', tel:'(41) 99733-5521', cpf:'111.444.777-35', email:'helena.rib@hotmail.com',
      motivo:'Preparar o corpo para o parto', praticou:'Fiz algumas aulas antes de engravidar', pressao:'Normal', coluna:'Um pouco na lombar', dores:'Não', intestino:'Funciona todos os dias', labirintite:'Não', saudeGeral:'Boa', maisInfo:'Gestante de 20 semanas, gravidez sem intercorrências, liberada pela obstetra.',
      emergNome:'Diego (marido)', emergTel:'(41) 99733-5500', termos:true, imagem:'nao', saudeOk:true, priv:true, whats:true, indicou:''}},
  ];
  /* eventos criados pela administração */
  S.eventos = EVENTOS.map(e => ({...e, vagas:20, alvo:'todos', canais:['push','whatsapp'], criado:'2026-10-20', divulgado:'2026-10-21', inscritos:['a04','a07','a10','a16','a20','a25','a28'].map((a, i) => ({a, d:`2026-10-${21 + i}`, pago:a !== 'a20'})), externos:3}));

  /* pedido de substituição aberto (Sara pede; Kamala e Ana Julia veem) */
  S.subs.push({id:'sb1', turma:'ter1900', d:'2026-11-03', de:'sara', para:null, motivo:'Consulta médica no fim da tarde', status:'aberto', criado:'2026-10-27'});
  return S;
}

/* ---------- valores e partes ---------- */
/* valor do plano (sem ajuste) */
function valorBase(S, m){
  if (m.plano) return S.regras.planos[m.plano];
  if (m.planoPart) return (S.regras.planosPart || {})[m.planoPart] ?? m.valor;
  if (m.planoAtv) return ((S.regras.planosAtv || {})[m.atv] || {})[m.planoAtv] ?? m.valor;
  return m.valor;
}
/* valor que o aluno paga: o do plano, ou com o ajuste da administração (desconto em % ou valor próprio) */
function valorMat(S, m){
  const base = valorBase(S, m), aj = m.ajuste;
  if (!aj || ehPlataforma(m.plano)) return base;
  return aj.tipo === 'pct' ? r2(base * (1 - aj.v / 100)) : aj.v;
}
/* pacote: um pagamento cobre vários meses seguidos (ex.: 3 meses de yoga) */
const somaMes = (mes, n) => { const d = pd(mes + '-01'); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
/* os últimos n meses até o mês de hoje (no app valendo); na demonstração, os meses da planilha + ago–out */
const mesesRecentes = (n, demo) => VALENDO ? Array.from({length:n}, (_, i) => somaMes(MES_ATUAL, i - n + 1)) : demo;
/* aula avulsa ou experimental: yoga e particular têm o seu; as outras, o que a administração pôs em Regras */
function valorAvulsa(atv){
  if (atv === 'particular') return (S.regras.planosPart || {}).avulsa ?? PLANOS_PART.avulsa.preco;
  const v = atv && atv !== 'yoga' ? (S.regras.avulsaAtv || {})[atv] : null;
  return v > 0 ? +v : S.regras.planos.avulsa;
}
const atvDoSid = sid => (TURMA[String(sid || '').slice(11)] || {}).atv;
/* aulas abertas da família da yoga (yoga, gestantes, meditação): a chamada tem "veio alguém de outra turma" e "aula avulsa ou visitante" */
const FAMILIA_YOGA = ['yoga', 'gestantes', 'meditacao'];
const turmaAberta = t => !!t && !t.aluno && FAMILIA_YOGA.includes(t.atv);
/* avulsa e Wellhub/GoGood da chamada: o dinheiro vai para a atividade da aula (gestantes e meditação têm conta própria; o resto é yoga) */
const atvDaAula = sid => { const a = atvDoSid(sid); return a === 'gestantes' || a === 'meditacao' ? a : 'yoga'; };
/* v34: aula avulsa e visita em qualquer atividade. O pagamento novo já traz a atividade (p.atv) e quem deu (p.instr);
   o antigo, sem isso, segue a regra de antes (pela aula) */
const atvDoPag = p => p && p.atv && ATIV[p.atv] ? p.atv : atvDaAula(p && p.s);
const EXTRAS_YOGA = ['particular', 'gestantes', 'meditacao'];
const quemDeuAula = (S, sid) => (S.aulas[sid] && S.aulas[sid].instr) || (TURMA[String(sid || '').slice(11)] || {}).instr;
/* v36: quem deu a aula gravada. O lápis da agenda grava a aula SEM "instr" quando a professora é a de sempre;
   então vale quem cobre (troca aceita) ou a da grade. Nome sempre com reserva, para nenhuma tela quebrar. */
const quemFez = (S, au) => !au ? undefined : au.instr || (aulaComMudanca(S, au.id) || {}).quem || (TURMA[au.turma] || {}).instr;
const nomeQuem = id => (PESSOA[id] || {}).nome || '—';
const presencasPlataformaMes = (S, mes) => S.presencas.filter(p => ehPlataforma(p.t) && S.aulas[p.s] && mesDe(S.aulas[p.s].d) === mes);
const cobre = (p, mes) => p.mes === mes || ((p.meses || 1) > 1 && p.mes < mes && mes <= somaMes(p.mes, p.meses - 1));
/* v37: aviso "já paguei" que ainda pede confirmação. Se já existe pagamento da matrícula que cobre aquele mês, o aviso não pede mais nada
   (foi registrado por "Receber" antes ou depois do aviso). */
const avisoAberto = (S, x) => !!x && x.estado === 'aguardando' && !S.pagamentos.some(p => p.mat === x.mat && !p.cancelado && cobre(p, x.mes));
const avisosAbertos = S => (S.avisosPag || []).filter(x => avisoAberto(S, x));
/* v37: pagamento já registrado que parece o mesmo Pix do aviso: mesma matrícula e valor, até 3 dias de diferença, mas lançado em outro mês */
const pagParecido = (S, x) => S.pagamentos.find(p => p.mat === x.mat && !p.cancelado && !cobre(p, x.mes) && Math.abs((+p.valor || 0) - (+x.valor || 0)) < 0.02 && p.d && x.d && Math.abs(pd(p.d) - pd(x.d)) <= 3 * 864e5);
/* v37: mês que o aluno está pagando agora (o mês atual; se já está pago, o próximo em aberto) */
const mesAPagar = (S, a, m) => statusPagamento(S, a, m).st === 'pago' ? mesDe(proximaCobranca(S, m)) : MES_ATUAL;
/* pagamentos de cada mês: o pacote é dividido pelos meses que cobre */
/* taxa do cartão: o pagamento guarda quanto foi taxa (p.taxa). Pagamento antigo sem o campo: descobre pelo aviso do aluno
   ou porque veio exatamente a mensalidade + a taxa */
function taxaDoPag(S, p){
  if (p.taxa !== undefined && p.taxa !== null) return Math.max(0, +p.taxa || 0);
  if (p.metodo !== 'cartao' || p.avulsa) return 0;
  const av = (S.avisosPag || []).find(x => x.a === p.a && x.mat === p.mat && x.mes === p.mes && x.metodo === 'cartao' && x.taxa > 0 && Math.abs(x.valor - p.valor) < 0.02);
  if (av) return +av.taxa;
  const a = alunoPor(S, p.a), m = a && a.mats.find(x => x.id === p.mat), t = S.regras.taxaCartao ?? TAXA_CARTAO;
  return m && t > 0 && Math.abs(p.valor - (p.meses || 1) * valorMat(S, m) - t) < 0.02 ? t : 0;
}
/* o que entra na conta do mês: valor SEM a taxa do cartão (é sobre ele que sai a parte da equipe); pago = o que a pessoa pagou */
/* v39: registro do balcão sem dinheiro (visita sem cobrança ou "paga depois" ainda sem aula): fica fora do recebido, do balanço e do repasse */
const pagSemDinheiro = p => !!p && (p.metodo === 'gratis' || p.metodo === 'depois');
function pagamentosDoMes(S, mes){ return S.pagamentos.flatMap(p => { if (p.cancelado || pagSemDinheiro(p) || !cobre(p, mes)) return [];   /* cancelado (v34): a professora tirou a avulsa da chamada (o banco não deixa ela apagar pagamento) */ const n = p.meses || 1, tx = taxaDoPag(S, p); return [{...p, mes:n > 1 ? mes : p.mes, pago:r2(p.valor / n), taxa:r2(tx / n), valor:r2((p.valor - tx) / n)}]; }); }
const taxasCartaoMes = (S, mes) => r2(pagamentosDoMes(S, mes).reduce((s, p) => s + (p.taxa || 0), 0));
/* Wellhub e GoGood: aulas do mês × valor por aula (quem paga é a plataforma) */
function presencasPlataforma(S, mes, plano){ return S.presencas.filter(p => p.t === plano && S.aulas[p.s] && mesDe(S.aulas[p.s].d) === mes); }
function plataformaMes(S, mes){
  return Object.keys(PLANOS_YOGA).filter(ehPlataforma).map(k => { const n = presencasPlataforma(S, mes, k).length; return {k, nome:PLANOS_YOGA[k].plataforma, n, valor:r2(n * S.regras.planos[k])}; });
}
const comCartao = (S, v) => r2(v + (S.regras.taxaCartao ?? TAXA_CARTAO));
function partesVenda(v){
  const f = FORN[v.forn] || {pct:0};
  const forn = r2(v.valor * (v.pct ?? f.pct));
  return {forn, ea: r2(v.valor - forn)};
}
function taxasYoga(planos, pct = .7){
  const t = {};
  Object.entries(PLANOS_YOGA).forEach(([k,p]) => { t[k] = p.sem ? pct * planos[k] / (p.sem*4) : pct * planos[k]; });
  return t;
}

/* ---------- consultas ---------- */
const alunoPor = (S,id) => S.alunos.find(a => a.id === id);
function presencasDoAluno(S, aid){ return S.presencas.filter(p => p.a === aid).map(p => ({...p, aula:S.aulas[p.s]})).filter(p => p.aula).sort((a,b) => a.aula.d < b.aula.d ? 1 : -1); }
function ultimaVinda(S, aid){ const p = presencasDoAluno(S, aid)[0]; return p ? p.aula.d : null; }
function freqStatus(S, a){
  if (saiu(a)) return {st:'ok', dias:null, txt:'Saiu do Espaço'};
  const turma = a.mats.some(m => turmasDaMat(m).some(t => TURMA[t] && ATIV[TURMA[t].atv] && ATIV[TURMA[t].atv].turma));
  if (!turma) return {st:'ok', dias:null, txt:'Hora marcada'};
  const u = ultimaVinda(S, a.id);
  if (!u) return diasEntre(pd(CHAMADA_DESDE), HOJE) <= 7 ? {st:'ok', dias:null, txt:'Chamadas começando'} : {st:'bad', dias:null, txt:'Ainda não veio'};
  const dias = diasEntre(pd(u), HOJE);
  if (dias > 10.5) return {st:'bad', dias, txt:`Faltando há ${dias} dias`};
  if (dias > 7)    return {st:'warn', dias, txt:`Sem vir há ${dias} dias`};
  return {st:'ok', dias, txt: dias === 0 ? 'Veio hoje' : dias === 1 ? 'Veio ontem' : `Veio há ${dias} dias`};
}
/* aluno que saiu do Espaço (cadastro → Situação → Saiu do Espaço): some das listas, da chamada e das cobranças; o histórico fica */
const saiu = a => !!a && a.status === 'inativo';
function statusPagamento(S, a, m, mes = MES_ATUAL){
  const pg = S.pagamentos.find(p => p.mat === m.id && cobre(p, mes));
  const venc = `${mes}-${pad(Math.min(m.venc,28))}`;
  if (ehPlataforma(m.plano)){ const n = S.presencas.filter(p => p.a === (a && a.id) && p.t === m.plano && S.aulas[p.s] && mesDe(S.aulas[p.s].d) === mes).length; return {st:'plataforma', venc, n, txt:`Pelo ${PLANOS_YOGA[m.plano].plataforma}: ${n} ${n === 1 ? 'aula' : 'aulas'} em ${nomeMes(mes).toLowerCase()} × ${brl(S.regras.planos[m.plano])}`}; }
  if (pg) return {st:'pago', pg, venc, txt: (pg.meses || 1) > 1 ? `Pacote de ${pg.meses} meses pago em ${dataBR(pg.d)} (até ${nomeMes(somaMes(pg.mes, pg.meses - 1)).toLowerCase()})` : `Pago em ${dataBR(pg.d)}`};
  const av_ = (S.avisosPag || []).find(x => x.mat === m.id && x.mes === mes && x.estado === 'aguardando');
  if (av_) return {st:'analise', aviso:av_, venc, txt:`Avisou que pagou em ${dataBR(av_.d)} · ${av_.metodo === 'cartao' ? 'cartão' : 'Pix'} · falta a administração confirmar`};
  if (saiu(a)) return {st:'cancelado', venc, txt:`Saiu do Espaço${a.saiuEm ? ' em ' + dataBR(a.saiuEm) : ''}`};
  if (m.status === 'cancelado') return {st:'cancelado', venc, txt:`Cancelado em ${dataBR(m.fim || HOJE_ISO)}`};
  if (m.status === 'pausado') return {st:'pausado', venc, txt:'Plano pausado'};
  if (a && a.desde > venc){ const d0 = pd(venc); const prox = iso(new Date(d0.getFullYear(), d0.getMonth()+1, Math.min(m.venc,28))); return {st:'avencer', venc:prox, dias:diasEntre(HOJE, pd(prox)), txt:`Primeira cobrança ${dataBR(prox)}`}; }
  const d = diasEntre(pd(venc), HOJE);
  if (d > 0) return {st:'atrasado', venc, dias:d, txt:`Venceu ${dataBR(venc)} · ${d} ${d===1?'dia':'dias'}`};
  return {st:'avencer', venc, dias:-d, txt: d === 0 ? 'Vence hoje' : `Vence ${dataBR(venc)}`};
}
function proximaCobranca(S, m){
  const st = statusPagamento(S, S.alunos.find(a => a.mats.includes(m)), m);
  if (st.st !== 'pago') return st.venc;
  /* o primeiro mês ainda sem pagamento (quem adiantou não paga duas vezes o mesmo mês) */
  let d = pd(st.venc);
  for (let i = 0; i < 24; i++){ d = new Date(d.getFullYear(), d.getMonth()+1, Math.min(m.venc,28)); const mes = `${d.getFullYear()}-${pad(d.getMonth()+1)}`; if (!S.pagamentos.some(p => p.mat === m.id && cobre(p, mes))) break; }
  return iso(d);
}
function alunosVisiveis(S, instrId){
  const p = PESSOA[instrId];
  return S.alunos.filter(a => !saiu(a) && a.mats.some(m => (m.instr ? m.instr === instrId : p.atvs.includes(m.atv) && ATIV[m.atv].vis === 'todos')));
}
function turmasDoInstr(instrId){ return TURMAS.filter(t => t.instr === instrId); }
/* ---------- chamada ----------
   As aulas de um dia saem da grade (não precisam existir antes): a aula só é gravada quando alguém salva a chamada.
   Troca aceita passa a aula para quem cobre. */
function aulasDoDia(S, di, pid, comCanceladas){
  if (semAula(di)) return [];
  const dia = pd(di).getDay();
  return TURMAS.filter(t => t.dia === dia && vale(t, di)).map(t => {
    const sid = `${di}_${t.id}`, au = S.aulas[sid], s = (S.subs || []).find(x => x.turma === t.id && x.d === di && x.status === 'aceito' && x.para);
    const quem = (au && au.instr) || (s ? s.para : t.instr);
    const tt = au && (au.h || au.sala) ? {...t, h:au.h || t.h, sala:au.sala || t.sala, hOrig:t.h, salaOrig:t.sala} : t;   /* horário ou sala mudados só neste dia (lápis da agenda) */
    return {t:tt, d:di, sid, au, quem, sub:quem !== t.instr, cancelada:!!(au && au.cancelada), mudou:!!(au && au.mudou)};
  }).filter(x => (!pid || x.quem === pid) && (comCanceladas || !x.cancelada)).sort((a, b) => a.t.h.localeCompare(b.t.h));
}
/* "Vou" do aluno: fica na nuvem (antes ficava só no celular dele e a professora não via) */
const listaVou = S => Array.isArray(S.vou) ? S.vou : [];
const vouDe = (S, sid, aid) => { const r = listaVou(S).find(x => x.sid === sid && x.a === aid); return r ? r.vai : undefined; };
const vaoNaAula = (S, sid) => listaVou(S).filter(x => x.sid === sid && x.vai).map(x => x.a);
/* a aula daquele dia com o que a administração mudou (horário, sala, quem dá) */
function aulaComMudanca(S, sid){
  const di = sid.slice(0, 10), tid = sid.slice(11), t = TURMA[tid]; if (!t) return null;
  const au = S.aulas[sid], s = (S.subs || []).find(x => x.turma === tid && x.d === di && x.status === 'aceito' && x.para);
  const quem = (au && au.instr) || (s ? s.para : t.instr);
  return {t:au && (au.h || au.sala) ? {...t, h:au.h || t.h, sala:au.sala || t.sala, hOrig:t.h, salaOrig:t.sala} : t, d:di, sid, au, quem, quemGrade:s ? s.para : t.instr, cancelada:!!(au && au.cancelada), mudou:!!(au && au.mudou)};
}
/* o que era antes da mudança só deste dia ("era 19:00, Casa Luz") */
const eraTxt = t => [t.hOrig && t.hOrig !== t.h ? t.hOrig : '', t.salaOrig && t.salaOrig !== t.sala ? t.salaOrig : ''].filter(Boolean).join(', ');
/* aula cancelada com aviso ("não teve aula"): não conta como aula dada, nem como aula vazia, nem como falta do aluno */
const aulaCancelada = (S, sid) => !!(S.aulas[sid] && S.aulas[sid].cancelada);
/* particular de yoga não entra em "chamadas por fazer" (pedido da Dessa, 15/12): a professora só mexe quando a aula não acontece */
const pedeChamada = t => t.atv !== 'particular';
/* matrícula sem horário escolhido (ex.: a inscrição da meditação não pergunta): se a atividade tem um horário só na grade, é esse */
function turmasDaMat(m){
  if (m.turmas && m.turmas.length) return m.turmas;
  const ts = TURMAS.filter(t => t.atv === m.atv && !t.aluno && !t.periodo);
  return ts.length === 1 ? [ts[0].id] : [];
}
const minAgora = () => { const n = VALENDO ? new Date() : HOJE; return n.getHours() * 60 + n.getMinutes(); };
/* a chamada abre 15 minutos antes da aula */
const jaComecou = (t, di) => { if (di !== HOJE_ISO) return di < HOJE_ISO; const [h, m] = t.h.split(':').map(Number); return h * 60 + m - 15 <= minAgora(); };
/* chamadas por fazer: as de hoje que já começaram e as dos últimos 7 dias que ficaram sem chamada (só mês aberto) */
function chamadasPorFazer(S, pid){
  const out = [];
  for (let i = 7; i >= 0; i--){
    const di = iso(addD(HOJE, -i));
    if (di < CHAMADA_DESDE || (S.fechados || {})[mesDe(di)]) continue;
    aulasDoDia(S, di, pid).forEach(x => { if ((!x.au || !x.au.feita) && pedeChamada(x.t) && jaComecou(x.t, di)) out.push(x); });
  }
  return out;
}
/* todas as aulas do mês que já deviam ter chamada (desde que a chamada passou a valer), com ou sem chamada.
   Chamada gravada de aula que depois saiu da grade continua contando. */
function aulasDoMesAteHoje(S, mes){
  const out = [], ini = mes + '-01' < CHAMADA_DESDE ? CHAMADA_DESDE : mes + '-01', fim = fimDoMes(mes) < HOJE_ISO ? fimDoMes(mes) : HOJE_ISO;
  for (let d = pd(ini); iso(d) <= fim; d = addD(d, 1)){ const di = iso(d); aulasDoDia(S, di).forEach(x => { if (pedeChamada(x.t) && jaComecou(x.t, di)) out.push(x); }); }
  Object.values(S.aulas).forEach(au => { if ((au.feita || au.cancelada) && mesDe(au.d) === mes && TURMA[au.turma] && !out.some(x => x.sid === au.id)) out.push({t:TURMA[au.turma], d:au.d, sid:au.id, au, quem:quemFez(S, au), sub:!!au.sub, cancelada:!!au.cancelada}); });
  return out.sort((a, b) => (a.d + a.t.h).localeCompare(b.d + b.t.h));
}
function matriculadosNaTurma(S, tid){ return S.alunos.filter(a => !saiu(a) && a.mats.some(m => turmasDaMat(m).includes(tid) && m.status === 'ativo')); }

/* ---------- receitas por atividade no mês ---------- */
function receitaMes(S, mes){
  const pct = S.regras.pct, linhas = [];
  /* v35: fora = parte que é só do Espaço (o que a yoga de férias cobra acima da avulsa normal); mais = o que o Espaço paga além da % (aula vazia nas férias) */
  const add = (atv, bruto, fonte, instrs, fora = 0, mais = 0) => { if (bruto > 0 || mais > 0 || fora < 0 || fonte === 'planilha'){ const pc = pct[atv] ?? .7, instr = r2((bruto - fora)*pc + mais); linhas.push({atv, bruto:r2(bruto), pct:pc, instr, ea:fora || mais ? r2(bruto - instr) : r2(bruto*(1-pc)), fonte, instrs, ...(fora ? {soEspaco:r2(fora)} : {}), ...(mais ? {vaziasFerias:r2(mais)} : {})}); } };
  const F = FECH_PLANILHA[mes];
  if (F){
    const P = ATIV; /* na planilha os % eram fixos: 70/30 e inglês 65/35 */
    const lin = (atv, bruto) => ATIV[atv] && linhas.push({atv, bruto, pct:P[atv].repasse, instr:r2(bruto*P[atv].repasse), ea:r2(bruto*(1-P[atv].repasse)), fonte:'planilha'});
    lin('yoga', F.yogaBruto);
    lin('particular', (F.extras.kamala.particular||0) + (F.extras.anajulia.particular||0));
    lin('gestantes', F.extras.kamala.gestantes||0);
    lin('meditacao', F.extras.kamala.meditacao||0);
    Object.entries(F.outras).forEach(([k,v]) => lin(k, v));
  } else if (MENSAL_EXEMPLO[mes]){
    Object.entries(MENSAL_EXEMPLO[mes]).forEach(([k,v]) => ATIV[k] && add(k, v, 'exemplo'));
  } else {
    const soma = {}, fora = {};
    pagamentosDoMes(S, mes).forEach(p => { if (p.avulsa){ const k = atvDoPag(p); soma[k] = (soma[k] || 0) + p.valor; if (k === 'yoga') fora.yoga = (fora.yoga || 0) + (+p.valor || 0) - (p.pk ? 0 : avContaYoga(S, p)); return; } const a = alunoPor(S,p.a); const m = a && a.mats.find(x => x.id === p.mat); if (m) soma[m.atv] = (soma[m.atv]||0) + p.valor; });
    S.sessoes.filter(s => mesDe(s.d) === mes).forEach(s => soma[s.atv] = (soma[s.atv]||0) + s.valor);
    presencasPlataformaMes(S, mes).forEach(p => { const k = atvDaAula(p.s); soma[k] = (soma[k] || 0) + (S.regras.planos[p.t] || 0); });
    const vzF = vaziasFeriasMes(S, mes), usoPk = usosPacoteYogaMes(S, mes);
    if (usoPk) fora.yoga = (fora.yoga || 0) - usoPk;   /* aula de pacote usada no mês: entra na conta das instrutoras agora */
    Object.keys(ATIV).forEach(k => (soma[k] || (k === 'yoga' && (vzF || usoPk))) && add(k, soma[k] || 0, 'app', undefined, fora[k] || 0, k === 'yoga' ? vzF : 0));
  }
  const tot = linhas.reduce((t,l) => ({bruto:t.bruto+l.bruto, ea:t.ea+l.ea, instr:t.instr+l.instr}), {bruto:0, ea:0, instr:0});
  const taxasCartao = !F && !MENSAL_EXEMPLO[mes] ? taxasCartaoMes(S, mes) : 0;   /* 100% do Espaço */
  return {linhas, bruto:r2(tot.bruto + taxasCartao), ea:r2(tot.ea + taxasCartao), instr:tot.instr, taxasCartao, fonte: F ? 'planilha' : MENSAL_EXEMPLO[mes] ? 'exemplo' : 'app'};
}
function lojaMes(S, mes){
  const vs = S.vendas.filter(v => mesDe(v.d) === mes);
  const r = vs.reduce((t,v) => { const p = partesVenda(v); return {bruto:t.bruto+v.valor, forn:t.forn+p.forn, ea:t.ea+p.ea}; }, {bruto:0, forn:0, ea:0});
  return {...r, n:vs.length, vendas:vs};
}
function balancoMes(S, mes){
  const rec = receitaMes(S, mes), loja = lojaMes(S, mes);
  const lan = S.lanc.filter(l => mesDe(l.d) === mes);
  const manualIn = lan.filter(l => l.tipo === 'entrada'), saidas = lan.filter(l => l.tipo === 'saida');
  const eIn = manualIn.reduce((s,l) => s + l.valor, 0), eOut = saidas.reduce((s,l) => s + l.valor, 0);
  const entradas = rec.ea + loja.ea + eIn;
  return {mes, rec, loja, manualIn, saidas, entradas:r2(entradas), saidasTot:r2(eOut), saldo:r2(entradas - eOut), repassar:r2(rec.instr + loja.forn)};
}

/* ---------- FECHAMENTO DA YOGA (a regra da aba "ALUNOS / INSTRUTORAS") ----------
   1) cada presença vale 70% do plano ÷ aulas do mês; aula vazia vale R$ 10
   2) o "excedente" = 70% das mensalidades − soma do passo 1
   3) o excedente é dividido igualmente por aula dada e somado a cada instrutora
   4) somam-se 70% das particulares, gestantes e meditação */
const TIPOS_PRESENCA = ['4x','3x','2x','1x','avulsa','wellhub','gogood'];
/* v35 (áudio da Dessa, 18/12): na yoga, quem paga mais caro (férias, pacote de férias) não muda o que a instrutora recebe:
   continua 70% da aula avulsa normal por pessoa (R$ 45 → R$ 31,50). O que passa disso fica com o Espaço,
   que com essa sobra paga as aulas vazias das férias (Regras → Aula vazia do yoga → Férias e feriadões). */
const avBaseYoga = S => +S.regras.planos.avulsa || 0;
/* quanto de um pagamento avulso da yoga entra na conta das instrutoras: no máximo a avulsa normal por pessoa (pacote: por aula) */
const pessoasDoPag = (S, p) => Math.max(1, +p.n || +((S.presencas || []).find(x => x.pg === p.id && !x.a) || {}).n || 1);   /* casal: 2 (o "Recebi" antigo não guardava; vem da presença) */
const avContaYoga = (S, p) => Math.max(0, Math.min(+p.valor || 0, (p.pk ? Math.max(1, +p.aulas || 1) : pessoasDoPag(S, p)) * avBaseYoga(S)));
/* aula de férias: o dia está num período especial (Agenda → Aulas especiais e férias) */
const diaDeFerias = (S, d) => !!d && (Array.isArray(S.periodos) ? S.periodos : []).some(p => p && p.de && p.ate && p.de <= d && d <= p.ate);
const vaziaFeriasValor = S => +S.regras.aulaVaziaFerias || +S.regras.aulaVazia || 0;
const ehAulaYogaFeita = (S, au) => au.feita && !au.cancelada && TURMA[au.turma] && TURMA[au.turma].atv === 'yoga';
/* pacote de aulas da yoga entra na conta das instrutoras aula por aula, no mês em que a aula é usada (no máximo a avulsa normal);
   o que não foi usado fica com o Espaço */
const usosPacoteYogaMes = (S, mes) => S.presencas.filter(p => p.pkPg && !p.a && p.t === 'avulsa' && S.aulas[p.s] && mesDe(S.aulas[p.s].d) === mes && ehAulaYogaFeita(S, S.aulas[p.s])).reduce((s, p) => s + Math.min(+p.valor || 0, avBaseYoga(S)), 0);
/* quanto o Espaço paga no mês pelas aulas vazias das férias (fora dos 70%) */
const vaziasFeriasMes = (S, mes) => FECH_PLANILHA[mes] ? 0 : Object.values(S.aulas).filter(au => mesDe(au.d) === mes && ehAulaYogaFeita(S, au) && au.vazia && diaDeFerias(S, au.d)).length * vaziaFeriasValor(S);
function fechamentoYoga(S, mes){
  const F = FECH_PLANILHA[mes];
  let bruto, aulaVazia, aulaVaziaF, instrs = {}, extras = {}, fonte, taxas, taxaCartao = 0, soEspaco = 0;
  const P = F ? Object.fromEntries(Object.entries(ATIV).map(([k,a]) => [k, a.repasse])) : S.regras.pct;   /* % da equipe */
  if (F){
    fonte = 'planilha'; bruto = F.yogaBruto; aulaVazia = aulaVaziaF = F.aulaVazia;
    taxas = taxasYoga(Object.fromEntries(Object.entries(PLANOS_YOGA).map(([k,p]) => [k,p.preco])));
    Object.entries(F.instr).forEach(([id,v]) => instrs[id] = {aulas:v.aulas, c:{...v.c}});
    Object.entries(F.extras).forEach(([id,v]) => extras[id] = {...v});
  } else {
    fonte = 'app'; aulaVazia = S.regras.aulaVazia; aulaVaziaF = vaziaFeriasValor(S); taxas = taxasYoga(S.regras.planos, P.yoga);
    bruto = 0;
    const extraAula = (sid, v) => { const k = atvDaAula(sid), who = quemDeuAula(S, sid); if (k === 'yoga') return false; if (who) (extras[who] = extras[who] || {})[k] = (extras[who][k] || 0) + v; return true; };
    pagamentosDoMes(S, mes).forEach(p => { if (p.avulsa){ const k = atvDoPag(p);   /* v34: a avulsa vai para a atividade dela; aquarela, música e violão saem em repassesEquipe */
        if (k === 'yoga'){ const c = p.pk ? 0 : avContaYoga(S, p); bruto += c; soEspaco += (+p.valor || 0) - c; }   /* v35: o que passa da avulsa normal fica com o Espaço; o pacote entra aula por aula (abaixo) */
        else if (EXTRAS_YOGA.includes(k)){ const who = p.instr || quemDeuAula(S, p.s); if (who) (extras[who] = extras[who] || {})[k] = (extras[who][k] || 0) + p.valor; }
        return; } const a = alunoPor(S,p.a); const m = a && a.mats.find(x => x.id === p.mat); if (m && m.atv === 'yoga'){ bruto += p.valor; taxaCartao += p.taxa || 0; } });
    const usoPk = usosPacoteYogaMes(S, mes); bruto += usoPk; soEspaco -= usoPk;   /* v35: aula de pacote usada no mês */
    presencasPlataformaMes(S, mes).forEach(p => { const v = S.regras.planos[p.t] || 0; if (!extraAula(p.s, v)) bruto += v; });   /* o que o Wellhub e o GoGood pagam entra na conta da atividade da aula */
    Object.values(S.aulas).filter(au => mesDe(au.d) === mes && ehAulaYogaFeita(S, au)).forEach(au => {
      const who = quemFez(S, au); if (!who) return;   /* v36: aula mudada no lápis fica sem "instr" */
      const I = instrs[who] = instrs[who] || {aulas:0, aulasF:0, c:{vazia:0,vaziaF:0,'4x':0,'3x':0,'2x':0,'1x':0,avulsa:0,wellhub:0,gogood:0}};
      const fer = diaDeFerias(S, au.d);
      I.aulas++; if (fer) I.aulasF++;
      if (au.vazia){ if (fer) I.c.vaziaF++; else I.c.vazia++; return; }   /* v35: vazia nas férias vale o valor de férias e quem paga é o Espaço */
      S.presencas.filter(p => p.s === au.id).forEach(p => { if (I.c[p.t] === undefined || p.t === 'vazia' || p.t === 'vaziaF') return;
        if (p.t === 'avulsa' && p.valor > 0){ const n = Math.max(1, p.n || 1); I.c.avulsa += n; I.avExtra = (I.avExtra || 0) + P.yoga * Math.min(+p.valor, n * avBaseYoga(S)) - n * taxas.avulsa; return; }   /* v33: valor especial (casal paga menos) · v35: nunca mais que a avulsa normal (férias, pacote) */
        I.c[p.t]++; });
    });
    pagamentosDoMes(S, mes).forEach(p => {
      const a = alunoPor(S,p.a); const m = a && a.mats.find(x => x.id === p.mat); if (!m) return;
      if (!['particular','gestantes','meditacao'].includes(m.atv)) return;
      const who = responsavelMat(m); if (!who) return;            /* sem instrutor definido: fica fora até a administração escolher */
      (extras[who] = extras[who] || {})[m.atv] = (extras[who][m.atv] || 0) + p.valor;
    });
  }
  const pool = r2(bruto * P.yoga);
  const linhas = Object.entries(instrs).map(([id,I]) => {
    const aReceber = I.c.vazia*aulaVazia + TIPOS_PRESENCA.reduce((s,k) => s + (I.c[k] || 0)*taxas[k], 0) + (I.avExtra || 0);
    return {id, nome:nomeQuem(id), aulas:I.aulas, aulasF:I.aulasF || 0, c:I.c, aReceber, avExtra:I.avExtra || 0, vaziaFerias:(I.c.vaziaF || 0)*aulaVaziaF};
  });
  const somaAR = linhas.reduce((s,l) => s + l.aReceber, 0);
  const totalAulas = linhas.reduce((s,l) => s + l.aulas, 0);
  const excedente = pool - somaAR;
  const porAula = totalAulas ? excedente / totalAulas : 0;
  linhas.forEach(l => {
    l.ajuste = porAula * l.aulas;
    l.yoga = l.aReceber + l.ajuste + l.vaziaFerias;   /* v35: a vazia das férias fica fora da divisão (o Espaço paga) */
    l.piso = (l.aulas - l.aulasF) * aulaVazia + l.aulasF * aulaVaziaF;
    l.yogaFinal = S.regras.piso ? Math.max(l.yoga, l.piso) : l.yoga;
    const ex = extras[l.id] || {};
    l.extras = {particular:(ex.particular||0)*P.particular, gestantes:(ex.gestantes||0)*P.gestantes, meditacao:(ex.meditacao||0)*P.meditacao};
    l.total = l.yogaFinal + l.extras.particular + l.extras.gestantes + l.extras.meditacao;
    if (F && F.conferido) l.conferido = F.conferido[l.id];
  });
  Object.entries(extras).forEach(([id,ex]) => { if (PESSOA[id] && !linhas.find(l => l.id === id)){ const e = {particular:(ex.particular||0)*P.particular, gestantes:(ex.gestantes||0)*P.gestantes, meditacao:(ex.meditacao||0)*P.meditacao}; linhas.push({id, nome:PESSOA[id].nome, aulas:0, aulasF:0, vaziaFerias:0, c:{vazia:0,vaziaF:0,'4x':0,'3x':0,'2x':0,'1x':0,avulsa:0,wellhub:0,gogood:0}, aReceber:0, ajuste:0, yoga:0, yogaFinal:0, piso:0, extras:e, total:e.particular+e.gestantes+e.meditacao}); }});
  linhas.sort((a,b) => b.total - a.total);
  return {mes, fonte, bruto, pool, pctYoga:P.yoga, aulaVazia, aulaVaziaF, vaziasFerias:linhas.reduce((s,l) => s + (l.vaziaFerias || 0), 0), soEspaco:r2(soEspaco), obsVazia: F && F.obsVazia, taxas, taxaCartao:r2(taxaCartao), linhas, somaAR, totalAulas, excedente, porAula};
}
/* quem dá a aula desta matrícula: o escolhido, o da turma ou o único da atividade */
function responsavelMat(m){
  if (m.instr) return m.instr;
  const t = (m.turmas || []).map(id => TURMA[id]).find(Boolean);
  if (t) return t.instr;
  const quem = EQUIPE.filter(p => p.atvs.includes(m.atv));
  return quem.length === 1 ? quem[0].id : null;
}

/* ---------- repasses da equipe no mês (yoga + demais atividades) ---------- */
function repassesEquipe(S, mes){
  const fy = fechamentoYoga(S, mes), rec = receitaMes(S, mes);
  const out = {};
  const add = (id, lab, v) => { if (Math.abs(v) < .005 || !PESSOA[id]) return; (out[id] = out[id] || {id, nome:PESSOA[id].nome, itens:[], total:0}).itens.push({lab, v}); out[id].total += v; };
  fy.linhas.forEach(l => { add(l.id, 'Yoga (turmas)', l.yogaFinal); add(l.id, 'Particular', l.extras.particular); add(l.id, 'Gestantes', l.extras.gestantes); add(l.id, 'Meditação', l.extras.meditacao); });
  const dono = {aquarela:'bruno', musicalizacao:'brunos', violao:'brunos'};
  rec.linhas.filter(l => dono[l.atv]).forEach(l => add(dono[l.atv], ATIV[l.atv].curto, l.instr));
  (S.descontos || []).filter(d => d.mes === mes && out[d.p]).forEach(d => add(d.p, `Lojinha: ${d.desc}`, -d.valor));
  return Object.values(out).map(o => ({...o, pago: S.repEquipe.find(r => r.p === o.id && r.mes === mes)})).sort((a,b) => b.total - a.total);
}

/* ---------- lojinha: quanto devo a cada fornecedor ---------- */
function saldoFornecedores(S){
  return FORNECEDORES.filter(f => f.pct > 0).map(f => {
    const devido = S.vendas.filter(v => v.forn === f.id).reduce((s,v) => s + partesVenda(v).forn, 0);
    const pago = S.repLoja.filter(r => r.forn === f.id).reduce((s,r) => s + r.valor, 0);
    const vendasAbertas = S.vendas.filter(v => v.forn === f.id && v.d > (S.repLoja.filter(r => r.forn === f.id).map(r => r.d).sort().pop() || '0')).length;
    return {...f, devido:r2(devido), pago:r2(pago), saldo:r2(devido - pago), vendasAbertas};
  }).sort((a,b) => b.saldo - a.saldo);
}

/* ---------- alertas do painel ---------- */
function alertasAdmin(S){
  const A = [];
  const atrasados = [], semPagar = [];
  S.alunos.forEach(a => a.mats.forEach(m => {
    const st = statusPagamento(S, a, m);
    if (st.st === 'atrasado'){
      atrasados.push({a, m, st});
      const veio = presencasDoAluno(S, a.id).some(p => mesDe(p.aula.d) === MES_ATUAL);
      if (veio) semPagar.push(a);
    }
  }));
  const conf = avisosAbertos(S);   /* v37: aviso já pago (registrado por "Receber") não pede mais confirmação */
  if (conf.length) A.push({cls:'pri', icon:'badge-check', t:`${conf.length} ${conf.length === 1 ? 'pagamento para confirmar' : 'pagamentos para confirmar'}`, s:`Avisaram que pagaram: ${conf.slice(0,3).map(x => alunoPor(S,x.a).nome.split(' ')[0]).join(', ')}${conf.length>3?'…':''}. Confira no banco e dê baixa.`, go:'admin-confirmar'});
  if (atrasados.length) A.push({cls:'bad', icon:'circle-alert', t:`${atrasados.length} mensalidades atrasadas`, s:`${brl(atrasados.reduce((s,x) => s + valorMat(S,x.m), 0))} em aberto · ${atrasados.slice(0,3).map(x => x.a.nome.split(' ')[0]).join(', ')}${atrasados.length>3?'…':''}`, go:'admin-mensalidades'});
  if (semPagar.length) A.push({cls:'warn', icon:'user-round-check', t:`${semPagar.length} vieram às aulas sem mensalidade paga`, s:`O app cruzou a chamada com os pagamentos: ${[...new Set(semPagar.map(a => a.nome.split(' ')[0]))].join(', ')}`, go:'admin-mensalidades'});
  const sumidos = S.alunos.map(a => ({a, f:freqStatus(S,a)})).filter(x => x.f.st !== 'ok');
  if (sumidos.length) A.push({cls:'warn', icon:'clock', t:`${sumidos.length} alunos sumindo`, s:sumidos.map(x => `${x.a.nome.split(' ')[0]} (${x.f.dias ?? '—'}d)`).join(' · '), go:'admin-alunos'});
  const forn = saldoFornecedores(S).filter(f => f.saldo > .01);
  if (forn.length) A.push({cls:'pri', icon:'store', t:`${brl(forn.reduce((s,f) => s+f.saldo,0))} a pagar a ${forn.length} fornecedores`, s:forn.slice(0,4).map(f => f.curto).join(', ') + (forn.length>4?'…':''), go:'admin-lojinha', sub:'fornecedores'});
  const fiado = S.fiado.filter(f => !f.pago);
  if (fiado.length) A.push({cls:'pri', icon:'receipt', t:`${brl(fiado.reduce((s,f) => s+f.valor,0))} a receber da lojinha`, s:`${fiado.length} compras fiadas ou parceladas`, go:'admin-lojinha', sub:'receber'});
  const subs = S.subs.filter(s => s.status === 'aberto');
  if (subs.length) A.push({cls:'warn', icon:'repeat', t:`${subs.length} pedido de substituição sem resposta`, s:subs.map(s => `${PESSOA[s.de].nome} · ${nomeTurma(TURMA[s.turma])} ${DIAS[pd(s.d).getDay()]} ${dataBR(s.d)}`).join(' · '), go:'admin-trocas'});
  const pend = chamadasPorFazer(S);
  if (pend.length) A.push({cls:'pri', icon:'list-checks', t:`${pend.length} ${pend.length === 1 ? 'chamada' : 'chamadas'} por fazer`, s:pend.map(x => `${nomeTurma(x.t)} ${x.d === HOJE_ISO ? 'hoje' : DIAS[pd(x.d).getDay()] + ' ' + dataBR(x.d)} ${x.t.h} · ${PESSOA[x.quem] ? PESSOA[x.quem].nome : ''}`).join(' · '), go:'admin-chamadas'});
  return A;
}
/* ---------- formação ---------- */
function formacaoStatus(){
  const feitos = FORMACAO.datas.filter(d => d <= HOJE_ISO).length, diasDados = feitos * 2;
  const prox = FORMACAO.datas.find(d => d > HOJE_ISO);
  return {feitos, diasDados, prox};
}
function formandoSituacao(f, st){
  const pct = st.diasDados ? f.dias / st.diasDados : 1;
  const faltasPermitidas = Math.floor(FORMACAO.modulos * 2 * .2), faltas = st.diasDados - f.dias;
  const sobra = faltasPermitidas - faltas;
  const estado = sobra < 0 ? 'bad' : sobra <= 2 ? 'warn' : 'ok';
  return {pct, faltas, sobra, st:estado, ok: sobra >= 0, txt: sobra < 0 ? 'passou do limite de faltas: precisa repor' : sobra === 0 ? 'não pode mais faltar' : `pode faltar mais ${sobra} ${sobra===1?'dia':'dias'} no curso`};
}
function contasDoMes(S, mes){
  return (S.contas || CONTAS_FIXAS).map(c => ({...c, pago: S.lanc.find(l => l.conta === c.id && mesDe(l.d) === mes)}));
}
