# Checklist de publicação (app Anirvana)

1. `build.py`: subir `CACHE = 'anirvana-vNN'`. Rodar o build.
2. Testes: os novos da versão + `roda-testes.sh` + robô (`TOTAL: nenhum erro`).
3. Banco (se mudou função): salvar as funções atuais (`pg_get_functiondef`) num arquivo da sessão, aplicar só as funções
   alteradas, conferir com aparelhos de mentira (true/false esperados).
4. Carteiro (se mudou regras.ts/index.ts): conferir sintaxe (`node --experimental-strip-types -e "import('./index.ts')"` → só pode falhar em "Deno is not defined"),
   publicar pela API de funções do projeto com index.ts, regras.ts, webpush.ts e base.ts; esperar 1–2 min e ver respostas 200.
   Se mudou REGRAS_AVISO, gerar o base.ts de novo antes.
5. Site (repositório rotta-site): copiar `dist/anirvana` e `dist/anirvana-demo` (index.html + sw.js), fonte (`build.py`, `src/`,
   backend e testes) para `anirvana/fonte/`, acrescentar a seção da versão no `anirvana/LEIA-ME.md`.
6. Antes do commit, conferir nas linhas novas: nenhum código de acesso/PIN, nenhum nome de aluno real, nenhum identificador de modelo.
7. Commit com os trailers da sessão; push no branch de trabalho; fast-forward no main; push; esperar o deploy do GitHub Pages
   terminar com sucesso; conferir o `sw.js` publicado com o cache novo.
8. Atualizar a cópia de demonstração (artifact) se houver.
9. Mensagem para a Dessa: o que mudou, em linguagem simples, e o que ela ou a equipe precisam fazer (ex.: ligar os avisos no celular).
