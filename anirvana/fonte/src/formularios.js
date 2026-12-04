/* ============================================================
   FORMULÁRIOS DE INSCRIÇÃO — réplica dos Google Forms do Espaço
   (as perguntas são as mesmas, na mesma ordem; só o desenho é do app)
   - "Aulas de Yoga Espaço Anirvana": yoga, acroyoga e movimento consciente,
     gestantes e pós-parto, particular e meditação
   - Aquarela e violão (não são só para crianças): começa pelo aluno; se for
     menor de idade, segue para as informações do responsável
   - "Inscrição Aulas de Musicalização": criança, com responsável (igual ao Forms)
   Regra pura: roda no app e no servidor (backup).
   ============================================================ */
const PROF_FORM = {aquarela:'Bruno Costa', musicalizacao:'Bruno Saes', violao:'Bruno Saes'};
const IMAGEM_TXT = 'AUTORIZO SEM QUALQUER ÔNUS ECONÔMICO/FINANCEIRO extra ao Espaço Anirvana utilizar a imagem de minha pessoa, bem como a voz, minha ou de quem represento, inseridas uma ou ambas, no material a ser transmitido ao vivo ou gravado e em qualquer tipo de mídia e veículo de comunicação, para os fins que a Instituição acima citada lhe pretender dar, do qual declaro estar plenamente ciente, especialmente quanto ao fato de que esta imagem poderá ser utilizada em aulas, palestras ou outros usos, comerciais ou não.';
/* termo de responsabilidade das aulas de yoga (o mesmo texto que o Espaço já usa) */
const TERMO_YOGA = `Namaskar! Primeiramente, seja bem vindo (a) às nossas aulas de yoga! Procuramos proporcionar, com as devidas medidas de segurança para a saúde de todos, as melhores condições para a realização de nossas atividades presenciais. Esse espaço também é seu, por isso, procure aproveitar ao máximo as atividades, aprendendo, evoluindo e desfrutando dos benefícios do yoga. Contudo, para que seja leve e para que nosso trabalho se desenvolva bem, precisamos que todos colaborem:

REGRAS BÁSICAS
• Para dar início à prática e ter acesso ao grupo dos alunos no WhatsApp (para troca de informações e experiências) é necessário realizar o pagamento.
• Os alunos têm acesso a duas ou três aulas semanais, sendo de livre escolha (dentro das ofertadas) o horário e dia da semana.
• O pagamento das mensalidades deverá ser feito mensalmente no mesmo dia do primeiro pagamento realizado. Caso tenha alguma dificuldade de pagamento neste dia, entre em contato conosco para que haja um acordo com relação à data.
• Para participar de nossas aulas, também é necessário preencher o formulário de inscrição e assinalar ciência do Termo de Responsabilidade.
• Lembre-se: O CORPO É SEU e VOCÊ, melhor do que ninguém, sabe até onde consegue, por isso saiba pôr limites durante a prática para que evite lesões. A função do instrutor é orientá-lo quanto às técnicas de movimento e respiração do Yoga. Às vezes podem ser necessários leves ajustes, contudo é fundamental que você reconheça e não exceda seus limites.
• É importante que você informe suas dificuldades ou problemas de saúde que possam ter relevância para a sua prática. Não nos responsabilizamos por possíveis lesões, todavia daremos todo apoio, suporte e instrução necessários para que sua prática ocorra de maneira segura e saudável.
• Seja pontual. Caso nenhum aluno chegue no Espaço Anirvana após 10 minutos do início da aula, a mesma será cancelada.
• Sugerimos que você chegue no Espaço pelo menos 5 minutos antes da aula iniciar e DESLIGUE aparelhos que possam interferir na sua concentração e de seus colegas.
• Recomendamos jejum ou alimentação leve (frutas, chás, sucos, similares) no mínimo 1 hora antes da prática.

Qualquer dúvida estamos abertos para maiores esclarecimentos. A equipe do Espaço Anirvana deseja boas práticas a todos!`;
/* política de privacidade em linguagem simples (a administração pode trocar o texto em Inscrições → Editar formulários) */
const PRIVACIDADE_TXT = `• Usamos seus dados só para a inscrição, as aulas, os pagamentos e os avisos do Espaço.
• As informações de saúde ficam com a administração e, se você autorizar, com a professora da sua atividade, para cuidar de você na prática.
• Não vendemos nem passamos seus dados para ninguém.
• Fotos e vídeos só com a sua autorização (a pergunta sobre uso de imagem).
• Os dados ficam guardados no app do Espaço, com acesso só da equipe. Guardamos enquanto você for aluno e, depois, só o que a lei pede (como os recibos de pagamento).
• Quer ver, corrigir ou apagar seus dados? É só pedir: ${ESPACO.email} ou WhatsApp ${ESPACO.tel}.
Seguimos a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).`;
const FORMULARIOS = {
  yoga: {id:'yoga', nome:'Aulas de Yoga', sub:'Formulário de inscrição para as aulas presenciais', atvs:['yoga','particular','gestantes','meditacao'], passos:[
    {t:'Você', campos:[
      {k:'nome', l:'Nome completo', c:'Nome', obr:1, auto:'name'},
      {k:'nasc', l:'Data de nascimento', c:'Nascimento', tipo:'data', obr:1},
      {k:'tel', l:'Telefone (WhatsApp de preferência)', c:'WhatsApp', tipo:'tel', obr:1},
      {k:'cpf', l:'CPF', c:'CPF', tipo:'cpf', obr:1, adm:1},
      {k:'email', l:'E-mail', c:'E-mail', tipo:'email', ajuda:'Opcional. Para receber o recibo e os avisos.', adm:1},
      {k:'respNome', l:'Nome do responsável', c:'Responsável', obr:1, menor:1},
      {k:'respTel', l:'WhatsApp do responsável', c:'Tel. do responsável', tipo:'tel', obr:1, menor:1},
    ]},
    {t:'Prática e saúde', campos:[
      {k:'motivo', l:'Qual o motivo principal de sua procura pelo Yoga?', c:'Motivo', obr:1},
      {k:'praticou', l:'Já praticou ou pratica Yoga?', c:'Já praticou', obr:1},
      {k:'pressao', l:'Como está sua pressão arterial?', c:'Pressão arterial', tipo:'multi', ops:['Baixa','Normal','Alta'], obr:1, saude:1},
      {k:'coluna', l:'Você sente dores na coluna? Se sim, em que região?', c:'Coluna', obr:1, saude:1},
      {k:'dores', l:'Você sente dores...? Se sim, descreva brevemente.', c:'Outras dores', obr:1, saude:1},
      {k:'intestino', l:'Como está o funcionamento do seu intestino?', c:'Intestino', ajuda:'Funciona todos os dias, mais de uma vez ao dia ou quantas vezes na semana', obr:1, saude:1},
      {k:'labirintite', l:'Tem labirintite, tonturas ou algo do gênero?', c:'Labirintite / tontura', obr:1, saude:1},
      {k:'saudeGeral', l:'Como você considera sua saúde física e mental?', c:'Saúde física e mental', obr:1, saude:1},
      {k:'maisInfo', l:'Mais alguma informação importante?', c:'Medicação, tratamento, cirurgia', ajuda:'Uso de medicação, tratamento de saúde, cirurgias realizadas', obr:1, saude:1, area:1},
      {sec:'Contato de emergência'},
      {k:'emergNome', l:'Nome e grau de parentesco', c:'Emergência', obr:1},
      {k:'emergTel', l:'Telefone', c:'Tel. de emergência', tipo:'tel', obr:1},
    ]},
    {t:'Combinados', campos:[
      {k:'termos', c:'aceitar o termo de responsabilidade', tipo:'aceite', l:'Termo de responsabilidade e regulamento das aulas de yoga', texto:TERMO_YOGA, op:'Li o termo acima, estou ciente e concordo.', obr:1, termos:1, imp:'Declaro estar ciente'},
      {k:'imagem', c:'responder sobre o uso de imagem', tipo:'escolha', l:'Autorização de uso de imagem', texto:IMAGEM_TXT, ops:[['sim','Sim, autorizo.'],['nao','Não, não autorizo.']], obr:1},
    ]},
  ]},
  arte: {id:'arte', nome:'Aulas de {atv}', sub:'Inscrição no Espaço Anirvana', atvs:['aquarela','violao'], passos:[
    {t:'O aluno', campos:[
      {sec:'Informações do aluno'},
      {k:'nome', l:'Nome', c:'Nome', obr:1, auto:'name'},
      {k:'nasc', l:'Data de nascimento', c:'Nascimento', tipo:'data', obr:1},
      {k:'endereco', l:'Endereço', c:'Endereço', obr:1, adm:1},
      {k:'tel', l:'Telefone (WhatsApp de preferência)', c:'WhatsApp', tipo:'tel', obr:1, ajuda:'Se for menor de idade, pode ser o do responsável.'},
      {k:'email', l:'E-mail', c:'E-mail', tipo:'email', ajuda:'Opcional. Para o recibo e os avisos.', adm:1},
      {k:'saude', l:'Possui algum problema de saúde, alergia ou informações de saúde que possam ser relevantes? Se sim, conte-nos um pouco.', c:'Saúde e alergias', obr:1, saude:1, area:1},
      {k:'restricao', l:'Restrições alimentares', c:'Restrição alimentar', tipo:'escolha', ops:[['Nenhuma','Nenhuma'],['Vegetariano','Vegetariano'],['Vegano','Vegano'],['Sem glúten','Sem glúten']], obr:1},
      {k:'menor', l:'O aluno é menor de idade?', c:'Menor de idade', tipo:'escolha', ops:[['nao','Não, é maior de idade'],['sim','Sim, é menor de idade']], obr:1, ajuda:'Se for, o próximo passo pede as informações do responsável.'},
    ]},
    {t:'Responsável', soMenor:1, campos:[
      {sec:'Informações do(a) responsável'},
      {k:'respNome', l:'Nome', c:'Responsável', obr:1, menor:1},
      {k:'respParentesco', l:'Grau de parentesco', c:'Parentesco', obr:1, menor:1},
      {k:'respTel', l:'Telefone de contato', c:'Tel. do responsável', ajuda:'De preferência com WhatsApp', tipo:'tel', obr:1, menor:1},
    ]},
    {t:'Combinados', campos:[
      {k:'imagem', c:'responder sobre imagens e filmagens', tipo:'escolha', l:'Você autoriza o uso de imagens e filmagens, feitas durante as aulas, para divulgações em nossas redes sociais?', ops:[['sim','Sim, autorizo'],['nao','Não']], obr:1},
      {k:'ciente', c:'confirmar a mensalidade', tipo:'aceite', l:'Estou ciente que devo pagar a mensalidade para iniciar as atividades.', op:'Sim!', obr:1},
    ]},
  ], final:'Agradecemos a sua inscrição! Agora é só nos avisar pelo WhatsApp (41) 99848-7892 que combinamos o horário com o professor e passamos os dados para o pagamento da mensalidade. Até breve! Espaço Anirvana.'},
  criancas: {id:'criancas', nome:'Aulas de {atv}', sub:'Inscrição no Espaço Anirvana', atvs:['musicalizacao'], crianca:1, passos:[
    {t:'A criança', campos:[
      {sec:'Informações da criança'},
      {k:'nome', l:'Nome', c:'Nome', obr:1},
      {k:'nasc', l:'Data de nascimento', c:'Nascimento', tipo:'data', obr:1},
      {k:'endereco', l:'Endereço', c:'Endereço', obr:1, adm:1},
      {k:'saude', l:'Possui algum problema de saúde, alergia ou informações de saúde que possam ser relevantes? Se sim, conte-nos um pouco.', c:'Saúde e alergias', obr:1, saude:1, area:1},
      {k:'restricao', l:'Restrições alimentares', c:'Restrição alimentar', tipo:'escolha', ops:[['Nenhuma','Nenhuma'],['Vegetariano','Vegetariano'],['Vegano','Vegano'],['Sem glúten','Sem glúten']], obr:1},
    ]},
    {t:'Responsável', campos:[
      {sec:'Informações do(a) responsável'},
      {k:'respNome', l:'Nome', c:'Responsável', obr:1},
      {k:'respParentesco', l:'Grau de parentesco da criança', c:'Parentesco', obr:1},
      {k:'tel', l:'Telefone de contato', c:'WhatsApp', ajuda:'De preferência com WhatsApp', tipo:'tel', obr:1},
      {k:'email', l:'E-mail do responsável', c:'E-mail', tipo:'email', ajuda:'Opcional. Para o recibo e os avisos.', adm:1},
    ]},
    {t:'Combinados', campos:[
      {k:'imagem', c:'responder sobre imagens e filmagens', tipo:'escolha', l:'Você autoriza o uso de imagens e filmagens, feitas durante as aulas, para divulgações em nossas redes sociais?', ops:[['sim','Sim, autorizo'],['nao','Não']], obr:1},
      {k:'ciente', c:'confirmar a mensalidade', tipo:'aceite', l:'Estou ciente que devo pagar a mensalidade para iniciar as atividades.', op:'Sim!', obr:1},
    ]},
  ], final:'Agradecemos a sua inscrição! Agora é só nos avisar pelo WhatsApp (41) 99848-7892 que passaremos os dados para o pagamento da mensalidade. Até breve! Espaço Anirvana e Prof. {prof}.'},
};
/* o app acrescenta no fim o que a LGPD pede (e a indicação, que dá pontos) */
const CAMPOS_APP = [
  {k:'saudeOk', tipo:'check', padrao:true, l:'Autorizo que as informações de saúde acima sejam vistas só pela professora da atividade, para cuidar da segurança na aula.'},
  {k:'whats', tipo:'check', padrao:true, l:'Quero receber avisos de aula e de pagamento pelo WhatsApp.'},
  {k:'indicou', l:'Alguém indicou o Espaço? (opcional)', c:'Indicação'},
  {k:'priv', c:'aceitar a política de privacidade', tipo:'aceite', obr:1, l:'Política de privacidade · como o Espaço cuida dos seus dados', texto:PRIVACIDADE_TXT, op:'Li e aceito a política de privacidade.'},
];
/* o original de cada formulário (a administração edita por cima, em S.formsAjuste, e pode voltar ao original) */
const FORMS_BASE = JSON.parse(JSON.stringify({forms:FORMULARIOS, priv:PRIVACIDADE_TXT}));
const formDe = atv => Object.values(FORMULARIOS).find(F => F.atvs.includes(atv))?.id || 'yoga';
const tituloForm = (F, atv) => F.nome.replace('{atv}', ATIV[atv] ? ATIV[atv].curto : '');
const camposForm = F => F.passos.flatMap(p => p.campos).filter(c => c.k && !c.fora);
const camposTodos = F => F.passos.flatMap(p => p.campos).filter(c => c.k);
const cpfOk = s => { const d = String(s || '').replace(/\D/g, ''); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false; const dv = n => { let t = 0; for (let i = 0; i < n; i++) t += +d[i] * (n + 1 - i); const r = (t * 10) % 11; return r === 10 ? 0 : r; }; return dv(9) === +d[9] && dv(10) === +d[10]; };
const cpfMascara = s => { const d = String(s || '').replace(/\D/g, '').slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2'); };
const idade = nasc => { if (!nasc) return null; const n = pd(nasc); let i = HOJE.getFullYear() - n.getFullYear(); if (HOJE.getMonth() < n.getMonth() || (HOJE.getMonth() === n.getMonth() && HOJE.getDate() < n.getDate())) i--; return i; };
/* resumo de saúde em uma linha (para planilha e listas) */
function resumoSaude(f){
  const F = FORMULARIOS[f.form] || FORMULARIOS.yoga, r = f.respostas || {};
  const nada = v => !v || /^(n[aã]o|nenhum[a]?|normal|nada|-)\.?$/i.test(String(v).trim());
  return camposForm(F).filter(c => c.saude && !nada(r[c.k])).map(c => `${c.c}: ${r[c.k]}`).join(' · ');
}
