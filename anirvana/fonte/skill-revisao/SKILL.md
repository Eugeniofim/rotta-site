---
name: revisao-app-anirvana
description: Revisão completa de funcionamento do app do Espaço Anirvana (PWA em /home/user/anirvana-app, publicado em rottaguide.com/anirvana, banco Supabase schema anirvana, carteiro de avisos). Use sempre que pedirem para "estudar o app", "ver se está tudo funcionando", "revisar o app", "auditar", "testar tudo", "ver o que falta ligar", "por que o aviso não chegou", antes de uma publicação grande, ou quando a Dessa disser que um botão não funciona ou que ninguém recebeu um aviso. Também serve de base para revisar outros apps do mesmo molde (um arquivo só, ACT + data-act, Supabase).
---

# Revisão de app e funcionamento (Espaço Anirvana)

O objetivo é responder com provas a pergunta "está tudo funcionando?" e, quando não estiver, ligar o que falta.
Cada camada pega um tipo de problema diferente, então faça todas, nesta ordem:

| Camada | O que pega | Ferramenta |
|---|---|---|
| 1. Ligações | botão sem ação, campo sem tratamento, formulário que ninguém salva, #id que não existe, **botão de mentira** | `scripts/auditoria-ligacoes.js` |
| 2. Robô clica em tudo | erro de script ao tocar em qualquer botão, folha ou formulário, tela que estoura a largura | `scripts/robo-clica.js` |
| 3. Regressão | o que já funcionava e quebrou | `scripts/roda-testes.sh` + testes da versão |
| 4. Produção | carteiro parado, push sem aparelho, e-mail desligado, coisas paradas | `scripts/saude-producao.sql` (só leitura) |
| 5. Promessas | texto que promete algo que o app não faz (backup "automático", WhatsApp "enviado") | leitura guiada, ver `references/armadilhas.md` |

## Antes de começar

- Faça o build: `cd /home/user/anirvana-app && python3 build.py <pasta dos ícones lucide>`. Os scripts usam `dist/`.
- Testes e robô usam **dados inventados** (o `semear()` da demonstração ou nomes como "Aluna Teste Inventada").
  Nunca ponha nome, CPF, telefone, e-mail ou saúde de aluno real em teste, script, commit ou relatório: o repositório é público.
- No banco, só leitura e só números agregados. Mudança em produção é pelo app (lógica no código) ou por função SQL revisada, com backup das funções antes (`pg_get_functiondef`).

## Camada 1 — ligações

```bash
APP=/home/user/anirvana-app node scripts/auditoria-ligacoes.js
```
Leia cada seção. "Ações que nenhum botão chama" costuma ser normal (chamadas por código ou dinâmicas), mas confira.
**Botão de mentira** é o mais grave para a cliente: o toque mostra "Pedido enviado"/"Enviado" e nada é gravado nem mandado.
Para cada um: ou liga de verdade (grava numa coleção que a administração vê, abre o WhatsApp, gera o arquivo) ou troca o texto para dizer a verdade. Nunca deixe um aviso de sucesso falso.

## Camada 2 — robô

```bash
node scripts/robo-clica.js              # todos os papéis, 390 px e 1280 px (uns 10–15 min)
SO=aluno node scripts/robo-clica.js     # só um papel
```
Ele põe os dados de demonstração no app valendo, entra como administração, professora e aluno, e em cada aba toca em cada botão,
em cada botão de cada folha que abrir (um nível) e envia cada formulário de folha, voltando o estado antes de cada toque.
Ações que saem do app ou apagam (sair, apagar, códigos, instalar, baixar) ficam de fora de propósito. Resultado esperado: `TOTAL: nenhum erro` e nenhuma tela "LARGO".
Um erro vem com o caminho (`papel/aba/botão » botão da folha`): reproduza esse caminho num teste pequeno, corrija, rode de novo.

## Camada 3 — regressão

```bash
bash scripts/roda-testes.sh /home/user/rotta-site/anirvana/fonte
```
Roda os `teste-*.js` (navegador) e `teste-carteiro*.mjs` (regras do carteiro). Toda mudança nova ganha um teste próprio
com dados inventados (copie o molde de um teste de versão parecido) e o teste vai junto na publicação.
Quando uma mudança intencional muda um comportamento antigo (ex.: depois de enviar abre uma folha nova), atualize o teste antigo dizendo por quê, em vez de apagar a checagem.

## Camada 4 — produção (só leitura)

Rode os blocos de `scripts/saude-producao.sql` um por vez. Como ler:
- Respostas do carteiro precisam ser 200 a cada minuto. Se pararam, veja o cron e a versão da função.
- `sem_aparelho` em massa = a pessoa nunca abriu o app e tocou em "Ligar avisos". Não é defeito do envio: é falta de aparelho. A saída é e-mail (ligado por padrão para quem não tem app) e o WhatsApp de um toque.
- Push só da administração em `push_subs` = equipe e alunos não recebem nada no celular.
- Regras com e-mail desligado e sem aparelho = ninguém recebe; mostre isso com números para a cliente.

## Camada 5 — promessas

Procure no código textos como "sai sozinho", "automático", "enviado", "conectado", "protótipo", "demonstração" e confira se
o servidor de fato faz aquilo (função publicada + cron). Veja a lista de casos já encontrados em `references/armadilhas.md`.

## Relatório e publicação

Relatório para o Eugênio, em português simples: o que foi testado (números: cliques, folhas, testes), o que estava quebrado,
o que foi ligado, o que continua dependendo de ação humana (ex.: cada pessoa ligar os avisos). Mensagem pronta de WhatsApp para a Dessa quando fizer sentido, sem jargão.
Para publicar siga `references/checklist-publicacao.md` (cache novo, testes, SQL com backup, carteiro, site, LEIA-ME, artifact).
