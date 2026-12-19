#!/usr/bin/env python3
"""Monta o protótipo:
   - anirvana.html          → arquivo único para o Artifact (claude.ai)
   - dist/anirvana/         → app instalável para o endereço próprio (rottaguide.com/anirvana)
"""
import base64, json, re, sys
from pathlib import Path

RAIZ = Path(__file__).parent
SRC = RAIZ / 'src'
LUCIDE = Path(sys.argv[1]) if len(sys.argv) > 1 else None
SCRIPTS = ['data.js', 'engine.js', 'formularios.js', 'pix.js', 'ui-base.js', 'ui-admin.js', 'ui-instr.js', 'ui-aluno.js', 'ui-loja.js', 'pontos.js', 'backup.js', 'inscricao.js', 'ui-novo.js', 'periodos.js', 'nuvem.js', 'avisos-celular.js', 'baixar.js', 'ligar.js', 'valores.js', 'avulsa.js', 'eventos.js', 'main.js', 'pwa.js']
CACHE = 'anirvana-v36'   # SUBIR ESTE NÚMERO A CADA PUBLICAÇÃO NO ENDEREÇO PRÓPRIO

js = '\n'.join((SRC / f).read_text() for f in SCRIPTS)
css = (SRC / 'style.css').read_text()

# ícones: só os nomes do Lucide que aparecem no código
icones = {}
nomes = set(re.findall(r"['\"`]([a-z][a-z0-9-]*)['\"`]", js))
for n in sorted(nomes):
    f = LUCIDE / f'{n}.svg'
    if f.exists():
        svg = f.read_text()
        corpo = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)
        corpo = re.sub(r'<!--.*?-->', '', corpo, flags=re.S)
        icones[n] = re.sub(r'\s+', ' ', corpo).strip()

logo = base64.b64encode((SRC / 'logo-site.png').read_bytes()).decode()
FONTES = 'https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:wght@600;700;800&family=Figtree:wght@400;500;600;700;800&display=swap'

corpo = f'''<div id="root"></div>
<div class="scrim" id="scrim"></div>
<div class="sheet" id="sheet" aria-live="polite"></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="nova-bar" id="novaBar" role="status">
  <div style="flex:1;min-width:0"><div class="t">Tem uma versão nova</div><div class="s">Seus dados ficam como estão. Leva um segundo.</div></div>
  <button class="btn pri sm" id="btnNova">Atualizar</button>
  <button class="iconbtn" id="btnNovaX" aria-label="Fechar aviso">×</button>
</div>
<script>
const MODO = '__MODO__';   /* valendo = o app de verdade · demo = a demonstração */
const ICONS = {json.dumps(icones, ensure_ascii=False)};
const LOGO_MARK = "data:image/png;base64,{logo}";
{js}
</script>
'''

# 1) Artifact: o claude.ai coloca o esqueleto (doctype, head, body)
artifact = f'''<title>Espaço Anirvana</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Protótipo do app do Espaço Anirvana: administração, instrutores e alunos">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTES}">
<style>
{css}
</style>
{corpo}'''
artifact = artifact.replace("const MODO = '__MODO__';", "const MODO = 'demo';")
(RAIZ / 'anirvana.html').write_text(artifact)

# 2) App instalável: documento completo + manifest + service worker
DIST = RAIZ / 'dist' / 'anirvana'
DIST.mkdir(parents=True, exist_ok=True)
pagina = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Espaço Anirvana</title>
<meta name="description" content="App do Espaço Anirvana: administração, instrutores e alunos">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F5E3B8">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="icone-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Anirvana">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTES}">
<style>
:root{{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}
body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}
{css}
</style>
</head>
<body>
{corpo}</body>
</html>
'''
pagina_demo = pagina.replace("const MODO = '__MODO__';", "const MODO = 'demo';").replace('<title>Espaço Anirvana</title>', '<title>Anirvana · demonstração</title>')
pagina = pagina.replace("const MODO = '__MODO__';", "const MODO = 'valendo';")
(DIST / 'index.html').write_text(pagina)

(DIST / 'manifest.webmanifest').write_text(json.dumps({
    'name': 'Espaço Anirvana', 'short_name': 'Anirvana', 'lang': 'pt-BR',
    'description': 'Administração, instrutores e alunos do Espaço Anirvana',
    'start_url': './', 'scope': './', 'display': 'standalone',
    'background_color': '#F5E3B8', 'theme_color': '#F5E3B8',
    'icons': [
        {'src': 'icone-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any maskable'},
        {'src': 'icone-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'},
    ],
}, ensure_ascii=False, indent=2))

def sw_texto(cache, prefixo):
    return f'''const CACHE = '{cache}';   /* SUBIR ESTE NÚMERO A CADA PUBLICAÇÃO */
const ESSENCIAL = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './favicon.png'];

self.addEventListener('install', e => {{
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ESSENCIAL)));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('{prefixo}') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
}});
/* aviso no celular: chega mesmo com o app fechado (quem manda é o carteiro do servidor) */
self.addEventListener('push', e => {{
  let d = {{}}; try {{ d = e.data ? e.data.json() : {{}}; }} catch (_) {{ d = {{ texto: e.data ? e.data.text() : '' }}; }}
  e.waitUntil(self.registration.showNotification(d.titulo || 'Espaço Anirvana', {{ body: d.texto || '', icon: 'icone-192.png', badge: 'icone-192.png', tag: d.tag || undefined, data: {{ url: d.url || './' }}, lang: 'pt-BR' }}));
}});
self.addEventListener('notificationclick', e => {{
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({{ type: 'window', includeUncontrolled: true }}).then(ws => {{
    const w = ws.find(x => 'focus' in x);
    if (w) {{ if ('navigate' in w) w.navigate(url).catch(() => {{}}); return w.focus(); }}
    return clients.openWindow(url);
  }}));
}});
/* a página pede a troca quando a pessoa aperta "Atualizar" — nunca sozinho */
self.addEventListener('message', e => {{
  if (e.data && e.data.tipo === 'assumir') self.skipWaiting();
}});
self.addEventListener('fetch', e => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  const ehApp = req.mode === 'navigate' || req.destination === 'document' || /\\/(index\\.html)?$/.test(new URL(req.url).pathname);
  const pedido = ehApp ? fetch(new Request(req.url, {{cache:'no-store', credentials:'same-origin'}})) : fetch(req);
  e.respondWith(pedido
    .then(res => {{
      if (res && res.ok) {{ const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {{}}); }}
      return res;
    }})
    .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
}});
'''
(DIST / 'sw.js').write_text(sw_texto(CACHE, 'anirvana-'))

# 2b) a demonstração, num endereço à parte (rottaguide.com/anirvana-demo): para treinar sem mexer nos dados de verdade
import shutil
DEMO = RAIZ / 'dist' / 'anirvana-demo'
DEMO.mkdir(parents=True, exist_ok=True)
for f in ['favicon.png', 'icone-180.png', 'icone-192.png', 'icone-512.png']:
    if (DIST / f).exists(): shutil.copy(DIST / f, DEMO / f)
(DEMO / 'index.html').write_text(pagina_demo)
man = json.loads((DIST / 'manifest.webmanifest').read_text())
man.update({'name': 'Anirvana · demonstração', 'short_name': 'Anirvana demo'})
(DEMO / 'manifest.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=2))
(DEMO / 'sw.js').write_text(sw_texto(CACHE.replace('anirvana-', 'anirvdemo-'), 'anirvdemo-'))

# 3) motor do servidor (função backup-mensal): mesmas regras do app, sem tela
motor = '\n'.join((SRC / f).read_text() for f in ['data.js', 'engine.js', 'formularios.js', 'pontos.js', 'backup.js'])
for antes, depois in [
    ("const HOJE = VALENDO ? new Date() : new Date(2026, 9, 29, 10, 50);", "const HOJE = cfg.HOJE || new Date(2026, 9, 29, 10, 50);"),
    ("const MES_ATUAL = `${HOJE.getFullYear()}-${String(HOJE.getMonth() + 1).padStart(2, '0')}`;", "const MES_ATUAL = cfg.MES_ATUAL || `${HOJE.getFullYear()}-${String(HOJE.getMonth() + 1).padStart(2, '0')}`;"),
    ("const EQUIPE = [", "const EQUIPE = cfg.EQUIPE || ["),
    ("const TURMAS = [", "const TURMAS = cfg.TURMAS || ["),
    ("const FORNECEDORES = [", "const FORNECEDORES = cfg.FORNECEDORES || ["),
]:
    assert antes in motor, antes
    motor = motor.replace(antes, depois, 1)
MOTOR = RAIZ / 'backend' / 'supabase' / 'functions' / '_compartilhado' / 'motor.js'
MOTOR.parent.mkdir(parents=True, exist_ok=True)
MOTOR.write_text(f"""// GERADO por build.py a partir de src/ (data, engine, pontos, backup). Não editar à mão.
// O servidor usa exatamente as mesmas contas do app: repasse da yoga, lojinha, balanço, pontos e o backup em Excel.
export function criarMotor(cfg = {{}}) {{
const nomePlano = m => m.plano ? `${{ATIV[m.atv].curto}} ${{m.plano}}` : ATIV[m.atv].curto;
{motor}
return {{ montarBackup, nomeBackup, balancoMes, repassesEquipe, pontosAluno, statusPagamento, ATIV, PLANOS_YOGA, REGRAS_PADRAO, HOJE, MES_ATUAL }};
}}
""")

print(f'{RAIZ / "anirvana.html"} · {len(artifact)/1024:.0f} KB · {len(icones)} ícones')
print(f'{DIST} · index {len(pagina)/1024:.0f} KB · cache {CACHE}')
