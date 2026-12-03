/* Identidade deste app: o UNICO lugar que sabe qual banco usar e de quem
   e o app. cloud.js, auth.js, store.js e app.js leem daqui e nao trazem
   nenhum endereco, nome ou marca fixos.

   Vazio em supabaseUrl = o app roda so no aparelho, sem nuvem (modo de
   demonstracao, com exemplos de Paris). */
var APP_CONFIG = {
  /* 03/12/2026: o app mora no banco da Ti Artes, numa sala so dele (schema "perazzosite").
     A chave e a publicavel: quem protege os dados e a regra de acesso (RLS) da sala.
     A sala "perazzo" (sem "site") e a do robo do chat B2B: outra coisa, nao misturar. */
  supabaseUrl: 'https://uopfqlogjzuqpabptxkb.supabase.co',
  supabaseKey: 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2',
  sala: 'perazzosite',     /* schema do banco; vazio = public (projeto proprio) */

  /* true = o app nasce LIMPO em todo aparelho: sem clientes, reservas, cupons
     ou equipe de exemplo. O catalogo vem do banco (seed-perazzosite.sql). */
  semExemplos: true,

  /* a moeda do negocio: tudo que e valor aparece nela. Nada publico tem preco
     (decisao da Perazzo: tudo "sob consulta"); a moeda vale para o painel. */
  moeda: 'EUR',

  /* os dois lados do caixa: o que entra no Brasil (Pix / Wise, sob consulta)
     e o que entra na Franca (transferencia, cartao por link, local). */
  lados: { brasil: 'Brasil', europa: 'França' },

  /* Cofre do estudio (Supabase da Ti Artes): o assistente do painel usa o
     Claude de verdade por ali. DESLIGADO (iaEstudio: false) ate o cofre
     conhecer esta sala: falta "perazzosite" em APPS_PRO (_comum/pro.js).
     Sem isso o cofre nao reconhece o login do dono e responde no modo
     demonstracao. Para ligar: publicar o cofre com a sala e trocar para true. */
  cofre: 'https://uopfqlogjzuqpabptxkb.supabase.co/functions/v1/cofre',
  clienteCofre: 'perazzosite',
  iaEstudio: false,
  /* o assistente vem no pacote (sem selo de "extra") */
  assistenteIncluido: true,
  /* o robo de atendimento da Perazzo (WhatsApp/Instagram/chat do site) tem
     painel proprio (rottaguide.com/perazzo/painel/): a aba Atendimento fica fora */
  atendimento: false,
  agenteInstagram: '',
  agenteWhatsapp: '',

  /* as linguas do lado do cliente */
  linguas: ['pt', 'en', 'es'],

  guia: {
    nome: 'Perazzo',
    negocio: 'Perazzo Paris',
    cidade: 'Paris, França',
    whats: '+33660772020',          /* WhatsApp de plantao 7/7 */
    whatsNome: 'Plantão 7/7',
    insta: 'perazzotours',
    email: 'reservas@perazzoparis.com',
    /* os arquivos OFICIAIS do kit de marca (Kit_Marca_Perazzo_v1/logos), sem
       recorte nem recoloração. Branco sobre o marinho, marinho sobre o claro.
       Monograma (07) = ícone/selo; horizontal reduzido (04) = cabeçalho;
       horizontal com assinatura (03) = rodapé, PDFs e kit. */
    logo:       'marca/perazzo_07_monograma_branco.svg',
    logoEscuro: 'marca/perazzo_07_monograma_marinho.svg',
    logoCompleto: 'marca/perazzo_03_horizontal_assinatura_branco.svg',
    logoCompletoEscuro: 'marca/perazzo_03_horizontal_assinatura_marinho.svg',
    logoHorizontal:       'marca/perazzo_04_horizontal_reduzido_branco.svg',
    logoHorizontalEscuro: 'marca/perazzo_04_horizontal_reduzido_marinho.svg',
    badge: "L'excellence en mouvement",
    prefixo: 'PZ',                 /* codigo da reserva: PZ-4821 */
    /* como a Perazzo chama cada tipo */
    tipos: {
      walk: { pt: 'Passeio em Paris', en: 'Paris tour', es: 'Paseo en París' },
      day:  { pt: 'Dia inteiro', en: 'Full day', es: 'Día completo' },
    },
    regioes: [
      ['paris',     'Paris',               'Paris'],
      ['arredores', 'Arredores de Paris',  'Around Paris'],
      ['franca',    'França',              'France'],
      ['belgica',   'Bélgica',             'Belgium'],
      ['holanda',   'Países Baixos',       'Netherlands'],
    ],
  },
};
