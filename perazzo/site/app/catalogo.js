/* =====================================================
   CATÁLOGO DA PERAZZO PARIS — o que vai para a vitrine

   FONTE: o pacote oficial B2C da Perazzo Paris, aprovado por Igor Barreto e
   Rodrigo Perazzo em 03/12/2026 (CLIENTES/PERAZZO/pacote-oficial-03-12):
   - base/01_CONHECIMENTO/03_catalogo_produtos_e_regras_b2c.md (TRF, IV, DISP,
     EXC, REG, CIRC, VIP, EXP, CONC, GRP) e 04/05 (processos e FAQ);
   - aditivo01 03b (guias oficiais 2027, G27-01..26);
   - aditivo02 03c (experiências no Sena e na Torre Eiffel).
   Só a parte PÚBLICA. Nada de custo, tarifa de origem, margem ou fornecedor:
   este arquivo e o appstate são lidos por qualquer visitante.

   COMO O PREÇO MORA AQUI
   - Serviço próprio: valor POR SERVIÇO e por faixa de passageiros (1–2, 3–4,
     5–7). Fica no "tabela" de sempre (valor do grupo com i+1 pessoas):
     F(a, b, c) = [a, a, b, b, c, c, c, 0…]. Acima de 7 = grupo, sob consulta.
   - Serviço com variantes (Half Day / Full Day, 4 / 6 / 8 horas): "opcoes",
     cada uma com o código oficial e a sua tabela.
   - Guias e experiências de parceiros: SOB CONSULTA (reserva: 'consulta'),
     com o valor de referência em "quadros" (as linhas do tarifário).

   COMO SE RESERVA (pacote: 04_processos)
   - Próprios: dataLivre (o cliente escolhe o dia e a hora) com antecedência
     mínima de 3 dias (D+3). Antes disso o app vira "sob consulta".
   - Terceiros, bilheteria, guias e VIP: sob consulta (horário comercial do Brasil).
   - Concierge Plus: sob consulta, D+5. Grupos acima de 7: sob demanda.
   - Pagamento online desligado: a equipe de reservas confirma as instruções.

   Carrega ANTES de store.js: o _seed() monta o catálogo inicial daqui, e o
   gera-estado.js grava o mesmo no banco.
   ===================================================== */
'use strict';

const CATALOGO = (() => {
  const F = (a, b, c) => { const t = Array(20).fill(0); [0, 1].forEach(i => { t[i] = a; }); [2, 3].forEach(i => { t[i] = b; }); [4, 5, 6].forEach(i => { t[i] = c; }); return t; };
  const ZERO = () => Array(20).fill(0);
  const L = (pt, en, es) => ({ pt, en: en || pt, es: es || en || pt });

  /* ---------- textos que se repetem (todos do pacote) ---------- */
  const POR_SERVICO = L('por serviço', 'per service', 'por servicio');
  const POR_PESSOA = L('por pessoa', 'per person', 'por persona');
  const NOTA_PROPRIO = L('Valor por serviço (não por pessoa), conforme o número de passageiros. Ingressos e refeições sempre à parte.',
    'Price per service (not per person), by number of passengers. Tickets and meals are always extra.',
    'Precio por servicio (no por persona), según el número de pasajeros. Entradas y comidas siempre aparte.');
  const NOTA_CONSULTA = L('Sob consulta: a equipe Perazzo confirma a disponibilidade e responde por escrito.',
    'On request: the Perazzo team checks availability and replies in writing.',
    'A consultar: el equipo Perazzo confirma la disponibilidad y responde por escrito.');
  const IDI_TRF = L('Português. Na alta temporada, o transfer pode ser feito em portunhol', 'Portuguese. In high season, transfers may be in “portunhol” (Portuguese-Spanish)', 'Portugués. En temporada alta, el traslado puede ser en portuñol');
  const IDI_PT = L('Português', 'Portuguese', 'Portugués');
  const IDI_REG = L('Português (garantido nos passeios regionais)', 'Portuguese (guaranteed on regional tours)', 'Portugués (garantizado en los paseos regionales)');
  const IDI_GUIA = L('Guia oficial em português', 'Official Portuguese-speaking guide', 'Guía oficial en portugués');

  const TRF_INC = { pt: ['Veículo privativo moderno, com ar-condicionado', 'Motorista profissional habilitado', 'Recepção com placa nominal em aeroportos e estações', 'Água mineral, Wi-Fi a bordo e guarda-chuva', 'Cadeirinha infantil ou assento de elevação, cortesia (pedir na reserva)'],
                    en: ['Modern private vehicle with air conditioning', 'Licensed professional driver', 'Name-sign welcome at airports and stations', 'Bottled water, on-board Wi-Fi and umbrella', 'Child seat or booster, complimentary (ask when booking)'] };
  const TRF_NAO = { pt: ['Espera além da incluída (cobrada por bloco de 30 min)', 'Gorjeta (opcional)'], en: ['Waiting beyond the time included (charged per 30-min block)', 'Tips (optional)'] };
  const PAS_INC = { pt: ['Veículo privativo com motorista, saída e retorno ao seu hotel em Paris', 'Água mineral, Wi-Fi a bordo e guarda-chuva', 'Paradas para fotos, conforme o seu desejo', 'Cadeirinha infantil ou assento de elevação, cortesia (pedir na reserva)'],
                    en: ['Private vehicle with driver, pick-up and drop-off at your hotel in Paris', 'Bottled water, on-board Wi-Fi and umbrella', 'Photo stops as you wish', 'Child seat or booster, complimentary (ask when booking)'] };
  const PAS_NAO = { pt: ['Ingressos', 'Refeições', 'Guia oficial em português (sob consulta)', 'Gorjeta (opcional)'], en: ['Entrance tickets', 'Meals', 'Official Portuguese-speaking guide (on request)', 'Tips (optional)'] };
  const IV_NAO = { pt: ['Ingressos e refeições (só o transporte está incluído)', 'Gorjeta (opcional)'], en: ['Tickets and meals (transport only)', 'Tips (optional)'] };

  const BAGAGEM = 'Bagagem: 1 mala grande (até 23 kg) + 1 mala de mão por passageiro. Acima disso, ou com carrinho, cadeira de rodas ou equipamento, avise antes da confirmação.';
  const FROTA = 'Frota: sedã executivo (Mercedes Classe E ou similar) ou van executiva (Mercedes Classe V ou similar). O modelo exato depende do número de passageiros e de malas confirmados na reserva.';
  const SUPL_TRF = 'Suplementos por serviço: horário noturno (20h às 7h) + € 30; segundo hotel no mesmo transfer + € 30; assistência no check-in ou na detaxe (tax free) com o motorista, até 45 min, + € 40.';
  const FERIADOS = 'Feriados e datas especiais na França: + 50% a + 100%, sob consulta (1º de janeiro, Páscoa, 1º e 8 de maio, Ascensão, segunda-feira de Pentecostes, 14 de julho, 15 de agosto, 1º e 11 de novembro, 24, 25 e 31 de dezembro).';
  const EXTENSAO = 'Mudança de roteiro ou mais tempo no dia: sujeito à disponibilidade e cobrado pela hora (diurna € 80 / € 90 / € 100; noturna € 90 / € 100 / € 110, por faixa de passageiros).';
  const CONFIRMA = 'Até 24 horas antes do serviço, a equipe de reservas envia a confirmação final com os dados do motorista.';
  const DADOS = 'Para confirmar: nome completo, WhatsApp com DDI, voo ou trem (quando houver), data e hora de Paris, hotel ou endereço, número de passageiros (idade das crianças, se precisar de cadeirinha) e quantidade de malas.';
  const DICA_TRF = (espera) => ({ pt: [espera, DADOS, BAGAGEM, FROTA, SUPL_TRF, FERIADOS, CONFIRMA].filter(Boolean).join('\n\n') });
  const DICA_PAS = (extra) => ({ pt: [extra, 'Ingressos e refeições sempre à parte.', EXTENSAO, FERIADOS, BAGAGEM, CONFIRMA].filter(Boolean).join('\n\n') });

  const CANC = L('Cancelamento sempre por escrito. Com mais de 48 h de antecedência, sem penalidade; com menos de 48 h, cobrança de 100%. No-show: 100%.',
    'Cancellations in writing. More than 48 h before: no penalty; less than 48 h: 100% charged. No-show: 100%.',
    'Cancelación siempre por escrito. Con más de 48 h de antelación, sin penalidad; con menos de 48 h, se cobra el 100%. No-show: 100%.');
  const CANC_GUIA = L('Guias oficiais, por escrito: 30 dias ou mais de antecedência, sem custo; de 29 a 15 dias, 50%; 14 dias ou menos (ou no-show), 100%.',
    'Official guides, in writing: 30 days or more before, free; 29 to 15 days, 50%; 14 days or less (or no-show), 100%.',
    'Guías oficiales, por escrito: 30 días o más de antelación, sin costo; de 29 a 15 días, 50%; 14 días o menos (o no-show), 100%.');
  const CANC_TERC = L('Pré-pagamentos a fornecedores (ingressos, jantares, espetáculos, bilhetes) não são reembolsáveis. No-show: 100%.',
    'Prepayments to suppliers (tickets, dinners, shows) are non-refundable. No-show: 100%.',
    'Los prepagos a proveedores (entradas, cenas, espectáculos) no son reembolsables. No-show: 100%.');

  const AVISO_GUIA = L('Valores só dos honorários do guia: não incluem transporte, refeições nem ingressos.',
    'Prices cover the guide’s fee only: transport, meals and tickets are not included.',
    'Valores solo de los honorarios del guía: no incluyen transporte, comidas ni entradas.');
  const AVISO_EXP = L('Valores por pessoa, só da experiência descrita: não incluem transfer com motorista (pode ser contratado à parte).',
    'Prices per person, for the experience only: a private transfer is not included (it can be added).',
    'Valores por persona, solo de la experiencia: no incluyen traslado con chofer (se puede contratar aparte).');
  const DICA_GUIA = { pt: ['Hora suplementar pedida no dia: € 85 por hora, sujeita à disponibilidade do guia.',
    'Fones de ouvido (rádio-guia): € 4 por passageiro, obrigatórios em museus e passeios a pé em Paris para grupos acima de 4 passageiros.',
    '(*) Refeição do guia, quando não oferecida: € 40 (1 refeição) ou € 75 (2 refeições, em circuito).',
    'Hospedagem do guia em circuito e transporte ou táxi noturno do guia (após 22h ou antes das 7h): à parte, sob consulta.',
    'Feriados de 1º de janeiro, 1º de maio e 25 de dezembro: + 100% sobre a tarifa.',
    'Serviço de terceiros: a equipe confirma a agenda do guia em horário comercial do Brasil e responde por escrito. O transporte com motorista Perazzo pode ser contratado à parte.'].join('\n\n') };
  const DICA_EXP = (extra) => ({ pt: [extra, 'Serviço de parceiro, sob confirmação de disponibilidade: a equipe responde por escrito em horário comercial do Brasil. Informe a data, o horário, quantos adultos e crianças (com a idade) e a categoria desejada.', 'Traje adequado (esporte fino / elegante casual).'].filter(Boolean).join('\n\n') });

  /* quadro de valores das experiências: as duas temporadas do tarifário */
  const T1 = { t: L('Até 31/03/2027', 'Until 31/03/2027', 'Hasta 31/03/2027'), ate: '2027-03-31' };
  const T2 = { t: L('01/04/2027 a 31/03/2028', '01/04/2027 to 31/03/2028', '01/04/2027 a 31/03/2028'), de: '2027-04-01', ate: '2028-03-31' };
  const PP = { t: L('Por pessoa', 'Per person', 'Por persona') };
  const linha = (pt, en, valores, obs) => ({ nome: L(pt, en), valores, ...(obs ? { obs: L(obs) } : {}) });
  const OPCIONAIS = (premier) => ({ extra: true, titulo: L('Opcionais (por pessoa, mínimo 2 pessoas)', 'Options (per person, minimum 2 people)', 'Opcionales (por persona, mínimo 2 personas)'), colunas: [PP], linhas: [
    linha('Aniversário: taça de Champagne, fatia de bolo e vela', 'Birthday: glass of Champagne, slice of cake and candle', [30], premier ? 'No Service Premier do jantar 20h30: € 18' : ''),
    linha('Pedido de casamento: bolo, taça de Champagne, foto impressa e lembrança', 'Marriage proposal: cake, glass of Champagne, printed photo and keepsake', [42], premier ? 'No Service Premier do jantar 20h30: € 36' : ''),
    linha('Romântica: foto impressa e taça de Champagne (fora do Service Premier)', 'Romantic: printed photo and glass of Champagne (not in Service Premier)', [30]),
    linha('Tudo Champagne: Champagne Pommery no lugar dos vinhos', 'All Champagne: Pommery Champagne instead of the wines', [36]),
    linha('Caviar: 30 g de caviar Baeri francês + Champagne ou vodka (a partir de 01/04/2027)', 'Caviar: 30 g French Baeri caviar + Champagne or vodka (from 01/04/2027)', [142]),
  ] });

  let ordem = 0;
  /* serviço PRÓPRIO: venda livre a partir de D+3, preço por faixa de passageiros */
  const S = (o) => Object.assign({
    type: 'day', region: 'paris', modalidade: 'privativo', reserva: 'imediata', dataLivre: true, antecedencia: 3,
    idioma: IDI_PT, distance: '', effort: 'easy', stops: [], fotos: [], meeting: 'No seu hotel em Paris',
    includes: PAS_INC, notIncludes: PAS_NAO,
    price: 0, priceMode: 'tabela', tabela: ZERO(), priceNote: NOTA_PROPRIO, unidade: POR_SERVICO, cancel: CANC,
    min: 1, max: 7, payPolicy: 'full', status: 'live',
  }, o, { order: ++ordem });
  /* serviço SOB CONSULTA (terceiros, bilheteria, guias, VIP, Concierge Plus, grupos) */
  const C = (o) => S(Object.assign({ reserva: 'consulta', dataLivre: false, antecedencia: 0, priceNote: NOTA_CONSULTA, includes: { pt: [], en: [] }, notIncludes: { pt: [], en: [] }, cancel: CANC_TERC }, o));
  const op = (codigo, pt, en, es, tabela, extra) => Object.assign({ codigo, nome: L(pt, en, es), preco: 0, tabela }, extra || {});

  const tours = [
    /* ================= TRANSFERS PRIVATIVOS (2.1) ================= */
    S({ id: 'transfer-cdg', codigo: 'TRF-03', type: 'transfer', categoria: 'traslados', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'Aeroporto CDG ou o seu hotel', tabela: F(160, 170, 190),
      name: L('Transfer Aeroporto CDG ↔ Paris', 'CDG Airport ↔ Paris transfer', 'Traslado Aeropuerto CDG ↔ París'),
      tagline: L('Porta a porta, com o motorista esperando na saída do desembarque.', 'Door to door, with your driver waiting at arrivals.', 'Puerta a puerta, con el chofer esperando en la salida de llegadas.'),
      desc: { pt: 'Transfer privativo entre o Aeroporto Charles de Gaulle e o seu hotel ou endereço em Paris.\n\nNa chegada, o motorista espera logo após a retirada das bagagens, na saída da área de desembarque, com uma placa com o seu nome.',
              en: 'Private transfer between Charles de Gaulle Airport and your hotel or address in Paris.\n\nOn arrival, your driver waits right after baggage claim, at the arrivals exit, holding a sign with your name.' },
      dicas: DICA_TRF('Espera incluída: 60 minutos após o pouso no aeroporto e 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos. Em caso de atraso ou desencontro, chame o WhatsApp de plantão e emergências.'),
      photo: 'fotos/chauffeur-torre.webp', fotos: ['fotos/interior.webp', 'fotos/porta-torre.webp'] }),
    S({ id: 'transfer-orly', codigo: 'TRF-02', type: 'transfer', categoria: 'traslados', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'Aeroporto de Orly ou o seu hotel', tabela: F(140, 150, 170),
      name: L('Transfer Aeroporto de Orly ↔ Paris', 'Orly Airport ↔ Paris transfer', 'Traslado Aeropuerto de Orly ↔ París'),
      tagline: L('Chegada tranquila, sem fila de táxi nem susto com a bagagem.', 'A calm arrival: no taxi queue, no luggage stress.', 'Llegada tranquila, sin fila de taxi ni sustos con el equipaje.'),
      desc: { pt: 'Transfer privativo entre o Aeroporto de Orly e o seu hotel ou endereço em Paris.\n\nNa chegada, o motorista espera logo após a retirada das bagagens, na saída do desembarque, com uma placa com o seu nome.',
              en: 'Private transfer between Orly Airport and your hotel or address in Paris.\n\nOn arrival, your driver waits right after baggage claim, at the arrivals exit, holding a sign with your name.' },
      dicas: DICA_TRF('Espera incluída: 60 minutos após o pouso no aeroporto e 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/porta-torre.webp', fotos: ['fotos/interior.webp'] }),
    S({ id: 'transfer-gares', codigo: 'TRF-01', type: 'transfer', categoria: 'traslados', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'A estação de trem ou o seu hotel', tabela: F(110, 120, 140),
      name: L('Transfer estação de trem ↔ Paris', 'Train station ↔ Paris transfer', 'Traslado estación de tren ↔ París'),
      tagline: L('Gare du Nord, Gare de Lyon, Bercy e as outras estações de Paris.', 'Gare du Nord, Gare de Lyon, Bercy and the other Paris stations.', 'Gare du Nord, Gare de Lyon, Bercy y las demás estaciones de París.'),
      desc: { pt: 'Transfer privativo entre as estações de trem de Paris (Gare du Nord, Gare de Lyon, Bercy e outras) e o seu hotel ou endereço em Paris.\n\nO motorista espera no ponto de encontro combinado, com uma placa com o seu nome.',
              en: 'Private transfer between the Paris train stations (Gare du Nord, Gare de Lyon, Bercy and others) and your hotel or address in Paris.\n\nYour driver waits at the agreed meeting point with a sign bearing your name.' },
      dicas: DICA_TRF('Espera incluída: 30 minutos após a chegada do trem e 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/rua-torre.webp' }),
    S({ id: 'transfer-disney', codigo: 'TRF-04', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'O seu hotel ou o aeroporto', tabela: F(170, 180, 200),
      name: L('Transfer Disneyland ↔ Paris ou Aeroporto CDG', 'Disneyland ↔ Paris or CDG Airport transfer', 'Traslado Disneyland ↔ París o Aeropuerto CDG'),
      tagline: L('A família chega ao parque descansada, sem baldeação.', 'The family arrives at the park rested, no changes.', 'La familia llega al parque descansada, sin transbordos.'),
      desc: { pt: 'Transfer privativo entre os hotéis da Disneyland Paris e Paris ou o Aeroporto Charles de Gaulle, na chegada ou na partida.',
              en: 'Private arrival or departure transfer between the Disneyland Paris hotels and Paris or Charles de Gaulle Airport.' },
      dicas: DICA_TRF('Espera incluída: 60 minutos após o pouso no aeroporto e 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/chauffeur-invalides.webp' }),
    S({ id: 'transfer-disney-orly', codigo: 'TRF-05', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'O seu hotel ou o aeroporto', tabela: F(180, 190, 210),
      name: L('Transfer Disneyland ↔ Aeroporto de Orly', 'Disneyland ↔ Orly Airport transfer', 'Traslado Disneyland ↔ Aeropuerto de Orly'),
      tagline: L('Do avião ao hotel do parque, direto.', 'From the plane to the park hotel, direct.', 'Del avión al hotel del parque, directo.'),
      desc: { pt: 'Transfer privativo entre os hotéis da Disneyland Paris e o Aeroporto de Orly, na chegada ou na partida.',
              en: 'Private arrival or departure transfer between the Disneyland Paris hotels and Orly Airport.' },
      dicas: DICA_TRF('Espera incluída: 60 minutos após o pouso no aeroporto e 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/mercedes-invalides.webp' }),
    S({ id: 'transfer-cdg-orly', codigo: 'TRF-06', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'Aeroporto CDG ou Aeroporto de Orly', tabela: F(180, 190, 210),
      name: L('Transfer Aeroporto CDG ↔ Aeroporto de Orly', 'CDG Airport ↔ Orly Airport transfer', 'Traslado Aeropuerto CDG ↔ Aeropuerto de Orly'),
      tagline: L('Conexão entre os dois aeroportos de Paris, sem baldeação.', 'Connection between the two Paris airports, no changes.', 'Conexión entre los dos aeropuertos de París, sin transbordos.'),
      desc: { pt: 'Transfer privativo entre o Aeroporto Charles de Gaulle e o Aeroporto de Orly, para conexões entre voos.',
              en: 'Private transfer between Charles de Gaulle and Orly airports, for connecting flights.' },
      dicas: DICA_TRF('Espera incluída: 60 minutos após o pouso. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/interior.webp' }),
    S({ id: 'transfer-asterix', codigo: 'TRF-07', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'saida', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', tabela: F(190, 210, 230),
      name: L('Transfer Parc Astérix ↔ Paris', 'Parc Astérix ↔ Paris transfer', 'Traslado Parc Astérix ↔ París'),
      tagline: L('Do hotel ao parque, só a ida ou só a volta.', 'Hotel to the park, one way.', 'Del hotel al parque, solo ida o solo vuelta.'),
      desc: { pt: 'Transfer privativo de um trecho entre o seu hotel em Paris e o Parc Astérix. Para ida e volta no mesmo dia, veja "Ida e volta: parques e outlet".',
              en: 'Private one-way transfer between your hotel in Paris and Parc Astérix. For a same-day return, see “Return trip: parks and outlet”.' },
      dicas: DICA_TRF('Espera incluída: 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/chauffeur-invalides.webp' }),
    S({ id: 'transfer-vallee', codigo: 'TRF-08', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'saida', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', tabela: F(180, 190, 210),
      name: L('Transfer Outlet La Vallée Village ↔ Paris', 'La Vallée Village outlet ↔ Paris transfer', 'Traslado Outlet La Vallée Village ↔ París'),
      tagline: L('Compras sem se preocupar com a volta das sacolas.', 'Shopping without worrying about carrying the bags back.', 'Compras sin preocuparse por la vuelta de las bolsas.'),
      desc: { pt: 'Transfer privativo de um trecho entre o seu hotel em Paris e o outlet La Vallée Village. Para ida e volta no mesmo dia, veja "Ida e volta: parques e outlet".',
              en: 'Private one-way transfer between your hotel in Paris and the La Vallée Village outlet. For a same-day return, see “Return trip: parks and outlet”.' },
      dicas: DICA_TRF('Espera incluída: 15 minutos na saída do hotel. Tempo adicional cobrado por bloco de 30 minutos.'),
      photo: 'fotos/rua-torre.webp' }),
    S({ id: 'transfer-beauvais', codigo: 'TRF-09', type: 'transfer', categoria: 'traslados', region: 'arredores', transferInc: 'incluido', horaTipo: 'voo', idioma: IDI_TRF, includes: TRF_INC, notIncludes: TRF_NAO,
      duration: 'Por trecho', meeting: 'Aeroporto de Beauvais ou o seu hotel', tabela: F(360, 390, 420),
      name: L('Transfer Aeroporto de Beauvais ↔ Paris', 'Beauvais Airport ↔ Paris transfer', 'Traslado Aeropuerto de Beauvais ↔ París'),
      tagline: L('O aeroporto mais distante de Paris, com motorista à sua espera.', 'The airport farthest from Paris, with a driver waiting for you.', 'El aeropuerto más lejano de París, con chofer esperándote.'),
      desc: { pt: 'Transfer privativo entre o Aeroporto de Beauvais e o seu hotel ou endereço em Paris, com recepção com placa nominal na chegada.',
              en: 'Private transfer between Beauvais Airport and your hotel or address in Paris, with a name-sign welcome on arrival.' },
      dicas: DICA_TRF('O tempo de espera incluído é confirmado pela equipe de reservas; o tempo adicional é cobrado por bloco de 30 minutos.'),
      photo: 'fotos/mercedes-invalides.webp' }),
    C({ id: 'transfer-bourget', codigo: 'TRF-10', type: 'transfer', categoria: 'traslados', transferInc: 'incluido', idioma: IDI_PT, includes: TRF_INC, notIncludes: TRF_NAO, cancel: CANC,
      duration: 'Por trecho', meeting: 'Aeroporto de Le Bourget ou o seu hotel', unidade: POR_SERVICO,
      name: L('Transfer Le Bourget ↔ Paris (aviação executiva)', 'Le Bourget ↔ Paris transfer (private aviation)', 'Traslado Le Bourget ↔ París (aviación ejecutiva)'),
      tagline: L('Coordenação dedicada ao seu voo privativo.', 'Coordination dedicated to your private flight.', 'Coordinación dedicada a tu vuelo privado.'),
      desc: { pt: 'Transfer privativo entre os terminais de aviação executiva de Le Bourget e Paris. A recepção e o tempo de espera são coordenados com o seu voo, conforme o pedido.',
              en: 'Private transfer between the Le Bourget private aviation terminals and Paris. Welcome and waiting time are coordinated with your flight, as requested.' },
      dicas: { pt: [DADOS, BAGAGEM, SUPL_TRF, CONFIRMA].join('\n\n') },
      photo: 'fotos/mercedes-invalides.webp' }),
    C({ id: 'meet-greet', codigo: 'VIP-01', type: 'transfer', categoria: 'traslados', duration: 'Chegada, partida ou conexão', meeting: 'Aeroportos CDG e Orly; estações de trem de Paris',
      unidade: POR_SERVICO, priceNote: L('Valor por serviço, conforme o número de passageiros. Serviço com parceiro: a equipe confirma a disponibilidade.', 'Price per service, by number of passengers. Partner service: the team confirms availability.', 'Precio por servicio, según el número de pasajeros. Servicio con socio: el equipo confirma la disponibilidad.'),
      opcoes: [op('VIP-01', 'Aeroportos CDG e Orly', 'CDG and Orly airports', 'Aeropuertos CDG y Orly', F(180, 190, 200)), op('VIP-02', 'Estações de trem (Gare du Nord e outras)', 'Train stations (Gare du Nord and others)', 'Estaciones de tren (Gare du Nord y otras)', ZERO())],
      name: L('Meet & Greet — Assistência VIP no aeroporto', 'Meet & Greet — airport VIP assistance', 'Meet & Greet — asistencia VIP en el aeropuerto'),
      tagline: L('Recepção e acompanhamento na chegada, na partida ou na conexão.', 'Welcome and assistance on arrival, departure or connection.', 'Recepción y acompañamiento en la llegada, la salida o la conexión.'),
      desc: { pt: 'Assistência personalizada nos aeroportos CDG e Orly (e, sob consulta, nas estações de trem de Paris): recepção na chegada, apoio nos trâmites e na retirada das bagagens e acompanhamento até o seu veículo. Também na partida e nas conexões.',
              en: 'Personal assistance at CDG and Orly airports (and, on request, at the Paris train stations): welcome on arrival, help with formalities and baggage claim, and escort to your vehicle. Also on departure and for connections.' },
      dicas: { pt: 'Serviço de parceiro: a equipe confirma a disponibilidade e responde por escrito. Pode ser combinado com o transfer privativo.' },
      photo: 'fotos/chauffeur-invalides.webp' }),
    C({ id: 'sky-concierge', codigo: 'VIP-03', type: 'transfer', categoria: 'traslados', duration: 'Sob medida', meeting: 'O seu hotel ou endereço',
      name: L('Sky Concierge — despacho da bagagem no hotel', 'Sky Concierge — luggage check-in from your hotel', 'Sky Concierge — despacho del equipaje en el hotel'),
      tagline: L('A bagagem sai do hotel e é despachada por nós.', 'Your luggage leaves the hotel and we check it in for you.', 'Tu equipaje sale del hotel y lo despachamos nosotros.'),
      desc: { pt: 'Coleta e despacho exclusivo da sua bagagem a partir do hotel: você segue para o aeroporto sem malas.',
              en: 'Exclusive collection and check-in of your luggage from the hotel: you head to the airport without bags.' },
      photo: 'fotos/interior.webp' }),

    /* ================= CARRO COM MOTORISTA E IDA & VOLTA (2.2, 2.3) ================= */
    S({ id: 'motorista-disposicao', categoria: 'disposicao', horaTipo: 'saida', duration: '4, 6 ou 8 horas, ou por hora', meeting: 'Onde você estiver em Paris', includes: TRF_INC, notIncludes: TRF_NAO,
      opcoes: [op('DISP-02', '4 horas', '4 hours', '4 horas', F(320, 360, 400)), op('DISP-03', '6 horas', '6 hours', '6 horas', F(480, 540, 600)), op('DISP-04', '8 horas', '8 hours', '8 horas', F(640, 720, 800)),
               op('DISP-01', 'Hora avulsa diurna (7h às 20h)', 'Single daytime hour (7 am to 8 pm)', 'Hora suelta diurna (7 a 20 h)', F(80, 90, 100), { avulsa: true }), op('DISP-05', 'Hora avulsa noturna (20h às 7h)', 'Single night hour (8 pm to 7 am)', 'Hora suelta nocturna (20 a 7 h)', F(90, 100, 110), { avulsa: true })],
      name: L('Carro com motorista à disposição em Paris', 'Car with driver at your disposal in Paris', 'Auto con chofer a tu disposición en París'),
      tagline: L('Mais que um motorista: um concierge em Paris.', 'More than a driver: a concierge in Paris.', 'Más que un chofer: un concierge en París.'),
      desc: { pt: 'Um motorista à sua disposição por 4, 6 ou 8 horas, para passeio, compras ou negócios, com veículo executivo e paradas onde você quiser. A hora avulsa serve de referência para horas extras.',
              en: 'A driver at your disposal for 4, 6 or 8 hours, for sightseeing, shopping or business, with an executive vehicle and stops wherever you like. The single hour is also the reference for extra time.' },
      dicas: { pt: [DADOS, EXTENSAO, FERIADOS, CONFIRMA].join('\n\n') },
      photo: 'fotos/cat-motorista-torre.webp', fotos: ['fotos/interior.webp', 'fotos/mercedes-invalides.webp'] }),
    S({ id: 'ida-volta-parques', categoria: 'disposicao', region: 'arredores', horaTipo: 'saida', duration: 'Ida e volta no mesmo dia, horários marcados', includes: TRF_INC, notIncludes: IV_NAO,
      opcoes: [op('IV-01', 'Outlet La Vallée Village', 'La Vallée Village outlet', 'Outlet La Vallée Village', F(330, 360, 390)), op('IV-02', 'Disneyland Paris (parques)', 'Disneyland Paris (parks)', 'Disneyland París (parques)', F(330, 360, 390)), op('IV-03', 'Parc Astérix', 'Parc Astérix', 'Parc Astérix', F(360, 390, 420))],
      name: L('Ida e volta: parques e outlet', 'Return trip: parks and outlet', 'Ida y vuelta: parques y outlet'),
      tagline: L('Disneyland, Parc Astérix ou La Vallée Village, do seu hotel e de volta.', 'Disneyland, Parc Astérix or La Vallée Village, from your hotel and back.', 'Disneyland, Parc Astérix o La Vallée Village, desde tu hotel y de regreso.'),
      desc: { pt: 'Transfer privativo de ida e volta com horários marcados entre o seu hotel em Paris e os parques da Disneyland, o Parc Astérix ou o outlet La Vallée Village. Só o transporte: ingressos à parte.',
              en: 'Private return transfer at set times between your hotel in Paris and the Disneyland parks, Parc Astérix or the La Vallée Village outlet. Transport only: tickets are extra.' },
      dicas: { pt: ['Espera incluída: 15 minutos na saída do hotel, nos horários combinados.', DADOS, FERIADOS, CONFIRMA].join('\n\n') },
      photo: 'fotos/chauffeur-torre.webp' }),
    S({ id: 'ida-volta-noite', categoria: 'disposicao', horaTipo: 'saida', duration: 'Ida e volta, horários marcados', includes: TRF_INC, notIncludes: IV_NAO,
      opcoes: [op('IV-04', 'Bateaux Parisiens (almoço ou jantar)', 'Bateaux Parisiens (lunch or dinner)', 'Bateaux Parisiens (almuerzo o cena)', F(340, 370, 400)), op('IV-05', 'Moulin Rouge (jantar ou espetáculo)', 'Moulin Rouge (dinner or show)', 'Moulin Rouge (cena o espectáculo)', F(340, 370, 400)), op('IV-06', 'Jantar em restaurante em Paris', 'Dinner at a restaurant in Paris', 'Cena en un restaurante de París', F(340, 370, 400))],
      name: L('Ida e volta: jantar, cruzeiro ou espetáculo', 'Return trip: dinner, cruise or show', 'Ida y vuelta: cena, crucero o espectáculo'),
      tagline: L('Do hotel ao restaurante, ao Sena ou ao Moulin Rouge, e de volta.', 'Hotel to the restaurant, the Seine or the Moulin Rouge, and back.', 'Del hotel al restaurante, al Sena o al Moulin Rouge, y de regreso.'),
      desc: { pt: 'Transfer privativo de ida e volta com horários marcados entre o seu hotel e o restaurante, o embarque do Bateaux Parisiens ou o Moulin Rouge. Só o transporte: refeição e ingresso à parte (podem ser pedidos à equipe).',
              en: 'Private return transfer at set times between your hotel and the restaurant, the Bateaux Parisiens pier or the Moulin Rouge. Transport only: meal and ticket are extra (the team can book them).' },
      dicas: { pt: ['Espera incluída: 15 minutos na saída do hotel, nos horários combinados.', SUPL_TRF, FERIADOS, CONFIRMA].join('\n\n') },
      photo: 'fotos/cat-paris-noite.webp', fotos: ['fotos/sena-torre.webp'] }),

    /* ================= EXCURSÕES — PARIS E ARREDORES (2.4) ================= */
    S({ id: 'city-tour-paris', type: 'walk', categoria: 'paris', horaTipo: 'saida', duration: '4 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-03', 'Half Day · 4 horas', 'Half day · 4 hours', 'Medio día · 4 horas', F(380, 420, 490)), op('EXC-04', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(650, 690, 760))],
      name: L('City Tour Paris', 'Paris City Tour', 'City Tour París'), tagline: {"pt":"Os segredos e o charme de Paris, no seu ritmo.","en":"The secrets and charm of Paris, at your own pace.","es":"Los secretos y el encanto de París, a tu ritmo."}, desc: {"pt":"Descubra os segredos e o charme da cidade mais visitada do mundo a bordo de um veículo confortável, com motorista que fala português: uma experiência exclusiva, no seu ritmo, desenhada para brasileiros que buscam um atendimento personalizado.\n\nPartida aconselhada a partir das 8h. Funciona diariamente (exceto feriados especiais). Na opção de 8 h, é possível reservar um restaurante.","en":"Discover the secrets and charm of the world’s most visited city aboard a comfortable vehicle, with a Portuguese-speaking driver: an exclusive experience at your own pace.\n\nSuggested start from 8 am. Runs daily (except special holidays). With the 8-hour option, a restaurant can be booked."},
      dicas: DICA_PAS(''), photo: 'fotos/rua-torre.webp', fotos: ['fotos/sena-torre.webp', 'fotos/louvre.webp', 'fotos/petit-palais.webp'] }),
    S({ id: 'paris-by-night', type: 'walk', categoria: 'paris', horaTipo: 'saida', duration: '3 h (19h às 22h) ou 5 h', meeting: 'No seu hotel em Paris, ao entardecer',
      opcoes: [op('EXC-01', '3 horas (19h às 22h)', '3 hours (7 to 10 pm)', '3 horas (19 a 22 h)', F(290, 320, 390)), op('EXC-02', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(450, 480, 550))],
      name: L('Paris by Night', 'Paris by Night', 'París de noche'), tagline: {"pt":"A magia noturna de Paris, com segurança e elegância.","en":"The magic of Paris at night, safely and in style.","es":"La magia nocturna de París, con seguridad y elegancia."}, desc: {"pt":"Viva a magia noturna de Paris com a segurança e a elegância de um atendimento personalizado.\n\nAs partidas acompanham o pôr do sol: das 18h no inverno até as 22h no auge do verão europeu. Na opção de 5 h, é possível reservar um restaurante e o motorista fica à disposição.","en":"Experience the magic of Paris at night with the safety and elegance of a personal service.\n\nDepartures follow the sunset: from 6 pm in winter to 10 pm at the height of the European summer. With the 5-hour option, a restaurant can be booked and the driver stays at your disposal."},
      dicas: DICA_PAS(''), photo: 'fotos/cat-paris-noite.webp', fotos: ['fotos/paris-panorama-1440.webp'] }),
    S({ id: 'versalhes', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '4 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-05', 'Half Day · 4 horas', 'Half day · 4 hours', 'Medio día · 4 horas', F(360, 400, 470)), op('EXC-06', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(630, 670, 740))],
      name: L('Palácio de Versalhes', 'Palace of Versailles', 'Palacio de Versalles'), tagline: {"pt":"O símbolo máximo do poder real francês, sem trem nem ônibus de excursão.","en":"The ultimate symbol of French royal power, no train or coach.","es":"El símbolo máximo del poder real francés, sin tren ni autobús."}, desc: {"pt":"Patrimônio Mundial da UNESCO, o Palácio de Versalhes é o símbolo máximo do poder real e da sofisticação francesa. Você descobrirá a grandiosidade da residência oficial dos reis, com mais de 700 cômodos e 67.000 m² de pura arte.\n\nPartida aconselhada a partir das 8h. Fechado às segundas-feiras; aberto das 9h às 17h30/18h30.","en":"A UNESCO World Heritage Site, the Palace of Versailles is the ultimate symbol of royal power and French refinement: the official residence of the kings, with more than 700 rooms and 67,000 m² of pure art.\n\nSuggested start from 8 am. Closed on Mondays; open 9 am to 5:30/6:30 pm."},
      dicas: DICA_PAS('O palácio fecha às segundas-feiras.'), photo: 'fotos/cat-versalhes.webp' }),
    S({ id: 'giverny', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '5 h (Half Day) ou 8 h (Full Day)', temporada: { de: '04-01', ate: '11-01' },
      opcoes: [op('EXC-07', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(480, 520, 570)), op('EXC-08', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(680, 720, 790))],
      name: L('Giverny — Casa e jardins de Monet', 'Giverny — Monet’s house and gardens', 'Giverny — Casa y jardines de Monet'), tagline: {"pt":"A casa e os jardins onde Monet viveu por 43 anos.","en":"The house and gardens where Monet lived for 43 years.","es":"La casa y los jardines donde Monet vivió 43 años."}, desc: {"pt":"Uma jornada rumo ao universo de Claude Monet, o mestre do Impressionismo. A pouco mais de uma hora de Paris, o vilarejo de Giverny abriga a casa e os jardins onde o artista viveu por 43 anos e imortalizou obras como \"As Ninfeias\" e \"A Ponte Japonesa\".\n\nAberto de 1º de abril a 1º de novembro (fechado no inverno), das 10h às 18h. Partida aconselhada a partir das 9h.","en":"A journey into the world of Claude Monet, master of Impressionism. Just over an hour from Paris, the village of Giverny is home to the house and gardens where he lived for 43 years and painted \"Water Lilies\" and \"The Japanese Bridge\".\n\nOpen 1 April to 1 November (closed in winter), 10 am to 6 pm. Suggested start from 9 am."},
      dicas: DICA_PAS('Giverny funciona de 1º de abril a 1º de novembro: fora disso não há saídas.'), photo: 'fotos/cat-giverny.webp' }),
    S({ id: 'versalhes-giverny', codigo: 'EXC-09', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '8 horas', temporada: { de: '04-01', ate: '11-01' }, tabela: F(680, 720, 790),
      name: L('Versalhes e Giverny no mesmo dia', 'Versailles and Giverny in one day', 'Versalles y Giverny en un día'), tagline: {"pt":"Dois tesouros do patrimônio francês num roteiro exclusivo.","en":"Two treasures of French heritage in one exclusive route.","es":"Dos tesoros del patrimonio francés en una ruta exclusiva."}, desc: {"pt":"Para quem quer otimizar o tempo em Paris e arredores: um roteiro exclusivo que une Versalhes e Giverny. Restaurante em Giverny sob reserva.\n\nDisponível de abril a novembro. Partida aconselhada a partir das 9h. Versalhes fecha às segundas-feiras.","en":"For travellers who want to make the most of their time: an exclusive route combining Versailles and Giverny. Restaurant in Giverny on request.\n\nAvailable April to November. Suggested start from 9 am. Versailles is closed on Mondays."},
      dicas: DICA_PAS('Giverny funciona de 1º de abril a 1º de novembro. Versalhes fecha às segundas-feiras.'), photo: 'fotos/cat-giverny.webp', fotos: ['fotos/cat-versalhes.webp'] }),
    S({ id: 'paris-versalhes', codigo: 'EXC-10', categoria: 'paris', horaTipo: 'saida', duration: '8 horas', tabela: F(640, 680, 750),
      name: L('Paris e Versalhes no mesmo dia', 'Paris and Versailles in one day', 'París y Versalles en un día'), tagline: {"pt":"O coração e o esplendor da França num único dia.","en":"The heart and splendour of France in a single day.","es":"El corazón y el esplendor de Francia en un solo día."}, desc: {"pt":"Um roteiro integrado que revela o coração e o esplendor da França em um único dia: começa com um City Tour personalizado por Paris e segue para a grandiosidade do Palácio de Versalhes. Restaurante em Paris ou em Versalhes sob reserva.\n\nPartida aconselhada a partir das 8h. Versalhes fecha às segundas-feiras.","en":"An integrated route revealing the heart and splendour of France in a single day: a personalised Paris City Tour, then the grandeur of the Palace of Versailles. Restaurant in Paris or Versailles on request.\n\nSuggested start from 8 am. Versailles is closed on Mondays."},
      dicas: DICA_PAS('Versalhes fecha às segundas-feiras.'), photo: 'fotos/louvre.webp', fotos: ['fotos/cat-versalhes.webp'] }),
    S({ id: 'fontainebleau', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '5 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-11', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(480, 520, 570)), op('EXC-12', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(680, 720, 790))],
      name: L('Castelo de Fontainebleau', 'Château de Fontainebleau', 'Castillo de Fontainebleau'), tagline: {"pt":"Sete séculos de soberanos, a 70 km de Paris.","en":"Seven centuries of sovereigns, 70 km from Paris.","es":"Siete siglos de soberanos, a 70 km de París."}, desc: {"pt":"A apenas 70 km de Paris, o Castelo Real de Fontainebleau é um tesouro da arquitetura francesa e o único habitado continuamente por soberanos durante sete séculos. De Francisco I a Napoleão III, cada monarca deixou a sua marca.\n\nFechado às terças-feiras; aberto das 9h30 às 17h/18h. Partida aconselhada a partir das 9h.","en":"Just 70 km from Paris, the royal Château de Fontainebleau is a treasure of French architecture and the only one lived in by sovereigns for seven centuries. From Francis I to Napoleon III, every monarch left a mark.\n\nClosed on Tuesdays; open 9:30 am to 5/6 pm. Suggested start from 9 am."},
      dicas: DICA_PAS('O castelo fecha às terças-feiras.'), photo: 'fotos/mercedes-invalides.webp' }),
    S({ id: 'chantilly', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '5 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-13', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(480, 520, 570)), op('EXC-14', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(680, 720, 790))],
      name: L('Castelo de Chantilly', 'Château de Chantilly', 'Castillo de Chantilly'), tagline: {"pt":"A segunda maior coleção de pinturas antigas da França.","en":"France’s second-largest collection of old paintings.","es":"La segunda mayor colección de pintura antigua de Francia."}, desc: {"pt":"A apenas 45 minutos de Paris, o Castelo de Chantilly é indispensável para os amantes da arte e da história. Lar do Museu Condé, tem a segunda maior coleção de pinturas antigas da França, superada apenas pelo Louvre, com obras-primas de Rafael, Ingres e Delacroix.\n\nFechado às terças-feiras; aberto das 10h às 17h/18h. Partida aconselhada a partir das 9h.","en":"Just 45 minutes from Paris, the Château de Chantilly is a must for art and history lovers. Home of the Musée Condé, it holds France’s second-largest collection of old paintings after the Louvre, with masterpieces by Raphael, Ingres and Delacroix.\n\nClosed on Tuesdays; open 10 am to 5/6 pm. Suggested start from 9 am."},
      dicas: DICA_PAS('O castelo fecha às terças-feiras.'), photo: 'fotos/cat-chantilly.webp' }),
    S({ id: 'vaux-le-vicomte', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '5 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-15', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(480, 520, 570)), op('EXC-16', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(680, 720, 790))],
      name: L('Castelo de Vaux-le-Vicomte', 'Château de Vaux-le-Vicomte', 'Castillo de Vaux-le-Vicomte'), tagline: {"pt":"A obra-prima que despertou a inveja do Rei Sol.","en":"The masterpiece that made the Sun King jealous.","es":"La obra maestra que despertó la envidia del Rey Sol."}, desc: {"pt":"A 50 km de Paris, a obra-prima que despertou a admiração e a inveja do Rei Sol. Vaux-le-Vicomte é a expressão máxima da harmonia entre arquitetura e paisagismo, fruto da união dos gênios Le Vau, Le Brun e Le Nôtre: uma propriedade do século XVII realizada a pedido de Nicolas Fouquet.\n\nDe março a novembro, das 10h às 18h. De maio a outubro, noites com velas (horário a confirmar com a equipe).","en":"50 km from Paris, the masterpiece that stirred the admiration and envy of the Sun King. Vaux-le-Vicomte is a rare harmony of architecture and landscape, by Le Vau, Le Brun and Le Nôtre: a 17th-century estate built for Nicolas Fouquet.\n\nMarch to November, 10 am to 6 pm. May to October, candlelit evenings (times confirmed by the team)."},
      dicas: DICA_PAS(''), photo: 'fotos/chauffeur-invalides.webp' }),
    S({ id: 'chartres', categoria: 'paris', region: 'arredores', horaTipo: 'saida', duration: '5 h (Half Day) ou 8 h (Full Day)',
      opcoes: [op('EXC-17', 'Half Day · 5 horas', 'Half day · 5 hours', 'Medio día · 5 horas', F(480, 520, 570)), op('EXC-18', 'Full Day · 8 horas', 'Full day · 8 hours', 'Día completo · 8 horas', F(680, 720, 790))],
      name: L('Catedral de Chartres', 'Chartres Cathedral', 'Catedral de Chartres'), tagline: {"pt":"O lendário \"Azul de Chartres\" e o labirinto medieval.","en":"The legendary \"Chartres blue\" and the medieval labyrinth.","es":"El legendario \"azul de Chartres\" y el laberinto medieval."}, desc: {"pt":"Uma das obras-primas da arquitetura gótica mundial e Patrimônio da UNESCO, a Catedral de Chartres fica a cerca de 1 hora de Paris. É famosa pelos vitrais dos séculos XII e XIII, que preservam o lendário \"Azul de Chartres\", e pelo labirinto medieval preservado até hoje.\n\nTodos os dias. Partida aconselhada a partir das 9h.","en":"A masterpiece of Gothic architecture and a UNESCO site, Chartres Cathedral is about an hour from Paris, famous for its 12th and 13th-century stained glass with the legendary \"Chartres blue\" and its medieval labyrinth preserved to this day.\n\nEvery day. Suggested start from 9 am."},
      dicas: DICA_PAS(''), photo: 'fotos/cat-chartres.webp' }),

    /* ================= REGIÕES DA FRANÇA E BÉLGICA (2.5) ================= */
    S({ id: 'champagne', codigo: 'REG-01', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '10 horas', tabela: F(940, 1020, 1120),
      name: L('Champagne: Reims e Épernay', 'Champagne: Reims and Épernay', 'Champagne: Reims y Épernay'), tagline: {"pt":"Degustação sem preocupação com o volante.","en":"Tastings without worrying about driving.","es":"Degustaciones sin preocuparse por el volante."}, desc: {"pt":"A sofisticação da região de Champagne num tour exclusivo de dia inteiro, para quem aprecia história e vinhos. O roteiro começa em Reims, com a imponente Catedral Notre-Dame, patrimônio da UNESCO e local de coroação dos reis franceses, e a Porta de Marte, o arco mais largo do mundo romano; segue para Épernay.\n\nPartida aconselhada a partir das 8h. Restaurante em Reims ou Épernay sob reserva.","en":"The sophistication of the Champagne region on an exclusive full-day tour. It starts in Reims, with the Notre-Dame Cathedral, a UNESCO site where French kings were crowned, and the Mars Gate, the widest arch of the Roman world; then on to Épernay.\n\nSuggested start from 8 am. Restaurant in Reims or Épernay on request."},
      notIncludes: { pt: ['Visitas às caves e degustações (pedir disponibilidade e valores)', 'Ingressos', 'Refeições', 'Gorjeta (opcional)'], en: ['Cellar visits and tastings (ask for availability and prices)', 'Entrance tickets', 'Meals', 'Tips (optional)'] },
      dicas: DICA_PAS('Peça a disponibilidade e os valores das caves com antecedência.'), photo: 'fotos/interior.webp', fotos: ['fotos/porta-torre.webp'] }),
    S({ id: 'vale-do-loire', codigo: 'REG-02', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas (até 3 castelos)', tabela: F(980, 1090, 1190),
      name: L('Vale do Loire: até 3 castelos', 'Loire Valley: up to 3 châteaux', 'Valle del Loira: hasta 3 castillos'), tagline: {"pt":"Chambord, Chenonceau e o Clos Lucé de Da Vinci.","en":"Chambord, Chenonceau and Da Vinci’s Clos Lucé.","es":"Chambord, Chenonceau y el Clos Lucé de Da Vinci."}, desc: {"pt":"Um dia de realeza no coração histórico da França, no refúgio favorito dos reis franceses. O passeio revela o majestoso Castelo de Chambord, o romântico Castelo de Chenonceau e o Clos Lucé, a última morada de Leonardo da Vinci.\n\nPartida aconselhada a partir das 7h30. Restaurante em Amboise sob reserva.","en":"A royal day in the historic heart of France, the favourite retreat of French kings: majestic Chambord, romantic Chenonceau and the Clos Lucé, Leonardo da Vinci’s last home.\n\nSuggested start from 7:30 am. Restaurant in Amboise on request."},
      dicas: DICA_PAS(''), photo: 'fotos/porta-torre.webp', fotos: ['fotos/interior.webp'] }),
    S({ id: 'lisieux', codigo: 'REG-03', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '8 horas', tabela: F(730, 840, 940),
      name: L('Lisieux — Santa Teresinha', 'Lisieux — Saint Thérèse', 'Lisieux — Santa Teresita'), tagline: {"pt":"O segundo destino de peregrinação mais importante da França.","en":"France’s second most important pilgrimage site.","es":"El segundo destino de peregrinación más importante de Francia."}, desc: {"pt":"Lisieux é dedicada à vida e ao legado de Santa Teresinha do Menino Jesus, tão querida pelos brasileiros. Com o motorista em português, você conhece a suntuosa Basílica de Santa Teresinha.\n\nPartida aconselhada a partir das 7h30. Restaurante típico da região sob reserva.","en":"Lisieux is devoted to the life and legacy of Saint Thérèse of the Child Jesus, so dear to Brazilians. With our Portuguese-speaking driver, you visit the magnificent Basilica of Saint Thérèse.\n\nSuggested start from 7:30 am. Local restaurant on request."},
      dicas: DICA_PAS(''), photo: 'fotos/cat-lisieux.webp' }),
    S({ id: 'etretat-rouen', codigo: 'REG-04', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas', tabela: F(990, 1100, 1200),
      name: L('Étretat e Rouen', 'Étretat and Rouen', 'Étretat y Ruan'), tagline: {"pt":"As falésias que inspiraram Monet e a \"Cidade dos Cem Campanários\".","en":"The cliffs that inspired Monet and the \"City of a Hundred Spires\".","es":"Los acantilados que inspiraron a Monet y la \"Ciudad de los Cien Campanarios\"."}, desc: {"pt":"A Normandia em um roteiro que une paisagens naturais e história. Começamos pelas falésias de Étretat, cujos arcos de pedra calcária e águas cor de esmeralda inspiraram Monet e Courbet. Em seguida, Rouen, a \"Cidade dos Cem Campanários\", com suas ruas medievais.\n\nPartida aconselhada a partir das 7h30.","en":"Normandy on a route that blends nature and history: the cliffs of Étretat, whose limestone arches and emerald waters inspired Monet and Courbet, then Rouen, the \"City of a Hundred Spires\", with its medieval streets.\n\nSuggested start from 7:30 am."},
      dicas: DICA_PAS(''), photo: 'fotos/cat-etretat.webp' }),
    S({ id: 'normandia', codigo: 'REG-05', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas', tabela: F(990, 1100, 1200),
      name: L('Normandia e as praias do Desembarque', 'Normandy and the D-Day beaches', 'Normandía y las playas del Desembarco'), tagline: {"pt":"Os cenários da maior operação militar da Segunda Guerra.","en":"The scenes of the largest military operation of WWII.","es":"Los escenarios de la mayor operación militar de la Segunda Guerra."}, desc: {"pt":"Uma experiência histórica profunda pelos cenários da maior operação militar da Segunda Guerra Mundial. Nosso tour exclusivo em português passa pelas Praias do Desembarque, com flexibilidade para visitar museus locais e explorar os vestígios da operação no seu ritmo.\n\nPartida aconselhada a partir das 7h30. Dia longo: com motorista, você descansa no caminho.","en":"A profound historical experience through the scenes of the largest military operation of World War II. Our exclusive Portuguese-language tour visits the D-Day beaches, with time for local museums at your own pace.\n\nSuggested start from 7:30 am."},
      dicas: DICA_PAS(''), photo: 'fotos/mercedes-invalides.webp' }),
    S({ id: 'honfleur-deauville', codigo: 'REG-06', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas', tabela: F(990, 1100, 1200),
      name: L('Honfleur, Trouville e Deauville', 'Honfleur, Trouville and Deauville', 'Honfleur, Trouville y Deauville'), tagline: {"pt":"O art de vivre normando, no litoral francês.","en":"The Norman art de vivre on the French coast.","es":"El art de vivre normando en la costa francesa."}, desc: {"pt":"O verdadeiro art de vivre normando, com flexibilidade para paradas fotográficas ou um almoço em restaurante típico. Uma experiência sob medida que une lazer, elegância e cultura no litoral francês.\n\nPartida aconselhada a partir das 7h30.","en":"The true Norman art de vivre, with time for photo stops or lunch at a local restaurant. A tailor-made day of leisure, elegance and culture on the French coast.\n\nSuggested start from 7:30 am."},
      dicas: DICA_PAS(''), photo: 'fotos/sena-torre.webp' }),
    S({ id: 'bruges', codigo: 'REG-07', categoria: 'franca', region: 'belgica', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas', tabela: F(1020, 1130, 1230),
      name: L('Bruges ou Bruxelas (Bélgica)', 'Bruges or Brussels (Belgium)', 'Brujas o Bruselas (Bélgica)'),
      tagline: L('Um dia na Bélgica: a “Veneza do Norte” ou a capital.', 'A day in Belgium: the “Venice of the North” or the capital.', 'Un día en Bélgica: la “Venecia del Norte” o la capital.'),
      desc: { pt: 'Cruze a fronteira num dia inteiro com saída de Paris. Bruges, uma das cidades medievais mais preservadas da Europa e Patrimônio Mundial da UNESCO, é conhecida como a "Veneza do Norte" pelos seus canais, com a Grande Praça, o Campanário e a Igreja de Notre-Dame. Ou Bruxelas, a capital belga, com a Grand-Place.\n\nEscolha uma das duas cidades na reserva. Partida aconselhada a partir das 7h30.',
              en: 'Cross the border on a full day from Paris. Bruges, one of Europe’s best-preserved medieval cities and a UNESCO site, is known as the “Venice of the North” for its canals, with the Grand Place, the Belfry and the Church of Our Lady. Or Brussels, the Belgian capital, with its Grand-Place.\n\nChoose one of the two cities when booking. Suggested start from 7:30 am.' },
      dicas: DICA_PAS(''), photo: 'fotos/cat-bruges.webp' }),
    S({ id: 'borgonha', codigo: 'REG-08', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '12 horas', tabela: F(1000, 1110, 1210),
      name: L('Borgonha: Beaune e Dijon', 'Burgundy: Beaune and Dijon', 'Borgoña: Beaune y Dijon'), tagline: {"pt":"A capital dos vinhos da Borgonha e suas caves seculares.","en":"Burgundy’s wine capital and its centuries-old cellars.","es":"La capital del vino de Borgoña y sus bodegas centenarias."}, desc: {"pt":"A essência da Borgonha num dia inteiro para os apreciadores de vinho e de história. Em Beaune, a capital dos vinhos da região, ruas estreitas guardam caves seculares e o icônico museu Hospícios de Beaune, com a oportunidade de degustar rótulos de fama internacional.\n\nPartida aconselhada a partir das 7h30. Restaurante típico em Beaune sob reserva.","en":"The essence of Burgundy on a full day for wine and history lovers. In Beaune, the region’s wine capital, narrow streets hide centuries-old cellars and the iconic Hospices de Beaune, with tastings of world-famous wines.\n\nSuggested start from 7:30 am. Local restaurant in Beaune on request."},
      dicas: DICA_PAS(''), photo: 'fotos/interior.webp' }),
    S({ id: 'mont-saint-michel', codigo: 'REG-09', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '13 horas', tabela: F(1100, 1210, 1310),
      name: L('Monte Saint-Michel (Abadia)', 'Mont-Saint-Michel (Abbey)', 'Monte Saint-Michel (Abadía)'), tagline: {"pt":"A fortaleza inexpugnável e a abadia do ano 708.","en":"The impregnable fortress and its abbey from the year 708.","es":"La fortaleza inexpugnable y su abadía del año 708."}, desc: {"pt":"Um dos destinos mais impressionantes do mundo e Patrimônio Mundial da UNESCO. Esta fortaleza inexpugnável, símbolo da identidade francesa, abriga uma abadia beneditina cuja origem remonta ao ano 708, em honra a São Miguel Arcanjo, cuja estátua culmina a 170 metros de altura.\n\nPartida aconselhada a partir das 7h. Longe de Paris: o carro privativo poupa horas de conexão.","en":"One of the world’s most striking sights and a UNESCO World Heritage Site. This impregnable fortress, a symbol of French identity, shelters a Benedictine abbey dating back to 708, crowned by the statue of Saint Michael 170 metres high.\n\nSuggested start from 7 am."},
      dicas: DICA_PAS(''), photo: 'fotos/cat-mont-saint-michel.webp' }),
    S({ id: 'alsacia', codigo: 'REG-10', categoria: 'franca', region: 'franca', idioma: IDI_REG, horaTipo: 'saida', duration: '13 horas', tabela: F(1280, 1390, 1490),
      name: L('Alsácia: Estrasburgo ou Colmar', 'Alsace: Strasbourg or Colmar', 'Alsacia: Estrasburgo o Colmar'), tagline: {"pt":"Casas de enxaimel, ruas floridas e a \"Pequena Veneza\".","en":"Half-timbered houses, flowered streets and \"Little Venice\".","es":"Casas de entramado, calles floridas y la \"Pequeña Venecia\"."}, desc: {"pt":"A magia da Alsácia, onde as culturas francesa e alemã se encontram num cenário de conto de fadas. O passeio leva você a Estrasburgo ou a Colmar, a joia da região, famosa pelas casas de enxaimel coloridas, ruas floridas e os canais da \"Pequena Veneza\".\n\nO roteiro prevê cerca de 2h30 de visita na cidade escolhida; o trajeto de carro é de cerca de 10 horas (ida e volta). Partida aconselhada a partir das 7h.","en":"The magic of Alsace, where French and German cultures meet in a fairy-tale setting: Strasbourg or Colmar, the jewel of the region, with colourful half-timbered houses, flowered streets and the canals of \"Little Venice\".\n\nAbout 2h30 in the chosen town; about 10 hours of driving (return). Suggested start from 7 am."},
      dicas: DICA_PAS(''), photo: 'fotos/rua-torre.webp' }),
    C({ id: 'viagem-sob-medida', codigo: 'CIRC-01', categoria: 'franca', region: 'franca', idioma: IDI_REG, duration: '2 dias ou mais', meeting: 'A combinar', tabela: F(820, 960, 1060),
      unidade: L('por diária', 'per day', 'por día'), includes: PAS_INC, notIncludes: { pt: ['Hospedagem e refeições do passageiro', 'Ingressos', 'Gorjeta (opcional)'], en: ['Passenger accommodation and meals', 'Entrance tickets', 'Tips (optional)'] },
      cancel: L('Cancelamento por escrito. Viagens e circuitos sob medida: com menos de 7 dias de antecedência, cobrança de 100%. No-show: 100%.', 'Cancellations in writing. Tailor-made trips: less than 7 days before, 100% charged. No-show: 100%.', 'Cancelación por escrito. Viajes a medida: con menos de 7 días, se cobra el 100%. No-show: 100%.'),
      priceNote: L('Valor por diária, conforme o número de passageiros (8 horas e cerca de 200 km por dia). Com pernoite fora de Paris, soma-se € 140 por diária de hotel e refeições do motorista. Roteiro confirmado com a equipe.', 'Price per day, by number of passengers (8 hours and about 200 km a day). With overnight stays outside Paris, add € 140 a day for the driver’s hotel and meals. Itinerary confirmed with the team.', 'Precio por día, según el número de pasajeros (8 horas y unos 200 km por día). Con pernocte fuera de París, se suman € 140 por día de hotel y comidas del chofer. Itinerario confirmado con el equipo.'),
      name: L('Viagem sob medida pela França', 'Tailor-made trip across France', 'Viaje a medida por Francia'),
      tagline: L('Circuitos de 2 dias ou mais, com o mesmo motorista.', 'Circuits of 2 days or more, with the same driver.', 'Circuitos de 2 días o más, con el mismo chofer.'),
      desc: { pt: 'Circuitos sob medida pela França, de 2 dias ou mais, com o mesmo motorista do começo ao fim (8 horas e cerca de 200 km por dia). Conte as regiões que quer conhecer: a equipe confirma o roteiro e a cotação.',
              en: 'Tailor-made circuits across France, 2 days or more, with the same driver from start to finish (8 hours and about 200 km a day). Tell us the regions you want to see: the team confirms the route and the quote.' },
      dicas: { pt: ['Ingressos sempre à parte.', FERIADOS, BAGAGEM].join('\n\n') },
      photo: 'fotos/paris-panorama-1440.webp' }),

    /* ================= SENA, TORRE EIFFEL E ESPETÁCULOS (2.7 + aditivo 02) ================= */
    C({ id: 'bateaux-almoco', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 48, unidade: POR_PESSOA, duration: '2 horas · embarque 12h45', meeting: 'Port de la Bourdonnais, aos pés da Torre Eiffel', aviso: AVISO_EXP,
      name: L('Bateaux Parisiens — almoço no Sena (12h45)', 'Bateaux Parisiens — lunch on the Seine (12:45)', 'Bateaux Parisiens — almuerzo en el Sena (12:45)'),
      tagline: L('Cruzeiro gastronômico de 2 horas, em barco envidraçado.', 'A 2-hour dining cruise in a glass-roofed boat.', 'Crucero gastronómico de 2 horas en barco acristalado.'),
      desc: { pt: 'Almoço de gastronomia francesa preparada a bordo, num barco panorâmico envidraçado, no percurso completo pelo Sena (2 horas), com serviço de maîtres d’hôtel.\n\nCada categoria define a mesa e o menu: Étoile (centro do barco), Découverte (vista panorâmica), Privilège (janela panorâmica), Premier (proa) e Premier Baie Vitrée (proa, junto à janela). Todas com aperitivo, entrada, prato, sobremesa, café e vinho; Privilège e Premier com queijo.',
              en: 'French cuisine prepared on board a glass-roofed panoramic boat, on the full Seine route (2 hours), with maître d’hôtel service.\n\nEach category sets the table and menu: Étoile (centre), Découverte (panoramic view), Privilège (window), Premier (bow) and Premier Baie Vitrée (bow, by the window). All with aperitif, starter, main, dessert, coffee and wine; Privilège and Premier add cheese.' },
      quadros: [{ titulo: L('Valores por pessoa, pela data da viagem', 'Prices per person, by travel date', 'Valores por persona, según la fecha del viaje'), colunas: [T1, T2], linhas: [
        linha('Service Étoile (adulto)', 'Service Étoile (adult)', [93, 95]), linha('Service Découverte (adulto)', 'Service Découverte (adult)', [105, 106]),
        linha('Service Privilège — janela (adulto)', 'Service Privilège — window (adult)', [117, 118]), linha('Service Premier — proa (adulto ou criança)', 'Service Premier — bow (adult or child)', [140, 142]),
        linha('Service Premier Baie Vitrée — proa, janela (adulto ou criança)', 'Service Premier Baie Vitrée — bow, window (adult or child)', [158, 159]),
        linha('Criança até 11 anos (Étoile, Découverte ou Privilège)', 'Child up to 11 (Étoile, Découverte or Privilège)', [48, 48])] }, OPCIONAIS(false)],
      dicas: DICA_EXP('25/12 e 01/01 ficam fora da tarifa regular: sob consulta. Reservas individuais até 11 pessoas (até 20 no Service Premier); acima disso, regras de grupo.'),
      cancel: L('Reservas individuais (1 a 11 pessoas): alteração ou cancelamento sem custo até 3 dias úteis antes; depois disso, não reembolsável. Grupos têm regras próprias.', 'Individual bookings (1 to 11 people): free change or cancellation up to 3 working days before; after that, non-refundable. Groups have their own rules.'),
      photo: 'fotos/sena-torre.webp' }),
    C({ id: 'bateaux-parisiens', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 48, unidade: POR_PESSOA, duration: '2h30 · embarque 20h30', meeting: 'Port de la Bourdonnais, aos pés da Torre Eiffel', aviso: AVISO_EXP,
      name: L('Bateaux Parisiens — jantar com música ao vivo (20h30)', 'Bateaux Parisiens — dinner with live music (20:30)', 'Bateaux Parisiens — cena con música en vivo (20:30)'),
      tagline: L('O percurso completo pelo Sena à noite, em 2h30.', 'The full Seine route at night, in 2h30.', 'El recorrido completo por el Sena de noche, en 2h30.'),
      desc: { pt: 'Jantar de gastronomia francesa a bordo, com música ao vivo, no percurso completo pelo Sena iluminado (2h30), em barco panorâmico envidraçado.\n\nÉtoile com aperitivo Blanc de Blanc; Découverte, Privilège e Premier com taça de Champagne. Todas com entrada, prato, sobremesa, café e vinho; Privilège e Premier com queijo.',
              en: 'French dinner on board with live music, on the full route along the illuminated Seine (2h30), in a glass-roofed panoramic boat.\n\nÉtoile with a Blanc de Blanc aperitif; Découverte, Privilège and Premier with a glass of Champagne. All with starter, main, dessert, coffee and wine; Privilège and Premier add cheese.' },
      quadros: [{ titulo: L('Valores por pessoa, pela data da viagem', 'Prices per person, by travel date', 'Valores por persona, según la fecha del viaje'), colunas: [T1, T2], linhas: [
        linha('Service Étoile (adulto)', 'Service Étoile (adult)', [136, 142]), linha('Service Découverte (adulto ou criança)', 'Service Découverte (adult or child)', [164, 171]),
        linha('Service Privilège — janela (adulto ou criança)', 'Service Privilège — window (adult or child)', [218, 224]), linha('Service Premier — proa (adulto ou criança)', 'Service Premier — bow (adult or child)', [253, 259]),
        linha('Service Premier Baie Vitrée — proa, janela', 'Service Premier Baie Vitrée — bow, window', [289, 295]),
        linha('Criança até 11 anos (Service Étoile)', 'Child up to 11 (Service Étoile)', [48, 48])] }, OPCIONAIS(true)],
      dicas: DICA_EXP('24/12, 25/12, 31/12, 01/01, 14/02 e 14/07 ficam fora da tarifa regular: sob consulta. Reservas individuais até 11 pessoas (até 20 no Service Premier).'),
      cancel: L('Reservas individuais (1 a 11 pessoas): alteração ou cancelamento sem custo até 3 dias úteis antes; depois disso, não reembolsável. Grupos têm regras próprias.', 'Individual bookings (1 to 11 people): free change or cancellation up to 3 working days before; after that, non-refundable. Groups have their own rules.'),
      photo: 'fotos/cat-paris-noite.webp', fotos: ['fotos/sena-torre.webp'] }),
    C({ id: 'bateaux-jantar-cedo', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 48, unidade: POR_PESSOA, duration: '1h15 · embarque 18h15', meeting: 'Port de la Bourdonnais, aos pés da Torre Eiffel', aviso: AVISO_EXP,
      name: L('Bateaux Parisiens — jantar cedo (18h15)', 'Bateaux Parisiens — early dinner (18:15)', 'Bateaux Parisiens — cena temprana (18:15)'),
      tagline: L('Percurso panorâmico mais curto: bom com crianças ou antes de um espetáculo.', 'A shorter panoramic route: good with children or before a show.', 'Recorrido panorámico más corto: ideal con niños o antes de un espectáculo.'),
      desc: { pt: 'Jantar a bordo num percurso panorâmico mais curto pelo Sena (1h15), em barco envidraçado. Este horário não aceita pacotes opcionais.',
              en: 'Dinner on board on a shorter panoramic route along the Seine (1h15), in a glass-roofed boat. This sailing does not take optional packages.' },
      quadros: [{ titulo: L('Valores por pessoa, pela data da viagem', 'Prices per person, by travel date', 'Valores por persona, según la fecha del viaje'), colunas: [T1, T2], linhas: [
        linha('Service Étoile (adulto)', 'Service Étoile (adult)', [117, 117]), linha('Service Privilège — janela (adulto ou criança)', 'Service Privilège — window (adult or child)', [152, 159]),
        linha('Service Premier — proa (adulto ou criança)', 'Service Premier — bow (adult or child)', [182, 189]), linha('Service Premier Baie Vitrée — proa, janela', 'Service Premier Baie Vitrée — bow, window', [205, 212]),
        linha('Criança até 11 anos (Service Étoile)', 'Child up to 11 (Service Étoile)', [48, 48])] }],
      dicas: DICA_EXP('24/12, 25/12, 31/12, 01/01, 14/02 e 14/07 ficam fora da tarifa regular: sob consulta.'),
      cancel: L('Reservas individuais (1 a 11 pessoas): alteração ou cancelamento sem custo até 3 dias úteis antes; depois disso, não reembolsável.', 'Individual bookings (1 to 11 people): free change or cancellation up to 3 working days before; after that, non-refundable.'),
      photo: 'fotos/sena-torre.webp' }),
    C({ id: 'bateaux-comentado', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 12, unidade: POR_PESSOA, duration: 'Cruzeiro panorâmico pelo Sena', meeting: 'Port de la Bourdonnais, aos pés da Torre Eiffel', aviso: AVISO_EXP,
      idioma: L('Audioguia em 14 idiomas, incluindo português', 'Audio guide in 14 languages, including Portuguese', 'Audioguía en 14 idiomas, incluido portugués'),
      name: L('Bateaux Parisiens — cruzeiro comentado no Sena', 'Bateaux Parisiens — commented Seine cruise', 'Bateaux Parisiens — crucero comentado por el Sena'),
      tagline: L('Os monumentos de Paris vistos do rio, com audioguia em português.', 'Paris landmarks from the river, with a Portuguese audio guide.', 'Los monumentos de París desde el río, con audioguía en portugués.'),
      desc: { pt: 'Passeio panorâmico de barco pelo Sena, passando pelos principais monumentos de Paris, em embarcações envidraçadas com terraços. Audioguia individual em 14 idiomas, incluindo português.\n\nVersão infantil Les Incollables: o passeio com um leque ilustrado de 36 perguntas sobre os segredos do Sena (ideal de 5 a 11 anos).',
              en: 'A panoramic boat trip along the Seine past the main Paris landmarks, on glass-roofed boats with terraces. Individual audio guide in 14 languages, including Portuguese.\n\nLes Incollables kids’ version: the cruise with an illustrated fan of 36 questions about the Seine (ideal for ages 5 to 11).' },
      quadros: [{ titulo: L('Valores por pessoa', 'Prices per person', 'Valores por persona'), colunas: [{ t: L('Adulto (12+)', 'Adult (12+)', 'Adulto (12+)') }, { t: L('Criança (4 a 11)', 'Child (4 to 11)', 'Niño (4 a 11)') }], linhas: [
        linha('Cruzeiro comentado', 'Commented cruise', [24, 12]), linha('Cruzeiro infantil Les Incollables', 'Les Incollables kids’ cruise', [24, 16])] }],
      dicas: DICA_EXP('Menores de 4 anos: cortesia no cruzeiro comentado. Leque Les Incollables avulso: € 4. Bilhetes válidos por 1 ano a partir da emissão. Grupos a partir de 20 pessoas: reserva prévia obrigatória.'),
      cancel: L('Bilhetes emitidos valem 1 ano e não são reembolsáveis depois da emissão.', 'Issued tickets are valid for 1 year and non-refundable once issued.'),
      photo: 'fotos/sena-torre.webp' }),
    C({ id: 'batobus', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 16, unidade: POR_PESSOA, duration: 'Passe de 24 ou 48 horas', meeting: '9 paradas no Sena', aviso: AVISO_EXP,
      name: L('Batobus — barco-ônibus no Sena (9 paradas)', 'Batobus — Seine hop-on hop-off boat (9 stops)', 'Batobus — barco-bus por el Sena (9 paradas)'),
      tagline: L('Sobe e desce à vontade entre a Torre Eiffel, o Louvre e a Notre-Dame.', 'Hop on and off between the Eiffel Tower, the Louvre and Notre-Dame.', 'Sube y baja libremente entre la Torre Eiffel, el Louvre y Notre-Dame.'),
      desc: { pt: 'Transporte fluvial panorâmico com embarque e desembarque ilimitados durante a validade do passe, em 9 paradas: Torre Eiffel, Museu d’Orsay, Saint-Germain-des-Prés, Notre-Dame, Jardin des Plantes, Hôtel de Ville, Louvre, Place de la Concorde e Invalides.',
              en: 'Panoramic river transport with unlimited hop-on hop-off while the pass is valid, at 9 stops: Eiffel Tower, Musée d’Orsay, Saint-Germain-des-Prés, Notre-Dame, Jardin des Plantes, Hôtel de Ville, Louvre, Place de la Concorde and Invalides.' },
      quadros: [{ titulo: L('Valores por pessoa (tabela válida até 31/03/2027)', 'Prices per person (valid until 31/03/2027)', 'Valores por persona (válidos hasta 31/03/2027)'), colunas: [{ t: L('Adulto (12+)', 'Adult (12+)', 'Adulto (12+)') }, { t: L('Criança (4 a 11)', 'Child (4 to 11)', 'Niño (4 a 11)') }], linhas: [
        linha('Passe 1 dia (24 horas seguidas)', '1-day pass (24 consecutive hours)', [28, 16]), linha('Passe 2 dias (48 horas seguidas)', '2-day pass (48 consecutive hours)', [32, 20])] }],
      dicas: DICA_EXP('Menores de 4 anos: cortesia. Kit "Investigação a Bordo" (jogo de enigmas nas 9 paradas): € 13. Passes válidos por 1 ano a partir da emissão; a contagem começa no primeiro uso. Viagens depois de 31/03/2027: sob consulta.'),
      cancel: L('Bilhetes emitidos valem 1 ano e não são reembolsáveis depois da emissão.', 'Issued tickets are valid for 1 year and non-refundable once issued.'),
      photo: 'fotos/paris-panorama-1440.webp' }),
    C({ id: 'madame-brasserie', type: 'walk', categoria: 'noites', modalidade: 'ingresso', priceMode: 'pp', price: 47, unidade: POR_PESSOA, duration: 'Almoço (12h ou 13h30) ou jantar (18h30 ou 21h)', meeting: '1º andar da Torre Eiffel',
      aviso: L('Elevador ao 1º andar da Torre Eiffel incluído. Valores por pessoa, sem transfer com motorista (pode ser contratado à parte).', 'Lift to the Eiffel Tower’s 1st floor included. Prices per person, without a private transfer (it can be added).', 'Ascensor al 1.er piso de la Torre Eiffel incluido. Valores por persona, sin traslado con chofer (se puede contratar aparte).'),
      name: L('Madame Brasserie — restaurante na Torre Eiffel', 'Madame Brasserie — restaurant in the Eiffel Tower', 'Madame Brasserie — restaurante en la Torre Eiffel'),
      tagline: L('Almoço ou jantar no 1º andar da Torre, com o elevador incluído.', 'Lunch or dinner on the Tower’s 1st floor, lift included.', 'Almuerzo o cena en el 1.er piso de la Torre, con el ascensor incluido.'),
      desc: { pt: 'Cozinha francesa contemporânea no 1º andar da Torre Eiffel, com vista para Paris, o Sena e o Trocadéro. O ingresso do elevador ao 1º andar já está incluído em todos os valores.\n\nTrês posições no salão: Cœur Brasserie (no coração do restaurante), Côté Seine (vista privilegiada, reservas de até 4 pessoas) e Baie Vitrée (junto às janelas panorâmicas). Menu infantil de 4 a 11 anos.',
              en: 'Contemporary French cuisine on the Eiffel Tower’s 1st floor, overlooking Paris, the Seine and the Trocadéro. The lift ticket to the 1st floor is included in every price.\n\nThree positions: Cœur Brasserie (heart of the restaurant), Côté Seine (privileged view, bookings of up to 4) and Baie Vitrée (by the panoramic windows). Kids’ menu for ages 4 to 11.' },
      quadros: [
        { titulo: L('Almoço — 12h ou 13h30 (por pessoa, elevador incluído)', 'Lunch — 12:00 or 13:30 (per person, lift included)', 'Almuerzo — 12:00 o 13:30 (por persona, ascensor incluido)'), colunas: [PP], linhas: [
          linha('Menu Brasserie, sem bebidas — Cœur Brasserie', 'Brasserie menu, no drinks — Cœur Brasserie', [84]), linha('Menu Madame — Cœur Brasserie', 'Madame menu — Cœur Brasserie', [119]),
          linha('Menu Madame — Côté Seine (até 4 pessoas)', 'Madame menu — Côté Seine (up to 4 people)', [131]), linha('Menu Madame — Baie Vitrée', 'Madame menu — Baie Vitrée', [166]),
          linha('Menu infantil (4 a 11 anos)', 'Kids’ menu (4 to 11)', [47])] },
        { titulo: L('Jantar — 18h30 ou 21h (por pessoa, elevador incluído)', 'Dinner — 18:30 or 21:00 (per person, lift included)', 'Cena — 18:30 o 21:00 (por persona, ascensor incluido)'), colunas: [PP], linhas: [
          linha('Menu Gustave — Cœur Brasserie', 'Gustave menu — Cœur Brasserie', [153]), linha('Menu Grande Dame — Cœur Brasserie', 'Grande Dame menu — Cœur Brasserie', [220]),
          linha('Menu Grande Dame — Côté Seine (até 4 pessoas)', 'Grande Dame menu — Côté Seine (up to 4 people)', [244]), linha('Menu Grande Dame — Baie Vitrée', 'Grande Dame menu — Baie Vitrée', [308]),
          linha('Menu infantil (4 a 11 anos)', 'Kids’ menu (4 to 11)', [56])] }],
      dicas: DICA_EXP('Menu Madame: taça de Champagne, 2 taças de vinho, água e café. Menu Grande Dame: 2 pratos principais, mignardises, taça de Champagne, 3 taças de vinho, água e café.\n\nPontualidade: respeite o horário de subida do elevador indicado no voucher; atrasos podem impedir o acesso sem reembolso nem nova data. Reservas individuais até 10 pessoas; grupos a partir de 11 têm menu único. Se a Torre Eiffel reajustar o elevador, os valores podem ser atualizados.'),
      cancel: L('Reservas individuais: cancelamento sem custo até 72 horas antes. No-show ou atraso no elevador: sem reembolso.', 'Individual bookings: free cancellation up to 72 hours before. No-show or late arrival at the lift: no refund.', 'Reservas individuales: cancelación sin costo hasta 72 horas antes. No-show o retraso en el ascensor: sin reembolso.'),
      photo: 'fotos/porta-torre.webp' }),
    C({ id: 'bistro-parisien', type: 'walk', categoria: 'noites', modalidade: 'ingresso', duration: 'Almoço ou jantar', meeting: 'Port de la Bourdonnais, aos pés da Torre Eiffel', aviso: AVISO_EXP,
      name: L('Le Bistro Parisien — restaurante no cais', 'Le Bistro Parisien — riverside restaurant', 'Le Bistro Parisien — restaurante en el muelle'),
      tagline: L('Restaurante envidraçado no cais do Sena, aos pés da Torre Eiffel.', 'A glass-fronted restaurant on the Seine quay, at the foot of the Eiffel Tower.', 'Restaurante acristalado en el muelle del Sena, al pie de la Torre Eiffel.'),
      desc: { pt: 'Restaurante panorâmico no cais do Sena, com serviço à mesa e vista privilegiada para a Torre Eiffel. Até 14 pessoas, escolha à la carte; a partir de 15, menu único de grupo.',
              en: 'Panoramic restaurant on the Seine quay, with table service and a view of the Eiffel Tower. Up to 14 people, à la carte; from 15, a single group menu.' },
      dicas: DICA_EXP('Valores sob consulta: a equipe envia a cotação atualizada.'),
      photo: 'fotos/sena-torre.webp' }),
    C({ id: 'moulin-rouge', codigo: 'EXP-03', type: 'walk', categoria: 'noites', modalidade: 'ingresso', duration: 'Jantar e espetáculo, ou só o espetáculo', meeting: 'Moulin Rouge',
      name: L('Moulin Rouge — jantar e espetáculo', 'Moulin Rouge — dinner and show', 'Moulin Rouge — cena y espectáculo'),
      tagline: L('Reserva de jantar com espetáculo, ou só o espetáculo.', 'Dinner-and-show or show-only booking.', 'Reserva de cena con espectáculo, o solo el espectáculo.'),
      desc: { pt: 'A equipe reserva o jantar com espetáculo ou só o espetáculo no Moulin Rouge. O transfer de ida e volta pode ser somado (veja "Ida e volta: jantar, cruzeiro ou espetáculo").',
              en: 'The team books the dinner-and-show or the show only at the Moulin Rouge. A return transfer can be added (see “Return trip: dinner, cruise or show”).' },
      dicas: DICA_EXP('Bilheteria: valores e disponibilidade sob consulta.'),
      photo: 'fotos/cat-paris-noite.webp' }),
    C({ id: 'cirque-hiver', codigo: 'EXP-04', type: 'walk', categoria: 'noites', modalidade: 'ingresso', duration: 'Sessões de manhã ou à tarde', meeting: 'Cirque d’Hiver Bouglione',
      name: L('Cirque d’Hiver Bouglione', 'Cirque d’Hiver Bouglione', 'Cirque d’Hiver Bouglione'),
      tagline: L('O circo clássico de Paris, em família.', 'Paris’s classic circus, for the whole family.', 'El circo clásico de París, en familia.'),
      desc: { pt: 'Reserva de lugares no Cirque d’Hiver Bouglione, com várias categorias. Referência do catálogo: de € 22 a € 54 conforme a categoria, sujeito a confirmação.',
              en: 'Seat booking at the Cirque d’Hiver Bouglione, with several categories. Catalogue reference: € 22 to € 54 depending on the category, subject to confirmation.' },
      dicas: DICA_EXP('Bilheteria: valores e disponibilidade sob consulta.'),
      photo: 'fotos/paris-panorama-1440.webp' }),

    /* ================= GUIAS OFICIAIS EM PORTUGUÊS 2027 (aditivo 01) ================= */
    C({ id: 'guia-oficial', codigo: 'G27-01', type: 'walk', categoria: 'guias', priceMode: 'session', price: 390, unidade: L('por serviço (honorários do guia)', 'per service (guide’s fee)', 'por servicio (honorarios del guía)'), idioma: IDI_GUIA,
      duration: 'De 3 a 10 horas', meeting: 'A combinar', aviso: AVISO_GUIA, cancel: CANC_GUIA,
      name: L('Guia oficial em Paris e Versalhes', 'Official guide in Paris and Versailles', 'Guía oficial en París y Versalles'),
      tagline: L('Louvre, Orsay, Versalhes e Paris com um guia conferencista em português.', 'The Louvre, Orsay, Versailles and Paris with a Portuguese-speaking lecturer guide.', 'Louvre, Orsay, Versalles y París con un guía conferenciante en portugués.'),
      desc: { pt: 'Guia conferencista oficial, habilitado, em português, para museus, monumentos e passeios a pé em Paris e no Palácio de Versalhes. Pode ser combinado com o carro com motorista Perazzo (contratado à parte).',
              en: 'A licensed official lecturer guide in Portuguese for museums, monuments and walking tours in Paris and at the Palace of Versailles. Can be combined with a Perazzo car and driver (booked separately).' },
      quadros: [{ titulo: L('Tabela 2027 — honorários do guia, por serviço', '2027 rates — guide’s fee, per service', 'Tarifas 2027 — honorarios del guía, por servicio'), colunas: [{ t: L('Valor', 'Price', 'Valor') }], linhas: [
        linha('3 horas — Paris', '3 hours — Paris', [390]), linha('4 horas — Paris ou Versalhes', '4 hours — Paris or Versailles', [450]),
        linha('5 horas — Paris ou Versalhes', '5 hours — Paris or Versailles', [510]), linha('6 horas — Paris ou Versalhes', '6 hours — Paris or Versailles', [565]),
        linha('7 horas — Paris e/ou Versalhes', '7 hours — Paris and/or Versailles', [615]), linha('8 horas — Paris e/ou Versalhes (*)', '8 hours — Paris and/or Versailles (*)', [685]),
        linha('9 horas — Paris e/ou Versalhes (*)', '9 hours — Paris and/or Versailles (*)', [780]), linha('10 horas — Paris e/ou regiões próximas (*)', '10 hours — Paris and/or nearby regions (*)', [825]),
        linha('10 horas — dois museus no mesmo dia, ex.: Louvre + Orsay (*)', '10 hours — two museums in one day, e.g. Louvre + Orsay (*)', [825])] }],
      dicas: DICA_GUIA, photo: 'fotos/louvre.webp', fotos: ['fotos/cat-versalhes.webp'] }),
    C({ id: 'guia-noturno', codigo: 'G27-10', type: 'walk', categoria: 'guias', priceMode: 'session', price: 440, unidade: L('por serviço (honorários do guia)', 'per service (guide’s fee)', 'por servicio (honorarios del guía)'), idioma: IDI_GUIA,
      duration: '3, 4 ou 5 horas, a partir das 18h', meeting: 'A combinar', aviso: AVISO_GUIA, cancel: CANC_GUIA,
      name: L('Guia oficial — Paris à noite', 'Official guide — Paris by night', 'Guía oficial — París de noche'),
      tagline: L('Paris iluminada com um guia conferencista, a partir das 18h.', 'Paris lit up with a lecturer guide, from 6 pm.', 'París iluminada con un guía conferenciante, desde las 18 h.'),
      desc: { pt: 'Guia oficial em português para um passeio noturno por Paris, a partir das 18h.', en: 'Official Portuguese-speaking guide for an evening tour of Paris, from 6 pm.' },
      quadros: [{ titulo: L('Tabela 2027 — honorários do guia, por serviço', '2027 rates — guide’s fee, per service', 'Tarifas 2027 — honorarios del guía, por servicio'), colunas: [{ t: L('Valor', 'Price', 'Valor') }], linhas: [
        linha('3 horas', '3 hours', [440]), linha('4 horas (táxi noturno do guia à parte)', '4 hours (guide’s night taxi extra)', [510]), linha('5 horas (táxi noturno e eventual refeição do guia à parte)', '5 hours (guide’s night taxi and possible meal extra)', [565])] }],
      dicas: DICA_GUIA, photo: 'fotos/cat-paris-noite.webp' }),
    C({ id: 'guia-regioes', codigo: 'G27-13', type: 'walk', categoria: 'guias', region: 'arredores', priceMode: 'session', price: 530, unidade: L('por serviço (honorários do guia)', 'per service (guide’s fee)', 'por servicio (honorarios del guía)'), idioma: IDI_GUIA,
      duration: 'De 5 a 14 horas', meeting: 'A combinar', aviso: AVISO_GUIA, cancel: CANC_GUIA,
      name: L('Guia oficial — arredores e regiões', 'Official guide — around Paris and the regions', 'Guía oficial — alrededores y regiones'),
      tagline: L('Castelos, Champagne, Loire, Monte Saint-Michel e Bruges com guia em português.', 'Châteaux, Champagne, the Loire, Mont-Saint-Michel and Bruges with a Portuguese-speaking guide.', 'Castillos, Champagne, Loira, Monte Saint-Michel y Brujas con guía en portugués.'),
      desc: { pt: 'Guia oficial em português para os passeios nos arredores de Paris, nas regiões da França e em Bruges, e diária de guia conferencista em circuitos.', en: 'Official Portuguese-speaking guide for tours around Paris, in the French regions and in Bruges, plus a lecturer-guide day rate for circuits.' },
      quadros: [{ titulo: L('Tabela 2027 — honorários do guia, por serviço', '2027 rates — guide’s fee, per service', 'Tarifas 2027 — honorarios del guía, por servicio'), colunas: [{ t: L('Valor', 'Price', 'Valor') }], linhas: [
        linha('5 horas — Chartres, Chantilly, Giverny ou Fontainebleau', '5 hours — Chartres, Chantilly, Giverny or Fontainebleau', [530]),
        linha('8 horas — dois destinos (ex.: Giverny + Versalhes, Vaux-le-Vicomte + Fontainebleau) (*)', '8 hours — two destinations (e.g. Giverny + Versailles) (*)', [710]),
        linha('10 horas — Champagne e Rouen (*)', '10 hours — Champagne and Rouen (*)', [825]), linha('12 horas — Castelos do Vale do Loire (*)', '12 hours — Loire Valley châteaux (*)', [885]),
        linha('14 horas — Monte Saint-Michel ou Bruges (*)', '14 hours — Mont-Saint-Michel or Bruges (*)', [945]),
        linha('Diária em circuito, 12 horas (2 refeições e hospedagem do guia à parte)', 'Circuit day, 12 hours (guide’s 2 meals and lodging extra)', [885])] }],
      dicas: DICA_GUIA, photo: 'fotos/cat-mont-saint-michel.webp' }),
    C({ id: 'guia-transfers', codigo: 'G27-18', type: 'walk', categoria: 'guias', priceMode: 'session', price: 320, unidade: L('por serviço (honorários do guia)', 'per service (guide’s fee)', 'por servicio (honorarios del guía)'), idioma: IDI_GUIA,
      duration: 'De 2 a 12 horas', meeting: 'Aeroporto, estação ou hotel', aviso: AVISO_GUIA, cancel: CANC_GUIA,
      name: L('Guia em português nos transfers', 'Portuguese-speaking guide on transfers', 'Guía en portugués en los traslados'),
      tagline: L('Assistência de um guia na chegada e na partida: estações, aeroportos e Disneyland.', 'A guide’s assistance on arrival and departure: stations, airports and Disneyland.', 'Asistencia de un guía en la llegada y la salida: estaciones, aeropuertos y Disneyland.'),
      desc: { pt: 'Um guia em português acompanha o transfer, da estação ou do aeroporto até o hotel (ou até a Disneyland). O veículo é contratado à parte.', en: 'A Portuguese-speaking guide accompanies the transfer, from the station or airport to the hotel (or to Disneyland). The vehicle is booked separately.' },
      quadros: [{ titulo: L('Tabela 2027 — honorários do guia, por serviço (veículo à parte)', '2027 rates — guide’s fee, per service (vehicle extra)', 'Tarifas 2027 — honorarios del guía, por servicio (vehículo aparte)'), colunas: [{ t: L('Valor', 'Price', 'Valor') }], linhas: [
        linha('Estação de trem ↔ hotel, 7h às 18h (2 h)', 'Train station ↔ hotel, 7 am to 6 pm (2 h)', [320]), linha('Estação de trem ↔ hotel, 18h às 7h (2 h)', 'Train station ↔ hotel, 6 pm to 7 am (2 h)', [345]),
        linha('CDG ou Orly ↔ hotel, 7h às 20h (3 h)', 'CDG or Orly ↔ hotel, 7 am to 8 pm (3 h)', [380]), linha('CDG ou Orly ↔ hotel, 20h às 7h (3 h; táxi noturno do guia à parte)', 'CDG or Orly ↔ hotel, 8 pm to 7 am (3 h; guide’s night taxi extra)', [415]),
        linha('CDG ou Orly ↔ Paris e vice-versa (8 h; refeição e táxi do guia à parte)', 'CDG or Orly ↔ Paris and back (8 h; guide’s meal and taxi extra)', [765]),
        linha('Chegada + partida, CDG ou Orly ↔ Paris (12 h; refeição e táxi do guia à parte)', 'Arrival + departure, CDG or Orly ↔ Paris (12 h; guide’s meal and taxi extra)', [825]),
        linha('CDG ou Orly ↔ Disneyland, 7h às 20h (5 h)', 'CDG or Orly ↔ Disneyland, 7 am to 8 pm (5 h)', [555]), linha('CDG ou Orly ↔ Disneyland, 20h às 7h (5 h; táxi noturno do guia à parte)', 'CDG or Orly ↔ Disneyland, 8 pm to 7 am (5 h; guide’s night taxi extra)', [590])] }],
      dicas: DICA_GUIA, photo: 'fotos/chauffeur-invalides.webp' }),

    /* ================= CONCIERGE PLUS E GRUPOS (2.7) ================= */
    C({ id: 'concierge-plus', codigo: 'CONC-01', type: 'walk', categoria: 'concierge', duration: 'Sob medida', meeting: 'A combinar', antecedencia: 5,
      name: L('Concierge Plus', 'Concierge Plus', 'Concierge Plus'),
      tagline: L('Hotéis e castelos, restaurantes, espetáculos, eventos, carros e aviação executiva.', 'Hotels and châteaux, restaurants, shows, events, cars and private aviation.', 'Hoteles y castillos, restaurantes, espectáculos, eventos, autos y aviación ejecutiva.'),
      desc: { pt: 'Tudo o que vai além do transporte, com resposta rápida e acompanhamento discreto:\n\n• reserva de hotéis e castelos, restaurantes e espetáculos;\n• ingressos para eventos culturais e esportivos;\n• aluguel de veículos de alto padrão e fretamento de aviação executiva.\n\nPedidos com pelo menos 5 dias de antecedência.',
              en: 'Everything beyond transport, with a quick answer and discreet support:\n\n• hotel and château, restaurant and show bookings;\n• tickets for cultural and sporting events;\n• high-end car rental and private aviation charter.\n\nRequests at least 5 days in advance.' },
      dicas: { pt: 'Antecedência mínima de 5 dias. Ingressos, reservas com garantia e bilheteria são pré-pagos e não reembolsáveis. A equipe responde em horário comercial do Brasil.' },
      photo: 'fotos/petit-palais.webp', fotos: ['fotos/interior.webp'] }),
    C({ id: 'grupos', codigo: 'GRP-01', type: 'walk', categoria: 'concierge', duration: 'Sob demanda', meeting: 'A combinar', max: 0,
      name: L('Grupos acima de 7 pessoas', 'Groups of more than 7 people', 'Grupos de más de 7 personas'),
      tagline: L('Autocar, vans, guias e programação dedicada.', 'Coach, vans, guides and a dedicated programme.', 'Autocar, vans, guías y programación dedicada.'),
      desc: { pt: 'Para grupos acima de 7 passageiros: autocar ou várias vans, guias oficiais e programação montada pela equipe. Cotação personalizada, sob demanda.',
              en: 'For groups of more than 7 passengers: coach or several vans, official guides and a programme built by the team. Tailored quote, on demand.' },
      cancel: L('Grupos, por escrito: com menos de 30 dias, 30%; com menos de 17 dias, 50%; com menos de 10 dias, 100%.', 'Groups, in writing: less than 30 days, 30%; less than 17 days, 50%; less than 10 days, 100%.', 'Grupos, por escrito: menos de 30 días, 30%; menos de 17 días, 50%; menos de 10 días, 100%.'),
      photo: 'fotos/mercedes-invalides.webp' }),
  ];

  /* as primeiras palavras do site (a capa e o "Sobre"); a equipe reescreve em Ajustes */
  const HIST = L('Fundada em 1997 como DUGA Paris pelos irmãos Durval e Gabriel Perazzo, evoluiu para Perazzo Paris — empresa familiar hoje pertencente a Rodrigo Perazzo.',
    'Founded in 1997 as DUGA Paris by the brothers Durval and Gabriel Perazzo, it grew into Perazzo Paris — a family business now owned by Rodrigo Perazzo.',
    'Fundada en 1997 como DUGA Paris por los hermanos Durval y Gabriel Perazzo, evolucionó a Perazzo Paris — empresa familiar hoy perteneciente a Rodrigo Perazzo.');
  const settings = {
    whats: '+33665992020',
    homeText: L('Transfers privativos, motorista à disposição, passeios e concierge em português, em Paris e na França. Desde 1997.',
      'Private transfers, car with driver, tours and concierge in Portuguese, in Paris and France. Since 1997.',
      'Traslados privados, chofer a disposición, paseos y concierge en portugués, en París y Francia. Desde 1997.'),
    bio: { pt: HIST.pt + '\n\nUma equipe de 5 pessoas — Rodrigo, Gabriel, Durval, Cris e Igor — com motoristas habilitados pela Prefeitura de Paris. Pontualidade, conforto, discrição e o combinado cumprido: mais que um motorista, um concierge.',
           en: HIST.en + '\n\nA team of 5 — Rodrigo, Gabriel, Durval, Cris and Igor — with drivers licensed by the Paris Prefecture. Punctuality, comfort, discretion and keeping our word: more than a driver, a concierge.',
           es: HIST.es + '\n\nUn equipo de 5 personas — Rodrigo, Gabriel, Durval, Cris e Igor — con choferes habilitados por la Prefectura de París. Puntualidad, comodidad, discreción y lo acordado cumplido: más que un chofer, un concierge.' },
    photo: 'fotos/irmaos.webp',
    emailPublico: 'reservas@perazzoparis.com',
    razaoSocial: 'PERAZZO PARIS BYR (S.A.S.) · Perazzo Paris DMC · 58 Rue de Monceau, 75008 Paris',
    licenca: 'EVTC 094180373 · SIRET 835 300 260 00030',
    /* o endereço oficial deste app (os links dos e-mails e do kit apontam para cá) */
    siteUrl: 'https://rottaguide.com/perazzo/site/app/',
    temaSite: 'light',
    /* o pagamento B2C ainda não foi definido (pacote, 03/12/2026): nada de Pix, IBAN ou link no site */
    payNote: 'As instruções e as opções de pagamento são confirmadas pela equipe de reservas no fechamento do atendimento.',
    faq: [
      { p: L('Como faço para reservar?', 'How do I book?', '¿Cómo reservo?'),
        r: L('Transfers, carro com motorista e passeios com motorista: escolha o serviço, a data e o horário e envie o pedido de reserva pelo site, com pelo menos 3 dias de antecedência (para antes disso, sob consulta). Guias, experiências de parceiros e Meet & Greet são sob consulta; Concierge Plus pede 5 dias de antecedência; grupos acima de 7 pessoas, sob demanda. Também pelo e-mail reservas@perazzoparis.com. Até 24 horas antes, a equipe de reservas envia a confirmação final com os dados do motorista.',
             'Transfers, car with driver and tours: choose the service, date and time and send the booking request on the site at least 3 days ahead (sooner: on request). Guides, partner experiences and Meet & Greet are on request; Concierge Plus needs 5 days’ notice; groups of more than 7, on demand. Also at reservas@perazzoparis.com. Up to 24 hours before, the reservations team sends the final confirmation with the driver’s details.') },
      { p: L('Os valores são por pessoa?', 'Are prices per person?', '¿Los precios son por persona?'),
        r: L('Nos transfers, no carro com motorista e nos passeios, o valor é por serviço (não por pessoa), conforme o número de passageiros: 1 a 2, 3 a 4 ou 5 a 7. Ingressos e refeições sempre à parte. Nas experiências do Sena e da Torre Eiffel, o valor é por pessoa. Nos guias oficiais, o valor é só dos honorários do guia.',
             'For transfers, car with driver and tours, the price is per service (not per person), by number of passengers: 1–2, 3–4 or 5–7. Tickets and meals are always extra. For the Seine and Eiffel Tower experiences, prices are per person. For official guides, the price is the guide’s fee only.') },
      { p: L('Qual é o limite de bagagem?', 'What is the luggage allowance?', '¿Cuál es el límite de equipaje?'),
        r: L('1 mala grande (até 23 kg) + 1 mala de mão por passageiro. Acima disso, ou com itens volumosos (carrinho, equipamento), avise antes para a equipe validar o veículo.',
             '1 large suitcase (up to 23 kg) + 1 cabin bag per passenger. Beyond that, or with bulky items (pushchair, equipment), let us know in advance so the team can confirm the vehicle.') },
      { p: L('E se o meu voo atrasar ou eu não encontrar o motorista?', 'What if my flight is late or I can’t find the driver?', '¿Y si mi vuelo se retrasa o no encuentro al chofer?'),
        r: L('Nos aeroportos CDG e Orly, o serviço inclui 60 minutos de espera após o pouso (30 min na chegada de trem e 15 min na saída do hotel); o tempo adicional é cobrado por bloco de 30 minutos. Em caso de atraso, imprevisto ou desencontro, chame o WhatsApp de plantão e emergências: +33 6 65 99 20 20.',
             'At CDG and Orly, the service includes 60 minutes of waiting after landing (30 min for trains and 15 min when leaving the hotel); extra time is charged per 30-minute block. In case of delay, mishap or missed meeting, call the on-call and emergency WhatsApp: +33 6 65 99 20 20.') },
      { p: L('O motorista fala português?', 'Does the driver speak Portuguese?', '¿El chofer habla portugués?'),
        r: L('Sim, garantido em todos os passeios regionais. Nos transfers durante a alta temporada, o atendimento pode ser em portunhol.',
             'Yes, guaranteed on all regional tours. On transfers in high season, the driver may speak “portunhol” (Portuguese-Spanish).') },
      { p: L('Tem cadeirinha para criança? A gorjeta está incluída?', 'Do you have child seats? Is the tip included?', '¿Tienen silla para niños? ¿La propina está incluida?'),
        r: L('A cadeirinha infantil ou o assento de elevação é cortesia: peça na reserva, com a idade ou o peso aproximado da criança. A gorjeta ao motorista é opcional e não está incluída.',
             'A child seat or booster is complimentary: ask when booking, with the child’s age or approximate weight. Tipping the driver is optional and not included.') },
      { p: L('Qual é a política de cancelamento?', 'What is the cancellation policy?', '¿Cuál es la política de cancelación?'),
        r: L('Sempre por escrito. Serviços individuais: com mais de 48 h de antecedência, sem penalidade; com menos de 48 h, cobrança de 100%. Viagens sob medida: com menos de 7 dias, 100%. Grupos: com menos de 30 dias, 30%; menos de 17 dias, 50%; menos de 10 dias, 100%. Pré-pagamentos a fornecedores (ingressos, jantares, espetáculos, bilhetes) não são reembolsáveis. No-show: 100%. Guias oficiais e experiências têm regras próprias, indicadas em cada serviço.',
             'Always in writing. Individual services: more than 48 h before, no penalty; less than 48 h, 100% charged. Tailor-made trips: less than 7 days, 100%. Groups: less than 30 days, 30%; less than 17 days, 50%; less than 10 days, 100%. Prepayments to suppliers (tickets, dinners, shows) are non-refundable. No-show: 100%. Official guides and experiences have their own rules, shown on each service.') },
      { p: L('Como funciona o pagamento?', 'How does payment work?', '¿Cómo funciona el pago?'),
        r: L('As instruções e as opções de pagamento são confirmadas pela equipe de reservas no fechamento do atendimento. O site não cobra cartão.',
             'Payment instructions and options are confirmed by the reservations team when your booking is finalised. The site does not charge cards.') },
      { p: L('Vocês atendem fora de Paris?', 'Do you work outside Paris?', '¿Atienden fuera de París?'),
        r: L('Sim: os arredores de Paris, as regiões da França (Normandia, Champagne, Vale do Loire, Borgonha, Alsácia, Monte Saint-Michel e outras) e a Bélgica (Bruges ou Bruxelas), com saída de Paris.',
             'Yes: the Paris area, the French regions (Normandy, Champagne, the Loire Valley, Burgundy, Alsace, Mont-Saint-Michel and more) and Belgium (Bruges or Brussels), departing from Paris.') },
    ],
  };
  return { tours, settings };
})();
