/* =====================================================
   WHATSAPP — as conversas do número de atendimento da Perazzo Paris.
   O nome da empresa vem do config.js (APP_CONFIG.curto) e o nome de quem responde 24 h, de APP_CONFIG.robo.

   O Assistente responde 24 h num número que só existe na API da Meta: ninguém abre esse WhatsApp
   num celular. Esta tela é onde a equipe VÊ cada conversa com os agentes de viagem, a ficha do lead
   e RESPONDE pelo mesmo número. Quem responde aqui assume a conversa: o Assistente fica quieto nela
   até alguém tocar em "Devolver ao Assistente" (ou sozinho, depois do prazo do cofre).

   De onde vem cada coisa (a sala do Supabase, só quem está na lista lê — RLS):
     itens · whats_conversas   uma linha por número (o cofre grava a cada mensagem)
     itens · whats_msgs        uma linha por mensagem (agente, Assistente, equipe)
     pedidos                   o lead que o Assistente anotou (os Leads B2B)
   Para responder e para assumir/devolver: rota whats-enviar do cofre, com o login da pessoa
   (o cofre confere que ela está na lista da sala).

   Sem banco (demonstração), a tela mostra conversas inventadas com agências inventadas.
   ===================================================== */
'use strict';

const WZ = { lista: [], msgs: [], pedidos: [], leads: new Set(), erro: '', carregou: false, buscando: false, filtro: 'todas', timer: null, dona: null, papel: '', gere: false, enviando: false, ultimaRota: null };
const WZ_REAL = () => typeof temNuvem === 'function' && temNuvem() && typeof SUPA_SALA !== 'undefined' && !!SUPA_SALA;
const WZ_LOGADO = () => typeof isLoggedIn === 'function' && isLoggedIn();
const WZ_COFRE = () => String(SUPA_URL).replace(/\/+$/, '') + '/functions/v1/cofre';
/* o calor do lead: o Assistente diz ao anotar e a equipe pode trocar. Ficha antiga sem calor:
   cotação enviada ou data = quente; perdido = frio; o resto morno. */
const WZ_TEMPS = [['quente', 'Quente'], ['morno', 'Morno'], ['frio', 'Frio']];
function tempDe(p) {
  if (p && ['quente', 'morno', 'frio'].includes(p.temperatura)) return p.temperatura;
  const q = p && p.extra && (p.extra.Quando || p.extra.quando);
  return p && (p.status === 'visita marcada' || p.status === 'proposta' || q) ? 'quente' : (p && p.status === 'perdido' ? 'frio' : 'morno');
}
const tempNome = t => (WZ_TEMPS.find(x => x[0] === t) || [, ''])[1];
function tempTag(p) { const t = tempDe(p); return `<span class="temp t-${t}">${tempNome(t)}</span>`; }
function tempSelect(p, act) {
  const t = tempDe(p);
  return `<select class="inp wz-st temp-sel t-${t}" data-act="${act}" data-id="${esc(p.id)}" aria-label="Calor do lead">${WZ_TEMPS.map(([v, l]) => `<option value="${v}" ${t === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
}
/* AS ETAPAS DO LEAD B2B (30/11/2026): Novo → Em contato → Cotação enviada → Fechado → Perdido.
   Os valores gravados no banco são os de sempre da tabela pedidos (o cofre grava 'novo'; os relatórios
   contam 'atendido' como fechado), só o nome na tela mudou. 'visita marcada', do app da Milla, aparece
   como Em contato (ldEtapa, no app.js) e não é mais oferecido. */
const WZ_STATUS = [['novo', 'Novo'], ['em atendimento', 'Em contato'], ['proposta', 'Cotação enviada'], ['atendido', 'Fechado'], ['perdido', 'Perdido']];
const WZ_DIA = 86400000;
const WZ_MARCA = (typeof APP_CONFIG !== 'undefined' && (APP_CONFIG.curto || APP_CONFIG.nome)) || 'Perazzo';
const WZ_ROBO = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.robo) || 'Assistente';

/* ---------- formatos ---------- */
function wzNum(n) {
  const d = String(n || '').replace(/\D/g, '');
  const m = d.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : (d ? '+' + d : '');
}
function wzQuando(iso) {
  if (!iso) return '';
  const d = new Date(iso), hoje = new Date();
  if (d.toDateString() === hoje.toDateString()) return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === new Date(hoje.getTime() - WZ_DIA).toDateString()) return 'ontem';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}
const wzHora = iso => iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
const wzPausado = c => !!(c && c.robo === 'pausado' && c.pausadoAte && Date.parse(c.pausadoAte) > Date.now());
const wzNome = c => (c && (c.nome || wzNum(c.numero))) || '';
/* texto da conversa com o link clicável (só http(s)) */
const wzTexto = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');

/* ---------- dados de exemplo (sem banco) ----------
   30/11/2026: a demonstração da Perazzo. As agências, os agentes, os números e as conversas são
   INVENTADOS (nenhum dado de cliente). A equipe é a de verdade (Rodrigo, dono; Igor, comercial), com
   números de mentira. Os números dos agentes são de mentira (55119000001…) e nada sai daqui. */
const DEMO_EQUIPE = [
  { nome: 'Rodrigo', numero: '33600000011' },
  { nome: 'Igor', numero: '33600000012' },
];
/* o Resumo Perazzo do exemplo, no mesmo formato do chat do site (resumoTexto do cofre) */
const wzResumoDemo = (r) => `Demanda: ${r.demanda}\nRecomendação: ${r.recomendacao}\nServiços Perazzo:\n${r.servicos.map(x => '• ' + x).join('\n')}\nComo vender ao seu cliente:\n${r.argumentos.map(x => '• ' + x).join('\n')}\nA confirmar:\n${r.confirmar.map(x => '• ' + x).join('\n')}\nPróximo passo: ${r.proximo}`;
function wzDemo() {
  const h = (min) => new Date(Date.now() - min * 60000).toISOString();
  const em = (min) => new Date(Date.now() + min * 60000).toISOString();
  const T = { fe: '5511900000101', ma: '5521900000102', ju: '5531900000103', ri: '5541900000104', ca: '5511900000105', pa: '5551900000106' };
  const conv = [
    { numero: T.fe, nome: 'Fernanda Lima', ultima: 'Perfeito! Anotei a lua de mel. O Igor manda a cotação por aqui ainda hoje.', ultimaEm: h(6), ultimaDir: 'robo', clienteEm: h(8), naoLidas: 2, robo: 'ligado' },
    { numero: T.ma, nome: 'Marcos Teixeira', ultima: 'Marcos, aqui é o Igor. Mandei a cotação da Champagne para o grupo de 12 no seu e-mail. Qualquer ajuste, me fala.', ultimaEm: h(52), ultimaDir: 'equipe', clienteEm: h(80), naoLidas: 0, robo: 'pausado', pausadoAte: em(20 * 60), com: 'Igor' },
    { numero: T.ju, nome: 'Juliana Prado', ultima: 'Anotei tudo, Juliana. A equipe monta o roteiro de Versalhes e Giverny com o motorista à disposição e te responde por aqui.', ultimaEm: h(190), ultimaDir: 'robo', clienteEm: h(192), naoLidas: 1, robo: 'ligado' },
    { numero: T.ri, nome: 'Ricardo Alves', ultima: 'Combinado, Ricardo! Paris by Night de 3 h, dia 22, saindo do hotel às 20h30.', ultimaEm: h(300), ultimaDir: 'equipe', clienteEm: h(320), naoLidas: 0, robo: 'pausado', pausadoAte: em(10 * 60), com: 'Rodrigo' },
    { numero: T.ca, nome: 'Carolina Mendes', ultima: 'Fechado! Meet & Greet e Sky Concierge confirmados para o seu executivo.', ultimaEm: h(1460), ultimaDir: 'equipe', clienteEm: h(1500), naoLidas: 0, robo: 'ligado' },
    { numero: T.pa, nome: 'Patrícia Souza', ultima: 'Hotel a Perazzo não vende, mas cuidamos do traslado e dos passeios. Quer que eu anote o traslado do aeroporto?', ultimaEm: h(2890), ultimaDir: 'robo', clienteEm: h(2891), naoLidas: 0, robo: 'ligado' },
  ];
  const m = (numero, dir, texto, min, extra) => Object.assign({ numero, dir, texto, quando: h(min) }, extra || {});
  const msgs = [
    m(T.fe, 'cliente', 'Oi! Sou a Fernanda, da Rota Azul Viagens. Tenho um casal em lua de mel chegando no CDG dia 14/02 às 7h10. Precisam de traslado até o hotel, no 8º, e de um city tour de 4 h no dia seguinte.', 12),
    m(T.fe, 'robo', 'Bom dia, Fernanda! Anotei: traslado privativo do CDG até o hotel no 8º no dia 14/02, chegada às 7h10, e city tour privativo de 4 h no dia 15/02. Quantas malas eles levam?', 11),
    m(T.fe, 'cliente', 'Duas grandes e duas de mão. Se tiver algum mimo de lua de mel, melhor ainda.', 8),
    m(T.fe, 'robo', 'Perfeito! Anotei a lua de mel. O Igor manda a cotação por aqui ainda hoje.', 6),
    m(T.ma, 'cliente', 'Boa tarde. Marcos, da Bússola Viagens. Grupo de 12 pessoas quer um dia em Champagne, com degustação. Vocês fazem com van?', 82),
    m(T.ma, 'robo', 'Boa tarde, Marcos! Fazemos sim: passeio privativo a Champagne, por Reims e Épernay. Para 12 pessoas, a equipe confirma o veículo. Qual é a data e de onde eles saem?', 81),
    m(T.ma, 'cliente', 'Dia 9 de maio, saindo de um hotel perto da Ópera.', 80),
    m(T.ma, 'robo', 'Anotei: 9 de maio, saída perto da Ópera, 12 pessoas. A equipe prepara a cotação e fala com você por aqui.', 79),
    m(T.ma, 'equipe', 'Marcos, aqui é o Igor. Mandei a cotação da Champagne para o grupo de 12 no seu e-mail. Qualquer ajuste, me fala.', 52, { por: 'igor@exemplo.com' }),
    m(T.ju, 'cliente', 'Olá! Família de 5 em junho, 2 crianças. Querem Versalhes num dia e Giverny no outro, com o mesmo motorista.', 195),
    m(T.ju, 'robo', 'Olá, Juliana! Para dois dias assim, o melhor é o motorista à disposição: 8 h por dia, com o mesmo motorista. Vocês precisam de cadeirinha para as crianças? Qual a idade delas?', 194),
    m(T.ju, 'cliente', '7 e 10 anos. Juliana, da Mirante Turismo.', 192),
    m(T.ju, 'robo', 'Anotei tudo, Juliana. A equipe monta o roteiro de Versalhes e Giverny com o motorista à disposição e te responde por aqui.', 190),
    m(T.ri, 'cliente', 'Oi, aqui é o Ricardo, da Ápice Travel. Paris by Night para 4 pessoas, quanto fica?', 322),
    m(T.ri, 'robo', 'Oi, Ricardo! O Paris by Night sai em 3 ou 5 horas, com motorista privativo. O valor é sob consulta: me diz a data e o hotel que a equipe manda a cotação.', 321),
    m(T.ri, 'cliente', 'Dia 22, hotel em Saint-Germain. 3 horas está ótimo.', 320),
    m(T.ri, 'equipe', 'Combinado, Ricardo! Paris by Night de 3 h, dia 22, saindo do hotel às 20h30.', 300, { por: 'rodrigo@exemplo.com' }),
    m(T.ca, 'cliente', 'Carolina, da Nobre Roteiros. Executivo chegando em Le Bourget, quer Meet & Greet e o Voe Leve.', 1505),
    m(T.ca, 'robo', 'Olá, Carolina! Anotei: Meet & Greet em Le Bourget e o Sky Concierge (Voe Leve). A equipe confirma com você por aqui.', 1504),
    m(T.ca, 'equipe', 'Fechado! Meet & Greet e Sky Concierge confirmados para o seu executivo.', 1460, { por: 'rodrigo@exemplo.com' }),
    m(T.pa, 'cliente', 'Vocês conseguem um hotel bom no Marais para 4 noites?', 2895),
    m(T.pa, 'robo', 'Hotel a Perazzo não vende, mas cuidamos do traslado e dos passeios. Quer que eu anote o traslado do aeroporto?', 2890),
  ];
  const RES_FE = wzResumoDemo({ demanda: 'Casal em lua de mel, chegada no CDG em 14/02 às 7h10; traslado até o hotel no 8º e city tour de 4 h em 15/02.',
    recomendacao: 'Traslado privativo com Meet & Greet e city tour de 4 h; sugerir um toque de lua de mel pelo Concierge Plus.',
    servicos: ['Traslado privativo CDG → hotel', 'Meet & Greet no aeroporto', 'City tour privativo de 4 h', 'Concierge Plus'],
    argumentos: ['Motorista esperando no desembarque, sem fila de táxi depois de um voo noturno', 'O mesmo cuidado do traslado no city tour do dia seguinte'],
    confirmar: ['Nome do hotel', 'Número do voo'], proximo: 'Igor envia a cotação hoje.' });
  const RES_SITE1 = wzResumoDemo({ demanda: 'Grupo de 8 executivos, 3 dias em Paris em março: traslados de Orly e motorista à disposição nos dias de reunião.',
    recomendacao: 'Dois carros com motorista à disposição (8 h) nos dias de reunião e traslados de chegada e saída por Orly.',
    servicos: ['Traslado privativo Orly → hotel', 'Motorista à disposição (8 h)', 'Paris by Night (3 h)'],
    argumentos: ['Um contato só para o grupo inteiro, em português', 'Motorista que espera entre uma reunião e outra'],
    confirmar: ['Datas exatas', 'Quantas malas por pessoa'], proximo: 'Responder o agente com a cotação dos dois carros.' });
  const RES_SITE2 = wzResumoDemo({ demanda: 'Pedido de casamento na Torre Eiffel; o casal quer chegar de carro e depois jantar.',
    recomendacao: 'Concierge Plus para o pedido e motorista à disposição de 4 h para a noite.',
    servicos: ['Concierge Plus', 'Motorista à disposição (4 h)'],
    argumentos: ['A Perazzo cuida dos detalhes em Paris; o agente só confirma a data', 'Experiência feita sob medida, sem roteiro de grupo'],
    confirmar: ['Data', 'Restaurante preferido'], proximo: 'Rodrigo liga para o agente.' });
  const conversaSite1 = 'Agente: Boa tarde! Tenho um grupo de 8 executivos que vai a Paris em março, 3 dias.\nAssistente: Boa tarde! A Perazzo cuida dos traslados e de motorista à disposição para grupos assim. Eles chegam por qual aeroporto?\nAgente: Orly. Nos dias de reunião precisam de carro o dia todo.\nAssistente: Para isso, o melhor é o motorista à disposição, de 8 h. Para 8 pessoas, a equipe confirma os carros. Quer que eu prepare o resumo para a equipe?\nAgente: Quero, e se der uma noite livre, um Paris by Night.';
  const conversaSite2 = 'Agente: Oi! Meu cliente quer pedir a namorada em casamento na Torre Eiffel. Vocês ajudam?\nAssistente: Ajudamos! O Concierge Plus da Perazzo cuida dos detalhes, e o motorista leva o casal. Já tem a data?\nAgente: Ainda não, deve ser em setembro. Depois querem jantar.\nAssistente: Anotei: pedido de casamento em setembro, carro para a noite e jantar. A equipe fala com você para acertar os detalhes.';
  const ped = [
    { id: 'demo-p1', temperatura: 'quente', telefone: T.fe, nome: 'Fernanda Lima', email: 'fernanda@exemplo.com', rotulo: 'Lead B2B do WhatsApp', status: 'novo', origem: 'robo-whatsapp', criadoEm: h(6),
      mensagem: 'Fernanda (Rota Azul Viagens) quer traslado do CDG em 14/02 às 7h10 e city tour de 4 h em 15/02 para um casal em lua de mel.',
      extra: { 'Agência': 'Rota Azul Viagens', Etiquetas: 'transfer, passeio, ocasiao especial', Oportunidade: 'lua de mel: casal chega em 14/02', Resumo: RES_FE },
      equipe: { modo: 'rodizio', vez: 'Igor', passouDe: [], avisados: ['Igor'], falhou: [], em: h(6), prazo: em(4) } },
    { id: 'demo-p2', temperatura: 'quente', telefone: '5511900000201', nome: 'Beatriz Cardoso', email: 'beatriz@exemplo.com', rotulo: 'Lead B2B do site', tipo: 'contato', status: 'novo', origem: 'site', criadoEm: h(35),
      mensagem: conversaSite1, extra: { 'Agência': 'Horizonte Corporativo', Instagram: '@horizonte.corp.exemplo', Etiquetas: 'transfer, grupo, cidade', Oportunidade: 'grupo: 8 executivos em março', Resumo: RES_SITE1 } },
    { id: 'demo-p3', temperatura: 'quente', telefone: T.ma, nome: 'Marcos Teixeira', email: 'marcos@exemplo.com', rotulo: 'Lead B2B do WhatsApp', status: 'proposta', origem: 'robo-whatsapp', criadoEm: h(79), statusEm: h(52),
      mensagem: 'Marcos (Bússola Viagens): grupo de 12 em Champagne no dia 9 de maio, saindo perto da Ópera.',
      extra: { 'Agência': 'Bússola Viagens', Etiquetas: 'passeio, grupo', Oportunidade: 'grupo: 12 pessoas em Champagne' },
      equipe: { modo: 'rodizio', avisados: ['Igor'], falhou: [], em: h(79), resposta: { acao: 'assumido', por: 'Igor', em: h(70), clienteAvisado: true } } },
    { id: 'demo-p4', temperatura: 'morno', telefone: T.ju, nome: 'Juliana Prado', rotulo: 'Lead B2B do WhatsApp', status: 'novo', origem: 'robo-whatsapp', criadoEm: h(190),
      mensagem: 'Juliana (Mirante Turismo): família de 5 em junho, Versalhes e Giverny com motorista à disposição; crianças de 7 e 10 anos.',
      extra: { 'Agência': 'Mirante Turismo', Etiquetas: 'passeio, familia' },
      equipe: { modo: 'rodizio', vez: 'Rodrigo', avisados: ['Igor', 'Rodrigo'], passouDe: ['Igor'], falhou: [], em: h(190), prazo: h(170) } },
    { id: 'demo-p5', temperatura: 'quente', telefone: '5521900000202', nome: 'Henrique Bastos', email: 'henrique@exemplo.com', rotulo: 'Lead B2B do site', tipo: 'contato', status: 'em atendimento', origem: 'site', criadoEm: h(260), statusEm: h(200),
      mensagem: conversaSite2, extra: { 'Agência': 'Ateliê de Viagens', Etiquetas: 'ocasiao especial, luxo', Oportunidade: 'pedido de casamento: Torre Eiffel, setembro', Resumo: RES_SITE2 } },
    { id: 'demo-p6', temperatura: 'quente', telefone: T.ri, nome: 'Ricardo Alves', rotulo: 'Lead B2B do Instagram', status: 'em atendimento', origem: 'robo-instagram', criadoEm: h(321), statusEm: h(300),
      mensagem: 'Ricardo (Ápice Travel): Paris by Night de 3 h para 4 pessoas no dia 22, hotel em Saint-Germain.',
      extra: { 'Agência': 'Ápice Travel', Instagram: '@apice.exemplo', Etiquetas: 'passeio' },
      equipe: { modo: 'rodizio', avisados: ['Rodrigo'], falhou: [], em: h(321), resposta: { acao: 'assumido', por: 'Rodrigo', em: h(310), clienteAvisado: true } } },
    { id: 'demo-p7', temperatura: 'quente', telefone: T.ca, nome: 'Carolina Mendes', email: 'carolina@exemplo.com', rotulo: 'Lead B2B do WhatsApp', status: 'atendido', origem: 'robo-whatsapp', criadoEm: h(1504), statusEm: h(1460),
      mensagem: 'Carolina (Nobre Roteiros): Meet & Greet em Le Bourget e Sky Concierge para um executivo.',
      extra: { 'Agência': 'Nobre Roteiros', Etiquetas: 'transfer, luxo' },
      equipe: { modo: 'rodizio', avisados: ['Rodrigo'], falhou: [], em: h(1504), resposta: { acao: 'confirmado', por: 'Rodrigo', em: h(1490), clienteAvisado: true } } },
  ];
  const todos = ped.concat(wzDemoHistorico()).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
  return { conv, msgs, ped: todos };
}
/* seis meses de leads de exemplo para os relatórios: sempre os mesmos (sorteio com semente),
   contados a partir de hoje. Sem telefone: são só números, não há conversa por trás. */
function wzDemoHistorico() {
  let s = 20261130;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const um = l => l[Math.floor(rnd() * l.length)];
  const NOMES = ['Ana Paula', 'Bruno', 'Camila', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João Pedro', 'Karina', 'Lucas', 'Mariana', 'Natália', 'Otávio', 'Priscila', 'Renato', 'Sabrina', 'Thiago', 'Vanessa', 'William', 'Aline', 'Caio', 'Débora', 'Everton', 'Fabiana', 'Gustavo', 'Helena', 'Jéssica', 'Leandro', 'Michele', 'Paulo', 'Raquel', 'Sérgio', 'Tatiane', 'Vitor', 'Yasmin', 'Luana'];
  /* agências inventadas; as que mais mandam aparecem mais vezes */
  const AGENCIAS = ['Rota Azul Viagens', 'Rota Azul Viagens', 'Bússola Viagens', 'Bússola Viagens', 'Mirante Turismo', 'Ápice Travel', 'Nobre Roteiros', 'Nobre Roteiros', 'Ateliê de Viagens', 'Horizonte Corporativo', 'Trilha Alta Turismo', 'Viagem Inteira', 'Casa Norte Viagens', 'Estação Sul Turismo'];
  /* o que pedem: os grupos da Gestão (servicos.js, SV_GRUPOS) */
  const PEDE = {
    transfer: { etq: ['transfer', 'transfer, luxo', 'transfer, familia', 'transfer, grupo'], frase: ['traslado do CDG', 'traslado de Orly', 'traslado da estação para o hotel', 'motorista à disposição de 6 h', 'Meet & Greet em Le Bourget', 'traslado para a Disney'] },
    paris: { etq: ['passeio', 'passeio, familia', 'passeio, primeira viagem'], frase: ['city tour de 4 h', 'city tour de 8 h', 'Paris by Night de 3 h', 'Paris by Night de 5 h'] },
    fora: { etq: ['passeio', 'passeio, grupo', 'passeio, luxo'], frase: ['Versalhes', 'Giverny', 'Champagne (Reims e Épernay)', 'Normandia', 'Vale do Loire', 'Monte Saint-Michel', 'castelos perto de Paris'] },
    concierge: { etq: ['ocasiao especial', 'ocasiao especial, luxo', 'evento', 'restaurante'], frase: ['Concierge Plus para aniversário', 'Concierge Plus para lua de mel', 'jantar especial com motorista', 'evento privado'] },
  };
  /* leads por mês, do mais antigo ao atual (o atual vale até hoje): a alta temporada da Europa puxa no meio do ano */
  const POR_MES = { transfer: [9, 10, 11, 12, 14, 16], paris: [4, 4, 5, 6, 7, 8], fora: [5, 5, 6, 7, 8, 9], concierge: [1, 2, 2, 2, 3, 4] };
  const FECHA = { transfer: .42, paris: .34, fora: .28, concierge: .3 };
  const QUEM = { transfer: [['Igor', .7], ['Rodrigo', 1]], paris: [['Igor', .65], ['Rodrigo', 1]], fora: [['Igor', .5], ['Rodrigo', 1]], concierge: [['Rodrigo', .75], ['Igor', 1]] };
  const ROT = { transfer: 'Lead B2B', paris: 'Lead B2B', fora: 'Lead B2B', concierge: 'Lead B2B' };
  const agora = Date.now(), hoje = new Date(), DIA = 86400000, saida = [];
  /* cada pessoa tem um jeito (Gestão · Desempenho da equipe): o Igor responde rápido; o Rodrigo demora mais e fecha bem */
  const PERFIL = { Igor: { vel: .6, fecha: 1.05, falta: .06, para: .2 }, Rodrigo: { vel: 1.6, fecha: 1.2, falta: .1, para: .35 } };
  const OUTRO = { Igor: 'Rodrigo', Rodrigo: 'Igor' };
  /* quando os agentes escrevem (hora do Brasil vista de Paris): mais de tarde e à noite, quase nada de madrugada */
  const HORA = [.4, .2, .1, .1, .1, .2, .4, .8, 1.4, 2, 2.6, 3, 3.2, 3.6, 4, 4.2, 4.4, 4.2, 4, 3.6, 3.2, 2.6, 1.6, .8];
  const HORA_SOMA = HORA.reduce((a, b) => a + b, 0);
  const SEMANA = [.5, 1.3, 1.4, 1.4, 1.35, 1.2, .6];   /* domingo a sábado: agências trabalham na semana */
  const umaHora = () => { let r = rnd() * HORA_SOMA; for (let h = 0; h < 24; h++) { r -= HORA[h]; if (r <= 0) return h; } return 15; };
  const quando = (ini, fim) => {
    for (let t = 0; t < 30; t++) {
      const d = new Date(ini + rnd() * Math.max(0, fim - ini)); d.setHours(umaHora(), Math.floor(rnd() * 60), 0, 0);
      if (d.getTime() >= ini && d.getTime() <= fim && rnd() * 1.4 <= SEMANA[d.getDay()]) return d.getTime();
    }
    return ini + rnd() * Math.max(0, fim - ini);
  };
  let n = 0;
  for (let i = 0; i < 6; i++) {
    const ini = new Date(hoje.getFullYear(), hoje.getMonth() - (5 - i), 1).getTime();
    const fim = Math.min(new Date(hoje.getFullYear(), hoje.getMonth() - (5 - i) + 1, 1).getTime(), agora - 3 * 3600000);
    const fracao = i === 5 ? (fim - ini) / (new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1).getTime() - ini) : 1;
    for (const prod of Object.keys(POR_MES)) {
      const qtd = Math.round(POR_MES[prod][i] * fracao);
      for (let k = 0; k < qtd; k++) {
        const criado = quando(ini, fim), idade = (agora - criado) / DIA;
        const q = rnd(); const por = QUEM[prod].find(([, lim]) => q <= lim)[0], pf_ = PERFIL[por];
        const perdeu = rnd() < PERFIL[OUTRO[por]].falta ? OUTRO[por] : '';
        const esgotou = idade < 12 && rnd() < .03;
        const novinho = !esgotou && idade < 1.3 && rnd() < .55;
        const r = rnd(), pf = FECHA[prod] * pf_.fecha * (idade > 25 ? 1 : .5);
        const status = esgotou || novinho ? 'novo' : r < pf ? 'atendido' : (idade > 25 ? 'perdido' : idade > 6 ? um(['proposta', 'em atendimento', 'perdido', 'perdido']) : um(['em atendimento', 'proposta', 'proposta']));
        const decidido = status === 'atendido' || status === 'perdido';
        const mexeu = decidido ? criado + (1 + rnd() * 11) * DIA
          : status === 'novo' ? 0 : (rnd() < pf_.para ? criado + rnd() * Math.min(idade, 2) * DIA : agora - rnd() * Math.min(idade, 5) * DIA);
        const statusEm = mexeu ? new Date(Math.min(agora - 3600000, Math.max(criado + 600000, mexeu))).toISOString() : '';
        const respMin = (3 + rnd() * rnd() * 30) * (2.6 - i * .4) * pf_.vel;   /* a equipe fica mais rápida mês a mês */
        const nome = um(NOMES), ag = um(AGENCIAS), pede = um(PEDE[prod].frase);
        const canal = rnd(), origem = canal < .42 ? 'site' : canal < .8 ? 'robo-whatsapp' : 'robo-instagram';
        const em = new Date(criado).toISOString();
        const equipe = { modo: 'rodizio', falhou: [], em };
        if (esgotou) Object.assign(equipe, { avisados: [por, OUTRO[por]], passouDe: [por, OUTRO[por]], esgotou: true });
        else if (novinho && rnd() < .5) Object.assign(equipe, { avisados: [por], vez: por });
        else Object.assign(equipe, { avisados: perdeu ? [perdeu, por] : [por], ...(perdeu ? { passouDe: [perdeu] } : {}),
          resposta: { acao: um(['confirmado', 'confirmado', 'assumido', 'assumido', 'outro']), por, em: new Date(criado + respMin * 60000).toISOString(), clienteAvisado: true } });
        saida.push({
          id: 'demo-h' + (++n), nome, telefone: '', rotulo: ROT[prod] + (origem === 'site' ? ' do site' : origem === 'robo-instagram' ? ' do Instagram' : ' do WhatsApp'), status, statusEm: statusEm || undefined,
          temperatura: status === 'atendido' ? 'quente' : status === 'perdido' ? 'frio' : um(['quente', 'morno', 'morno', 'frio']),
          mensagem: nome + ' (' + ag + ') pediu ' + pede + '.',
          extra: { 'Agência': ag, Etiquetas: um(PEDE[prod].etq) }, criadoEm: em, origem, equipe,
        });
      }
    }
  }
  return saida;
}
let WZ_EXEMPLO = null;

/* ---------- banco ---------- */
async function wzLer(path) {
  const r = await supaFetch(path);
  if (r.status === 401) throw new Error('sessao');
  if (!r.ok) throw new Error('banco ' + r.status);
  return r.json();
}
async function wzCarregar(numero) {
  if (!WZ_REAL()) {
    WZ_EXEMPLO = WZ_EXEMPLO || wzDemo();
    WZ.lista = WZ_EXEMPLO.conv.slice().sort((a, b) => (b.voce ? 1 : 0) - (a.voce ? 1 : 0) || b.ultimaEm.localeCompare(a.ultimaEm));   /* teste ao vivo: a conversa de quem testa no topo */
    WZ.msgs = numero ? WZ_EXEMPLO.msgs.filter(m => m.numero === numero) : [];
    WZ.pedidos = numero ? WZ_EXEMPLO.ped.filter(p => p.telefone === numero) : [];
    WZ.leads = new Set(WZ_EXEMPLO.ped.filter(p => !['atendido', 'perdido'].includes(p.status)).map(p => p.telefone));
    WZ.carregou = true; return;
  }
  if (!WZ_LOGADO() || WZ.buscando) return;
  WZ.buscando = true;
  try {
    if (typeof authEnsure === 'function') await authEnsure();
    if (WZ.dona === null) {
      const c = await wzLer('app_config?id=eq.1&select=owner_uid').catch(() => []);
      WZ.dona = !!(c[0] && authUser() && c[0].owner_uid === authUser().id);
    }
    const [l, ab] = await Promise.all([
      wzLer('itens?colecao=eq.whats_conversas&apagado=eq.false&select=id,dados&order=atualizado_em.desc&limit=300'),
      /* quem tem lead em aberto (a etiqueta "lead" na lista) */
      wzLer('pedidos?select=tel:data->>telefone,st:data->>status&order=created_at.desc&limit=500').catch(() => []),
    ]);
    WZ.leads = new Set(ab.filter(x => x.tel && !['atendido', 'perdido'].includes(x.st)).map(x => x.tel));
    WZ.lista = l.map(x => Object.assign({ numero: x.id }, x.dados || {})).sort((a, b) => String(b.ultimaEm || '').localeCompare(String(a.ultimaEm || '')));
    if (numero) {
      const n = encodeURIComponent(numero);
      const [ms, ps] = await Promise.all([
        wzLer(`itens?colecao=eq.whats_msgs&apagado=eq.false&dados->>numero=eq.${n}&select=id,dados&order=atualizado_em.asc&limit=600`),
        wzLer(`pedidos?data->>telefone=eq.${n}&select=id,data,created_at&order=created_at.desc&limit=30`),
      ]);
      WZ.msgs = ms.map(x => x.dados || {}).sort((a, b) => String(a.quando || '').localeCompare(String(b.quando || '')));
      WZ.pedidos = ps.map(x => Object.assign({}, x.data || {}, { id: x.id }));
    } else { WZ.msgs = []; WZ.pedidos = []; }
    WZ.erro = ''; WZ.carregou = true;
  } catch (e) {
    WZ.erro = String(e.message) === 'sessao' ? 'sessao' : 'Não consegui ler as conversas agora. Tento de novo sozinho em alguns segundos.';
    if (WZ.erro === 'sessao' && typeof authSave === 'function') authSave(null);
  } finally { WZ.buscando = false; }
}
/* abriu a conversa: zera o "não lidas" (a dona escreve na própria sala) */
async function wzMarcarLida(c) {
  if (!c || !c.naoLidas) return;
  c.naoLidas = 0;
  if (!WZ_REAL()) return;
  const dados = Object.assign({}, c); delete dados.id;
  try { await supaFetch('itens?on_conflict=colecao,id', { method: 'POST', body: JSON.stringify({ colecao: 'whats_conversas', id: c.numero, dados, apagado: false }), headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }); } catch (e) {}
}
async function wzCofre(corpo) {
  if (!WZ_REAL()) return { ok: true, demo: true };
  if (typeof authEnsure === 'function') await authEnsure();
  const r = await fetch(WZ_COFRE() + '/whats-enviar', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + authToken() },
    body: JSON.stringify(Object.assign({ sala: SUPA_SALA, por: (typeof authEmail === 'function' && authEmail()) || '' }, corpo)) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok && !j.erro) j.erro = 'O envio falhou (' + r.status + ').';
  return j;
}

/* ---------- telas ---------- */
function wzItem(c, aberto) {
  const quem = c.ultimaDir === 'robo' ? WZ_ROBO + ': ' : c.ultimaDir === 'equipe' ? 'Equipe: ' : '';
  const temLead = WZ.leads.has(c.numero);
  return `<button type="button" class="wz-item ${aberto ? 'on' : ''} ${c.naoLidas ? 'nova' : ''} ${c.voce ? 'voce' : ''}" data-act="wz-abrir" data-n="${esc(c.numero)}">
    ${av(wzNome(c) || '?')}
    <span class="wz-meio"><span class="wz-l1"><b>${esc(wzNome(c))}</b><span class="sm">${esc(wzQuando(c.ultimaEm))}</span></span>
      <span class="wz-l2"><span class="wz-ult">${esc(quem + (c.ultima || ''))}</span>${c.naoLidas ? `<span class="wz-n" aria-label="${c.naoLidas} não lidas">${c.naoLidas}</span>` : ''}</span>
      <span class="wz-l3">${wzPausado(c) ? tag('gold', c.com ? c.com + ' atendendo' : 'equipe atendendo') : tag('ok', WZ_ROBO + ' atendendo')}${temLead ? ' ' + tag('warn', 'lead') : ''}</span></span>
  </button>`;
}
function wzListaHtml(aberto) {
  const f = WZ.filtro;
  const l = WZ.lista.filter(c => f === 'todas' || (f === 'naolidas' && c.naoLidas) || (f === 'equipe' && wzPausado(c)) || (f === 'robo' && !wzPausado(c)));
  if (!WZ.carregou) return '<div class="sm wz-vazio">Carregando as conversas…</div>';
  if (!l.length) return `<div class="sm wz-vazio">${WZ.lista.length ? 'Nenhuma conversa neste filtro.' : 'Nenhuma conversa ainda. Quando alguém escrever para o número da ' + esc(WZ_MARCA) + ', aparece aqui na hora.'}</div>`;
  return l.map(c => wzItem(c, c.numero === aberto)).join('');
}
/* a ficha do lead dentro da conversa: agência, contatos, etiquetas, a etapa e o calor, e o Resumo Perazzo */
function wzLeadHtml(p) {
  const ag = typeof ldAgencia === 'function' ? ldAgencia(p) : '', res = typeof ldResumo === 'function' ? ldResumo(p) : '';
  const op = typeof ldEx === 'function' ? ldEx(p, 'Oportunidade', 'oportunidade') : '';
  const extras = Object.entries(p.extra || {}).filter(([k, v]) => v && typeof v !== 'object' && !/^(agência|agencia|etiquetas|resumo|oportunidade|conversa)$/i.test(k));
  return `<div class="wz-lead"><div class="wz-lead-cab"><b>${esc(p.rotulo || 'Lead B2B')}</b>${typeof ldOrigemTag === 'function' ? ldOrigemTag(p) : ''}</div>
    <span class="wz-lead-sel"><label class="sm">Etapa <select class="inp wz-st" data-act="wz-status" data-id="${esc(p.id)}" aria-label="Etapa do lead">${WZ_STATUS.map(([v, l]) => `<option value="${v}" ${(typeof ldEtapa === 'function' ? ldEtapa(p) : p.status) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="sm">Calor ${tempSelect(p, 'wz-temp')}</label></span>
    ${ag ? `<div class="wz-kv"><span class="sm">Agência</span><span>${esc(ag)}</span></div>` : ''}
    ${p.email ? `<div class="wz-kv"><span class="sm">E-mail</span><span><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></span></div>` : ''}
    ${extras.map(([k, v]) => `<div class="wz-kv"><span class="sm">${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}
    ${typeof ldEtiquetasHtml === 'function' && (ldEtiquetasHtml(p) || op) ? `<div class="wz-kv"><span class="sm">Etiquetas</span><span class="ld-etq">${ldEtiquetasHtml(p)}${op ? `<span class="oport">${esc(op)}</span>` : ''}</span></div>` : ''}
    ${res ? `<details class="ld-det ld-resumo"><summary><span class="ld-det-t">Resumo Perazzo</span></summary><div class="ld-resumo-tx">${typeof ldResumoHtml === 'function' ? ldResumoHtml(res) : esc(res)}</div></details>` : (p.mensagem ? `<div class="wz-kv"><span class="sm">Resumo</span><span>${esc(p.mensagem)}</span></div>` : '')}
  </div>`;
}
function wzMsgsHtml() {
  if (!WZ.msgs.length) return '<div class="sm wz-vazio">Sem mensagens guardadas nesta conversa.</div>';
  let dia = '';
  return WZ.msgs.map(m => {
    const d = m.quando ? new Date(m.quando).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) : '';
    const sep = d && d !== dia ? `<div class="wz-dia">${esc(d)}</div>` : ''; dia = d || dia;
    const quem = m.dir === 'robo' ? WZ_ROBO : m.dir === 'equipe' ? (String(m.por || 'Equipe').split('@')[0] || 'Equipe') : '';
    return `${sep}<div class="wz-bal wz-${esc(m.dir)}">${quem ? `<span class="wz-quem">${esc(quem)}${m.como === 'modelo' ? ' · mensagem modelo' : ''}</span>` : ''}<span>${wzTexto(m.texto)}</span><i>${esc(wzHora(m.quando))}</i></div>`;
  }).join('');
}
/* QUIETO ATÉ DEVOLVER: quando alguém da equipe assume, o Assistente fica quieto na conversa. A pausa pode durar
   dias (catalogo.equipe_quieta_dias no cofre) e diz com quem está. */
function wzQuieta(c) {
  const ate = new Date(c.pausadoAte), longe = ate - Date.now() > 2 * WZ_DIA;
  const quando = longe ? ate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ate.toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  return `<span><b>${c.com ? 'Com ' + esc(c.com) + ', da equipe.' : 'Você assumiu esta conversa.'}</b> O ${esc(WZ_ROBO)} fica quieto até alguém devolver${longe
    ? ` (só volta sozinho se ninguém conversar até ${esc(quando)})` : ` (ou volta sozinho ${esc(quando)})`}.</span>`;
}
function wzCorpoHtml(c) {
  const pausa = wzPausado(c);
  const fora = c.clienteEm && Date.now() - Date.parse(c.clienteEm) > WZ_DIA;
  return `<div class="wz-estado ${pausa ? 'eq' : ''}"><i class="ponto" aria-hidden="true"></i>${pausa
      ? `${wzQuieta(c)}<button type="button" class="btn btn-line btn-p" data-act="wz-robo" data-v="ligar" data-n="${esc(c.numero)}">Devolver ao ${esc(WZ_ROBO)}</button>`
      : `<span><b>O ${esc(WZ_ROBO)} está atendendo.</b> Ao responder aqui, você assume e ele fica quieto nesta conversa.</span><button type="button" class="btn btn-line btn-p" data-act="wz-robo" data-v="pausar" data-n="${esc(c.numero)}">Assumir sem responder</button>`}</div>
    <div class="wz-ficha-dentro">${WZ.pedidos.map(wzLeadHtml).join('')}</div>
    <div class="wz-msgs" id="wz-msgs">${wzMsgsHtml()}</div>
    ${fora ? '<div class="wz-aviso sm">A última mensagem desta pessoa tem mais de 24 h. A Meta só deixa a empresa escrever com mensagem modelo aprovada: o app tenta pelo modelo e avisa se ele ainda estiver em aprovação.</div>' : ''}`;
}
function vWhats(numero) {
  const real = WZ_REAL();
  if (real && !WZ_LOGADO()) return vEntrar();
  if (real && WZ.dona === false) return vNaoDona();
  const c = numero ? WZ.lista.find(x => x.numero === numero) : null;
  const n = (k) => WZ.lista.filter(k).length;
  const filtros = [['todas', 'Todas', WZ.lista.length], ['naolidas', 'Não lidas', n(x => x.naoLidas)], ['robo', WZ_ROBO, n(x => !wzPausado(x))], ['equipe', 'Equipe', n(wzPausado)]];
  return `${faixaCel()}<div class="topo"><div><span class="olho">Número de atendimento da ${esc(WZ_MARCA)}</span><h1>WhatsApp</h1>${real ? '' : '<p class="sm topo-sub">Demonstração: agentes e conversas inventados.</p>'}</div></div>
    <div class="wz ${c ? 'com-conversa' : ''}">
      <div class="wz-col-lista"><div class="chips wz-filtros">${filtros.map(([v, l, q]) => `<button type="button" class="chip ${WZ.filtro === v ? 'on' : ''}" data-act="wz-filtro" data-v="${v}">${l}${q ? ` <span class="n">${q}</span>` : ''}</button>`).join('')}</div>
        <div class="wz-lista" id="wz-lista">${wzListaHtml(numero)}</div>${WZ.erro && WZ.erro !== 'sessao' ? `<div class="wz-aviso sm">${esc(WZ.erro)}</div>` : ''}</div>
      <div class="wz-col-conversa">${c ? `
        <div class="wz-cab"><button type="button" class="btn btn-line btn-p wz-voltar" data-act="ir" data-h="#/whats" aria-label="Voltar para a lista">‹</button>${av(wzNome(c))}<span class="wz-cab-tx"><b>${esc(wzNome(c))}</b><span class="sm">${esc(wzNum(c.numero))}</span></span>
          ${String(c.numero).startsWith('teste-') ? '' : `<a class="btn btn-wa btn-p" href="https://wa.me/${esc(c.numero)}" target="_blank" rel="noopener" title="Abre a conversa no SEU WhatsApp, por outro número">Meu WhatsApp</a>`}</div>
        <div class="wz-corpo" id="wz-corpo">${wzCorpoHtml(c)}</div>
        <form class="wz-form" id="wz-form" aria-label="Responder pelo número da ${esc(WZ_MARCA)}"><label for="wz-texto" class="oculto">Resposta</label><textarea id="wz-texto" class="inp" rows="1" placeholder="Responder para ${esc(wzNome(c).split(' ')[0])}…">${esc(WZ.rascunho && WZ.rascunho[c.numero] || '')}</textarea><button type="submit" class="btn btn-navy" ${WZ.enviando ? 'disabled' : ''}>Enviar</button></form>`
      : `<div class="wz-nada"><span class="wz-nada-ico" aria-hidden="true">${typeof SIMBOLO === 'function' ? SIMBOLO() : ''}</span><b>${WZ.lista.length ? 'Escolha uma conversa' : 'Nenhuma conversa ainda'}</b><span class="sm">${WZ.lista.length ? 'O ' + esc(WZ_ROBO) + ' responde sozinho. Abra uma conversa para ver tudo, assumir ou responder pelo número da ' + esc(WZ_MARCA) + '.' : 'Quando um agente escrever para o número da ' + esc(WZ_MARCA) + ', a conversa aparece aqui na hora.'}</span></div>`}</div>
      ${c ? `<aside class="wz-col-ficha" aria-label="Ficha de ${esc(wzNome(c))}"><div class="ficha-cab">${av(wzNome(c))}<span><b>${esc(wzNome(c))}</b><span class="sm">${esc(wzNum(c.numero))}</span></span></div>
        ${WZ.pedidos.length ? WZ.pedidos.map(wzLeadHtml).join('') : '<div class="sm ficha-vazia">O ' + esc(WZ_ROBO) + ' ainda não anotou um lead desta pessoa. Quando ela pedir uma cotação, a ficha aparece aqui.</div>'}
        ${String(c.numero).startsWith('teste-') ? '' : `<div class="ficha-acoes"><a class="btn btn-wa btn-p" href="https://wa.me/${esc(c.numero)}" target="_blank" rel="noopener">Abrir no meu WhatsApp</a></div>`}</aside>` : ''}
    </div>`;
}

/* ---------- atualização: só a lista e as mensagens, nunca a caixa de texto ---------- */
function wzNaTela() { return location.hash.replace(/^#\/?/, '').split('/')[0] === 'whats'; }
function wzAberto() { const p = location.hash.replace(/^#\/?/, '').split('/'); return p[0] === 'whats' && p[1] ? decodeURIComponent(p[1]) : ''; }
function wzPinta() {
  const numero = wzAberto(), l = $('wz-lista'), corpo = $('wz-corpo');
  if (!l) return;
  l.innerHTML = wzListaHtml(numero);
  const c = numero ? WZ.lista.find(x => x.numero === numero) : null;
  if (corpo && c) {
    /* quem está lendo lá em cima não é puxado para baixo; quem está no fim acompanha a conversa */
    const noFim = corpo.scrollHeight - corpo.scrollTop - corpo.clientHeight < 80;
    corpo.innerHTML = wzCorpoHtml(c);
    if (noFim) corpo.scrollTop = corpo.scrollHeight;
  }
}
async function wzAtualiza(primeira) {
  if (!wzNaTela()) { clearInterval(WZ.timer); WZ.timer = null; return; }
  const numero = wzAberto();
  await wzCarregar(numero);
  if (WZ.erro === 'sessao') { render(); return; }
  const c = numero ? WZ.lista.find(x => x.numero === numero) : null;
  if (c && c.naoLidas) await wzMarcarLida(c);
  if (primeira || !$('wz-lista')) render(); else wzPinta();
  if (typeof renderLado === 'function') renderLado();
}
function wzLiga() {
  if (!wzNaTela()) return;
  /* recarrega quando muda a conversa aberta ou o login (entrou/saiu); o resto é o relógio */
  const chave = wzAberto() + '|' + (WZ_LOGADO() ? 1 : 0);
  if (WZ.ultimaRota !== chave) { WZ.ultimaRota = chave; wzAtualiza(true); }
  if (!WZ.timer) WZ.timer = setInterval(() => { if (document.visibilityState === 'visible') wzAtualiza(false); }, 12000);
  const corpo = $('wz-corpo'); if (corpo) corpo.scrollTop = corpo.scrollHeight;
}
const wzNaoLidas = () => WZ.lista.reduce((s, c) => s + (+c.naoLidas || 0), 0);

/* ---------- cliques e formulários ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act^="wz-"]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'wz-abrir') { ir('#/whats/' + encodeURIComponent(el.dataset.n)); return; }
  if (a === 'wz-filtro') { WZ.filtro = el.dataset.v; document.querySelectorAll('.wz-filtros .chip').forEach(b => b.classList.toggle('on', b.dataset.v === WZ.filtro)); wzPinta(); return; }
  if (a === 'wz-sair') { if (typeof authSignOut === 'function') await authSignOut(); WZ.dona = null; WZ.lista = []; WZ.carregou = false; render(); return; }
  if (a === 'wz-robo' && String(el.dataset.n || '').startsWith('teste-')) { toast('No teste, o ' + WZ_ROBO + ' segue atendendo você. No painel de verdade, este botão passa a conversa para a equipe.'); return; }
  if (a === 'wz-robo') {
    const ligar = el.dataset.v === 'ligar', n = el.dataset.n;
    el.disabled = true;
    const r = await wzCofre({ acao: 'robo', ligar, para: n });
    const c = WZ.lista.find(x => x.numero === n);
    if (r.ok) {
      if (c) Object.assign(c, ligar ? { robo: 'ligado', pausadoAte: '', com: '' } : { robo: 'pausado', pausadoAte: r.pausadoAte || new Date(Date.now() + WZ_DIA).toISOString() });
      toast(ligar ? 'Devolvido: o ' + WZ_ROBO + ' volta a responder esta pessoa.' : 'Assumido: o ' + WZ_ROBO + ' fica quieto nesta conversa.');
    } else toast(r.erro || 'Não consegui agora. Tente de novo.');
    wzPinta(); return;
  }
});
document.addEventListener('change', async e => {
  const act = e.target.dataset.act;
  if (act !== 'wz-status' && act !== 'wz-temp') return;
  const id = e.target.dataset.id, valor = e.target.value, campo = act === 'wz-temp' ? 'temperatura' : 'status';
  const status = campo === 'status' ? valor : null;
  const p = WZ.pedidos.find(x => x.id === id); const antes = p ? p[campo] : undefined, antesEm = p ? p.statusEm : undefined; if (p) p[campo] = valor;
  /* quando a etapa mudou: os relatórios contam o Fechado no mês em que fechou */
  if (p && status) p.statusEm = new Date().toISOString();
  let ok = true;
  if (WZ_REAL() && p) {
    const dados = Object.assign({}, p); delete dados.id;
    try { const r = await supaFetch('pedidos?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ data: dados }), headers: { Prefer: 'return=minimal' } }); ok = r.ok; } catch (x) { ok = false; }
  }
  if (!ok && p) { p[campo] = antes; if (status) p.statusEm = antesEm; }
  if (ok && status) { if (['atendido', 'perdido'].includes(status)) WZ.leads.delete(p && p.telefone); else if (p) WZ.leads.add(p.telefone); }
  if (ok) wzPinta();
  toast(!ok ? 'Não gravou. Tente de novo.' : campo === 'temperatura' ? 'Lead ' + tempNome(valor).toLowerCase() + '.' : 'Etapa do lead: ' + (WZ_STATUS.find(s => s[0] === status) || [, status])[1] + '.');
});
document.addEventListener('input', e => {
  if (e.target.id !== 'wz-texto') return;
  WZ.rascunho = WZ.rascunho || {}; WZ.rascunho[wzAberto()] = e.target.value;
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'wz-form') return;
  e.preventDefault();
  const n = wzAberto(), caixa = $('wz-texto'), texto = caixa.value.trim();
  if (!n || !texto || WZ.enviando) return;
  /* teste ao vivo: a conversa é de quem testa; quem responde é ela, pelo WhatsApp */
  if (String(n).startsWith('teste-')) { toast('No teste, quem escreve é você, pelo WhatsApp. Aqui você vê a conversa chegando.'); return; }
  const c = WZ.lista.find(x => x.numero === n);
  WZ.enviando = true; const bt = e.target.querySelector('button'); bt.disabled = true; bt.textContent = 'Enviando…';
  const r = await wzCofre({ para: n, texto, nome: c ? (c.nome || '').split(' ')[0] : '' });
  WZ.enviando = false; bt.disabled = false; bt.textContent = 'Enviar';
  if (r.ok) {
    caixa.value = ''; if (WZ.rascunho) delete WZ.rascunho[n];
    const agora = new Date().toISOString();
    WZ.msgs.push({ numero: n, dir: 'equipe', texto, quando: agora, por: (typeof authEmail === 'function' && authEmail()) || 'você', como: r.como });
    if (c) Object.assign(c, { ultima: texto, ultimaEm: agora, ultimaDir: 'equipe', naoLidas: 0, robo: 'pausado', pausadoAte: r.pausadoAte || new Date(Date.now() + WZ_DIA).toISOString() });
    if (WZ_EXEMPLO) WZ_EXEMPLO.msgs.push(WZ.msgs[WZ.msgs.length - 1]);
    wzPinta(); toast(r.demo ? 'Demonstração: no app de verdade a mensagem sai pelo número da ' + WZ_MARCA + '.' : r.como === 'modelo' ? 'Enviada como mensagem modelo (passou das 24 h).' : 'Enviada pelo número da ' + WZ_MARCA + '. O ' + WZ_ROBO + ' fica quieto nesta conversa.');
  } else {
    const t = { fora_da_janela: r.erro, sem_numero: 'O número do WhatsApp ainda não está ligado no ' + WZ_ROBO + '.', sem_cliente: 'Esta conta não manda no número da ' + WZ_MARCA + '.', sem_login: 'Entre de novo com a conta da ' + WZ_MARCA + '.' };
    toast(t[r.codigo] || r.erro || 'Não consegui enviar.');
  }
});
