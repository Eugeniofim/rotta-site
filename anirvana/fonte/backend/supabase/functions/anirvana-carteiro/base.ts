// GERADO a partir do app (gerar-base.js): grade de fábrica, feriados, atividades e regras de aviso. Não editar à mão.
export default {
 "turmas": [
  {
   "id": "seg0700",
   "atv": "yoga",
   "dia": 1,
   "h": "07:00",
   "instr": "anajulia",
   "sala": "CasAmor"
  },
  {
   "id": "qua0700",
   "atv": "yoga",
   "dia": 3,
   "h": "07:00",
   "instr": "anajulia",
   "sala": "CasAmor"
  },
  {
   "id": "seg1830",
   "atv": "yoga",
   "dia": 1,
   "h": "18:30",
   "instr": "kamala",
   "sala": "CasAmor"
  },
  {
   "id": "qua1830",
   "atv": "yoga",
   "dia": 3,
   "h": "18:30",
   "instr": "kamala",
   "sala": "CasAmor"
  },
  {
   "id": "qui0800",
   "atv": "yoga",
   "dia": 4,
   "h": "08:00",
   "instr": "kamala",
   "sala": "CasAmor"
  },
  {
   "id": "ter1900",
   "atv": "yoga",
   "dia": 2,
   "h": "19:00",
   "instr": "sara",
   "sala": "CasAmor"
  },
  {
   "id": "qui1900",
   "atv": "yoga",
   "dia": 4,
   "h": "19:00",
   "instr": "sara",
   "sala": "CasAmor"
  },
  {
   "id": "sab0900",
   "atv": "yoga",
   "dia": 6,
   "h": "09:00",
   "instr": "kamala",
   "sala": "CasAmor",
   "nome": "AcroYoga"
  },
  {
   "id": "sab1030",
   "atv": "gestantes",
   "dia": 6,
   "h": "10:30",
   "instr": "kamala",
   "sala": "Casa Luz"
  },
  {
   "id": "seg2000",
   "atv": "meditacao",
   "dia": 1,
   "h": "20:00",
   "instr": "kamala",
   "sala": "CasAmor"
  },
  {
   "id": "qua1500",
   "atv": "aquarela",
   "dia": 3,
   "h": "15:00",
   "instr": "bruno",
   "sala": "Casa Nutrir"
  },
  {
   "id": "qui1700",
   "atv": "violao",
   "dia": 4,
   "h": "17:00",
   "instr": "brunos",
   "sala": "Casa Luz"
  },
  {
   "id": "sab1000",
   "atv": "musicalizacao",
   "dia": 6,
   "h": "10:00",
   "instr": "brunos",
   "sala": "CasAmor"
  },
  {
   "id": "sex0900",
   "atv": "yoga",
   "dia": 5,
   "h": "09:00",
   "instr": "sara",
   "sala": "CasAmor",
   "nome": "Movimento consciente",
   "desde": "2026-10-30"
  }
 ],
 "feriados": {
  "2026-01-01": "Confraternização Universal",
  "2026-02-16": "Carnaval",
  "2026-02-17": "Carnaval",
  "2026-04-03": "Sexta-feira Santa",
  "2026-04-21": "Tiradentes",
  "2026-05-01": "Dia do Trabalho",
  "2026-06-04": "Corpus Christi",
  "2026-09-07": "Independência do Brasil",
  "2026-10-12": "Nossa Senhora Aparecida",
  "2026-11-02": "Finados",
  "2026-11-15": "Proclamação da República",
  "2026-11-20": "Dia da Consciência Negra",
  "2026-12-25": "Natal",
  "2027-01-01": "Confraternização Universal",
  "2027-02-08": "Carnaval",
  "2027-02-09": "Carnaval",
  "2027-03-26": "Sexta-feira Santa",
  "2027-04-21": "Tiradentes",
  "2027-05-01": "Dia do Trabalho",
  "2027-05-27": "Corpus Christi",
  "2027-09-07": "Independência do Brasil",
  "2027-10-12": "Nossa Senhora Aparecida",
  "2027-11-02": "Finados",
  "2027-11-15": "Proclamação da República",
  "2027-11-20": "Dia da Consciência Negra",
  "2027-12-25": "Natal"
 },
 "ativ": {
  "yoga": {
   "nome": "Yoga e Movimento Consciente",
   "curto": "Yoga"
  },
  "particular": {
   "nome": "Yoga particular · presencial e online",
   "curto": "Particular"
  },
  "gestantes": {
   "nome": "Yoga para gestantes e pós-parto",
   "curto": "Gestantes"
  },
  "meditacao": {
   "nome": "Prática de meditação",
   "curto": "Meditação"
  },
  "aquarela": {
   "nome": "Aquarela",
   "curto": "Aquarela"
  },
  "musicalizacao": {
   "nome": "Musicalização infantil",
   "curto": "Musicalização"
  },
  "violao": {
   "nome": "Violão",
   "curto": "Violão"
  }
 },
 "regras": [
  {
   "id": "lembrete",
   "nome": "Lembrete de aula",
   "q": {
    "h": 2
   },
   "canais": [
    "push"
   ],
   "modelo": "Namaskar, {nome}! Sua aula de {atividade} começa às {hora}. Até já.",
   "aluno": true
  },
  {
   "id": "vence",
   "nome": "Mensalidade vai vencer",
   "q": {
    "d": 3,
    "hora": 9
   },
   "canais": [
    "whatsapp",
    "email"
   ],
   "modelo": "Oi, {nome}! Sua mensalidade de {atividade} ({valor}) vence dia {vencimento}. Pix e cartão no app: rottaguide.com/anirvana",
   "aluno": true,
   "fora": [
    "particular"
   ]
  },
  {
   "id": "atraso",
   "nome": "Mensalidade em atraso",
   "q": {
    "d": 1,
    "hora": 9
   },
   "canais": [
    "whatsapp"
   ],
   "modelo": "Oi, {nome}, tudo bem? A mensalidade de {mes} ainda está em aberto. Se já pagou, pode desconsiderar.",
   "aluno": true
  },
  {
   "id": "recibo",
   "nome": "Pagamento confirmado",
   "canais": [
    "email",
    "push"
   ],
   "modelo": "Recebemos seu pagamento de {valor}. Obrigado, {nome}!",
   "aluno": true
  },
  {
   "id": "saudade",
   "nome": "Sentimos sua falta",
   "q": {
    "d": 8,
    "hora": 10
   },
   "canais": [
    "whatsapp"
   ],
   "modelo": "Oi, {nome}! Sentimos sua falta na {atividade}. Quer ajuda para encaixar um horário esta semana?",
   "aluno": true
  },
  {
   "id": "feriado",
   "nome": "Feriado: sem aula",
   "q": {
    "d": 2,
    "hora": 9
   },
   "canais": [
    "push",
    "whatsapp"
   ],
   "modelo": "Oi, {nome}! {data} é feriado ({feriado}): não tem aula de {atividade}. Bom descanso!",
   "aluno": true
  },
  {
   "id": "troca",
   "nome": "Troca de professor",
   "canais": [
    "push"
   ],
   "modelo": "A aula de {atividade} de {data} será com {professor}.",
   "aluno": true
  },
  {
   "id": "evento",
   "nome": "Lembrete de evento",
   "q": {
    "d": 1,
    "hora": 18
   },
   "canais": [
    "push",
    "whatsapp"
   ],
   "modelo": "Amanhã tem {evento} às {horaEv}, {nome}! Te esperamos no Espaço."
  },
  {
   "id": "nivel",
   "nome": "Subiu de nível nos pontos",
   "canais": [
    "push"
   ],
   "modelo": "Parabéns, {nome}! Você chegou ao nível {nivel}.",
   "pontos": true
  },
  {
   "id": "aniver",
   "nome": "Aniversário",
   "q": {
    "hora": 8
   },
   "canais": [
    "whatsapp"
   ],
   "modelo": "Feliz aniversário, {nome}! Que o sol faça chover felicidade no seu novo ciclo.",
   "aluno": true
  },
  {
   "id": "vou",
   "nome": "Aluno confirmou presença (para a professora)",
   "canais": [
    "push"
   ],
   "modelo": "{nome} confirmou presença na aula de {atividade} de {data} às {hora}."
  },
  {
   "id": "inscricao",
   "nome": "Nova inscrição (para a administração)",
   "canais": [
    "push",
    "email"
   ],
   "modelo": "Nova inscrição: {nome} quer {atividade}."
  }
 ],
 "espaco": {
  "email": "espacoanirvana@gmail.com",
  "tel": "(41) 99848-7892",
  "endereco": "Rua Erva Cidreira, 48",
  "cidade": "Pontal do Sul · Pontal do Paraná/PR",
  "whats": "5541998487892"
 },
 "planosYoga": {
  "1x": {
   "nome": "1x por semana"
  },
  "2x": {
   "nome": "2x por semana"
  },
  "3x": {
   "nome": "3x por semana"
  },
  "4x": {
   "nome": "4x por semana"
  },
  "avulsa": {
   "nome": "Aula avulsa"
  },
  "wellhub": {
   "nome": "Wellhub (por aula)",
   "plataforma": "Wellhub"
  },
  "gogood": {
   "nome": "GoGood (por aula)",
   "plataforma": "GoGood"
  }
 },
 "app": "https://rottaguide.com/anirvana/"
};
