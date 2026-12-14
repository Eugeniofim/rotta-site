/* Service worker — Perazzo Paris
   Estratégia: rede primeiro (o app novo chega sempre que houver internet),
   cache como reserva (o app abre mesmo sem internet).
   Para publicar uma atualização: subir os arquivos novos e trocar a VERSION. */
'use strict';

const VERSION = 'perazzo-v0.4.0-99ff0c';
const CORE = ["./","./c/site.012aa8a1.js","./c/site.88db2f2d.css","./c/painel-operacao.03293c61.js","./c/painel-operacao-telas.26bc7dd9.js","./c/painel-app.606cd8b2.js","./c/painel-assistente.95f4aa9f.js","./c/painel-assistente-operacao.5f970ec9.js","./c/painel-guia-link.61bbca7c.js","./c/painel-pdf-viagem.46bba024.js","./c/painel-publico-viagem.3a654970.js","./c/painel-kit-viagem.0ffc66d7.js","./c/painel-orcamento-viagem.8952976f.js","./c/painel-roteiro-viagem.69c37fa2.js","./c/painel-assistente-viagem.6d133c5a.js","./c/painel-robo-atende.4e1dd066.js","./manifest.webmanifest","./marca/perazzo_01_vertical_assinatura_branco.svg","./marca/perazzo_01_vertical_assinatura_marinho.svg","./marca/perazzo_03_horizontal_assinatura_branco.svg","./marca/perazzo_03_horizontal_assinatura_marinho.svg","./marca/perazzo_04_horizontal_reduzido_branco.svg","./marca/perazzo_04_horizontal_reduzido_marinho.svg","./marca/perazzo_07_monograma_branco.svg","./marca/perazzo_07_monograma_marinho.svg","./marca/perazzo_site_branco.svg"];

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
