/* =====================================================
   CONTEÚDO DO CLIENTE — o que é da Perazzo Paris, não do app

   Tudo o que é de UM cliente mora aqui: as contas, os lugares que o leitor
   de conversa reconhece, as opções do "Monte seu roteiro", as categorias
   da vitrine, os textos-base de termos e voucher e a demonstração.
   Para outro cliente, troca-se este arquivo (e o config.js e o
   catalogo.js) — o resto fica.

   Fonte: o catálogo "Perazzo Paris Serviços 2026" e o site novo.
   REGRA: nada de política inventada e nada de preço público. Onde a regra
   é da Perazzo (cancelamento, espera), o texto é o do catálogo; o resto é
   neutro e a equipe revisa em Ajustes.

   Carrega ANTES de operacao.js.
   ===================================================== */
'use strict';

const CONTEUDO = {
  /* as bandeiras dos dois lados do caixa (os nomes vêm de APP_CONFIG.lados) */
  bandeiras: { brasil: '🇧🇷', europa: '🇫🇷' },

  /* a cidade-base: traslado "daqui" e o resto (viagem para fora) */
  base: {
    nome: 'Paris',
    re: /\b(CDG|ORY|LBG)\b|paris|orly|roissy|charles de gaulle|le bourget|gare du nord|gare de lyon|bercy|disney/i,
    reFora: /normandia|normandie|champagne|reims|loire|borgonha|bourgogne|beaune|alsácia|alsace|estrasburgo|strasbourg|colmar|mont[- ]saint[- ]michel|bruges|brugge|bélgica|belgica|belgium|bruxelas|bruxelles|brussels|lisieux|étretat|etretat|rouen|honfleur|deauville/i,
  },

  /* Onde a Perazzo recebe: transferência bancária na França, cartão por
     link e dinheiro; Pix/Wise só sob consulta (lado Brasil).
     "brasil"/"europa" são as chaves internas dos dois lados do caixa;
     o nome que aparece vem de APP_CONFIG.lados. A equipe edita em Ajustes. */
  metodosBrasil: ['pix'],
  contas: [
    { id: 'conta-franca', nome: 'Conta na França (transferência)', pais: 'europa', metodo: 'transfer' },
    { id: 'cartao-link',  nome: 'Cartão por link',                 pais: 'europa', metodo: 'card' },
    { id: 'dinheiro',     nome: 'Dinheiro (em mãos)',              pais: 'europa', metodo: 'cash' },
    { id: 'pix-wise',     nome: 'Pix / Wise (sob consulta)',       pais: 'brasil', metodo: 'pix' },
  ],

  /* o restante do valor é da Perazzo (conta ou link), não do motorista no dia */
  restoNoDiaPadrao: false,

  /* o parceiro de traslado (aba Transfer). A Perazzo tem frota própria: o
     campo fica para quando ela repassar um serviço; vazio = só a lista. */
  transfer: {
    fornecedor: { nome: 'Parceiro de transfer', url: '' },
    idioma: 'pt',
    servicoPadrao: 'transfer-cdg',
  },

  /* ---------- o leitor de conversa colada do WhatsApp ---------- */
  conversa: {
    cidades: [
      ['Paris', /\bparis\b/], ['Versalhes', /versalhes|versailles/], ['Giverny', /giverny/],
      ['Normandia', /normandia|normandie|desembarque|d-day/], ['Champagne', /champagne|reims|[eé]pernay/],
      ['Vale do Loire', /loire|chambord|chenonceau/], ['Monte Saint-Michel', /saint[- ]michel/],
      ['Bruges', /bruges|brugge/], ['Disneyland', /disney/],
    ],
    servicos: [
      ['transfer-cdg', /transfer|traslado|translado|aeroporto|airport|\bcdg\b|charles de gaulle|roissy/],
      ['transfer-orly', /\borly\b|\bory\b/],
      ['transfer-gares', /gare|esta[cç][aã]o de trem|eurostar/],
      ['motorista-disposicao', /[àa] disposi[cç][aã]o|motorista (por|o dia)|compras/],
      ['city-tour-paris', /city ?tour|torre eiffel|tour eiffel|conhecer paris/],
      ['versalhes', /versalhes|versailles/],
      ['giverny', /giverny|monet/],
      ['normandia', /normandia|desembarque|d-day/],
      ['champagne', /champagne|reims|[eé]pernay/],
      ['mont-saint-michel', /saint[- ]michel/],
    ],
  },

  /* ---------- "Monte seu roteiro" (o questionário do cliente) ---------- */
  roteiro: {
    onde: [
      ['paris', 'Paris', 'Paris', 'París'], ['arredores', 'Arredores de Paris (Versalhes, Giverny…)', 'Around Paris (Versailles, Giverny…)', 'Alrededores de París (Versalles, Giverny…)'],
      ['normandia', 'Normandia', 'Normandy', 'Normandía'], ['champagne', 'Champagne', 'Champagne', 'Champagne'],
      ['loire', 'Vale do Loire', 'Loire Valley', 'Valle del Loira'], ['outras', 'Outras regiões da França', 'Other French regions', 'Otras regiones de Francia'],
      ['belgica', 'Bélgica (Bruges ou Bruxelas)', 'Belgium (Bruges or Brussels)', 'Bélgica (Brujas o Bruselas)'],
    ],
    /* interesses = as categorias da vitrine + o jeito de viajar */
    gosto: [
      ['paris',      'Passeios em Paris e arredores',  'Tours in and around Paris',     'Paseos en París y alrededores'],
      ['franca',     'Dias inteiros pela França',      'Full days across France',       'Días completos por Francia'],
      ['noites',     'Restaurantes e espetáculos',     'Restaurants & shows',           'Restaurantes y espectáculos'],
      ['concierge',  'Concierge Plus',                 'Concierge Plus',                'Concierge Plus'],
      ['compras',    'Compras',                        'Shopping',                      'Compras'],
      ['religioso',  'Turismo religioso',              'Religious tourism',             'Turismo religioso'],
      ['criancas',   'Programas com crianças',         'Kid-friendly',                  'Con niños'],
    ],
    precisa: [
      ['transfer',  'Transfer (aeroporto, estação ou hotel)', 'Transfer (airport, station or hotel)', 'Traslado (aeropuerto, estación u hotel)'],
      ['motorista', 'Motorista à disposição',                 'Chauffeur at your disposal',           'Chofer a tu disposición'],
      ['vip',       'Meet & Greet no aeroporto',              'Airport Meet & Greet',                 'Meet & Greet en el aeropuerto'],
      ['concierge', 'Restaurantes, espetáculos e ingressos',  'Restaurants, shows & tickets',         'Restaurantes, espectáculos y entradas'],
      ['guia',      'Guia oficial em português',              'Official Portuguese-speaking guide',   'Guía oficial en portugués'],
    ],
    /* faixa de investimento (opcional para o cliente), em euro */
    faixas: [
      ['ate2',   'Até € 500',              'Up to € 500',            'Hasta € 500'],
      ['2a5',    'De € 500 a 1.500',       '€ 500 to 1,500',         'De € 500 a 1.500'],
      ['5a10',   'De € 1.500 a 3.000',     '€ 1,500 to 3,000',       'De € 1.500 a 3.000'],
      ['mais10', 'Acima de € 3.000',       'Over € 3,000',           'Más de € 3.000'],
    ],
    modo: [
      ['motorista',   'Com motorista que fala português',   'With a Portuguese-speaking driver',  'Con chofer que habla portugués'],
      ['guia',        'Com motorista e guia oficial',      'With a driver and an official guide',      'Con chofer y guía oficial'],
      ['nao-sei',     'Ainda não sei',                     'Not sure yet',                             'Aún no lo sé'],
    ],
    /* o que a equipe ofereceria para quem gosta de cada coisa (serviço do catálogo) */
    sugestao: { paris: 'city-tour-paris', franca: 'viagem-sob-medida', noites: 'paris-by-night', concierge: 'concierge-plus',
                compras: 'motorista-disposicao', religioso: 'lisieux', criancas: 'ida-volta-parques' },
    /* lugar escolhido → serviço; sem serviço → item livre para a equipe cotar */
    ondeServico: { arredores: 'versalhes', normandia: 'normandia', champagne: 'champagne', loire: 'vale-do-loire', belgica: 'bruges' },
    ondeSemTabela: { outras: 'Outras regiões da França' },
    padrao: 'city-tour-paris',
    /* gostos que pedem item livre (a equipe monta) */
    gostoLivre: {},
  },

  /* ---------- AS CATEGORIAS DA VITRINE ----------
     O id é o mesmo do campo "categoria" de cada serviço do catalogo.js.
     Com serviço no ar na categoria, o cartão abre a lista; sem serviço,
     abre o pedido de cotação já marcado (categoria vazia NUNCA vira
     página vazia). Fotos do site novo. */
  categorias: [
    { id: 'traslados',  foto: 'fotos/chauffeur-torre.webp',
      nome: { pt: 'Transfers privativos', en: 'Private transfers', es: 'Traslados privados' },
      desc: { pt: 'CDG, Orly, Le Bourget, estações e hotéis da Disney, porta a porta.', en: 'CDG, Orly, Le Bourget, stations and Disney hotels, door to door.', es: 'CDG, Orly, Le Bourget, estaciones y hoteles de Disney, puerta a puerta.' } },
    { id: 'disposicao', foto: 'fotos/cat-motorista-torre.webp',
      nome: { pt: 'Chauffeur', en: 'Chauffeur', es: 'Chófer' },
      desc: { pt: 'Por 4, 6 ou 8 horas ou por hora, e ida e volta a parques, outlet, jantares e espetáculos.', en: 'For 4, 6 or 8 hours or by the hour, plus return trips to parks, the outlet, dinners and shows.', es: 'Por 4, 6 u 8 horas o por hora, e ida y vuelta a parques, outlet, cenas y espectáculos.' } },
    { id: 'paris',      foto: 'fotos/cat-versalhes.webp',
      nome: { pt: 'Experiências em Paris e arredores', en: 'Experiences in Paris & surroundings', es: 'Experiencias en París y alrededores' },
      desc: { pt: 'City tour, Paris by Night, Versalhes, Giverny e os castelos perto de Paris.', en: 'City tour, Paris by Night, Versailles, Giverny and the châteaux near Paris.', es: 'City tour, París de noche, Versalles, Giverny y los castillos cerca de París.' } },
    { id: 'franca',     foto: 'fotos/cat-mont-saint-michel.webp',
      nome: { pt: 'Regiões da França e Bélgica', en: 'French regions & Belgium', es: 'Regiones de Francia y Bélgica' },
      desc: { pt: 'Normandia, Champagne, Vale do Loire, Monte Saint-Michel, Bruges ou Bruxelas e viagens sob medida.', en: 'Normandy, Champagne, the Loire Valley, Mont-Saint-Michel, Bruges or Brussels and tailor-made trips.', es: 'Normandía, Champagne, Valle del Loira, Monte Saint-Michel, Brujas o Bruselas y viajes a medida.' } },
    { id: 'noites',     foto: 'fotos/cat-paris-noite.webp',
      nome: { pt: 'Sena, Torre Eiffel e espetáculos', en: 'Seine, Eiffel Tower & shows', es: 'Sena, Torre Eiffel y espectáculos' },
      desc: { pt: 'Bateaux Parisiens, Batobus, Madame Brasserie, Moulin Rouge e Cirque d’Hiver: sob consulta.', en: 'Bateaux Parisiens, Batobus, Madame Brasserie, the Moulin Rouge and Cirque d’Hiver: on request.', es: 'Bateaux Parisiens, Batobus, Madame Brasserie, Moulin Rouge y Cirque d’Hiver: a consultar.' } },
    { id: 'guias',      foto: 'fotos/louvre.webp',
      nome: { pt: 'Guias oficiais em português', en: 'Official Portuguese-speaking guides', es: 'Guías oficiales en portugués' },
      desc: { pt: 'Louvre, Orsay, Versalhes, Paris à noite, castelos e regiões: sob consulta.', en: 'The Louvre, Orsay, Versailles, Paris by night, châteaux and regions: on request.', es: 'Louvre, Orsay, Versalles, París de noche, castillos y regiones: a consultar.' } },
    { id: 'concierge',  foto: 'fotos/petit-palais.webp',
      nome: { pt: 'Concierge Plus e grupos', en: 'Concierge Plus & groups', es: 'Concierge Plus y grupos' },
      desc: { pt: 'Hotéis, restaurantes, ingressos, carros de alto padrão, aviação executiva e grupos acima de 7 pessoas.', en: 'Hotels, restaurants, tickets, high-end cars, private aviation and groups of more than 7.', es: 'Hoteles, restaurantes, entradas, autos de alta gama, aviación ejecutiva y grupos de más de 7.' } },
  ],
  /* a página "Quem somos": a foto dos irmãos e as fotos dos carros e de Paris */
  sobre: {
    foto: 'fotos/irmaos.webp',
    momentos: ['fotos/retrato-durval.webp', 'fotos/retrato-gabriel.webp', 'fotos/retrato-rodrigo.webp', 'fotos/mercedes-invalides.webp', 'fotos/interior.webp'],
  },
  /* as perguntas frequentes (as RESPOSTAS ficam em Ajustes → Aparência e
     nascem do catalogo.js; pergunta sem resposta não aparece no site) */
  faq: [
    ['Como faço para reservar?', 'How do I book?', '¿Cómo reservo?'],
    ['Os valores são por pessoa?', 'Are prices per person?', '¿Los precios son por persona?'],
    ['Qual é o limite de bagagem?', 'What is the luggage allowance?', '¿Cuál es el límite de equipaje?'],
    ['E se o meu voo atrasar ou eu não encontrar o motorista?', 'What if my flight is late or I can’t find the driver?', '¿Y si mi vuelo se retrasa o no encuentro al chofer?'],
    ['O motorista fala português?', 'Does the driver speak Portuguese?', '¿El chofer habla portugués?'],
    ['Tem cadeirinha para criança? A gorjeta está incluída?', 'Do you have child seats? Is the tip included?', '¿Tienen silla para niños? ¿La propina está incluida?'],
    ['Qual é a política de cancelamento?', 'What is the cancellation policy?', '¿Cuál es la política de cancelación?'],
    ['Como funciona o pagamento?', 'How does payment work?', '¿Cómo funciona el pago?'],
    ['Vocês atendem fora de Paris?', 'Do you work outside Paris?', '¿Atienden fuera de París?'],
  ],
  modalidades: [['privativo', 'Privativo', 'Private', 'Privado'], ['compartilhado', 'Compartilhado', 'Shared', 'Compartido'], ['ingresso', 'Ingresso', 'Ticket', 'Entrada']],
  transfers: [['incluido', 'Transfer incluído', 'Transfer included', 'Traslado incluido'], ['opcional', 'Transfer opcional', 'Optional transfer', 'Traslado opcional'], ['nao', 'Sem transfer', 'No transfer', 'Sin traslado']],

  /* ---------- o Pipeline: o passo a passo de cada cliente ----------
     As etapas andam SOZINHAS pelo que acontece no app. */
  pipeline: [
    ['contato',   'Pedido',             'pedido chegou'],
    ['orcamento', 'Cotação enviada',    'esperando a confirmação'],
    ['confirmado','Confirmado',         'confirmado — falta reservar ou pedir'],
    ['compras',   'Reservas feitas',    'tudo reservado — falta o motorista'],
    ['guia',      'Motorista escalado', 'pronto para o dia'],
    ['viagem',    'Viagem',             'acontecendo'],
    ['posvenda',  'Pós-venda',          'avaliação e indicação'],
    ['perdido',   'Não fechou',         ''],
  ],

  /* ---------- textos-base (a equipe revisa em Ajustes) ----------
     Do catálogo 2026, seção "Informações importantes", sem os valores. */
  termos: `MODELO — revise em Ajustes → Termos e condições.

VALORES E CONFIRMAÇÃO
Transfers, carro com motorista e passeios: valor por serviço (não por pessoa), conforme o número de passageiros (1 a 2, 3 a 4, 5 a 7). Reserva pelo site com pelo menos 3 dias de antecedência; antes disso, sob consulta. Guias oficiais, experiências de parceiros e bilheteria: sob consulta. Concierge Plus: 5 dias de antecedência. Grupos acima de 7 pessoas: sob demanda. Ingressos e refeições sempre à parte. Até 24 horas antes do serviço, a equipe de reservas envia a confirmação final com os dados do motorista.

PAGAMENTO
As instruções e as opções de pagamento são confirmadas pela equipe de reservas no fechamento do atendimento. A Perazzo nunca pede dados bancários por mensagem não solicitada.

CANCELAMENTO
Sempre por escrito. Com mais de 48 h de antecedência, sem penalidade; com menos de 48 h, é faturado 100%. No-show: 100%. Viagens e grupos têm condições próprias, informadas na cotação. Pré-pagamentos a fornecedores (ingressos, jantares, espetáculos, bilhetes) não são reembolsáveis.

TEMPO DE ESPERA
Incluídos 60 min nos aeroportos CDG e Orly (após o pouso), 30 min na estação de trem e 15 min na saída do hotel. O tempo adicional é cobrado por bloco de 30 minutos.

BAGAGEM
1 mala grande (até 23 kg) + 1 mala de mão por passageiro. Acima disso, ou com carrinho, cadeira de rodas ou equipamento, avise antes da confirmação para a equipe validar o veículo. Cadeirinha infantil ou assento de elevação: cortesia, sob pedido na reserva.

SUPLEMENTOS
Horário noturno (20h às 7h): + € 30 por serviço. Segundo hotel no mesmo transfer: + € 30. Assistência no check-in ou na detaxe com o motorista (até 45 min): + € 40. Feriados e datas especiais na França: + 50% a + 100%, sob consulta.

IDIOMA
Português garantido nos passeios regionais. Nos transfers da alta temporada, o atendimento pode ser em portunhol.

GORJETA
Opcional, não incluída.`,

  voucher: {
    pagamento: `PAGAMENTO
Os valores e as datas de pagamento estão na sua cotação. Qualquer dúvida, fale com a equipe pelo WhatsApp.`,
    suporte: `PLANTÃO E EMERGÊNCIAS
Em caso de atraso, imprevisto ou desencontro, fale com a Perazzo pelo WhatsApp de plantão e emergências: +33 6 65 99 20 20. Salve o número antes de embarcar. Reservas: reservas@perazzoparis.com.`,
    trocado: '',
    transferAeroporto: `TRANSFER DE CHEGADA — AEROPORTO
Seu motorista encontra você logo após a retirada das bagagens, na saída da área internacional, com uma placa com o seu nome. Ao pousar, ligue o celular e confira o WhatsApp.`,
    transferPartida: `TRANSFER DA PARTIDA
Esteja pronto na recepção do hotel no horário combinado. Estão incluídos 15 minutos de espera.`,
    transferPorto: '',
    transferTrem: `TRANSFER DE CHEGADA — ESTAÇÃO DE TREM
O motorista espera na chegada do trem, com uma placa com o seu nome. Estão incluídos 30 minutos de espera.`,
    passeios: `PASSEIOS
O motorista busca você no hotel no horário combinado. Ingressos e refeições ficam sempre à parte.`,
    fechamento: `Bonne route !
Que a sua viagem seja inesquecível. Estamos à disposição para o que precisar.

Família Perazzo
Perazzo Paris · L'excellence en mouvement
@perazzotours`,
  },
  /* para escolher o bloco de traslado do voucher */
  voucherRe: {
    aero: /\b(cdg|ory|lbg)\b|aeroport|airport|orly|roissy|le bourget/i,
    porto: /(?!)/,         /* sem porto */
    trem: /\bgare\b|esta[cç][aã]o|eurostar|train|trem/i,
  },
  dicas: {
    transfer: 'Ao pousar, ligue o celular e confira o WhatsApp: o motorista espera na saída do desembarque com uma placa com o seu nome.',
    walk: 'Use sapato confortável. O motorista busca você no hotel no horário combinado.',
    day: 'Esteja pronto na recepção do hotel no horário combinado. Leve documento e um casaco: o tempo muda ao longo do dia.',
  },
  /* serviço que pede cuidado especial */
  dicasEspeciais: [
    [/versalhes|versailles/i, 'Versalhes fecha às segundas-feiras. '],
    [/fontainebleau|chantilly/i, 'O castelo fecha às terças-feiras. '],
  ],

  /* ---------- a aba "Tabela de preços" (uso interno da equipe) ----------
     Nasce VAZIA: a Perazzo não publica preço e a tabela é dela. */
  precos: {
    regras: { cartao: 0, noturnoVeic: 0 },
    tabelas: [
      { id: 'transfer', nome: 'Transfers', tipo: 'transfer' },
      { id: 'guia', nome: 'Guias', tipo: 'guia' },
      { id: 'motorista', nome: 'Passeios com motorista', tipo: 'bv' },
    ],
    seed: { transfer: [], guia: [], bv: [] },
  },

  /* ---------- a demonstração (só sem nuvem e com exemplos ligados) ----------
     Nomes fictícios. Em produção (semExemplos: true) nada disto aparece. */
  demo: {
    /* pela presença destes nomes o app sabe que os dados ainda são de exemplo */
    marcadores: { equipe: 'op-m1', clientes: ['Cliente Exemplo Um', 'Cliente Exemplo Dois'] },
    equipe: [
      ['m1', 'Motorista Exemplo 1', 'motorista', '+33 6 00 00 00 01', ['Paris'], 'português, francês'],
      ['m2', 'Motorista Exemplo 2', 'motorista', '+33 6 00 00 00 02', ['Paris', 'Normandia'], 'português, francês, inglês'],
      ['g1', 'Guia Oficial Exemplo', 'guia', '+33 6 00 00 00 03', ['Paris'], 'português'],
    ],
    reservas: [
      { quem: ['Cliente Exemplo Um', 'cliente1@example.com', '+55 11 90000 0001'], tourId: 'transfer-cdg', d: 0, time: '07:40', pax: 2,
        voo: 'Voo exemplo (GRU→CDG)', origem: 'CDG, desembarque internacional', destino: 'Hotel em Paris', pres: 'op-m1', pagoTudo: 'conta-franca' },
      { quem: ['Cliente Exemplo Dois', 'cliente2@example.com', '+55 21 90000 0002'], tourId: 'versalhes', d: 1, time: '08:00', pax: 4,
        pres: 'op-m2', pagoTudo: 'cartao-link', obsOp: 'Família, primeira vez em Paris.' },
    ],
    disp: [['op-m1', 'livre', ''], ['op-m2', 'ocupada', 'já tem serviço']],
    /* um pedido que chegou de madrugada pelo WhatsApp, esperando pela equipe */
    conversa: (hoje, addDays) => {
      const d = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7);
      const c = `${hoje.slice(8, 10)}/${hoje.slice(5, 7)}/${hoje.slice(2, 4)}`;
      return `[${c} 03:12] Cliente Exemplo Três: Olá! Vi o site da Perazzo 😊
[${c} 03:13] Cliente Exemplo Três: Somos 3 pessoas, chegamos em Paris pelo CDG dia ${d(addDays(hoje, 20))} e ficamos até ${d(addDays(hoje, 26))}
[${c} 03:14] Cliente Exemplo Três: Queremos o transfer de chegada e um dia em Versalhes
[${c} 03:15] Cliente Exemplo Três: Meu WhatsApp é +55 31 90000 0003`;
    },
    pontos: [
      ['hotel', 'No seu hotel', '', 'O motorista busca na recepção do hotel no horário combinado.'],
      ['cdg', 'Aeroporto CDG — saída da área internacional', 'Aéroport Paris-Charles de Gaulle', 'Logo após a retirada das bagagens, com uma placa com o seu nome.'],
    ],
    ligacoes: [
      ['transfer-cdg', ['cdg', 'hotel'], 'cdg'],
      ['versalhes', ['hotel'], 'hotel'], ['city-tour-paris', ['hotel'], 'hotel'],
    ],
    interesse: { ids: ['transfer-cdg', 'city-tour-paris', 'versalhes', 'mont-saint-michel'], peso: [4, 3, 3, 2] },
    parceiros: [],
    fornecedores: [],
    pedidosFor: [],
    indicacoes: null,
    tarefas: (hoje, ctx) => [
      { texto: 'Confirmar o voo do Cliente Exemplo Um', prazo: hoje, hora: '06:30', cliente: 'Cliente Exemplo Um', pessoaId: 'op-m1' },
      { tipo: 'nota', texto: 'Exemplo de anotação: a lista de transfers do dia seguinte sai até as 18h.', fixa: true },
    ],
  },
};
