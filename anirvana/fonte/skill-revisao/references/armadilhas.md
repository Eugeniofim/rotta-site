# Armadilhas já encontradas (e como foram resolvidas)

Use como lista de conferência na camada 5. Cada item diz o sintoma que a cliente vê e onde olhar.

## Avisos
- **WhatsApp não sai sozinho.** Só a API oficial paga da Meta enviaria automático. O app monta a mensagem e abre o WhatsApp
  de quem está mexendo (`wa.me/55…?text=…`), um toque por pessoa (`folhaZap`, "WhatsApp de hoje" no Início). Qualquer texto
  que diga "enviado por WhatsApp" sem essa lista é mentira.
- **Push precisa de aparelho.** Cada pessoa precisa abrir o app uma vez e tocar em "Ligar avisos" (no iPhone, instalado na tela de início).
  Sem isso o envio fica `sem_aparelho`. Conferir `push_subs` por papel.
- **E-mail para quem não tem o app.** O carteiro transforma push sem aparelho em e-mail (`emailReserva`), menos lembrete de aula e "Vou".
  Chave em Divulgar → Avisos automáticos (`config.emailSemApp`). Professora sem e-mail no cadastro não recebe.
- **Evento divulgado só por WhatsApp** não gera envio automático nenhum: só sino + lista de um toque.
- **Sino**: aviso agendado só aparece na hora; o número conta só o que não foi visto naquele aparelho.

## Botões que fingiam
- Aula experimental, "quero saber da próxima turma", pedidos de LGPD: agora gravam em `pedidos` (aluno grava só os próprios; a administração vê no sino, no Início e recebe push).
- "Repor aqui": vira um "Vou" naquela aula (a professora vê na chamada e recebe o aviso).
- "Abrir o link do cartão" sem link cadastrado: abre o WhatsApp do Espaço.
- "Enviar teste para mim": manda um push de verdade para a administração (aviso escrito com `adm:true`).
- Botão "Configurar avisos automáticos" no sino apontava para uma aba que não existe: removido.

## Backup
- "Conectar o Google Drive" era só demonstração (as funções google-drive/backup-mensal não estão publicadas).
  Agora: "Salvar no Drive" gera o Excel e abre o compartilhar do celular; no dia 15 o sino lembra. Não prometer envio automático.

## Permissões do banco
- Toda coleção nova que o aluno ou a professora grava precisa entrar em `pode_gravar` e `pode_ver` (sala-anirvana.sql) e,
  se o carteiro usa, em `carteiro_dados` (sala-anirvana-avisos.sql). Testar com aparelhos de mentira:
  `select anirvana.pode_gravar(al, 'colecao', 'id', '{...}', false) from jsonb_populate_record(null::anirvana.aparelhos, '{"papel":"aluno","alunos":["aX"]}') al;`
- Aluno não apaga linha (pode_gravar exige `not x`): não programe "apagar" do lado do aluno, marque estado.
