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
    reFora: /normandia|normandie|champagne|reims|loire|borgonha|bourgogne|beaune|alsácia|alsace|estrasburgo|strasbourg|colmar|mont[- ]saint[- ]michel|bruges|brugge|bélgica|belgica|belgium|amsterd[aã]|holanda|países baixos|lisieux|étretat|etretat|rouen|honfleur|deauville/i,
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
      ['belgica', 'Bélgica e Países Baixos', 'Belgium and the Netherlands', 'Bélgica y Países Bajos'],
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
      ['motorista',   'Com motorista-guia em português',   'With a Portuguese-speaking driver-guide',  'Con chofer-guía en portugués'],
      ['guia',        'Com motorista e guia oficial',      'With a driver and an official guide',      'Con chofer y guía oficial'],
      ['nao-sei',     'Ainda não sei',                     'Not sure yet',                             'Aún no lo sé'],
    ],
    /* o que a equipe ofereceria para quem gosta de cada coisa (serviço do catálogo) */
    sugestao: { paris: 'city-tour-paris', franca: 'viagem-sob-medida', noites: 'paris-by-night', concierge: 'concierge-plus',
                compras: 'motorista-disposicao', religioso: 'lisieux', criancas: 'ida-volta-parques' },
    /* lugar escolhido → serviço; sem serviço → item livre para a equipe cotar */
    ondeServico: { arredores: 'versalhes', normandia: 'normandia', champagne: 'champagne', loire: 'vale-do-loire', belgica: 'belgica-paises-baixos' },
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
      desc: { pt: 'Por 4, 6 ou mais de 8 horas, para passeio, compras ou negócios.', en: 'For 4, 6 or more than 8 hours, for sightseeing, shopping or business.', es: 'Por 4, 6 o más de 8 horas, para paseos, compras o negocios.' } },
    { id: 'paris',      foto: 'fotos/cat-versalhes.webp',
      nome: { pt: 'Experiências em Paris e arredores', en: 'Experiences in Paris & surroundings', es: 'Experiencias en París y alrededores' },
      desc: { pt: 'City tour, Paris by Night, Versalhes, Giverny e os castelos perto de Paris.', en: 'City tour, Paris by Night, Versailles, Giverny and the châteaux near Paris.', es: 'City tour, París de noche, Versalles, Giverny y los castillos cerca de París.' } },
    { id: 'franca',     foto: 'fotos/cat-mont-saint-michel.webp',
      nome: { pt: 'Experiências pela França e vizinhos', en: 'Experiences across France & beyond', es: 'Experiencias por Francia y vecinos' },
      desc: { pt: 'Normandia, Champagne, Vale do Loire, Monte Saint-Michel, Bruges e viagens sob medida.', en: 'Normandy, Champagne, the Loire Valley, Mont-Saint-Michel, Bruges and tailor-made trips.', es: 'Normandía, Champagne, Valle del Loira, Monte Saint-Michel, Brujas y viajes a medida.' } },
    { id: 'noites',     foto: 'fotos/cat-paris-noite.webp',
      nome: { pt: 'Restaurantes e espetáculos', en: 'Restaurants & shows', es: 'Restaurantes y espectáculos' },
      desc: { pt: 'Bateaux Parisiens, Moulin Rouge, a Torre Eiffel e o jantar com motorista.', en: 'Bateaux Parisiens, the Moulin Rouge, the Eiffel Tower and dinner with a driver.', es: 'Bateaux Parisiens, el Moulin Rouge, la Torre Eiffel y la cena con chofer.' } },
    { id: 'concierge',  foto: 'fotos/petit-palais.webp',
      nome: { pt: 'Concierge', en: 'Concierge', es: 'Concierge' },
      desc: { pt: 'Reservas, bilheteria, guias oficiais, carros de alto padrão e aviação executiva.', en: 'Bookings, tickets, official guides, high-end cars and private aviation.', es: 'Reservas, entradas, guías oficiales, autos de alta gama y aviación ejecutiva.' } },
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
    ['Por que não há preços no site?', 'Why are there no prices on the site?', '¿Por qué no hay precios en el sitio?'],
    ['Quais carros vocês usam?', 'Which cars do you use?', '¿Qué autos usan?'],
    ['E se o meu voo atrasar?', 'What if my flight is late?', '¿Y si mi vuelo se retrasa?'],
    ['Onde encontro o motorista na chegada?', 'Where do I meet the driver on arrival?', '¿Dónde encuentro al chofer a la llegada?'],
    ['Em que idioma é o atendimento?', 'What language do you speak?', '¿En qué idioma es la atención?'],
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

COTAÇÃO E CONFIRMAÇÃO
Todo serviço é sob consulta. O preço é confirmado por escrito antes da realização do serviço; a reserva vale depois da confirmação da equipe Perazzo.

PAGAMENTO
Transferência bancária na França ou cartão por link. Pix e Wise sob consulta. A Perazzo nunca pede dados bancários por mensagem.

CANCELAMENTO
Sempre por escrito. Com mais de 48 h de antecedência, sem penalidade; com menos de 48 h, é faturado 100%. No-show: 100%. Viagens e grupos têm condições próprias, informadas na cotação. Pré-pagamentos a fornecedores (ingressos, jantares, espetáculos, bilhetes) não são reembolsáveis.

TEMPO DE ESPERA
Incluídos 60 min no aeroporto, 30 min na estação de trem e 15 min nos outros serviços. O tempo adicional pode ser cobrado por período de 30 minutos.

BAGAGEM
Sedã: até 3 passageiros, 2 malas médias e 2 de mão no total. Van: até 7 passageiros, 7 malas médias e 7 de mão. Bagagem extra, carrinho de bebê ou equipamento esportivo: avisar na reserva.

SUPLEMENTOS
Podem ser cobrados suplementos para serviços entre 22h e 6h, aos domingos e feriados e em datas especiais (por exemplo, 24, 25 e 31 de dezembro e 1º de janeiro). O valor vem na cotação.`,

  voucher: {
    pagamento: `PAGAMENTO
Os valores e as datas de pagamento estão na sua cotação. Qualquer dúvida, fale com a equipe pelo WhatsApp.`,
    suporte: `PLANTÃO 7/7, 24 h
Durante a sua viagem, fale com a Perazzo pelo WhatsApp de plantão: +33 6 60 77 20 20. Salve o número antes de embarcar.`,
    trocado: '',
    transferAeroporto: `TRANSFER DE CHEGADA — AEROPORTO
Seu motorista encontra você logo após a retirada das bagagens, na saída da área internacional, com uma placa com o seu nome. Ao pousar, ligue o celular e confira o WhatsApp.`,
    transferPartida: `TRANSFER DA PARTIDA
Esteja pronto na recepção do hotel no horário combinado. Estão incluídos 15 minutos de espera.`,
    transferPorto: '',
    transferTrem: `TRANSFER DE CHEGADA — ESTAÇÃO DE TREM
O motorista espera na chegada do trem, com uma placa com o seu nome. Estão incluídos 30 minutos de espera.`,
    passeios: `PASSEIOS
O motorista-guia busca você no hotel no horário combinado. Ingressos e refeições, quando não incluídos, ficam por sua conta.`,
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
    walk: 'Use sapato confortável. O motorista-guia busca você no hotel no horário combinado.',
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
