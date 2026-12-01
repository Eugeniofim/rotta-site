"""Monta o painel de demonstração da Nácar a partir da aplicação publicada da Jeny.

Uso: python3 -I montar-painel.py <app-da-jeny.html>   (a versão publicada, lida do claude.ai)
Sai: index.html nesta pasta. A cópia da Jeny não fica no repositório; só o resultado sem marca dela.
Troca marca, moeda (euro), MB WAY, números de Portugal, tira o curso, põe a tabela da Nácar,
e junta o demo.js (dados de exemplo, pedidos do site, pré-visualização das mensagens).
"""
import os, re, sys

aqui = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1], encoding='utf-8').read()
if '<body>\n' in s:                      # tira o invólucro do claude.ai
    s = s[s.index('<body>\n') + len('<body>\n'):]
    for t in ('</body></html>\n', '</body></html>'):
        if s.endswith(t):
            s = s[:-len(t)]
            break


def R(a, b, n=1):
    """troca exata; n=None aceita qualquer quantidade (pelo menos uma)"""
    global s
    c = s.count(a)
    assert (c == n) if n else c > 0, (c, a[:80])
    s = s.replace(a, b)


# ---- endereços e contatos da Jeny saem antes da troca geral do nome ----
R("https://rottaguide.com/marsales/", "../site/", None)
R("whatsStudio: '24978353584'", "whatsStudio: ''")
# ---- marca ----
R('<title>Marsales Studio</title>', '<title>Nácar · Painel</title>')
R('<div class="wordmark-s">Estética e beleza</div>', '<div class="wordmark-s">Unhas e olhar · Lisboa</div>', None)
s = re.sub(r'--mono:url\("data:image/png;base64,[^"]+"\)',
           '--mono:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 40 52\'%3E%3Cpath d=\'M20 1C31 1 37 12 37 26C37 41 29 51 20 51C11 51 3 41 3 26C3 12 9 1 20 1Z\'/%3E%3C/svg%3E")', s, count=1)
R('Clube Marsales', 'Clube Nácar', None)
R('Marsales Studio', 'Nácar Studio', None)
R('Marsales', 'Nácar', None)
R("marsales_", "nacar_demo_", None)
R("marsales.avisos", "nacar_demo.avisos", None)
R("marsales-", "nacar-", None)
R('Jeny', 'Rita', None)
R('TABELA_MARSALES', 'TABELA_ESTUDIO', None)
assert 'marsales' not in s.lower(), 'sobrou Marsales'
# ---- euro, Portugal, MB WAY ----
R("'pt-BR'", "'pt-PT'", None)
R("currency: 'BRL'", "currency: 'EUR'")
R('R$', '€', None)
R("'PIX'", "'MB WAY'", None)
R("(11) 90000-0000", "912 345 678", None)
R('<label for="aj_pix">Chave PIX</label>', '<label for="aj_pix">MB WAY (telemóvel)</label>')
s = s.replace("if (d.length <= 11) d = '55' + d;", "if (d.length === 9) d = '351' + d; else if (d.length <= 11) d = '55' + d;")
# ---- sem curso/workshop na demonstração ----
R("curso: ['Curso e mentoria', 'cap'], ", "")
R("Carregue a tabela do e-book ou cadastre um a um.", "Carregue a tabela de exemplo ou cadastre um a um.")
# ---- tabela de preços da Nácar ----
i = s.index('const TABELA_ESTUDIO = [')
j = s.index('];', i) + 2
s = s[:i] + """const TABELA_ESTUDIO = [
  ['unhas', 'Verniz gel nas mãos', 22, 45, 21], ['alongamento', 'Unhas de gel', 35, 90, 21], ['alongamento', 'Manutenção de gel', 28, 75, 21],
  ['unhas', 'Manicure russa', 25, 60, 21], ['spa', 'Pedicure com verniz gel', 30, 60, 28], ['olhar', 'Design de sobrancelhas', 15, 30, 21],
  ['olhar', 'Laminação de sobrancelhas', 30, 45, 42], ['olhar', 'Extensão de pestanas fio a fio', 45, 105, 21],
];""" + s[j:]
# ---- e-mail (Gmail): na demonstração explica em vez de mandar para o claude.ai ----
R("['Para mandar e-mail, abra o painel pelo link do claude.ai, entrando com a sua conta.', null]",
  "['Na demonstração os e-mails não saem. No seu painel, os lembretes por e-mail saem sozinhos pelo seu Gmail.', null]")
s = re.sub(r"let estado = semMcp \? '[^']*'", "let estado = semMcp ? 'Na demonstração os e-mails não saem. No seu painel, os lembretes saem sozinhos pelo seu Gmail, mesmo com o telemóvel desligado.'", s, count=1)

# ---- faixa da demonstração e o demo.js ----
faixa = """<style>
.demo-bar{background:#26131F;color:#F3ECF1;font:500 13px/1.35 "Jost",system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;padding:9px max(16px,env(safe-area-inset-right,0px)) 9px max(16px,env(safe-area-inset-left,0px));position:relative;z-index:65}
.demo-bar b{font-weight:600}
.demo-bar span{color:#BBA9B6}
.demo-acts{display:flex;flex-wrap:wrap;gap:6px}
.demo-acts a,.demo-acts button{color:#F3ECF1;border:1px solid rgba(243,236,241,.35);border-radius:999px;padding:5px 12px;font:600 12.5px/1.2 "Jost",system-ui,sans-serif;text-decoration:none;background:transparent;cursor:pointer}
.demo-acts a.pri{background:#B3122E;border-color:#B3122E}
@media (max-width:560px){.demo-bar span{display:none}}
</style>
<div class="demo-bar" role="note"><div><b>Painel de demonstração</b><span> · dados de exemplo, guardados só neste aparelho</span></div><div class="demo-acts"><a class="pri" href="../site/">Marcar pelo site e ver chegar aqui</a><button type="button" id="demoReset">Recomeçar</button><a href="../">Voltar</a></div></div>
"""
R('<div class="app">', faixa + '<div class="app">')
demo = open(os.path.join(aqui, 'demo.js'), encoding='utf-8').read()
R('\nboot();\n</script>', '\n' + demo + '\nboot();\n</script>')

cab = """<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#F6F1EC">
<meta property="og:title" content="Nácar · painel de demonstração">
<meta property="og:description" content="Agenda, clientes, fichas, caixa, lembretes e clube de pontos de um studio de beleza. Experimente com dados de exemplo.">
<meta property="og:image" content="https://rottaguide.com/nacar/og.jpg">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
"""
open(os.path.join(aqui, 'index.html'), 'w', encoding='utf-8').write(cab + s + '\n</body>\n</html>\n')
print('painel', len(cab + s))
