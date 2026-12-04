"""Monta o manual do app do Espaço Anirvana (HTML → PDF pelo Chromium)."""
from pathlib import Path
from PIL import Image
import base64, io, html

AQUI = Path(__file__).parent
IMG = AQUI / 'img'
LOGO = Path('/home/user/anirvana-app/src/logo-site.png')

def img64(nome, largura):
    im = Image.open(IMG / (nome if '.' in nome else nome + '.jpg')).convert('RGB')
    if im.width > largura:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=70, optimize=True, progressive=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

def png64(caminho, largura=None):
    im = Image.open(caminho)
    if largura and im.width > largura:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def cel(*itens):
    """fotos do celular, lado a lado: (nome, legenda)"""
    return '<div class="cels">' + ''.join(f'<figure class="cel"><img src="{img64(n, 520)}"><figcaption>{l}</figcaption></figure>' for n, l in itens) + '</div>'

def pc(nome, legenda, meia=False):
    return f'<figure class="pc{" meia" if meia else ""}"><img src="{img64(nome, 1500 if not meia else 1000)}"><figcaption>{legenda}</figcaption></figure>'

def pcs(*itens):
    return '<div class="pcs">' + ''.join(pc(n, l, True) for n, l in itens) + '</div>'

def passos(*itens):
    return '<ol class="passos">' + ''.join(f'<li>{i}</li>' for i in itens) + '</ol>'

def dica(txt, tipo='dica'):
    return f'<div class="caixa {tipo}"><b>{"Dica" if tipo == "dica" else "Atenção" if tipo == "atencao" else "Bom saber"}</b> {txt}</div>'

LOGO_B64 = png64(LOGO, 360)
QR_INSC = png64(IMG / 'qr-inscricao.png', 420)
QR_APP = png64(IMG / 'qr-app.png', 420)

corpo = f'''
<section class="capa">
  <img class="logo" src="{LOGO_B64}" alt="">
  <div class="eyebrow">Espaço Anirvana · Pontal do Sul</div>
  <h1>Manual do app</h1>
  <p class="sub">Administração, instrutores e alunos.<br>Como entrar, como usar e onde fica cada coisa.</p>
  <div class="qrs">
    <div class="qr"><img src="{QR_APP}"><b>O app</b><span>rottaguide.com/anirvana</span></div>
    <div class="qr"><img src="{QR_INSC}"><b>Inscrição direta</b><span>rottaguide.com/anirvana/#inscricao</span></div>
  </div>
  <p class="versao">Versão de dezembro de 2026</p>
</section>

<section>
  <h2><span>1</span>Visão geral</h2>
  <p class="lead">O app é a escola inteira num lugar só: inscrição, aulas, chamada, mensalidades, repasses, lojinha, eventos, avisos e balanço. Cada pessoa entra uma vez no próprio aparelho e vê só o que é dela.</p>
  <div class="tres">
    <div class="bloco"><h4>Endereços</h4>
      <p><b>App:</b> rottaguide.com/anirvana</p>
      <p><b>Inscrição direta:</b> rottaguide.com/anirvana/#inscricao <span class="muted">(abre o formulário na hora; bom para Instagram, WhatsApp e cartaz)</span></p>
      <p><b>Para treinar sem mexer em nada:</b> rottaguide.com/anirvana-demo <span class="muted">(dados de exemplo)</span></p></div>
    <div class="bloco"><h4>Quem entra e como</h4>
      <p><b>Administração</b> (Dessa, Vitor, Sara): código de acesso pessoal, uma vez em cada aparelho.</p>
      <p><b>Instrutores:</b> PIN de 6 números. A administração vê e manda o PIN em Escola → Equipe.</p>
      <p><b>Alunos:</b> o celular e a data de nascimento da ficha.</p></div>
    <div class="bloco"><h4>Tudo na nuvem</h4>
      <p>O que alguém lança aparece nos outros aparelhos em segundos, sem apertar nada. Celular e computador mostram a mesma coisa.</p>
      <p>Sem internet, o app guarda e sobe sozinho quando a internet volta. O pontinho <b>Salvo</b> no topo mostra que está tudo em dia.</p></div>
  </div>
  <h3>Avisos que saem sozinhos</h3>
  <table class="tab">
    <tr><th>Para quem</th><th>O que chega</th><th>Por onde</th></tr>
    <tr><td>Administração</td><td>Inscrição nova · aluno avisou que pagou</td><td>Celular (e e-mail do Espaço para inscrição)</td></tr>
    <tr><td>Alunos</td><td>Recibo do pagamento · lembrete da aula · mensalidade vencendo · feriado sem aula · troca de professor · evento · avisos escritos pela administração</td><td>Celular e e-mail, conforme as regras de aviso</td></tr>
    <tr><td>Instrutores</td><td>Lembrete das aulas · pedidos de troca</td><td>Celular</td></tr>
  </table>
  <p class="small">Cada pessoa liga os avisos no próprio celular (botão <b>Ligar avisos</b>). WhatsApp não sai sozinho: o app prepara a mensagem e a pessoa toca no botão de WhatsApp.</p>
  <h3>Instalar o app no celular (vira um ícone na tela)</h3>
  <div class="duas">
    <div class="bloco"><h4>Android (Chrome)</h4>{passos('Abra rottaguide.com/anirvana no Chrome.', 'Toque nos três pontinhos ⋮ → <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).', 'Abra pelo ícone novo.')}</div>
    <div class="bloco"><h4>iPhone (Safari)</h4>{passos('Abra rottaguide.com/anirvana no Safari.', 'Toque em <b>Compartilhar</b> (quadrado com setinha) → <b>Adicionar à Tela de Início</b>.', 'Abra pelo ícone novo. No iPhone, os avisos só funcionam assim.')}</div>
  </div>
</section>

<section>
  <h2><span>2</span>Alunos</h2>
  <h3>Como se inscrever</h3>
  <div class="lado">
    <div>{passos('Abra <b>rottaguide.com/anirvana</b> e toque em <b>Quero me inscrever</b> (ou use o link direto / o QR Code ao lado).',
      'Escolha a atividade. No yoga, escolha o plano (1x a 4x, Wellhub ou GoGood) e os horários. Aquarela, violão e yoga particular têm horário combinado com o professor.',
      'Preencha a ficha: dados, saúde e contato de emergência. Para criança, os dados do responsável.',
      'Confira e toque em <b>Enviar inscrição</b>. A administração recebe na hora e confirma pelo WhatsApp.')}
      {dica('No balcão, a administração também pode inscrever a pessoa: Inscrições → Inscrever no balcão.')}</div>
    <div class="qr-lado"><img src="{QR_INSC}"><span>Aponte a câmera para se inscrever</span></div>
  </div>
  {cel(('v-insc-1', 'Escolher a atividade'), ('v-insc-2', 'Dados da ficha'), ('v-insc-3', 'Saúde e cuidados'))}
  <h3>Entrar no app</h3>
  {passos('No quadro <b>Alunos</b>, digite o celular com DDD e toque em <b>Entrar</b>.', 'Digite a <b>data de nascimento</b> da ficha (para criança, a da criança).', 'Pronto: este celular fica conectado.')}
  {cel(('v-porta-aluno', 'Quadro dos alunos'), ('v-aluno-nasc', 'Data de nascimento'), ('a-inicio', 'Minha prática'))}
  <h3>O que o aluno encontra</h3>
  <ul class="lista">
    <li><b>Início:</b> a prática, frequência, eventos e terapias com hora marcada.</li>
    <li><b>Aulas:</b> as próximas aulas (sem as dos feriados; nas férias, as aulas especiais).</li>
    <li><b>Plano:</b> quanto paga e quando vence. <b>Pagar</b> por Pix (copia e cola) ou cartão (com acréscimo). Depois toque em <b>Já paguei, avisar o Espaço</b>: a administração confere e dá baixa.</li>
    <li><b>Histórico:</b> aulas feitas e pagamentos.</li>
  </ul>
  {cel(('a-aulas', 'Próximas aulas'), ('a-plano', 'Plano e pagamento'), ('a-pagar', 'Pagar por Pix'))}
</section>

<section>
  <h2><span>3</span>Instrutores</h2>
  <h3>Entrar com o PIN</h3>
  {passos('No quadro <b>Instrutores</b>, digite o PIN de 6 números e toque em <b>Entrar</b>.', 'Na primeira vez, toque em <b>Ligar avisos</b> para receber o lembrete das aulas.', 'Esqueceu o PIN? A administração gera outro em Escola → Equipe (o antigo para de valer).')}
  {cel(('v-porta-instrutor', 'Entrar com o PIN'), ('i-hoje', 'Hoje: as aulas do dia'), ('i-agenda', 'Agenda da semana'))}
  <h3>Fazer a chamada</h3>
  {passos('Em <b>Hoje</b>, toque em <b>Fazer chamada</b> na aula.', 'Toque em quem veio. Ninguém veio? <b>Ninguém veio · aula vazia</b> (a aula vazia também é paga).',
    'Aluno de outra turma? <b>Veio alguém de outra turma?</b>', 'Visitante ou aula avulsa: na caixinha <b>Aula avulsa ou visitante</b>, ponha nome, WhatsApp, o tipo (avulsa, Wellhub, GoGood) e se pagou (Pix, dinheiro, cartão ou paga depois).',
    'Toque em <b>Salvar chamada</b>. A administração vê na hora.')}
  {cel(('i-chamada', 'Marcar presença'), ('i-chamada-visitante', 'Avulsa ou visitante'), ('i-mes', 'Meu mês: quanto vai receber'))}
  <ul class="lista">
    <li><b>Agenda:</b> as aulas da semana, inclusive as particulares e as de horário combinado (aquarela, violão). Toque numa aula para pedir troca: as colegas da mesma atividade recebem o pedido.</li>
    <li><b>Alunos:</b> a ficha de cada aluno (sem CPF e endereço), quem anda sumido e a frequência.</li>
    <li><b>Meu mês:</b> o repasse aula por aula, com o valor de cada presença.</li>
  </ul>
</section>

<section>
  <h2><span>4</span>Administração</h2>
  <h3>Entrar e a sua conta</h3>
  {passos('No quadro <b>Administração</b>, digite o seu código de acesso (10 letras e números) e toque em <b>Entrar</b>. Uma vez em cada aparelho.',
    'Toque no seu nome no topo: <b>Ligar os avisos neste aparelho</b>, <b>Ver o app como</b> instrutor ou aluno, e <b>Sair deste aparelho</b>.')}
  {dica('O código é pessoal: cada uma usa o seu, para o app saber quem lançou o quê. Se um aparelho for perdido, use "Sair deste aparelho" ou peça um código novo.', 'atencao')}
  {cel(('v-porta-adm', 'Código de acesso'), ('v-card-avisos', 'Ligar os avisos'), ('v-conta', 'A sua conta'))}
  <h3>Início</h3>
  <p>O resumo do dia: inscrições novas, chamadas por fazer, quem avisou que pagou, contas do mês e o saldo. O botão <b>+ Lançar</b> registra entrada ou saída no balanço.</p>
  {pc('d-inicio', 'Início da administração')}
</section>

<section class="cont">
  <h3>Inscrições</h3>
  {passos('As inscrições novas aparecem no botão laranja <b>Inscrições</b> no topo.', 'Toque em <b>Ver ficha</b> e em <b>Confirmar</b>: escolha o plano, os horários e (no particular) a professora. O aluno passa para a lista de alunos.',
    '<b>Copiar o link</b> para mandar no WhatsApp ou no Instagram. <b>Inscrever no balcão</b> para quem está no Espaço.',
    '<b>Trazer do Google Forms:</b> escolha a atividade e envie a planilha (.xlsx ou .csv). O app mostra quantos alunos entraram, quem já estava e o que conferir.')}
  {pcs(('d-inscricoes', 'Inscrições'), ('d-importar', 'Trazer a planilha'))}
  <h3>Alunos: ficha e edição</h3>
  {passos('Escola → <b>Alunos</b> → toque no aluno.', '<b>Editar cadastro:</b> nome, WhatsApp, nascimento (é o login do aluno), e-mail, CPF, responsável, ou "saiu do Espaço".',
    '<b>Editar</b> na atividade: plano, horários, vencimento, forma de pagar, pausou ou parou. <b>Outra atividade</b> acrescenta uma matrícula.',
    '<b>Horário combinado</b> (aquarela, violão, yoga particular): dia, hora e com quem. Aparece na agenda do professor e nas próximas aulas do aluno, não na grade da Escola.',
    '<b>Ajustar valor:</b> desconto em % ou valor próprio, com o motivo. Pagamento errado? Toque nele para corrigir ou apagar.')}
  {pcs(('d-ficha', 'Ficha do aluno'), ('d-editar-aluno', 'Editar cadastro'))}
  {pc('d-combinado', 'Horário combinado (aquarela, violão, particular) e com quem', True)}
</section>

<section class="cont">
  <h3>Mensalidades</h3>
  {passos('<b>Alunos:</b> quem pagou, quem está em atraso e quem avisou que pagou. <b>Receber</b> registra o pagamento (também em pacote de vários meses). <b>Dar baixa</b> confirma o aviso do aluno.',
    '<b>Fechamento:</b> o repasse de cada instrutora no mês.', '<b>Regras:</b> todos os valores ficam aqui, num lugar só.')}
  {pcs(('d-mens-alunos', 'Mensalidades dos alunos'), ('d-receber', 'Receber um pagamento'))}
  <h3>Regras: todos os valores num lugar só</h3>
  <ul class="lista">
    <li><b>Planos de yoga</b> (1x a 4x, avulsa, Wellhub, GoGood) e, no mesmo cartão, a <b>aula vazia do yoga</b> (mês normal e férias).</li>
    <li><b>Yoga particular:</b> valores por mês e a aula avulsa.</li>
    <li><b>Outras atividades:</b> a mensalidade de cada uma (gestantes 1x, 2x, 3x) e a <b>aula avulsa ou experimental</b> de cada atividade.</li>
    <li><b>Pacotes</b> (ex.: 3 meses de yoga), <b>formas de pagamento</b> (chave Pix, link do cartão, acréscimo) e a <b>parte da equipe</b> por atividade.</li>
  </ul>
  {dica('Mudou o valor de uma atividade, quem pagava o valor antigo passa para o novo. Quem tem desconto fica como está.')}
  {pcs(('d-regras', 'Regras: yoga e aula vazia'), ('d-regras-outras', 'Outras atividades e aula avulsa'))}
</section>

<section class="cont">
  <h3>Escola: a grade da semana</h3>
  {passos('Escola → <b>Horários</b>. Toque no <b>lápis</b> de uma aula para mudar dia, hora, casa, quem dá ou o nome. <b>Tirar da grade</b> fica no mesmo lugar.',
    '<b>Novo horário</b> cria uma aula na grade.', '<b>Casas:</b> renomear uma casa muda todas as aulas dela. Dar a uma casa o nome de outra junta as duas.')}
  {pc('d-grade', 'Grade da semana com o lápis em cada aula')}
  {pcs(('d-lapis', 'Lápis: editar a aula'), ('d-casas', 'Casas do Espaço'))}
</section>

<section class="cont">
  <h3>Aulas especiais e férias</h3>
  {passos('Escola → Horários → <b>Período especial</b>: nome (ex.: Férias de verão), as datas e se as aulas normais <b>param todas</b>, <b>param algumas</b> ou <b>continuam</b>.',
    'Dentro do período, <b>Aula especial</b>: "toda semana no período" (ex.: toda terça 8h) ou "só num dia".',
    'Ou <b>Trazer da Agenda do Google</b>: na Agenda (no computador), engrenagem → Configurações → Importar e exportar → Exportar; no app, escolha o .zip. Aparecem só as aulas com horário nessas datas: marque e traga.',
    'Alunos e instrutores veem, em cada dia, o que vale. Aula de férias não bloqueia a grade normal.')}
  {pcs(('d-periodos', 'O período e as aulas especiais'), ('d-periodo', 'Criar o período'))}
  {pcs(('d-especial', 'Aula especial'), ('d-agenda-google', 'Trazer da Agenda do Google'))}
  <h3>Feriados e dias sem aula</h3>
  <p>Os feriados nacionais já vêm marcados: a aula sai da agenda sozinha e os alunos recebem o aviso. Feriado da cidade, recesso ou um dia fechado: <b>Dia sem aula</b>. Num feriado em que vai ter aula, toque em <b>Tem aula</b>.</p>
  {pc('d-feriados', 'Feriados e dias sem aula', True)}
</section>

<section class="cont">
  <h3>Equipe, PINs e atividades</h3>
  {passos('Escola → <b>Equipe</b>: cadastrar, editar ou tirar instrutores. O <b>PIN</b> de cada um aparece aqui, com o botão para mandar no WhatsApp e o <b>Gerar novo</b> (o antigo para de valer).',
    '<b>Atividades</b> (Cursos): criar e editar atividades (nome, ficha, cor, quem vê os alunos, horário combinado). Os valores ficam em Regras.')}
  {pcs(('d-equipe', 'Equipe e PINs'), ('d-atividades', 'Atividades'))}
  <h3>Balanço</h3>
  {passos('Mensalidades e lojinha entram sozinhas. O resto: <b>+ Lançar</b> (entrada ou saída, categoria, data).',
    'Lançou errado? Toque no lançamento para corrigir ou apagar. <b>Categorias</b>: criar, renomear ou tirar.',
    '<b>Contas do mês</b> (no Início): o lápis muda nome, valor, dia e categoria; <b>Paguei</b> lança no balanço; <b>Nova conta</b> acrescenta.')}
  {pcs(('d-balanco', 'Balanço do mês'), ('d-lancar', 'Lançar entrada ou saída'))}
</section>

<section class="cont">
  <h3>Lojinha</h3>
  <p><b>Vender:</b> escolha os produtos, a forma de pagamento (Pix, dinheiro, cartão, fiado ou descontar da equipe) e registre. O repasse de cada fornecedor e o "a receber" se calculam sozinhos. <b>Produtos</b> e <b>Fornecedores</b> se cadastram e editam ali mesmo.</p>
  {pc('d-lojinha', 'Lojinha: vender', True)}
  <h3>Divulgar e avisos</h3>
  {passos('<b>Escrever aviso:</b> para todos, por atividade, quem anda sumido ou a equipe; agora ou agendado; por celular, e-mail ou WhatsApp.',
    '<b>Eventos:</b> criar, divulgar, ver quem se inscreveu.',
    '<b>Avisos automáticos:</b> ligar e desligar cada aviso, escolher o canal, o texto e quando sai. Embaixo, <b>O que o app mandou</b> mostra o que saiu, para quem e se chegou.')}
  {pcs(('d-divulgar', 'Escrever aviso'), ('d-avisos-auto', 'Avisos automáticos'))}
</section>

<section>
  <h2><span>5</span>Perguntas rápidas</h2>
  <dl class="faq">
    <dt>O aluno não consegue entrar.</dt><dd>Confira na ficha dele (Editar cadastro) o celular e a data de nascimento: são o login. Para criança, vale a data da criança e o celular do responsável.</dd>
    <dt>A instrutora esqueceu o PIN.</dt><dd>Escola → Equipe → <b>Gerar novo</b> no PIN dela, e mande no WhatsApp. O antigo para de valer na hora.</dd>
    <dt>Troquei de celular ou perdi o aparelho.</dt><dd>Entre de novo no aparelho novo com o seu código. No antigo (se ainda tiver), toque no seu nome → Sair deste aparelho. Se perdeu, peça um código novo à Ti Artes.</dd>
    <dt>Os dados sumiram?</dt><dd>Não somem: ficam na nuvem, com cópia diária. Entre de novo e eles voltam.</dd>
    <dt>Os avisos não chegam no celular.</dt><dd>Toque em Ligar avisos e permita. No iPhone, só com o app instalado na tela de início. Para conferir: Divulgar → Avisos automáticos → O que o app mandou.</dd>
    <dt>Onde mudo um valor?</dt><dd>Sempre em Mensalidades → Regras. Desconto de um aluno só: Ajustar valor, na ficha dele.</dd>
    <dt>Férias ou semana diferente?</dt><dd>Escola → Horários → Período especial.</dd>
    <dt>Quero treinar sem mexer nos dados de verdade.</dt><dd>Use rottaguide.com/anirvana-demo (dados de exemplo, nada vai para o banco).</dd>
  </dl>
  <div class="suporte"><b>Ajuda:</b> Ti Artes (Eugênio). Espaço Anirvana · Rua Erva Cidreira, 48 · Pontal do Sul · WhatsApp (41) 99848-7892 · espacoanirvana@gmail.com</div>
  <p class="tiny muted">As fotos dos painéis usam dados de exemplo: nomes e valores não são de alunos reais.</p>
</section>
'''

CSS = '''
@page { size: A4; margin: 14mm 14mm 16mm; }
* { box-sizing: border-box; }
body { font-family: Figtree, 'Segoe UI', Arial, sans-serif; color: #2C2B2B; font-size: 10.5pt; line-height: 1.45; margin: 0; }
h1, h2, h3, h4 { font-family: Montserrat, Figtree, sans-serif; letter-spacing: -.01em; margin: 0; }
section { page-break-before: always; }
section.cont { page-break-before: auto; }
section.capa { page-break-before: auto; height: 265mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  background: radial-gradient(circle at 50% 30%, #FCE9C6 0, #F5E3B8 45%, #F2D7A3 100%); border-radius: 18px; padding: 20mm 14mm; }
.capa .logo { width: 120px; margin-bottom: 10mm; }
.capa h1 { font-size: 40pt; color: #B4531B; line-height: 1.05; margin: 3mm 0 4mm; }
.capa .sub { font-size: 13pt; color: #5C5249; margin: 0 0 12mm; }
.eyebrow { font-size: 9pt; letter-spacing: .14em; text-transform: uppercase; color: #B4531B; font-weight: 700; }
.qrs { display: flex; gap: 14mm; justify-content: center; }
.qr { display: flex; flex-direction: column; align-items: center; gap: 2mm; background: #fff; border-radius: 14px; padding: 6mm; box-shadow: 0 6px 18px rgba(120, 70, 20, .12); }
.qr img { width: 42mm; height: 42mm; }
.qr b { font-family: Montserrat, sans-serif; font-size: 11pt; }
.qr span { font-size: 8.5pt; color: #6B6058; }
.versao { margin-top: 12mm; font-size: 9pt; color: #6B6058; }
h2 { font-size: 22pt; color: #1F6F5C; margin: 0 0 5mm; display: flex; align-items: center; gap: 4mm; }
h2 span { display: inline-grid; place-items: center; width: 11mm; height: 11mm; border-radius: 50%; background: #F08A2C; color: #fff; font-size: 14pt; }
h3 { font-size: 14pt; color: #B4531B; margin: 6mm 0 2.5mm; break-after: avoid; }
h4 { font-size: 11pt; margin-bottom: 1.5mm; }
p { margin: 0 0 2.5mm; }
.lead { font-size: 12pt; color: #4A4139; }
.small { font-size: 9.5pt; } .tiny { font-size: 8.5pt; } .muted { color: #7A6F66; }
.tres { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4mm; margin: 4mm 0; }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.bloco { background: #FFF8EA; border: 1px solid #EAD9B8; border-radius: 12px; padding: 4mm; font-size: 9.6pt; break-inside: avoid; }
.bloco p { margin-bottom: 2mm; }
.tab { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin: 2mm 0 3mm; }
.tab th { text-align: left; background: #1F6F5C; color: #fff; padding: 2mm 3mm; font-weight: 700; }
.tab td { padding: 2mm 3mm; border-bottom: 1px solid #EAD9B8; vertical-align: top; }
.passos { margin: 0 0 3mm; padding-left: 6mm; } .passos li { margin-bottom: 1.6mm; }
.lista { margin: 0 0 3mm; padding-left: 5mm; } .lista li { margin-bottom: 1.4mm; }
.caixa { border-radius: 10px; padding: 3mm 4mm; margin: 2mm 0 4mm; font-size: 9.6pt; break-inside: avoid; }
.caixa.dica { background: #E6F2EC; border-left: 4px solid #1F6F5C; }
.caixa.atencao { background: #FDEBD8; border-left: 4px solid #F08A2C; }
.caixa b { margin-right: 1.5mm; }
.cels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; margin: 3mm 0 4mm; break-inside: avoid; }
.cel { margin: 0; text-align: center; }
.cel img { width: 100%; border-radius: 14px; border: 1px solid #E3D2B0; box-shadow: 0 4px 12px rgba(80, 50, 20, .12); max-height: 92mm; object-fit: cover; object-position: top; }
figcaption { font-size: 8.8pt; color: #6B6058; margin-top: 1.5mm; }
.pc { margin: 2mm 0 5mm; break-inside: avoid; text-align: center; }
.pc img { width: 100%; border-radius: 10px; border: 1px solid #E3D2B0; box-shadow: 0 4px 12px rgba(80, 50, 20, .1); }
.pc.meia { margin: 0; }
.pcs { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin: 2mm 0 5mm; break-inside: avoid; }
.pc.meia:only-child, body > section > .pc.meia { max-width: 60%; margin: 2mm auto 5mm; }
.lado { display: grid; grid-template-columns: 1fr 46mm; gap: 6mm; align-items: start; }
.qr-lado { text-align: center; background: #fff; border: 1px solid #EAD9B8; border-radius: 12px; padding: 4mm; }
.qr-lado img { width: 36mm; } .qr-lado span { display: block; font-size: 8.5pt; color: #6B6058; margin-top: 1mm; }
.faq dt { font-family: Montserrat, sans-serif; font-weight: 700; margin-top: 3.5mm; color: #1F6F5C; }
.faq dd { margin: 1mm 0 0; }
.suporte { margin-top: 8mm; background: #FFF8EA; border: 1px solid #EAD9B8; border-radius: 12px; padding: 4mm; font-size: 9.8pt; }
'''

doc = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Manual do app · Espaço Anirvana</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap">
<style>{CSS}</style></head><body>{corpo}</body></html>'''
(AQUI / 'manual.html').write_text(doc)
print('html', round(len(doc) / 1e6, 1), 'MB')
