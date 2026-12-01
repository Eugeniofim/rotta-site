/* Identidade deste app: o ÚNICO lugar que sabe de quem é o app e qual banco usar.

   PERAZZO PARIS (30/11/2026) — a pasta do CLIENTE: o config que vai para a cópia publicada
   (rottaguide.com/perazzo/painel/). Mesma marca do config.js do fonte; o banco fica vazio aqui
   e o publicar-cliente.sh grava APP_NUVEM_PRODUCAO só na cópia publicada. */
var APP_CONFIG = {
  nome: 'Perazzo Paris',
  curto: 'Perazzo',                  /* como o painel chama a empresa numa frase */
  site: 'https://perazzoparis.com',
  instagram: 'perazzotours',
  fixo: '',
  robo: 'Assistente',                /* como o painel chama quem responde 24 h pelo número (o robô do cofre) */
  pagamento: true,   /* Plano e pagamento: a mensalidade (R$ 350) e os Créditos de IA na conta da Ti Artes, pelo cofre */

  supabaseUrl: 'https://uopfqlogjzuqpabptxkb.supabase.co',   /* vazio = demonstração sem banco. Com sala: o projeto Pro do estúdio */
  supabaseKey: 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2',   /* a chave "publishable" do projeto; nunca a secreta */
  sala: 'perazzo',          /* schema do banco ('perazzo'); vazio = sem banco */
};

/* O que o publicar grava no config.js da cópia publicada (nunca aqui no fonte). */
var APP_NUVEM_PRODUCAO = {
  supabaseUrl: 'https://uopfqlogjzuqpabptxkb.supabase.co',   /* projeto Pro da Ti Artes */
  supabaseKey: 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2',   /* a publicável: quem protege é a RLS da sala */
  sala: 'perazzo',
};
