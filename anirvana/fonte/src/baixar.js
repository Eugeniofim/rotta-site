/* ============================================================
   BAIXAR O APP — bem visível até a pessoa instalar
   Na entrada, no topo do app, no menu e num link direto
   (rottaguide.com/anirvana/#baixar) para mandar no WhatsApp.
   ============================================================ */
const BAIXAR_ADIA = 'anirvana_baixar_adia';
const LINK_APP = VALENDO ? 'https://rottaguide.com/anirvana/' : 'https://rottaguide.com/anirvana-demo/';
const LINK_BAIXAR = LINK_APP + '#baixar';
/* QR code do link de baixar (gerado uma vez; módulos escuros em caminho SVG) */
const QR_BAIXAR = VALENDO ? {n:29, d:'M0 0h7v1h-7zM8 0h2v1h-2zM11 0h2v1h-2zM15 0h4v1h-4zM20 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM13 1h2v1h-2zM16 1h2v1h-2zM19 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h2v1h-2zM15 2h4v1h-4zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM13 3h2v1h-2zM16 3h1v1h-1zM18 3h2v1h-2zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM13 4h4v1h-4zM18 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h7v1h-7zM16 5h1v1h-1zM18 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM12 7h1v1h-1zM14 7h7v1h-7zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h3v1h-3zM17 8h1v1h-1zM20 8h6v1h-6zM28 8h1v1h-1zM0 9h1v1h-1zM4 9h2v1h-2zM7 9h1v1h-1zM10 9h2v1h-2zM13 9h1v1h-1zM15 9h4v1h-4zM22 9h7v1h-7zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM10 10h4v1h-4zM15 10h2v1h-2zM18 10h1v1h-1zM20 10h4v1h-4zM28 10h1v1h-1zM0 11h3v1h-3zM4 11h2v1h-2zM11 11h2v1h-2zM16 11h2v1h-2zM19 11h1v1h-1zM22 11h1v1h-1zM25 11h1v1h-1zM27 11h2v1h-2zM0 12h1v1h-1zM3 12h2v1h-2zM6 12h3v1h-3zM10 12h1v1h-1zM13 12h2v1h-2zM17 12h1v1h-1zM19 12h3v1h-3zM23 12h1v1h-1zM27 12h1v1h-1zM1 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM7 13h2v1h-2zM14 13h5v1h-5zM22 13h7v1h-7zM1 14h4v1h-4zM6 14h5v1h-5zM13 14h3v1h-3zM17 14h1v1h-1zM22 14h2v1h-2zM25 14h2v1h-2zM28 14h1v1h-1zM2 15h1v1h-1zM7 15h2v1h-2zM10 15h1v1h-1zM12 15h2v1h-2zM16 15h5v1h-5zM27 15h2v1h-2zM1 16h2v1h-2zM6 16h1v1h-1zM8 16h4v1h-4zM13 16h1v1h-1zM17 16h1v1h-1zM20 16h2v1h-2zM23 16h1v1h-1zM27 16h1v1h-1zM0 17h1v1h-1zM2 17h1v1h-1zM4 17h2v1h-2zM11 17h1v1h-1zM13 17h3v1h-3zM20 17h6v1h-6zM27 17h2v1h-2zM4 18h4v1h-4zM10 18h1v1h-1zM15 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM28 18h1v1h-1zM2 19h4v1h-4zM7 19h1v1h-1zM9 19h1v1h-1zM14 19h1v1h-1zM17 19h1v1h-1zM20 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM27 19h2v1h-2zM0 20h2v1h-2zM6 20h1v1h-1zM8 20h1v1h-1zM11 20h1v1h-1zM13 20h3v1h-3zM17 20h1v1h-1zM19 20h7v1h-7zM28 20h1v1h-1zM8 21h3v1h-3zM15 21h1v1h-1zM19 21h2v1h-2zM24 21h1v1h-1zM28 21h1v1h-1zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h2v1h-2zM13 22h3v1h-3zM18 22h3v1h-3zM22 22h1v1h-1zM24 22h3v1h-3zM28 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM12 23h2v1h-2zM15 23h3v1h-3zM19 23h2v1h-2zM24 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM12 24h2v1h-2zM17 24h1v1h-1zM19 24h7v1h-7zM27 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM9 25h3v1h-3zM13 25h4v1h-4zM18 25h4v1h-4zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM10 26h1v1h-1zM12 26h6v1h-6zM19 26h1v1h-1zM21 26h1v1h-1zM25 26h4v1h-4zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h3v1h-3zM13 27h2v1h-2zM17 27h2v1h-2zM20 27h2v1h-2zM23 27h3v1h-3zM27 27h2v1h-2zM0 28h7v1h-7zM8 28h1v1h-1zM15 28h1v1h-1zM17 28h1v1h-1zM20 28h2v1h-2zM24 28h1v1h-1zM27 28h1v1h-1z'} : {n:33, d:'M0 0h7v1h-7zM9 0h3v1h-3zM13 0h1v1h-1zM16 0h5v1h-5zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM13 1h5v1h-5zM20 1h1v1h-1zM22 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h2v1h-2zM13 2h1v1h-1zM15 2h1v1h-1zM17 2h4v1h-4zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM11 3h2v1h-2zM14 3h3v1h-3zM19 3h4v1h-4zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h3v1h-3zM15 4h1v1h-1zM17 4h2v1h-2zM21 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h3v1h-3zM13 5h4v1h-4zM20 5h1v1h-1zM22 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 7h1v1h-1zM10 7h2v1h-2zM15 7h1v1h-1zM21 7h4v1h-4zM0 8h1v1h-1zM2 8h5v1h-5zM9 8h1v1h-1zM11 8h5v1h-5zM17 8h2v1h-2zM22 8h1v1h-1zM24 8h1v1h-1zM26 8h5v1h-5zM0 9h2v1h-2zM3 9h1v1h-1zM5 9h1v1h-1zM8 9h2v1h-2zM11 9h1v1h-1zM16 9h1v1h-1zM18 9h6v1h-6zM26 9h2v1h-2zM29 9h2v1h-2zM32 9h1v1h-1zM2 10h2v1h-2zM5 10h3v1h-3zM9 10h2v1h-2zM15 10h1v1h-1zM18 10h1v1h-1zM20 10h2v1h-2zM24 10h1v1h-1zM28 10h1v1h-1zM30 10h2v1h-2zM3 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM19 11h1v1h-1zM21 11h2v1h-2zM26 11h1v1h-1zM28 11h3v1h-3zM0 12h1v1h-1zM3 12h1v1h-1zM5 12h5v1h-5zM12 12h1v1h-1zM15 12h1v1h-1zM18 12h1v1h-1zM21 12h1v1h-1zM25 12h1v1h-1zM27 12h3v1h-3zM31 12h1v1h-1zM0 13h4v1h-4zM5 13h1v1h-1zM8 13h1v1h-1zM13 13h5v1h-5zM20 13h4v1h-4zM26 13h1v1h-1zM29 13h4v1h-4zM2 14h2v1h-2zM5 14h2v1h-2zM9 14h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1zM17 14h1v1h-1zM19 14h1v1h-1zM21 14h2v1h-2zM25 14h2v1h-2zM28 14h4v1h-4zM0 15h1v1h-1zM3 15h3v1h-3zM7 15h2v1h-2zM11 15h3v1h-3zM16 15h1v1h-1zM19 15h4v1h-4zM24 15h4v1h-4zM29 15h2v1h-2zM2 16h3v1h-3zM6 16h3v1h-3zM11 16h1v1h-1zM13 16h1v1h-1zM16 16h2v1h-2zM19 16h1v1h-1zM22 16h1v1h-1zM25 16h1v1h-1zM27 16h2v1h-2zM32 16h1v1h-1zM0 17h3v1h-3zM9 17h2v1h-2zM12 17h1v1h-1zM16 17h5v1h-5zM23 17h1v1h-1zM25 17h3v1h-3zM29 17h2v1h-2zM32 17h1v1h-1zM1 18h1v1h-1zM3 18h1v1h-1zM6 18h1v1h-1zM10 18h1v1h-1zM14 18h2v1h-2zM17 18h1v1h-1zM22 18h1v1h-1zM24 18h1v1h-1zM27 18h2v1h-2zM30 18h2v1h-2zM1 19h3v1h-3zM5 19h1v1h-1zM9 19h1v1h-1zM11 19h2v1h-2zM14 19h1v1h-1zM17 19h4v1h-4zM25 19h1v1h-1zM27 19h5v1h-5zM2 20h2v1h-2zM6 20h1v1h-1zM13 20h1v1h-1zM15 20h2v1h-2zM19 20h4v1h-4zM24 20h2v1h-2zM27 20h3v1h-3zM31 20h2v1h-2zM0 21h3v1h-3zM5 21h1v1h-1zM8 21h3v1h-3zM12 21h1v1h-1zM15 21h1v1h-1zM18 21h1v1h-1zM23 21h1v1h-1zM26 21h2v1h-2zM29 21h1v1h-1zM32 21h1v1h-1zM0 22h1v1h-1zM3 22h2v1h-2zM6 22h2v1h-2zM9 22h1v1h-1zM12 22h1v1h-1zM14 22h3v1h-3zM18 22h1v1h-1zM20 22h2v1h-2zM24 22h1v1h-1zM28 22h4v1h-4zM0 23h1v1h-1zM2 23h1v1h-1zM4 23h1v1h-1zM7 23h1v1h-1zM12 23h1v1h-1zM15 23h1v1h-1zM21 23h2v1h-2zM24 23h1v1h-1zM26 23h1v1h-1zM28 23h3v1h-3zM0 24h1v1h-1zM2 24h1v1h-1zM4 24h3v1h-3zM9 24h2v1h-2zM13 24h5v1h-5zM22 24h7v1h-7zM31 24h2v1h-2zM8 25h1v1h-1zM11 25h1v1h-1zM14 25h1v1h-1zM16 25h1v1h-1zM18 25h2v1h-2zM21 25h1v1h-1zM23 25h2v1h-2zM28 25h1v1h-1zM30 25h1v1h-1zM32 25h1v1h-1zM0 26h7v1h-7zM9 26h1v1h-1zM12 26h1v1h-1zM14 26h3v1h-3zM18 26h1v1h-1zM20 26h2v1h-2zM23 26h2v1h-2zM26 26h1v1h-1zM28 26h1v1h-1zM30 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM10 27h1v1h-1zM15 27h1v1h-1zM20 27h5v1h-5zM28 27h4v1h-4zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM18 28h1v1h-1zM21 28h1v1h-1zM24 28h6v1h-6zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM8 29h1v1h-1zM15 29h3v1h-3zM20 29h4v1h-4zM25 29h1v1h-1zM28 29h2v1h-2zM32 29h1v1h-1zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM8 30h1v1h-1zM10 30h3v1h-3zM14 30h1v1h-1zM17 30h1v1h-1zM19 30h1v1h-1zM21 30h3v1h-3zM26 30h2v1h-2zM29 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h1v1h-1zM11 31h2v1h-2zM14 31h1v1h-1zM16 31h1v1h-1zM18 31h4v1h-4zM23 31h1v1h-1zM26 31h1v1h-1zM28 31h1v1h-1zM30 31h1v1h-1zM0 32h7v1h-7zM8 32h2v1h-2zM11 32h1v1h-1zM17 32h1v1h-1zM19 32h1v1h-1zM22 32h4v1h-4zM27 32h1v1h-1zM31 32h1v1h-1z'};
const qrSvg = (px = 180) => `<svg class="qr" viewBox="-3 -3 ${QR_BAIXAR.n + 6} ${QR_BAIXAR.n + 6}" width="${px}" height="${px}" style="width:${px}px;height:${px}px;margin:0" role="img" aria-label="QR code para baixar o app" shape-rendering="crispEdges"><rect x="-3" y="-3" width="${QR_BAIXAR.n + 6}" height="${QR_BAIXAR.n + 6}" fill="#fff"/><path fill="#2C2B2B" d="${QR_BAIXAR.d}"/></svg>`;

const _ua = () => navigator.userAgent || '';
const ehIos = () => /iPhone|iPad|iPod/.test(_ua()) || (/Macintosh/.test(_ua()) && navigator.maxTouchPoints > 1);
const ehAndroid = () => /Android/i.test(_ua());
const ehCelular = () => ehIos() || ehAndroid();
const appJaAberto = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch(e){ return false; } };
/* onde a pessoa está: decide qual passo a passo mostrar */
function ondeEstou(){
  const ua = _ua();
  if (appJaAberto()) return 'instalado';
  if (/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Line\//i.test(ua)) return 'dentro';
  if (ehIos()) return /CriOS|FxiOS|EdgiOS/.test(ua) ? 'iphone-outro' : 'iphone';
  if (ehAndroid()) return /SamsungBrowser/.test(ua) ? 'samsung' : 'android';
  return 'pc';
}
const podeInstalarJa = () => !!window.__pedidoInstalar;

/* faixa grande na tela de entrada */
function faixaBaixarPorta(){
  if (appJaAberto()) return '';
  const cel = ehCelular();
  return `<div class="baixar-faixa anim-in"><span class="ib">${ic('smartphone','lg')}</span>
    <div class="main-c"><b>${cel ? 'Baixe o app no seu celular' : 'Baixe o app no celular'}</b><span>Grátis e sem loja de aplicativos: o ícone do Espaço fica na tela e abre num toque.</span></div>
    <button class="btn sol" data-act="baixarApp">${ic('download')}Baixar o app</button></div>`;
}
/* cartão no topo do painel, até instalar (ou adiar por 3 dias) */
function mostrarCardBaixar(){
  if (appJaAberto() || !ehCelular() || !UI.role) return false;
  const adia = lerJ(BAIXAR_ADIA, null); if (adia && adia > HOJE_ISO) return false;
  return UI.tab[UI.role] === NAV[UI.role][0][0];
}
function cardBaixar(){
  const txt = ehIos() ? 'No iPhone, os avisos das aulas só chegam com o app na tela de início.' : 'Fica com o ícone na tela, abre num toque e os avisos chegam mesmo com o app fechado.';
  return `<div class="alert sol card-baixar"><span class="ib">${ic('smartphone')}</span><div style="flex:1 1 200px;min-width:0"><div class="t">Baixe o app neste celular</div><div class="s">${txt}</div></div>
    <div class="row wrap" style="gap:6px"><button class="btn ghost sm" data-act="baixarAdiar">Agora não</button><button class="btn sol sm" data-act="baixarApp">${ic('download','sm')}Baixar o app</button></div></div>`;
}
/* botão fixo: topo (celular) e menu lateral (computador) */
const btnBaixarTopo = () => appJaAberto() || !ehCelular() ? '' : `<button class="baixar-btn" data-act="baixarApp" aria-label="Baixar o app">${ic('download')}<span>App</span></button>`;
const navBaixar = () => appJaAberto() ? '' : `<button class="navi navi-baixar" data-act="baixarApp">${ic('download')}<span>Baixar o app</span></button>`;

/* o passo a passo, do jeito do aparelho de quem abriu */
const passo = (n, html) => `<li><span class="pn">${n}</span><span>${html}</span></li>`;
const icPasso = nome => `<span class="ic-passo">${ic(nome, 'sm')}</span>`;
function passosIphone(outro){
  return `<ol class="passos">
    ${outro ? passo(1, `Toque em <b>Compartilhar</b> ${icPasso('share')} (no alto, ao lado do endereço). Ou abra este link no <b>Safari</b>.`)
            : passo(1, `Toque em <b>Compartilhar</b> ${icPasso('share')} (o quadrado com a setinha, embaixo). Se não aparecer, toque antes nos <b>três pontinhos</b> ${icPasso('ellipsis')}.`)}
    ${passo(2, `Role a lista e toque em <b>Adicionar à Tela de Início</b> ${icPasso('square-plus')}.`)}
    ${passo(3, `Toque em <b>Adicionar</b>. O ícone do Anirvana aparece na tela.`)}
    ${passo(4, `Abra pelo ícone novo e entre de novo (só na primeira vez). Depois toque em <b>Ligar avisos</b>.`)}
  </ol>`;
}
function passosAndroid(samsung){
  return `<ol class="passos">
    ${samsung ? passo(1, `Toque no <b>menu</b> ${icPasso('menu')} (embaixo, à direita).`) : passo(1, `Toque nos <b>três pontinhos</b> ${icPasso('ellipsis-vertical')} (no alto, à direita).`)}
    ${samsung ? passo(2, `Toque em <b>Adicionar página a</b> e depois em <b>Tela inicial</b>.`) : passo(2, `Toque em <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).`)}
    ${passo(3, `Confirme em <b>Instalar</b>. O ícone do Anirvana aparece na tela.`)}
    ${passo(4, `Abra pelo ícone e toque em <b>Ligar avisos</b>.`)}
  </ol>`;
}
function folhaBaixar(){
  const onde = ondeEstou(), ja = podeInstalarJa(), aluno = UI.role === 'aluno';
  const sub = aluno ? 'Fica na tela do celular, abre num toque e avisa das suas aulas. Vale +50 pontos.' : 'Fica na tela do celular, abre num toque e avisa das aulas. Não precisa de loja de aplicativos.';
  let corpo = '';
  if (onde === 'instalado'){
    corpo = `<div class="alert ok"><span class="ib">${ic('check')}</span><div><div class="t">O app já está neste aparelho</div><div class="s">Você está usando o app pelo ícone. Para passar para outra pessoa, mande o link abaixo.</div></div></div>
      ${VALENDO && nuvemLigada() && !pushLigadoAqui() ? `<button class="btn sol block" data-act="pushLigar">${ic('bell')}Ligar os avisos neste aparelho</button>` : ''}`;
  } else if (onde === 'dentro'){
    corpo = `<div class="alert warn"><span class="ib">${ic('triangle-alert')}</span><div><div class="t">Abra no navegador para baixar</div><div class="s">Pelo Instagram ou Facebook não dá para instalar. Toque nos <b>três pontinhos</b> e escolha <b>Abrir no navegador</b> (ou no Safari/Chrome).</div></div></div>
      <button class="btn pri block" data-act="baixarCopiar">${ic('copy')}Copiar o link</button>`;
  } else if (onde === 'pc'){
    corpo = `<div class="baixar-qr">${qrSvg(176)}<div><b>Aponte a câmera do celular</b><p class="small muted">O celular abre o app com o passo a passo. Ou digite <b class="num">${LINK_APP.replace('https://', '')}</b> no navegador do celular.</p></div></div>
      ${ja ? `<button class="btn sec block" data-act="instalarAgora">${ic('monitor')}Instalar também neste computador</button>` : ''}`;
  } else {
    corpo = `${ja ? `<button class="btn sol block baixar-ja" data-act="instalarAgora">${ic('download')}Instalar agora</button><p class="tiny muted" style="text-align:center;margin-top:-4px">Um toque e pronto. Se não abrir, siga os passos abaixo.</p>` : ''}
      ${onde.startsWith('iphone') ? passosIphone(onde === 'iphone-outro') : passosAndroid(onde === 'samsung')}
      <p class="tiny muted">Já instalou? Procure o ícone <b>Anirvana</b> na tela do celular e abra por ele.</p>`;
  }
  const outro = onde.startsWith('iphone') ? 'android' : 'iphone';
  abrirFolha(`${folhaCab('Baixe o app', sub)}
  <div class="stack">
    ${corpo}
    ${onde !== 'instalado' ? `<details class="baixar-outro"><summary>${ic('smartphone','sm')}${onde === 'pc' || onde === 'dentro' ? 'Passo a passo no iPhone e no Android' : outro === 'android' ? 'Passo a passo no Android' : 'Passo a passo no iPhone'}</summary>
      ${onde === 'pc' || onde === 'dentro' ? `<div class="eyebrow" style="margin:10px 0 4px">iPhone</div>${passosIphone(false)}<div class="eyebrow" style="margin:10px 0 4px">Android</div>${passosAndroid(false)}` : outro === 'android' ? passosAndroid(false) : passosIphone(false)}</details>` : ''}
    <div class="baixar-link"><span class="small">Mandar para alguém:</span><a class="btn ghost sm" href="https://wa.me/?text=${encodeURIComponent('Baixe o app do Espaço Anirvana: ' + LINK_BAIXAR)}" target="_blank" rel="noopener">${ic('message-circle','sm')}WhatsApp</a><button class="btn ghost sm" data-act="baixarCopiar">${ic('copy','sm')}Copiar link</button></div>
    ${!VALENDO && aluno ? `<div class="sheet-foot"><button class="btn sec" data-act="fechar">Depois</button><button class="btn pri" data-act="instalouDemo">Já instalei (demonstração)</button></div>` : ''}
  </div>`);
}
async function copiarLinkBaixar(){
  try { await navigator.clipboard.writeText(LINK_BAIXAR); avisar('Link copiado: ' + LINK_BAIXAR.replace('https://', ''), 'copy'); }
  catch(e){ prompt('Copie o link:', LINK_BAIXAR); }
}
async function instalarJa(){
  const p = window.__pedidoInstalar; if (!p){ folhaBaixar(); return; }
  window.__pedidoInstalar = null;
  try {
    p.prompt(); const r = await p.userChoice;
    if (r && r.outcome === 'accepted'){ fecharFolha(); avisar('Pronto! O ícone do Anirvana está na tela do celular.', 'check'); setTimeout(reRender, 400); }
    else folhaBaixar();
  } catch(e){ folhaBaixar(); }
}

/* administração: cartão para divulgar o app (link, WhatsApp e QR code) */
function cardDivulgarApp(){
  const msg = `Namaskar! 🙏 O Espaço Anirvana agora tem app: horários, aulas, pagamento e avisos das aulas no celular.\n\nToque no link e siga o passo a passo para colocar o app na tela do celular:\n${LINK_BAIXAR}\n\nDepois de instalar, abra pelo ícone e toque em "Ligar avisos".`;
  return `<div class="card baixar-divulgar"><div class="card-h"><div><h3>Divulgar o app</h3><span class="sub">Mande este link nos grupos. Quem toca já cai no passo a passo do aparelho dele (iPhone ou Android).</span></div></div>
    <div class="baixar-qr">${qrSvg(132)}<div class="stack" style="gap:8px;min-width:0">
      <div class="num small strong" style="word-break:break-all">${LINK_BAIXAR.replace('https://', '')}</div>
      <div class="row wrap" style="gap:6px"><a class="btn sol sm" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('message-circle','sm')}Mandar no WhatsApp</a><button class="btn sec sm" data-act="baixarCopiarMsg">${ic('copy','sm')}Copiar mensagem</button><button class="btn ghost sm" data-act="baixarApp">${ic('eye','sm')}Ver o passo a passo</button></div>
      <span class="tiny muted">O QR code pode ser impresso e ficar na recepção: a câmera do celular abre o mesmo passo a passo.</span></div></div>
    <textarea id="divulgarMsg" hidden>${escapeH(msg)}</textarea></div>`;
}
async function copiarMsgDivulgar(){
  const t = ($('#divulgarMsg') || {}).value || LINK_BAIXAR;
  try { await navigator.clipboard.writeText(t); avisar('Mensagem copiada. É só colar no grupo.', 'copy'); }
  catch(e){ prompt('Copie a mensagem:', t); }
}
