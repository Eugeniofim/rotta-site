# rottaguide.com/anirvana — protótipo do app do Espaço Anirvana

App de gestão do Espaço Anirvana (Pontal do Sul, PR) com três painéis:
Administração (Dessa e Vitor), Instrutores e Alunos.

- `index.html`, `sw.js`, `manifest.webmanifest`, ícones: o app publicado (GERADO — não editar à mão).
- `fonte/`: o código de verdade. Edite lá e gere de novo.
- `fonte/backend/`: banco (Supabase), webhook do Asaas e o que a lei pede. Ver `fonte/backend/LEIA-ME.md`.

## Gerar de novo
```
cd fonte
npm pack lucide-static@0.469.0 && tar xzf lucide-static-0.469.0.tgz   # ícones
python3 build.py package/icons
cp -r dist/anirvana/* ..        # copia o app gerado para rottaguide.com/anirvana
```
Antes de publicar: subir `CACHE = 'anirvana-vN'` no `build.py` (senão o celular não vê a versão nova).

## De onde vêm os dados
- Mensalidades jan–mar/2026 e o fechamento da yoga: planilha "Mensalidades Anirvana 2026" (bate centavo por centavo).
- Vendas mar–jul/2026 e fornecedores: planilha "LojinhaANIRVANA".
- Categorias do balanço: planilha "Controle financeiro 2026".
- Nomes de alunos, horários, lançamentos de ago–out: EXEMPLO.
- Curso de Instrutores, mentores, endereço, contato: site anirvana.com.br.

## O que mudou na v4 (pedidos da reunião)
- Entrada: **Alunos primeiro**, com "Quero me inscrever"; depois Instrutores e Administração.
- **Inscrição no lugar do Google Forms:** 4 passos (você, atividade, ficha, combinados). Vira uma ficha que a administração confirma e que as instrutoras veem. Saúde só aparece para a equipe com a autorização do aluno. Dá para importar o CSV do Google Forms.
- **Pontos** para incentivar instalar o app (instalar, ligar avisos, ficha, aula, pagamento em dia, indicação) e presentes para trocar.
- **Avisos automáticos** por push, WhatsApp e e-mail (lembrete de aula, vencimento, atraso, saudade, evento), com sino no topo.
- **Eventos:** aba Divulgar → criar evento, mandar para o público certo e baixar a arte do Instagram (story e post).
- **Baixa de pagamento só pela administração:** o aluno avisa "já paguei"; a Dessa ou o Vitor dão baixa.
- **Balanço por categoria:** um gráfico para mensalidades, lojinha, Airbnb, eventos, cantina, coworking, despesas fixas, social mídia, limpeza, manutenção, melhorias e extra.
- **Lojinha:** produtos zerados para cadastrar; cadastro de fornecedores na aba Fornecedores; mudar o % não mexe nas vendas antigas.
- **Backup mensal em Excel** (regra): todo dia 1º e ao fechar o mês, no formato das planilhas do Espaço.
- Painel do aluno sem a aba Formação; tocar na logo volta para a tela inicial.

## v5
- **Inglês** saiu da Escola e das Mensalidades: é lançado à mão no Balanço (categoria Inglês, parte do Espaço).
- **Código de acesso pessoal** para cada instrutor (6 números). A administração vê e gera um novo em Escola → Equipe; o código antigo para de valer na hora.

## v6
- **Inscrição igual aos Google Forms do Espaço:** formulário do Yoga (vale para yoga e acroyoga, gestantes, particular, meditação e movimento consciente) e formulário de criança (aquarela, musicalização e violão), com as mesmas perguntas. Importa o CSV de cada formulário.
- **Botão Inscrições** sempre visível no topo da administração, com "Nova inscrição" (balcão), link e importação.
- **Menu Atividades (cursos):** criar, editar e apagar atividades e horários.
- **Massagem terapêutica e terapias integrais** lançadas à mão no balanço, como o inglês. Marina e Aurelice fora da equipe.
- **Equipe:** cadastrar, editar e excluir instrutores (as turmas passam para quem assumir).
- **Divulgar:** escrever aviso para todos (ou um grupo), eventos com editar e excluir.
- **Lojinha:** "Outro item" no topo, resumo do dia e busca de produto. Cadastro de fornecedores.
- **Escola** sem a aba Formação.
- CPF e endereço ficam numa tabela que só a administração e o próprio aluno veem (banco: 103 testes).

## v7
- **Backup no Google Drive:** todo dia 1º o servidor sobe o Excel do mês na pasta "Backups Anirvana" do Drive do Espaço (conta de serviço do Google; ver `fonte/backend/LEIA-ME.md`). No app, Mensalidades → Regras → "Salvar no Google Drive" (no celular abre o Compartilhar).
- Backups ficam em três lugares: Drive do Espaço, e-mail do Espaço e o cofre do Supabase (só a administração abre).
- `como-usar.pdf`: tutorial com as telas e a revisão de todos os pedidos. `tutorial.mp4`: vídeo narrado (2 min 38 s).

## v8 (pedidos da Dessa, 16/11)
- **Entrada sem nomes:** aluno entra com o celular (código pelo WhatsApp, sem senha); instrutor só com o PIN; administração (Andressa e Sara) com Google + PIN do painel.
- **Inscrição:** sem nome de instrutores; Yoga e Movimento Consciente juntos (Movimento com a Sara Lénz, sextas 9h); yoga particular presencial e online com os valores 2026; aquarela e violão para todas as idades, sem horário, começando pelo aluno ("menor de idade" leva ao responsável); musicalização igual; termos iguais aos do Forms.
- **Aluno:** pontos desligados por enquanto; aba Terapias com o WhatsApp de quem atende; cartão pelo link com acréscimo de R$ 12,00; Pix copia e cola com o valor; comprovante pelo WhatsApp do Espaço.
- **Instrutores:** visitante com nome (avulsa, Wellhub ou GoGood); "aula vazia" à vista; feriado desmarca a aula sozinho; aquarela, musicalização e violão com só o ponto 1 em "como o valor é calculado".
- **Administração:** Wellhub R$ 25,50 e GoGood R$ 27,00 por aula; planos do particular; chave Pix e link do cartão em Regras; feriados em Escola → Horários; terapias em Cursos; avisos automáticos com "quando vai" editável; backup todo dia 15 do mês anterior e botão "Conectar o Google Drive".
- **Banco:** 134 testes (era 103). `como-usar.pdf` refeito para a v8. O `tutorial.mp4` ainda é o da v7 (entrada antiga).

## v9 (planilha de alunos ativos, 18/11)
- **Trazer a planilha para o app:** Inscrições → "Trazer do Google Forms" agora aceita a planilha do Excel (.xlsx) além do .csv. O app arruma sozinho o CPF que o Excel guardou sem o zero da frente, a data no formato do Excel, nome todo em maiúsculas e celular sem DDD (põe 41), e mostra um relatório: quantas entraram, quem já estava no app (mesmo CPF ou celular não entra duas vezes) e o que conferir (celular sem o 9, sem DDD, sem contato de emergência, CPF que não confere).
- Respostas de perguntas antigas do formulário ficam guardadas na ficha. Ao confirmar, a administração escolhe o plano (1x a 4x, Wellhub ou GoGood).
- Banco: `importar_inscricao` (só a administração; repetido não entra). 138 testes.
- **Dados reais não entram nesta demonstração pública.** `fonte/alunos-ficticios.xlsx` é uma planilha FALSA com os mesmos títulos e defeitos da real, para o teste (`fonte/teste-planilha-alunos.js`).

## v10 (dúvidas da Dessa, 24/11)
- **Todos os valores em Mensalidades → Regras:** yoga, particular, gestante (1x, 2x, 3x) e as outras atividades. Mudou o valor, quem pagava o valor antigo passa para o novo (quem tem desconto fica como está).
- **Pacotes** (ex.: 3 meses de yoga): criar em Regras; na hora de receber, escolher o pacote. Cobre os meses seguintes e cada mês conta a sua parte no fechamento.
- **Desconto ou valor próprio por aluno:** na ficha do aluno, "Ajustar valor" (% ou R$, com o motivo).
- **Balanço:** corrigir ou apagar lançamento (toque nele) e criar, renomear ou tirar categorias (botão Categorias).
- **Chamada:** caixinha "Aula avulsa ou visitante" com nome, WhatsApp e se pagou. Paga na hora vira pagamento; "paga depois" aparece em Mensalidades para receber.
- **Setinha de voltar** no topo (e o voltar do celular). Submenus que rolam de lado não voltam mais para o começo.
- Contatos do Espaço viram links: WhatsApp, e-mail, Google Maps e Instagram.
- Pente fino: 153 telas em 3 tamanhos, sem erro e sem nada vazando para o lado (`fonte/teste-varredura-telas.js`).

## v11 (app valendo, na nuvem, 24/11)
- **rottaguide.com/anirvana agora é o app de verdade.** Começa sem nenhum dado de exemplo e com a data de hoje. A demonstração (para treinar) mudou para **rottaguide.com/anirvana-demo**.
- **Na nuvem:** sala `anirvana` no Supabase do estúdio (o mesmo projeto das outras salas, com cópia diária). Cada registro do app é uma linha (`anirvana.itens`). Mexeu num aparelho, sobe em cerca de 1 segundo e os outros recebem sozinhos (cutucão em tempo real + conferida a cada 20 s). Sem internet, guarda numa fila e sobe quando voltar. Apagar é marcar, nunca sumir. Pontinho no topo mostra "Salvo".
- **Entrar (uma vez por aparelho):** administração com código de acesso pessoal (Dessa e Vitor donos, Sara administração); instrutores com o PIN de 6 números; alunos com o celular e a data de nascimento da ficha. "Sair deste aparelho" no botão com o nome, no topo.
- **Quem vê o quê** (o banco confere): administração vê tudo; instrutor vê aulas, chamada e os alunos sem CPF, e-mail e endereço, e não vê o PIN dos colegas nem o balanço; aluno vê só a ficha, os pagamentos e as presenças dele. Inscrição pelo link vai direto para o banco.
- **Tudo editável pela administração:** lápis em cada horário da grade (dia, hora, casa, quem dá, nome) e "Novo horário"; editar cadastro do aluno (nome, WhatsApp, nascimento, e-mail, CPF, responsável, saiu do Espaço); editar matrícula (plano, horários, vencimento, forma, pausou/parou) e "Outra atividade"; corrigir ou apagar pagamento; contas do mês com lápis e "Nova conta".
- **Casas:** yoga, movimento consciente, musicalização e meditação na Casamor; aquarela na Casa Nutrir; violão e yoga particular na Casa Luz; gestantes na Casa Luz e na Casamor.
- Testes: `fonte/teste-nuvem-sincronia.js` (34: dois computadores, instrutora, aluna, inscrição, offline, apagar, reabrir) e `fonte/teste-tudo-editavel.js` (14). SQL da sala: `fonte/backend/sala-anirvana.sql`.

## v12 (pente fino de tela, 24/11)
- Topo no celular: com a setinha de voltar, o perfil e a logo não ficam mais cortados (cabe em 360 px, com o pontinho da nuvem).
- Terapias: o WhatsApp aparecia "(55) 41998-4878" e, ao salvar, gravava o número errado. Corrigido.
- Chamada: "Veio alguém de outra turma?" fica aberta enquanto marca, e a janela não pula.
- Janelas sempre abrem do começo (título e X à vista). A setinha de voltar devolve a tela na mesma altura em que a pessoa estava.
- Submenu da Escola não anda mais para o lado; fileiras não ficam centralizadas sem querer.
- Gráfico do ano legível no celular; valores grandes sem quebrar o "R$"; tabelas largas com sombra na borda mostrando que dá para arrastar; painel da categoria não fica atrás da barra do topo.
- Pequenos: fornecedores com nome e regra separados, campos do aviso com respiro, botões de editar ao lado do título, categoria "Utensílios/eletro/melhorias" quebra na barra, Pix copia e cola sem zoom no iPhone, alvos de toque maiores, "1 chamada", "1 lançamento".

## v13 (pedidos da Dessa, 30/11)
- **CasAmor:** a casa se escreve assim. Botão **Casas** em Escola → Horários (e "Editar casas" no lápis de cada aula): renomear uma casa muda todas as aulas dela; dar a uma casa o nome de outra junta as duas; casa sem aula pode sair da lista.
- **Aulas especiais e férias:** em Escola → Horários, **Período especial** (ex.: Férias de verão, 21/12 a 03/01): escolher se as aulas normais param todas, algumas ou continuam. Dentro do período, **Aula especial** "toda semana no período" ou "só num dia". Instrutores e alunos veem em cada dia o que vale (a grade normal some nas datas em que para).
- **Trazer da Agenda do Google:** dentro do período, escolher o .zip que a Agenda do Google exporta (ou o .ics). O app mostra só o que tem hora nessas datas (repetições, exceções e cancelamentos da Agenda respeitados; dia inteiro fica de fora), adivinha atividade, instrutor e casa pelo texto e traz as marcadas. Trazer de novo não duplica.
- Importar planilha: o item 3 da explicação agora em português simples.
- Correção: os horários editados no lápis (dia, hora, casa) agora chegam também aos celulares de instrutores e alunos.
- Teste: `fonte/teste-ferias-casas-agenda.js` (24).

## v14 (30/11)
- **Valores só em Mensalidades → Regras:** editar atividade e editar a matrícula do aluno não têm mais campo de valor; mostram o de Regras e o botão "Abrir Regras". Desconto de um aluno continua em "Ajustar valor" na ficha.
- Correção: quem entra com o próprio código aparece com o próprio nome no topo e nos registros, mesmo recarregando a página numa tela (antes aparecia "Andressa" para o acesso da Sara).

## v15 (avisos de verdade, 30/11)
- **Carteiro no servidor:** função `anirvana-carteiro` no Supabase do estúdio, chamada a cada minuto pelo pg_cron (job `anirvana-carteiro`). Lê a sala (sem CPF), decide quem recebe o quê pelas **regras de aviso do próprio app** (Divulgar → Avisos automáticos: liga/desliga, canais, texto, horário) e entrega. Fila com chave única (`anirvana.envios`): ninguém recebe duas vezes.
- **Aviso no celular (Web Push):** botão "Ligar avisos" no topo do painel de cada um (e na conta: ligar/desligar). Chega mesmo com o app fechado. iPhone: só com o app na tela de início (iOS 16.4+). Chaves `ANIRVANA_VAPID_*` nos segredos do projeto; a pública também em `anirvana.srv`.
- **E-mail (Brevo, o mesmo dos outros clientes):** sai como "Espaço Anirvana" (nao-responda@avisos.eugeniofim.com), com resposta para espacoanirvana@gmail.com.
- **O que sai sozinho:** inscrição nova (celular da administração + e-mail do Espaço), aluno avisou que pagou (administração), recibo do pagamento (aluno), lembrete de aula (aluno e professora), mensalidade vai vencer / em atraso, feriado sem aula, troca de professor, lembrete de evento, aniversário, e os avisos escritos em Divulgar (na hora ou agendados). WhatsApp continua pelos botões de WhatsApp (sem envio automático).
- **Histórico:** Divulgar → Avisos mostra "O que o app mandou" (canal, para quem, se chegou) e quantos aparelhos ligaram os avisos.
- Correções: tela de avisos não quebra mais depois de um aviso escrito; meses de verdade no Meu mês, no fechamento e na lojinha (antes ago–out de 2026).
- Testes: `fonte/teste-carteiro.mjs` (26, `node --experimental-strip-types`), `fonte/teste-avisos-celular.js` (11). SQL: `fonte/backend/sala-anirvana-avisos.sql`.

## v16 e v17 (pedidos da Dessa, 03/12)
- **Aula de férias não bloqueia mais a grade:** a aula especial de musicalização (sáb 9:30, Bruno S., 26/12 a 02/01) impedia pôr o horário normal de sábado 9:30. Conflito agora só conta aula normal com aula normal, e a mensagem diz qual aula está no caminho. "+ Horário" das atividades vem com a casa certa (não mais "Sala Sol").
- **Aula avulsa ou experimental em todas as atividades:** Mensalidades → Regras → "Mensalidade das outras atividades" tem um valor por aula para gestantes, meditação, aquarela, musicalização, violão (yoga e particular já tinham). A chamada cobra a avulsa pelo valor da atividade da turma.
- **Aula vazia junto do yoga:** os dois valores (mês normal e férias) ficam dentro do cartão "Planos de yoga".
- **Horário combinado (aquarela, yoga particular, violão):** sem "+ Horário" na atividade e fora da grade da Escola. Na ficha do aluno → Editar a atividade → "Horário combinado" (até 3 dias e horas) e "Com quem". Aparece na agenda e na chamada de quem dá a aula, nas próximas aulas do aluno e no lembrete automático.
- Testes: `fonte/teste-ferias-nao-bloqueia-grade.js` (7), `fonte/teste-avulsa-vazia-combinado.js` (18).

## v18 (manual, 04/12)
- **Manual do app em PDF** (15 páginas): `manual.pdf` (o `como-usar.pdf` antigo agora é o mesmo arquivo). Visão geral, alunos (inscrição com QR Code, entrar, pagar), instrutores (PIN, chamada, avulsa), administração (inscrições, alunos, mensalidades e regras, grade, casas, férias e Agenda do Google, feriados, equipe e PINs, balanço, lojinha, avisos) e perguntas rápidas. Fotos dos painéis com dados de exemplo. Link "Manual do app (PDF)" na entrada e na conta de cada pessoa. Para refazer: `fonte/manual/` (telas.js → montar.py → pdf.js).
- Correções: a faixa "Protótipo" não aparece mais no app de verdade; o cartão "Ligue os avisos" não fica espremido no celular.

## v19 (urgente, 04/12)
- **Celular novo não abria Horários, o painel do instrutor nem o do aluno.** O período de férias criado no computador chegava ao celular como "uma coisa só" (em vez de lista) e as telas quebravam. Agora as listas conhecidas sempre chegam como lista, coleção nova tem o tipo descoberto pelas próprias linhas, e o aparelho que já tinha guardado errado se conserta sozinho ao abrir (refaz a lista a partir do banco). Nada errado foi para o banco.
- Teste: `fonte/teste-celular-ferias.js` (8).

## v20 (pedidos da Dessa sobre a inscrição, 04/12)
- **Quantas vezes por semana:** na inscrição, depois de escolher a atividade, a pergunta "Quantas vezes por semana?" aparece logo abaixo (a tela desce sozinha no celular) e **nenhum plano vem marcado**. Sem escolher, não passa do passo 1 e o campo fica destacado. Yoga: 1x a 4x, ou "Tenho Wellhub / GoGood". Particular e gestantes também. A aula experimental mostra o valor da avulsa da atividade.
- **Inscrição de verdade para quem não entrou:** o link `#inscricao` agora busca no banco as atividades, os valores das Regras, os horários da grade e os formulários editados (função pública `anirvana.catalogo()`, sem nenhum dado de aluno, sem repasse e sem as turmas particulares). Antes mostrava a grade e os valores de fábrica. Ao entrar com código/PIN/celular pela primeira vez no aparelho, esse catálogo sai e o app busca tudo do zero.
- **Termo de responsabilidade por extenso** no primeiro aceite do yoga (o texto que o Espaço já usava), e **política de privacidade por extenso** no último aceite (texto simples, LGPD). A planilha antiga do Google Forms continua entrando (coluna "Declaro estar ciente…").
- **Editar formulários:** Inscrições → "Editar formulários" (e atalho na inscrição no balcão). Para Yoga, Aquarela e violão, e Musicalização: mudar o texto das perguntas, marcar obrigatória, esconder (nome, nascimento, celular, responsável, imagem e termos sempre aparecem), adicionar pergunta (curta, longa ou escolha), trocar o termo, a mensagem final e a política de privacidade, e "Voltar ao original". Fica em `formsAjuste` (só o que mudou); instrutoras e alunos também recebem.
- **Mais de uma atividade:** é uma inscrição por atividade (cada uma tem a sua ficha). A tela final tem "Inscrever em outra atividade", com os dados pessoais já preenchidos; de adulto para musicalização, quem se inscreveu vira o responsável.
- Testes: `fonte/teste-inscricao-v20.js` (38; precisa de um `catalogo.json` ao lado, tirado de `anirvana.catalogo()`), `fonte/teste-novidades.js` e `fonte/teste-v8-pedidos-dessa.js` atualizados.

## v21 (horários, 04/12)
- **Horários em ordem em todo o app:** segunda a sábado (domingo por último) e, dentro do dia, pela hora. Vale para o cartão de cada atividade do aluno, a inscrição, "Outros horários de yoga" e as demais listas.
- **Grade da semana para o aluno (celular e computador):** Início → aba "Horários" (e botão "Grade da semana" em Aulas). Mostra todas as aulas de horário fixo com hora, casa e quem dá; as aulas da própria pessoa em destaque; no celular, um dia embaixo do outro. Se houver férias nos próximos 45 dias, aparece o aviso com as aulas especiais (toque para abrir a lista).
- Teste: `fonte/teste-horarios-aluno-v21.js` (17; usa o mesmo `catalogo.json`).

## v22 (taxa do cartão, 04/12)
- **Os R$ 12 do cartão não entram mais na divisão com a equipe.** O pagamento guarda a taxa separada (`taxa`). O fechamento, a parte da equipe (70%) e os repasses contam só a mensalidade (ex.: pagou R$ 122 no cartão → R$ 110 de mensalidade, R$ 77 para as instrutoras). A taxa aparece como linha própria "Taxa do cartão", 100% do Espaço (para a maquininha), no Fechamento → Demais atividades, no Balanço (entradas e "De onde veio") e na planilha do backup.
- Pagamentos já registrados antes desta versão (sem o campo) são reconhecidos sozinhos: pelo aviso do aluno com a taxa, ou porque o valor é exatamente a mensalidade + a taxa. O pagamento de teste de dezembro já aparece certo.
- **Registrar pagamento à mão:** "Valor da mensalidade" + (no cartão) "Taxa do cartão", que já vem com o valor das Regras. Confirmar o aviso do aluno leva a taxa junto.
- Teste: `fonte/teste-taxa-cartao-v22.js` (14).

## v23 (saiu do Espaço de verdade + apagar cadastro repetido, 07/12)
- **"Saiu do Espaço" agora funciona.** Antes a marcação era salva no banco, mas o app quase não olhava para ela: a pessoa continuava na lista, na chamada e nas cobranças. Agora quem saiu:
  - sai da lista de alunos e vai para o filtro "Saíram do Espaço";
  - sai da chamada, das cobranças, de "alunos sumindo", da lista da professora e dos públicos dos avisos;
  - tem as matrículas paradas (o app lembra como estavam: se a pessoa voltar, voltam iguais);
  - tem o horário combinado tirado da agenda.
  Os pagamentos e as aulas que fez continuam no histórico. Os lembretes automáticos do servidor já ignoravam quem saiu.
- **Apagar cadastro (repetido ou feito por engano):** Editar cadastro → "Apagar cadastro". Mostra se existe outro cadastro igual. Apaga a ficha, a matrícula, a inscrição, os aceites, a caixa de avisos e o horário combinado. Só apaga se não houver histórico (pagamento, aviso de pagamento, aula na chamada, troca de pontos); com histórico, oferece "Marcar que saiu".
- **Inscrição repetida:** uma inscrição nova é marcada "repetida" quando a mesma pessoa já é aluna da mesma atividade ou quando chegou outra igual antes. "Mesma pessoa" quer dizer mesmo CPF, ou mesmo nome com o mesmo WhatsApp ou a mesma data de nascimento.
  - Na lista, o botão vira "Descartar".
  - Na ficha aparece "Parece repetida", com "Descartar" e "Confirmar mesmo assim".
  - Toda inscrição nova pode ser descartada (teste, engano), e os dados dela saem do app.
- Testes: `fonte/teste-saiu-apagar-v23.js` (24) e `fonte/teste-saiu-combinado-v23.js` (4).

## v24 (data de nascimento com o ano errado, 07/12)
- **O problema:** no celular é fácil acertar o dia e o mês no calendário e deixar o ano de hoje. Duas inscrições chegaram assim. O formulário achou que eram menores: pediu responsável (elas puseram a si mesmas) e a observação ficou "Responsável: … · 0 anos". A administração corrigiu a data no cadastro, mas a ficha da inscrição e a observação continuaram com a data antiga.
- **O cadastro é a fonte.** Corrigir nome, nascimento, WhatsApp, e-mail ou CPF em "Editar cadastro" corrige também a ficha da inscrição (`alinharCadastro`). A ficha mostra sempre o dado do cadastro. Para adulto, o "responsável" que era a própria pessoa sai.
- **A idade não fica mais gravada em texto.** A observação guarda só "Responsável: X". A idade da criança aparece no topo da ficha, calculada na hora, e muda sozinha no aniversário.
- **Cadastros antigos:** quando a administração abre o app (depois de baixar tudo da nuvem), o app acerta uma vez os cadastros com a ficha diferente ou com a idade gravada no texto.
- **Formulário de inscrição:** a idade aparece embaixo da data de nascimento. Se o ano parece errado, aparece em vermelho "0 anos? Confira o ano de nascimento" e não deixa continuar. O critério: data no futuro; menos de 4 anos nos formulários de adulto; menos de 1 ano nos que aceitam criança. "Editar cadastro" também não aceita essas datas.
- Teste: `fonte/teste-data-nascimento-v24.js` (14).


## v25 — chamada das instrutoras no app de verdade + avisos chegando com o app fechado

**O defeito:** no app de verdade o botão "Fazer chamada" nunca aparecia. A tela Hoje só mostrava "às 17:30" e a turma na Agenda só tinha "Pedir troca". O botão dependia de a aula já existir guardada. Na demonstração as aulas são inventadas de antemão; no app de verdade nada criava a aula, então ninguém conseguia fazer a primeira chamada.

**Como ficou:**
- **As aulas saem da grade.** A aula só é gravada quando alguém salva a chamada. A função é `aulasDoDia(S, data, instrutor)` em `engine.js`.
- **Hoje:**
  - Toda aula do dia tem botão. A partir de 15 minutos antes do horário aparece **Fazer chamada** (laranja). Antes disso aparece **Lista da turma**, que abre a mesma tela para ver quem está matriculado.
  - Depois de salva, a aula mostra "N presentes" e dá para tocar para corrigir.
- **Ficaram sem chamada:** as aulas dos últimos 7 dias sem chamada aparecem logo abaixo, com o botão para fazer depois. Só entram as de mês ainda não fechado, a partir de 08/12/2026, data em que a chamada passou a valer (`CHAMADA_DESDE` em `data.js`). O número no menu Hoje soma essas aulas e os pedidos de troca.
- **Agenda → turma:**
  - "Últimas chamadas" mostra as 3 últimas aulas da grade, com ou sem chamada.
  - Cada uma tem **Fazer chamada** ou **Corrigir**.
  - Mês fechado continua bloqueado ao salvar.
- **Troca aceita:** a aula vai para a Hoje de quem cobre ("você cobre Kamala") e sai da Hoje de quem pediu. A chamada fica gravada como dada por quem cobriu, e conta no repasse dela.
- **Administração:** o alerta "N chamadas por fazer" agora sai da grade, com o nome de quem dá a aula.
- **Mês no painel do instrutor:** o arco dizia "Aulas dadas em outubro" fixo. Agora mostra o mês atual e conta só as aulas desde que a chamada passou a valer.
- **Frequência:** na primeira semana da chamada, quem ainda não tem chamada aparece como "Chamadas começando", e não como "sumido".
- **O banco já deixava:** a instrutora pode gravar `aulas`, `presencas`, `subs` e pagamento avulso (`anirvana.pode_gravar`), e lê os alunos sem CPF, e-mail nem endereço (`anirvana.filtrar`).

**Avisos só chegavam ao abrir o app:**
- O celular da Dessa é Android. O carteiro mandava os avisos com `Urgency: normal`, e o Android em economia de bateria segura esse tipo de aviso até a pessoa mexer no celular.
- Agora vai com `Urgency: high` (`anirvana-carteiro/webpush.ts`), a função publicada como versão 3.
- No iPhone, os avisos só funcionam com o app instalado na tela de início (Compartilhar → Adicionar à Tela de Início).

- Teste: `fonte/teste-chamada-v25.js` (17). Usa a grade real e alunos inventados, com relógio simulado na terça 08/12 19:20, na quinta 10/12 10:00 e numa troca para a Sara.


## v26 — "outra turma" e "avulsa ou visitante" em todas as aulas de yoga e na meditação

**Pedido da Dessa:** a parte de marcar aluno de outra turma e aluno avulso ou visitante tem que estar em todas as aulas de yoga e também na meditação, porque pode vir aluno extra.

**Como ficou:**
- **Onde aparece:** as aulas de turma de **Yoga** (todas, inclusive AcroYoga e Movimento), **Gestantes** e **Meditação** têm as duas partes na chamada. A lista fica em `FAMILIA_YOGA`, em `engine.js`. Aula particular e as outras atividades (aquarela, musicalização, violão) continuam como antes.
- **Veio alguém de outra turma?:**
  - Mostra qualquer aluno ativo de yoga, gestantes ou meditação que não está na lista, em ordem alfabética.
  - Quem saiu do Espaço não aparece.
  - Quem vem de outra atividade (ex.: aluna da meditação numa aula de yoga) conta presença e frequência, mas não entra na conta da yoga (tipo `outra`).
  - Aluno do Wellhub ou GoGood vale como check-in da plataforma em qualquer aula.
- **Aula avulsa ou visitante:**
  - O valor da avulsa é o da atividade, em Mensalidades → Regras. Hoje: meditação R$ 25, gestantes R$ 45, yoga R$ 45.
  - O "Você recebe" mostra a % da atividade.
  - Na meditação e gestantes, "Ninguém veio · aula vazia" não promete os R$ 10, porque esse valor é só da yoga.
- **Para onde vai o dinheiro:**
  - Avulsa paga e Wellhub/GoGood de uma aula de gestantes ou meditação entram na receita dessa atividade. A instrutora que deu a aula recebe a % dela, somada em "Gestantes" ou "Meditação" no repasse.
  - Na yoga, segue tudo no bolo da yoga, como antes.
  - Funções `atvDaAula` e `quemDeuAula`, usadas por `receitaMes` e `fechamentoYoga`.

- Teste: `fonte/teste-visitante-meditacao-v26.js` (14). Usa a grade real e alunos inventados, com relógio na terça 08/12 20:45.


## v27 — a administração vê as chamadas (Escola → Chamadas)

**Pedido da Dessa (vídeo de 08/12):** ela não achava onde ver as chamadas. Só aparecia "1 chamada por fazer" em "O que pede atenção" e, ao tocar, o app abria Escola → Trocas. Ela sugeriu uma parte de chamadas dentro de Escola.

**Como ficou:**
- **Escola → Chamadas** (nova aba, entre Horários e Equipe):
  - Escolha do mês (só aparece quando há mais de um) e da instrutora (Todas, Ana Julia, Kamala…).
  - Três números: chamadas feitas (de quantas aulas até hoje), presenças e aulas sem chamada.
  - **Sem chamada:** as aulas da grade que já começaram e não têm chamada, desde que a chamada passou a valer (08/12). Cada uma tem **Fazer chamada**: a administração pode fazer por quem esqueceu, e a aula fica gravada como dada por quem dá a aula (conta no repasse dela, não no da administração).
  - **Feitas:** quem deu a aula (e quem ela cobriu, se foi troca) e quem veio, pelo primeiro nome. Avulsa, Wellhub e GoGood aparecem marcados. Tocar abre a chamada para ver ou corrigir.
  - Mês fechado: dá para ver, não para mudar.
- **O alerta "N chamadas por fazer"** agora leva para Escola → Chamadas. O de "pedido de substituição" continua levando para Trocas.
- **Arco "Chamadas feitas" no Início:** antes contava só as aulas que já tinham chamada, então dava sempre "7 de 7". Agora conta as aulas da grade que já começaram neste mês (`aulasDoMesAteHoje` em `engine.js`).
- **Trocas:** quando ainda não houve troca, aparece "Nenhuma troca ainda." embaixo de "Trocas que já aconteceram" (antes o título ficava solto).
- No celular, os três números ficam numa linha e o botão "Fazer chamada" desce para baixo do nome da aula.

- Teste: `fonte/teste-chamadas-admin-v27.js` (12). Usa a grade real (sem alunos e sem as chamadas) e alunos inventados: a Kamala faz uma chamada na terça 08/12 e a Dessa abre na terça 15/12 13:30.

## v28 — pedidos de 11/12 e 15/12 (agenda por dia, "não teve aula", grupos de aviso)

**Pedidos da Dessa (documento "Pedidos Anirvana - WhatsApp"):** ver a agenda do Espaço por dia e cancelar uma aula só; marcar "não teve aula" na chamada; tirar as particulares das "chamadas por fazer"; escolher para quais atividades vai cada aviso automático (o "vence" não deve ir para particular); a meditação de uma aluna nova não aparecia no dia; saber se o teste de aviso chegou; "valor a definir" em Cursos.

**Como ficou:**
- **Horários → Por dia** (admin e instrutora): faixa com os próximos 14 dias e "Outro dia". Mostra as aulas do dia com quem dá, sala e quantos alunos. Cada aula tem:
  - **Não vai ter:** cancela só aquela data. Abre uma confirmação com "Avisar os alunos" (marcado nas turmas, desmarcado na particular). O aviso vai por celular e e-mail, só para os alunos daquela aula.
  - **Vai ter:** desfaz.
  - **Chamada:** abre a chamada daquela aula.
  - A instrutora vê só as aulas dela.
- **Chamada → "Não teve aula"**, ao lado de "Ninguém veio":
  - **Ninguém veio:** a aula aconteceu e ninguém apareceu. Conta como aula vazia (yoga: R$ 10) e, na particular, o aluno faltou sem avisar e a aula conta.
  - **Não teve aula:** a aula não aconteceu (professora faltou, aluno avisou antes). Não conta como aula dada nem vazia, sai das chamadas por fazer e não entra no repasse. Dá para desfazer; salvar uma chamada nessa aula também desfaz.
  - Para o aluno, a aula aparece riscada com "Não vai ter aula" e não conta nas previstas.
- **Particulares fora de "chamadas por fazer":** o valor da particular vem da mensalidade, não da chamada. A chamada continua possível, e a aula pode ser cancelada.
- **Escola → Chamadas:** as aulas canceladas aparecem como "Não teve" e o número diz "X não teve".
- **Avisos automáticos → Para quem vai:** cada aviso para aluno (lembrete, vence, atraso, recibo, saudade, feriado, troca, aniversário) tem chips com as atividades. Os desmarcados ficam de fora (`fora` na regra). De fábrica, o "vence" já sai sem particular. "Voltar ao padrão" limpa a escolha. A lista mostra "· menos Particular" ou "· só Yoga". O carteiro (`regras.ts`) respeita a mesma regra.
- **Matrícula sem horário escolhido** (a inscrição de meditação não pedia horário, então a matrícula ficava sem turma):
  - Se a atividade tem um horário só na grade, o app e o carteiro usam esse (`turmasDaMat`).
  - Ao confirmar a inscrição, o app já liga esse horário.
  - Se houver mais de um, a ficha mostra "sem horário escolhido".
- **Teste de aviso de 15/12:** foi só para a equipe, e ninguém da equipe tinha ligado os avisos no celular. O histórico (Avisos → O que o app mandou) agora mostra "Com aviso ligado" e "Equipe que ainda não ligou".
- **Cursos:** em vez de "valor a definir", mostra a faixa de preço da atividade (Mensalidades → Regras). Particular e gestantes mostram "R$ X a R$ Y/mês", de acordo com os planos de cada uma. Na yoga, mostra "planos de 1x a 4x".

**Banco:**
- `carteiro_dados` também manda as aulas canceladas dos últimos 2 dias em diante (para o lembrete não ir).
- `carteiro_historico` manda `ligados` (quem tem aviso ligado).
- Os dois estão em `fonte/backend/sala-anirvana-avisos.sql`.

**Testes** (todos com dados inventados):
- `fonte/teste-pedidos-v28.js` (28): usa a grade real exportada sem alunos (fica fora do repositório) e alunos inventados.
- `fonte/teste-carteiro-v28.mjs` (10): para quem vai o "vence", aula cancelada sem lembrete e meditação sem horário.

## v29 — "Baixar o app" bem visível

**Pedido da Dessa (15/12):** as pessoas não achavam onde baixar o app. A causa: o único botão "Instalar" ficava dentro do cartão de Pontos, e os Pontos estão desligados no app de verdade, então ninguém via o botão.

**Como ficou** (`src/baixar.js`):
- **Entrada:** faixa grande "Baixe o app no seu celular" logo abaixo do título, com o botão "Baixar o app".
- **No app, em qualquer painel:**
  - Cartão "Baixe o app neste celular" no topo da primeira aba, antes do de "Ligar avisos". "Agora não" esconde por 3 dias.
  - Botão laranja **App** no alto da tela (celular).
  - **Baixar o app** no menu lateral (computador) e no menu da conta.
  - Tudo some quando o app é aberto pelo ícone.
- **Passo a passo do aparelho de quem abriu:**
  - iPhone no Safari: Compartilhar → Adicionar à Tela de Início, com aviso para os três pontinhos do iOS novo.
  - iPhone no Chrome: Compartilhar fica no alto.
  - Android: três pontinhos → Instalar app.
  - Samsung Internet: menu → Adicionar página a → Tela inicial.
  - Aberto pelo Instagram ou Facebook: pede para abrir no navegador.
  - Computador: QR code para apontar a câmera do celular.
  - Quando o Chrome oferece, aparece **Instalar agora** e instala num toque.
- **Link direto:** `rottaguide.com/anirvana/#baixar` abre o passo a passo sozinho.
- **Divulgar → "Divulgar o app"** (administração): link, mensagem pronta para o WhatsApp e QR code para imprimir na recepção.
- **Teste:** `fonte/teste-baixar-app-v29.js` (24), só com dados inventados, simulando iPhone, Android, Samsung, Instagram, computador e o app aberto pelo ícone.

## v30 — "Vou" chega na professora + lápis para editar uma aula

**Pedidos da Dessa (áudios de 15/12):**
- Ela tocou em "Vou" numa aula da Kamala, e a Kamala não recebeu nada. A causa: o "Vou" ficava guardado só no celular do aluno (`COL_LOCAL`) e nunca chegava na nuvem. A mensagem "a instrutora já sabe" não era verdade.
- Na agenda por dia, a administração quer um lápis no lugar de "Não vai ter", para mudar horário ou professora só daquele dia.

**"Vou" de verdade:**
- O "Vou" virou uma lista na nuvem (`S.vou`). Cada linha é `{id:"<data>_<turma>~<aluno>", sid, d, turma, a, vai, em}`.
- O banco deixa o aluno gravar só o próprio "Vou" (o id precisa terminar com o id dele). A equipe lê tudo.
- **O que a professora vê:**
  - No "Hoje": o cartão **Quem disse que vem**, com os próximos 7 dias, e "N vão vir" em cada aula.
  - Na chamada: as etiquetas **disse que vem** e **avisou que não vem**. Quem é de outra turma e disse que vem já aparece na lista.
  - Na agenda por dia: "N vão vir", para ela e para a administração.
- **Push:** o carteiro manda um push para quem dá a aula ("Fulana confirmou presença na aula de Yoga de 16/12 às 18:30"). Uma vez por aluno por aula, e nada se a aula foi cancelada.
  - Regra nova nos avisos automáticos: **Aluno confirmou presença (para a professora)**, que a administração pode desligar.
  - Só chega a quem tocou em "Ligar avisos" no celular.
- O aviso na tela do aluno agora diz "Kamala vê no app dela".

**Lápis na agenda do dia (só a administração):**
- O lápis abre **Editar esta aula**, que vale só para aquele dia:
  - Horário, quem dá a aula e casa.
  - "Avisar os alunos e a professora", que já vem marcado: aviso "Aula mudou" por push e e-mail, e no sino.
  - "Não vai ter aula": a mesma confirmação de antes.
  - "Voltar ao horário da grade".
- Fica em `S.aulas[sid]` (`h`, `sala`, `instr`, `mudou`, `mudouPor`, `mudouEm`). As outras semanas não mudam. Para mudar todas, continua o lápis da grade em "Semana".
- **Onde a mudança aparece:**
  - Agenda do dia ("mudou: era 18:30, CasAmor").
  - Próximas aulas do aluno.
  - "Hoje" e cabeçalho da chamada da professora.
  - Lembrete do carteiro: hora, casa e professora novas.
  - A aula sai do dia da professora antiga e entra no da nova.
- Mês fechado não deixa mudar.
- A professora continua com "Não vai ter" nas aulas dela, sem lápis.

**Sino (avisos dentro do app), pedido da Dessa no áudio das 19h:**
- **O problema:** o sino da equipe e dos alunos não mostrava nada do que a administração mandava. Os avisos eram gravados na caixa de cada pessoa (`S.caixa['i:kamala']`, `S.caixa['a:<id>']`), mas o banco só deixava a administração ler a coleção `caixa`.
- **Agora:**
  - `pode_ver` deixa cada pessoa ler a própria caixa. Na primeira abertura do v30, o app busca tudo de novo uma vez (`anirvana_resync`), para trazer os avisos que já estavam lá.
  - O sino funciona aberto pelo link ou pelo ícone, com ou sem "Ligar avisos". O push (aviso fora do app, na tela do celular) continua precisando de "Ligar avisos" em cada celular.
  - **Eventos aparecem no sino de todo mundo:**
    - Equipe e administração veem os próximos 30 dias, com o número de inscritos.
    - Alunos veem os eventos já divulgados.
    - "Divulgar evento" agora manda push e e-mail de verdade pelo carteiro (antes só ia para o sino dos alunos), para os alunos escolhidos e para a equipe.
  - O sino da administração mostra os avisos que saíram nos últimos 14 dias ("Enviado: …").
  - Aviso agendado entra no sino na hora marcada (antes não entrava).
  - O número vermelho do sino conta só o que ainda não foi visto naquele aparelho. Os novos ganham uma bolinha laranja.

**Banco:** `pode_ver` e `pode_gravar` ganharam `vou`, e `pode_ver` ganhou `caixa` (só a própria caixa). `carteiro_dados` também manda os "Vou" das últimas 2 horas e as aulas mudadas.

**Testes (dados inventados):**
- `fonte/teste-vou-e-lapis-v30.js` (33).
- `fonte/teste-carteiro-v30.mjs` (10).
- `fonte/teste-sino-v30.js` (10).
- `fonte/teste-pedidos-v28.js` agora passa pelo lápis.

## v31 — particular com 4 (ou mais) horários por semana

**Pedido da Dessa (print de 15/12):** no plano "4x por semana" da particular, o "Horário combinado" só tinha 3 campos.

**Como ficou:**
- Os campos abrem conforme o plano: 4x abre 4. O mínimo continua 3.
- Tem o botão **Mais um horário** (até 7).
- Ao reabrir a matrícula, aparecem todos os horários salvos.
- **Teste:** `fonte/teste-particular-4x-v31.js` (7), com dados inventados.

## v32 — revisão completa e "ligar o que faltava"

**Pedidos (15/12):** revisar o app inteiro; ligar o que falta; saber se dá para avisar quem não tem o app. Print da Dessa: o botão "Configurar avisos automáticos" do sino não funcionava, e ninguém recebeu o convite de evento nem o teste para as professoras.

**O que a revisão achou:**
- O convite de evento saiu **só por WhatsApp**, e o app não manda WhatsApp sozinho. Ele foi para o sino dos alunos, mas não para o celular.
- No banco, só a administração tem os avisos ligados no celular. Nenhuma professora e nenhum aluno tocou em "Ligar avisos". Por isso todo push para eles ficava "sem aparelho".
- O e-mail estava desligado em todas as regras de aviso, e nenhuma professora tinha e-mail no cadastro.
- Cinco botões só mostravam "Pedido enviado" e não gravavam nada: aula experimental, próxima turma de formação, cópia dos dados, apagar dados e "Repor aqui".
- "Abrir o link do cartão" sem link dizia "no protótipo…".
- "Conectar o Google Drive" e o "backup que sai sozinho" eram só demonstração.
- "Enviar teste para mim" só desenhava um aviso na tela.

**O que foi ligado:**
- **WhatsApp de um toque.** Depois de enviar um aviso ou divulgar um evento com WhatsApp marcado, abre a lista das pessoas. Cada "Mandar" abre o WhatsApp com a mensagem pronta e o nome da pessoa, e o app risca quem já recebeu.
  - O histórico de avisos e o card do evento mostram "WhatsApp: X de Y".
  - Novo card **WhatsApp de hoje** no Início, com as mensagens prontas dos avisos automáticos que vão por WhatsApp (aniversário, vencimento, atraso, saudade, feriado, véspera de evento, recibo). Também aparece no sino.
- **E-mail para quem não tem o app.** Quando um push não acha aparelho, o carteiro manda o mesmo aviso por e-mail para quem tem e-mail na ficha. Lembrete de aula e "Vou" ficam de fora. Vem ligado e pode ser desligado em Divulgar → Avisos automáticos. O cadastro da professora ganhou o campo e-mail.
- **Pedidos de verdade** (coleção `pedidos`): a administração vê no sino e no Início, responde no WhatsApp com um toque e marca "Resolvido". O carteiro também avisa no celular dela.
- **"Repor aqui"** vira um "Vou" na próxima aula daquele horário: a professora vê e recebe o aviso.
- **Cartão sem link** abre o WhatsApp do Espaço.
- **Teste de aviso** manda um push de verdade para a administração.
- **Backup:** "Salvar no Drive" gera o Excel e abre o compartilhar do celular. No dia 15 o sino lembra de salvar.
- O botão quebrado do sino saiu. Os textos de aviso explicam o que sai sozinho (push, e-mail) e o que é com um toque (WhatsApp).

**Banco:**
- `pode_gravar` e `pode_ver` do aluno ganharam `pedidos` (só os próprios, com tipos fixos).
- O e-mail de uma colega não vai para a outra professora (`filtrar`).
- `carteiro_dados` manda `pedidos`.
- Carteiro publicado na versão 6.

**Revisão automática:**
- Robô que toca em todos os botões, folhas e formulários dos três papéis, no celular e no computador: 1.121 toques, 196 folhas, 50 formulários, nenhum erro.
- O procedimento ficou empacotado em `fonte/skill-revisao/`. Lá estão a auditoria de ligações, que também caça botão de mentira, o robô, o rodador de testes, a saúde do banco (só leitura) e o checklist de publicação.

**Testes (dados inventados):**
- `fonte/teste-ligar-v32.js` (31).
- `fonte/teste-carteiro-v32.mjs` (14).
- Atualizados `teste-novidades`, `teste-atividades-avisos` e `teste-v8-pedidos-dessa`: a lista do WhatsApp agora abre depois de enviar, e o Drive de mentira saiu.

## v33 — QR do Pix de verdade e mais valores do yoga

**Pedidos (18/12):**
- O QR code do Pix não funcionava.
- Vídeo da Dessa em Mensalidades → Regras → Planos de yoga: incluir mais valores para as férias (visitante R$ 70 por pessoa e casal R$ 100). Os pacotes de 5 e 10 aulas ela já tinha criado em Pacotes.

**Por que o Pix não funcionava:**
- O desenho do QR era **enfeite**: um padrão aleatório com os três quadrados de canto. Não guardava o código do Pix, então nenhum banco conseguia ler.
- A chave cadastrada era um **celular sem o +55**. O padrão do Banco Central exige `+55DDDNÚMERO`, então o copia e cola também era recusado pelo banco.
- A reserva de evento pago mostrava "QR de exemplo" e não tinha copia e cola.
- O QR dos dois cartazes (inscrição e "instale o app") também era enfeite.

**O que mudou no Pix (`src/pix.js`):**
- **Gerador de QR code de verdade** (ISO 18004, modo byte, correção M). Não usa biblioteca de fora.
- A **chave é ajustada para o padrão** na hora de montar o Pix, sem mudar o que a Dessa digitou:
  - celular → `+55…`
  - CPF e CNPJ → só os números
  - e-mail → minúsculas
  - chave aleatória → como veio
  - Para 11 números sem pontos, a lista de DDDs separa celular de CPF.
- Embaixo do campo da chave aparece **como o app entendeu** ("O app vai usar: Celular +55 (41) …"). Chave que não existe aparece em vermelho.
- **Mensalidade e reserva de evento**: QR de verdade, copia e cola com o valor certo e instrução "Pix → Ler QR code".
- **Sem chave cadastrada**: o app mostra que falta a chave, e nenhum QR falso aparece.
- Os **cartazes** têm QR com o link de verdade.
- **Por que não precisa do banco:** o Pix "estático" (valor fixo) segue um padrão público do Banco Central e pode ser montado por qualquer sistema. Quem paga vê o nome do recebedor antes de confirmar. A baixa continua pelo "Já paguei, avisar o Espaço" e pela conferência da administração. Baixa automática exigiria a API Pix de um banco (Pix dinâmico).

**Mais valores do yoga (`src/valores.js`):**
- Em **Planos de yoga** entrou "Mais valores · aula avulsa e visitante", com o botão **Incluir valor**. Cada valor tem:
  - nome, valor e para quantas pessoas (1 a 4)
  - datas de início e fim, opcionais
- Fica em `regras.avulsasExtra`, sem mudar o banco.
- **Na chamada da yoga, dentro do período**, a professora escolhe "Aula avulsa: qual valor?". O topo mostra quanto ela recebe em cada um (70% do valor, dividido pelas pessoas).
- A presença guarda `valor`, `n` (pessoas) e o nome do valor.
- Pago na hora vira pagamento com o valor escolhido, e o "Recebi" de quem pagou depois também usa esse valor.
- **Fechamento**: o casal conta como 2 presenças. A presença avulsa vale a % da equipe sobre o que a pessoa pagou. Sem valor especial, a conta é igual à de antes. O "Meu mês" da professora explica: "conforme o valor que cada um pagou".

**Testes (dados inventados):**
- `fonte/teste-pix-v33.js` (17). Lê o QR desenhado na tela com um leitor de QR (jsQR) e confere a chave, o valor e o CRC.
- `fonte/teste-valores-v33.js` (19). Percorre Regras → chamada → pagamento → fechamento.
- O gerador de QR também foi conferido fora do app com textos de 1 a 700 caracteres (versões 1 a 19), todos lidos de volta. O CRC bate com o exemplo do manual do BR Code.

## v34 — férias: avulsa em toda atividade, pacote por aulas, eventos com a equipe

**Pedidos (18/12, depois da v33; as férias começam em 21/12):**
2. Pacotes de férias de 5 aulas (R$ 250) e 10 aulas (R$ 450): o cadastro de pacote só aceitava meses.
3. Visitante em **todas** as chamadas. Antes só yoga, gestantes e meditação aceitavam visitante (ela precisava pôr mais 2 na aquarela).
4. No balcão, visitante / aula avulsa / experimental em todas as atividades, sem ficha e sem matrícula. Não cria vínculo nem aviso de mensalidade. O professor recebe pelo valor pago.
5. Na tela "Nova: Aquarela" (nova matrícula), opção de aula avulsa.
6. No sino dos professores, tocar no evento abre o convite e deixa marcar presença, igual aos alunos.
7. Botão "Cancelar pedido" na troca de aula que está aguardando.
8. "O que o app mandou": mostrar 3 e uma setinha para o resto.
9. "WhatsApp de hoje": apagar um lembrete que não precisa ir. Aviso de mensalidade para todos, inclusive particulares.
10. Convite de evento com "Alunos + equipe" e os professores nos grupos das atividades deles.
11. Imagem no convite do evento.

**O que mudou:**
- **Pacote por aulas** (`ui-novo.js`, `ui-admin.js`): "Conta por: Meses / Número de aulas". Pacote antigo cujo nome fala em "N aulas" abre com "Número de aulas" já marcado; só muda quando a Dessa toca em Salvar. A lista mostra o valor por aula. Pacote por aulas não aparece como período da mensalidade.
- **Aula avulsa no balcão** (`src/avulsa.js`, novo): atividade, nome, WhatsApp opcional, tipo (avulsa, experimental, visita), valor (o da atividade, os valores de férias e os pacotes), aula opcional e como pagou.
  - Vira pagamento com a atividade e quem dá a aula. Com a aula escolhida, já entra na chamada.
  - Particular, gestantes e meditação sem aula: pede com quem, para o dinheiro ir para a professora certa.
  - Pacote: o uso das aulas é contado na chamada ("usou o pacote").
  - Atalhos: Inscrições, "Nova inscrição" no balcão, "Nova: X" de um aluno e o cartão "Aulas avulsas e visitas" em Mensalidades.
- **Visitante em toda chamada** (`ui-instr.js`, `main.js`): todas as atividades. Wellhub e GoGood só na família da yoga. Quem pagou no balcão ou tem pacote entra com um toque.
- **Correção de dinheiro** (`avulsa.js`, `engine.js`): salvar a mesma chamada de novo criava a avulsa duas vezes. Agora cada visitante tem um pagamento fixo (`pg`). A professora não apaga pagamento: ela marca como cancelado, que sai das contas.
- **Eventos** (`src/eventos.js`, novo):
  - O "Vou" do evento vai para a nuvem como `vou` com `sid = ev-<id>`. Antes a reserva do aluno era gravada dentro do evento, que só a administração pode gravar, e **nunca chegava** para a Dessa.
  - Equipe: `a = eq:<id>`. O banco (`pode_gravar`) deixa a professora gravar só o próprio "Vou" de evento.
  - Sino da equipe abre o convite com "Vou"; evento pago tem "Vou · pago no dia" e "Paguei" com Pix.
  - Inscritos juntam a lista antiga do evento e os "Vou" da nuvem, com a etiqueta "equipe".
  - Grupos: "Alunos + equipe", "Só a equipe"; yoga e artes levam os professores dessas atividades. "Todos os alunos" passou a ser só alunos.
  - Imagem do convite: o celular diminui a foto (até ~150 KB, JPEG) e guarda no evento. Aparece no convite, no cartão do evento e na tela de divulgar, com "Baixar a imagem".
- **Trocas** (`avulsa.js`, `ui-instr.js`, `ui-admin.js`): "Cancelar pedido" na turma, em "Suas trocas" e na administração, enquanto ninguém aceitou.
- **Histórico do carteiro** (`avisos-celular.js`): 3 avisos e "Ver mais N" com a setinha.
- **WhatsApp de hoje** (`ligar.js`): X para tirar da lista do dia ("Tirados da lista", com "Voltar"). "Mensalidade vai vencer" de fábrica vale para todas as atividades. Sem valor na ficha, a mensagem sai sem "(R$ …)".
- **Carteiro** (`regras.ts`, `base.ts` regerada): lembrete do evento para quem disse "Vou" (aluno e equipe) e vencimento para a particular.

**Banco:** só `anirvana.pode_gravar` mudou (linha v34 em `backend/sala-anirvana.sql`). Antes de aplicar, todas as funções foram copiadas.

**Testes (dados inventados):**
- `fonte/teste-avulsa-pacote-v34.js` (55): pacote por aulas, balcão em várias atividades, "Nova: Aquarela", chamada da aquarela combinada, salvar de novo sem duplicar, dinheiro da yoga e dos extras.
- `fonte/teste-eventos-v34.js` (43): grupos com a equipe, imagem, sino da professora → convite → Vou, evento pago, vagas, inscritos juntos, dar baixa.
- `fonte/teste-troca-historico-zap-v34.js` (26): cancelar troca (professora, outra professora, administração), 3 + "Ver mais", X e "Voltar" no WhatsApp de hoje, particular no vencimento.
- `fonte/teste-carteiro-v34.mjs` (9): lembrete do evento pelo "Vou", "Não vou mais", vencimento da particular.
- Testes antigos ajustados ao comportamento novo: v26 (visitante em toda chamada), v28 e carteiro v28 (vencimento para todos), sino v30 ("Alunos + equipe"), novidades e dúvidas da Dessa.

## v35 — férias: a instrutora recebe a avulsa normal; aula vazia de férias paga pelo Espaço

**Pedido (áudio de 18/12):** nas aulas de férias a instrutora não recebe 70% do que entra. Ela continua com o valor das outras aulas: 70% da aula avulsa (R$ 45 → R$ 31,50) por aluno. O Espaço cobra mais nas férias para ter saldo e pagar a aula quando ela fica vazia.

**O que mudou (`engine.js`):**
- Yoga: aluno avulso, de férias ou de pacote vale **no máximo a avulsa normal** por pessoa (`avContaYoga`). Quem pagou menos (casal mais barato) continua com 70% do que pagou.
- O que passa da avulsa normal fica com o Espaço. Não entra nos 70% nem na sobra do mês (`soEspaco`).
- Pacote de aulas da yoga entra na conta das instrutoras **aula por aula**, no mês em que a aula é usada (`usosPacoteYogaMes`). Antes o pacote inteiro entrava no mês da compra e as aulas ainda não usadas viravam sobra para todas. Aula de pacote não usada fica com o Espaço.
- Aula vazia de yoga num **período especial** (Agenda → Aulas especiais e férias) vale `aulaVaziaFerias` (Regras → Férias e feriadões, R$ 25). O valor já existia na tela, mas não era usado. O Espaço paga: fica fora da soma por presença e não mexe na sobra ou falta do mês.
- O balanço (`receitaMes`) acompanha: a parte só do Espaço e as vazias das férias entram na conta certa, e o repasse do balanço bate com o fechamento.
- O "Recebi" de casal que pagou depois agora guarda as 2 pessoas (`main.js`).

**Telas:** a chamada mostra quanto a instrutora recebe em cada valor (R$ 31,50). O botão "Ninguém veio" mostra R$ 25 nas férias. O fechamento e o "Meu mês" mostram a vazia das férias e a regra escrita. Em Regras há o texto da avulsa normal. A planilha do backup ganhou a coluna "VAZIA FÉRIAS (EA)" quando há vazia de férias.

**Banco e carteiro:** nada mudou.

**Testes (dados inventados):**
- `fonte/teste-repasse-ferias-v35.js` (30): visitante de férias, pacote de 5 e de 10 aulas, aula do pacote no dia seguinte, casal mais barato, vazia nas férias (R$ 25, sobra do mês igual), vazia fora das férias (R$ 10), balanço igual ao fechamento, telas e planilha do backup.
- Ajustados à regra nova: `teste-valores-v33.js` e `teste-avulsa-pacote-v34.js`.

## v36 — conserto urgente: tela vazia depois de "Atualizar"

**O que aconteceu (19/12):** depois da atualização, a administração e as professoras viam só a tela creme, vazia. Os dados estavam todos na nuvem, sem perda.

**Causa:** uma aula teve o horário mudado pelo lápis da Agenda e, depois, recebeu a chamada. O lápis grava a aula **sem** `instr` quando a professora é a de sempre. A chamada só gravava `instr` quando criava a aula, e essa aula já existia. O repasse da yoga (`fechamentoYoga`) procurava o nome de uma professora que não existia e travava. Como `render()` não tinha `catch`, a tela inteira ficava vazia. O Histórico do aluno daquela aula e a planilha de backup também travavam.

**O que mudou:**
- `engine.js`: `quemFez(S, au)` diz quem deu a aula gravada. Primeiro vale quem a chamada gravou, depois quem cobriu (troca aceita), depois a professora da grade. `nomeQuem(id)` sempre devolve um nome. O repasse da yoga e a lista de chamadas feitas usam essas funções.
- `main.js`: a chamada passa a gravar quem deu a aula também quando a aula já existia (mudada no lápis).
- `main.js`: se uma tela quebrar, o app mostra "Esta tela não abriu · Seus dados estão salvos", com "Voltar ao início" e "Recarregar". Nunca mais fica tudo vazio. O erro fica anotado no aparelho (`localStorage.anirvana_erro`) para conferir depois.
- `ui-aluno.js` (Histórico) e `backup.js` (aba Presenças) usam `quemFez`/`nomeQuem`.
- Os dados de produção não foram mexidos: o app passou a ler direito a aula que já estava gravada.

**Testes:** `teste-sem-professora-v36.js`, com dados inventados (17/17). Ele reproduz o caso: lápis → chamada → todas as telas de administração, professora e aluno, mais o fechamento, o backup e o aviso de erro. Na v35 o mesmo teste trava, e na v36 passa.

## v37 — aviso de pagamento que ficava preso, aulas individuais das férias e troca nas aulas de férias

Pedidos de 19 a 21/12. Só estes três pontos mudaram.

### 1. Aviso "já paguei" que não saía do Início

**Causa:** havia três caminhos.
- **Receber antes do aviso.** A aluna abria "Pagar dezembro". Enquanto isso, a administração registrava dezembro por "Receber". Depois a aluna tocava em "Já paguei". `confirmarPag` recalculava o mês no toque, via dezembro já pago e gravava o aviso como **janeiro**. A lista "Para confirmar" de Mensalidades só mostra o mês atual, então esse aviso ficava no Início e no sino sem ter onde tocar. As opções que sobravam também eram ruins: "Dar baixa" lançaria um segundo pagamento, e "Não caiu" mandaria à aluna "não achamos seu pagamento".
- **Receber depois do aviso.** "Receber" não fechava o aviso da mesma matrícula e mês.
- **Contagem.** Início, sino e lembretes de cobrança contavam todo aviso `aguardando`, mesmo com o mês já pago.

**O que mudou:**
- `engine.js`:
  - `avisoAberto` e `avisosAbertos`: um aviso só pede confirmação se nenhum pagamento da matrícula cobre aquele mês.
  - `pagParecido`: acha um pagamento com o mesmo valor, até 3 dias de diferença, lançado em outro mês.
  - `mesAPagar`: diz o mês que a tela "Pagar" mostra.
- Início, sino (`ui-novo.js`) e cobrança automática (`ligar.js`) usam `avisosAbertos`.
- `main.js`:
  - "Receber" fecha o aviso aberto da mesma matrícula e mês (`estado: 'confirmado'`, `pg`).
  - "Dar baixa" não lança de novo um mês que já tem pagamento (usa `cobre`).
- `ui-aluno.js`/`main.js`: a tela "Pagar" guarda o mês que mostrou (`data-y`), e o "Já paguei" usa esse mês. Se o Espaço já registrou esse mês, não grava aviso e diz "O Espaço já registrou o pagamento".
- `ui-admin.js` (Mensalidades):
  - Novo cartão "Avisos de pagamento para conferir", para avisos de outro mês. Ele mostra os botões "Não caiu", "Já registrei" e "Dar baixa".
  - Quando parece o mesmo Pix, aparece a dica "Você já registrou R$ X em dd/mm (mês)".
  - "Já registrei" (`avisoJaRegistrado`) fecha o aviso sem lançar pagamento e manda "Pagamento confirmado" para o aluno.
  - "Para confirmar" conta esses avisos.
- Nenhum dado de produção foi mexido. Um aviso antigo de outro mês aparece no cartão novo, e a administração fecha com "Já registrei".

### 2. Aluno via as aulas individuais das férias de outras pessoas

**Causa:** em Horários > período > "Ver as aulas desse período", todas as aulas especiais apareciam sem filtro. `proximasAulas` também mostrava as aulas especiais da mesma atividade, e essa lista alimenta o Início, a aba Aulas e o "Lembrete de aula" do sino. As aulas trazidas da Agenda do Google têm o nome do aluno no título e nenhum aluno ligado.

**O que mudou:**
- `periodos.js`:
  - `aulaIndividual`: a aula tem aluno ligado, ou é de uma atividade de uma pessoa só (particular, aquarela, violão).
  - `alunoVeAula`: a aula coletiva todos veem; a aula individual só o aluno ligado vê.
  - `especiaisDoAluno` filtra as aulas do período.
- `ui-aluno.js`: o bloco do período (com a contagem entre parênteses), as próximas aulas (Início, Aulas, sino) e "Outros horários de yoga" usam `alunoVeAula`.
- Aula individual sem aluno ligado: **nenhum aluno vê**. A administração e quem dá a aula continuam vendo.
- Administração (Escola > Horários, lista do período):
  - Cada aula individual mostra "Só Fulano vê esta aula" ou "Nenhum aluno vê (sem aluno ligado)".
  - Quando o título bate com um aluno, aparece "parece ser Fulano · Ligar". O app só sugere; a administração confirma (`ligarAlunoEsp`).
  - O formulário da aula especial tem o campo **Aluno**, que grava ou apaga `t.aluno`.
- Os lembretes do carteiro já não incluíam aulas de período nem particulares; não mudaram.

### 3. Pedir troca nas aulas de férias

**Causa:** "Pedir troca" só existia na folha da turma, aberta pela grade "Semana". A grade "Semana" não mostra aulas de período, e o "Por dia" só tinha "Não vai ter".

**O que mudou:**
- `ui-admin.js` (`vAgendaDia`, visão da professora):
  - Toda aula dela que ainda não começou tem "Pedir troca", tanto as normais quanto as de férias.
  - Com pedido aberto, a aula mostra "Troca pedida · aguardando" e "Cancelar pedido".
- `ui-instr.js`/`main.js`: "Pedir troca de uma aula minha" (Hoje) abre a Agenda já em "Por dia".
- O caminho até o pagamento é o mesmo de sempre. A colega vê o pedido no Hoje e aceita. A aula sai da agenda de quem pediu e entra na de quem cobre. A chamada grava quem cobriu (`instr`, `sub`), e o mês dela recebe pela regra das férias da v35.
- Listas de trocas ignoram troca de aula que foi tirada.

**Testes:** `teste-v37.js`, com dados inventados (49/49): os três pontos, do aviso preso até o valor de R$ 31,50 para quem cobriu. A regressão completa passou, incluindo `teste-sem-professora-v36.js`.

## v38 — quem pagou no balcão e não veio sumia da chamada

Pedido de 30/12 (urgente, aula das 19h30). Só este ponto mudou. A visita sem cobrança e o editar/apagar da aula avulsa ficam para a próxima versão.

### Quem pagou no balcão e trocou de dia não aparecia na chamada nova

**Causa:** duas telas com regras diferentes.
- Registrada no balcão com a aula escolhida, a aula avulsa guarda a aula no pagamento (`s`). Na chamada daquela aula a pessoa entra com o pagamento ligado (`pg`).
- Se a pessoa não vem e sai da chamada, a presença some e o pagamento fica, ainda com aquela aula. Isso vale para tirar da lista, para "Ninguém veio" (aula vazia) e para "Não teve aula".
- Mensalidades mostrava "no balcão, aula a escolher", porque olhava só se havia presença ligada.
- A chamada não oferecia a pessoa em "Já pagou no balcão", porque exigia pagamento **sem** aula (`!p.s`). A pessoa sumia de todas as chamadas.

**O que mudou:**
- `avulsa.js`:
  - `pagBalcaoSolto`: um pagamento de balcão (sem pacote, não cancelado) está "solto" quando nenhuma presença está ligada a ele. A aula que ficou gravada não importa.
  - `pagosNoBalcao` usa essa regra. Quem não veio volta a aparecer em "Já pagou no balcão" nas chamadas da mesma atividade, por 30 dias a partir do dia em que pagou. Quem já está na lista de outra aula não aparece.
  - Na chamada, a aula aberta não conta como "já está em outra aula" (`semSid`). Se a professora tira a pessoa por engano, ela volta na mesma folha.
  - `pagamentosDaChamada`: ao salvar a chamada com a pessoa, o pagamento passa para a aula nova (`s`) e para a professora que deu a aula (`instr`), se o mês não estiver fechado. Não cria pagamento novo. O valor, o mês e o número de pessoas (casal = 2) continuam os mesmos.
- `ui-instr.js`: a chamada passa a aula aberta para `pagosNoBalcao`.
- `ui-admin.js` (Mensalidades, "Aulas avulsas e visitas"):
  - Usa a mesma regra da chamada.
  - Quem não veio aparece como "no balcão, aula a escolher (não veio em dd/mm)".
  - Pacote por aulas mostra "no balcão · N de M aulas usadas", em vez de "aula a escolher".
- Banco: a instrutora já podia gravar pagamento avulso (sem apagar), então a troca de aula feita pela tela dela é aceita. Nada mudou no banco.
- Nenhum dado de produção foi mexido. Os registros que já tinham ficado soltos aparecem sozinhos na próxima chamada da atividade.

**Teste:** `fonte/teste-v38.js`, com dados inventados (21 verificações). Cobre tirar da chamada, aula vazia, "não teve aula", registro antigo já solto, quem já está em outra chamada, casal com 2 pessoas e o repasse: a professora do dia recebe pelas 2 pessoas (70% de 2 × R$ 45) e a de ontem não.

## v39 — corrigir visitante, trocar o dia e visita sem cobrança sem aula

Pedidos de 30/12, nesta ordem: A (editar os visitantes), B (visitante que muda de dia) e C (visita sem cobrança sem aula na lista). Só estes pontos mudaram.

### A. Corrigir e apagar aula avulsa ou visita (Mensalidades)

**Antes:** a lista "Aulas avulsas e visitas" só mostrava. Um erro de valor, de forma de pagamento ou de aula não tinha como ser corrigido, nem apagado.

**O que mudou:**
- `ui-admin.js`: toda linha da lista abre a correção, com um lápis no canto. Só a administração abre (a lista fica em Mensalidades, e a ação confere o papel). Vale para os três jeitos de registrar: no balcão com aula, pela chamada da professora e no balcão sem aula.
- `avulsa.js`, `folhaAvulsa`: a mesma folha do balcão abre preenchida (`ed`). Dá para mudar nome, WhatsApp, tipo, valor (da lista ou "outro valor"), forma de pagamento (inclusive "Paga depois", "Sem cobrança" e "Pacote") e aula, inclusive aula que já passou. Tem também "Apagar", com confirmação.
- "Pacote" usa uma aula do pacote da própria pessoa: o primeiro nome de um aparece no nome do outro. Sobrenome igual não basta.
- `salvarVisita`: presença e pagamento mudam juntos.
  - O pagamento é o mesmo registro, atualizado: o app nunca cria um segundo.
  - Pago para sem cobrança, paga depois ou pacote: o pagamento sai. Sem cobrança ou paga depois para pago: o pagamento é criado uma vez.
  - Chamada de antes da v34 (presença sem o id do pagamento): o app acha o pagamento pelo nome e passa a ligar pelo id.
- A presença não tem id; o banco usa o texto dela como id. Por isso cópias iguais são a mesma linha do banco: mudam e saem juntas, e na lista aparecem uma vez só.
- Ao apagar, o pagamento só sai se nenhuma outra presença usa o mesmo pagamento.
- Abrir o balcão de novo começa limpo. Antes vinha com o nome do registro anterior, porque o conteúdo da folha fica na página depois de fechar. Só a troca de atividade, com a folha aberta, mantém o que já foi digitado (`manter`).
- Salvar a chamada de novo não desfaz a correção. A presença guarda o valor, a forma e o id do pagamento (`pg`), e `pagamentosDaChamada` atualiza o pagamento por eles.
- Mês fechado: não corrige nem apaga. Pacote com aulas usadas não se apaga. Ao corrigir o valor do pacote, o valor por aula das aulas já usadas acompanha. O casal continua contando 2 pessoas.
- Aula de pacote aparece como "aula 2 de 5 do pacote", e não mais como "R$ 50,00". Antes parecia um pagamento a mais, mas o dinheiro é o do pacote, contado uma vez.
- `main.js`, `avulsaReceber`: "Recebi" muda também as cópias iguais. Se a presença estiver ligada a um registro de "paga depois", esse mesmo registro vira o pagamento.

### B. Visitante que muda de dia

- Pela correção (A), basta escolher a aula nova. A pessoa sai da chamada antiga e entra na nova. O pagamento passa para a aula e para a professora novas.
- `ui-instr.js`: na chamada, quem pagou no balcão, tem pacote ou veio de visita aparece logo abaixo da lista de alunos, num quadro "Do balcão: toque em quem veio", antes de "Veio alguém de outra turma?". Antes ficava lá embaixo, dentro do quadro de visitante. Não se repete: quem é tocado sai do quadro e vai para a lista de visitantes. O pacote de quem já está na lista desta aula também sai do quadro.

### C. Visita sem cobrança e paga depois sem aula

**Causa da lista vazia (Aquarela, 25/12):** a lista de aulas mostrava só hoje e as duas semanas seguintes (`aulasParaAvulsa`), e a aula era de um dia que já tinha passado. Sem aula, "Sem cobrança" e "Paga depois" eram recusados.

**O que mudou:**
- "Sem cobrança" e "Paga depois" registram sem aula. Ficam como um registro do balcão com valor R$ 0 no caixa (`metodo` `gratis` ou `depois`, e `aReceber` no paga depois). A pessoa aparece na chamada da atividade para a professora tocar quando vier.
- `engine.js`: `pagSemDinheiro`. Esses registros ficam fora de `pagamentosDoMes`, portanto fora do recebido, do balanço e do repasse. Também ficam fora da aba de pagamentos do backup (`backup.js`). "Paga depois" entra em "para receber", e o botão "Recebi" transforma o registro no pagamento.
- Aula que já passou: abaixo das próximas aulas, "Aula que já passou ou outro dia" mostra as aulas do dia escolhido (até 31 dias para trás). Dia de mês fechado não mostra aula, e o app avisa.
- Com "Sem cobrança", o quadro de valor some, para que o R$ 65 não fique marcado, e aparece "Sem cobrança: R$ 0".
- Escolher um valor da lista limpa o "outro valor". O valor escolhido vale mesmo numa aula de outro período.
- Banco: nada mudou. A instrutora já podia gravar pagamento avulso, sem apagar.
- Nenhum dado de produção foi mexido.

**Testes:**
- `fonte/teste-v39.js`, com dados inventados: 59 verificações, dos três tipos de registro até salvar a chamada de novo. Inclui o caso da aquarela: pago no balcão sem aula, corrigido para visita sem cobrança numa aula que já passou.
- `fonte/teste-avulsa-pacote-v34.js`: as duas verificações que exigiam a recusa do "sem aula" passaram a conferir o registro novo.
- A regressão completa foi refeita, incluindo `teste-v38.js`.
