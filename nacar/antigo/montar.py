"""Monta o index.html publicável a partir do fonte.html (o fonte é o mesmo que vai para a prévia no claude.ai)."""
import os
d = os.path.dirname(os.path.abspath(__file__))
fonte = open(os.path.join(d, 'fonte.html'), encoding='utf-8').read()
URL = 'https://rottaguide.com/nacar/'
head = f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#EEEAEF">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Studio Ti Artes">
<meta property="og:locale" content="pt_PT">
<meta property="og:title" content="Nácar · site e aplicação para studios de beleza">
<meta property="og:description" content="Demonstração: marcação online, agenda sincronizada, ficha de clientes e atendimento 24 horas no site, no WhatsApp e no Instagram.">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Unhas de gel em 3D com reflexo de nácar e o título Nácar">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 3c5 0 8 5 8 11 0 8-4 15-8 15s-8-7-8-15C8 8 11 3 16 3z' fill='%23B3122E'/%3E%3C/svg%3E">
<style>:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
</head>
<body>
'''
open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(head + fonte + '\n</body>\n</html>\n')
print('index.html', len(head + fonte))
