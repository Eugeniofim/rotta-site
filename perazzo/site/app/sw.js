/* Service worker — Perazzo Paris
   Estratégia: rede primeiro (o app novo chega sempre que houver internet),
   cache como reserva (o app abre mesmo sem internet).
   Para publicar uma atualização: subir os arquivos novos e trocar a VERSION. */
'use strict';

const VERSION = 'perazzo-v0.1.0';
const CORE = [
  './', './index.html', './config.js', './catalogo.js', './app.js', './fx.js', './pix.js', './qr.js', './qrcode.js', './traduz.js', './store.js', './auth.js', './logo.js', './cloud.js', './nuvem-itens.js', './i18n.js', './es.js', './conteudo.js', './operacao.js', './operacao-telas.js', './precos.js', './assistente.js', './assistente-operacao.js', './guia-link.js', './pdf-viagem.js', './publico-viagem.js', './kit-viagem.js', './orcamento-viagem.js', './roteiro-viagem.js', './assistente-viagem.js', './robo-atende.js', './tokens.css', './operacao.css', './marca.css', './manifest.webmanifest', './og.jpg',
  /* a marca e as fotos da capa: sem elas, offline, a vitrine fica cinza */
  './marca/perazzo_01_vertical_assinatura_branco.svg', './marca/perazzo_01_vertical_assinatura_marinho.svg', './marca/perazzo_03_horizontal_assinatura_branco.svg', './marca/perazzo_03_horizontal_assinatura_marinho.svg', './marca/perazzo_04_horizontal_reduzido_branco.svg', './marca/perazzo_04_horizontal_reduzido_marinho.svg', './marca/perazzo_07_monograma_branco.svg', './marca/perazzo_07_monograma_marinho.svg',
  './fotos/paris-panorama-1440.webp', './fotos/paris-panorama-mob.webp', './fotos/irmaos.webp', './fotos/cat-motorista-torre.webp',
  './fotos/chauffeur-torre.webp', './fotos/cat-versalhes.webp', './fotos/cat-mont-saint-michel.webp', './fotos/cat-paris-noite.webp',
  './fotos/petit-palais.webp', './fotos/sena-torre.webp',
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
