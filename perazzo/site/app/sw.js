/* Service worker — Perazzo Paris
   Estratégia: rede primeiro (o app novo chega sempre que houver internet),
   cache como reserva (o app abre mesmo sem internet).
   Para publicar uma atualização: subir os arquivos novos e trocar a VERSION. */
'use strict';

const VERSION = 'perazzo-v0.3.5';
const CORE = [
  './', './index.html', './config.js', './catalogo.js', './app.js', './fx.js', './pix.js', './qr.js', './qrcode.js', './traduz.js', './store.js', './auth.js', './logo.js', './cloud.js', './nuvem-itens.js', './i18n.js', './es.js', './conteudo.js', './operacao.js', './operacao-telas.js', './precos.js', './assistente.js', './assistente-operacao.js', './guia-link.js', './pdf-viagem.js', './publico-viagem.js', './kit-viagem.js', './orcamento-viagem.js', './roteiro-viagem.js', './assistente-viagem.js', './robo-atende.js', './tokens.css', './operacao.css', './marca.css', './manifest.webmanifest',
  /* a marca. As fotos (1,8 MB) sairam daqui em 09/12/2026: baixadas todas na
     instalacao, disputavam a rede com a primeira abertura no Safari. Elas entram
     no cache sozinhas quando a pessoa ve cada uma (o fetch abaixo guarda tudo). */
  './marca/perazzo_01_vertical_assinatura_branco.svg', './marca/perazzo_01_vertical_assinatura_marinho.svg', './marca/perazzo_03_horizontal_assinatura_branco.svg', './marca/perazzo_03_horizontal_assinatura_marinho.svg', './marca/perazzo_04_horizontal_reduzido_branco.svg', './marca/perazzo_04_horizontal_reduzido_marinho.svg', './marca/perazzo_07_monograma_branco.svg', './marca/perazzo_07_monograma_marinho.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      /* so as versoes antigas deste app: a demonstracao mora no mesmo endereco
         e tem o cache dela */
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('perazzo-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  /* O GitHub manda o index.html com max-age=600: o navegador guarda a pagina
     por 10 minutos e continua servindo a versao velha mesmo com recarga
     forcada. Para a pagina e para o codigo do app, furamos esse cache. */
  const ehApp = e.request.mode === 'navigate'
    || /\.(?:js|css|webmanifest)$/.test(url.pathname);
  e.respondWith(
    fetch(e.request, ehApp ? { cache: 'reload' } : undefined)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit ||
          (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
      )
  );
});
