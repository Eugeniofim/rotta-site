// Testa as novidades: porta, inscrição, ficha, eventos, avisos, pontos, sino e logo.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const APP = 'file:///home/user/anirvana-app/dist/anirvana-demo/index.html';
const OUT = path.join(__dirname, 'shots-novo'); fs.rmSync(OUT, {recursive:true, force:true}); fs.mkdirSync(OUT);
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:1, acceptDownloads:true});
  const page = await ctx.newPage();
  const entraP = async (v, who, ms) => { await page.evaluate(([v, who]) => { fecharFolha(); ACT.entrar({v, who}); }, [v, who]); await page.waitForTimeout(ms || 300); };
  const erros = []; page.on('pageerror', e => erros.push(e.message)); page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  const ok = globalThis.OK = [], falhas = [];
  const conf = (cond, txt) => (cond ? ok : falhas).push(txt);
  const shot = n => page.screenshot({path:path.join(OUT, n + '.png')});
  const clica = async (sel, ms = 450) => { await page.locator(sel).first().click(); await espera(ms); };
  const overflow = async (n) => { const w = await page.evaluate(() => document.documentElement.scrollWidth); conf(w <= 390, `${n}: sem rolagem lateral (${w}px)`); };

  await page.goto(APP); await page.evaluate(() => localStorage.clear()); await page.reload(); await espera(700);
  /* os pontos estão desligados por padrão (pedido da Dessa); aqui testamos quando a administração liga */
  await page.evaluate(() => { S.config.pontos = true; salvar(); render(); }); await espera(200);
  await shot('01-porta');
  const ordem = await page.$$eval('.dcard h3', hs => hs.map(h => h.textContent));
  conf(ordem.join(',') === 'Alunos,Instrutores,Administração', 'porta: ordem ' + ordem.join(' > '));
  await overflow('porta');

  // inscrição: formulário do yoga (réplica do Google Forms)
  const fill = async (k, v) => { await page.fill('#f_' + k, v); await espera(40); };
  const segue = async (ms = 600) => clica('[data-act=inscPasso][data-v="1"]', ms);
  await clica('[data-act=inscricao]', 600); await shot('02-insc-atividade');
  await segue(300); conf(await page.locator('#toast').innerText().then(t => t.includes('Falta')), 'inscrição: pede a atividade');
  conf(await page.locator('.atv-card').count() >= 7, 'inscrição: atividades em cartões (yoga e meditação, arte e música)');
  await clica('.atv-card[data-v=yoga]', 600);
  conf(await page.locator('.opt[data-grp=iPlano]').count() === 6 && !(await page.locator('.opt.on[data-grp=iPlano]').count()), 'inscrição: yoga mostra planos (1x a 4x, Wellhub e GoGood), nenhum marcado');
  await clica('.opt[data-grp=iPlano][data-v="2x"]', 200); await clica('.opt[data-grp=iTur]'); await page.locator('#iExpm').check(); await shot('03-insc-yoga');
  await segue(); conf((await page.locator('#sheet .sheet-h h2').innerText()).includes('Aulas de Yoga'), 'inscrição: abre o formulário "Aulas de Yoga"');
  await fill('nome', 'Joana Teste da Silva'); await fill('nasc', '2012-05-10'); await page.dispatchEvent('#f_nasc', 'input'); await espera(200);
  conf(await page.locator('#f_respNome').isVisible(), 'inscrição: menor de idade pede responsável');
  await fill('tel', '(41) 99999-1234'); await fill('cpf', '123.456.789-00'); await fill('respNome', 'Marta da Silva'); await fill('respTel', '(41) 98888-1111');
  await segue(300); conf(await page.locator('#toast').innerText().then(t => t.includes('CPF válido')), 'inscrição: confere o CPF');
  await fill('cpf', '52998224725'); await page.dispatchEvent('#f_cpf', 'input'); await espera(100);
  conf((await page.inputValue('#f_cpf')) === '529.982.247-25', 'inscrição: CPF ganha pontos e traço');
  await shot('04-insc-voce'); await segue();
  conf(await page.locator('#f_intestino').count() === 1 && await page.locator('#f_labirintite').count() === 1, 'inscrição: perguntas de saúde do formulário (intestino, labirintite...)');
  for (const [k, v] of [['motivo','Ansiedade'],['praticou','Nunca'],['coluna','Sim, lombar'],['dores','Não'],['intestino','Todos os dias'],['labirintite','Não'],['saudeGeral','Boa'],['maisInfo','Escoliose leve'],['emergNome','Marta (mãe)'],['emergTel','(41) 98888-1111']]) await fill(k, v);
  await segue(300); conf(await page.locator('#toast').innerText().then(t => t.includes('ressão')), 'inscrição: pressão arterial é obrigatória');
  await clica('.opt[data-grp=f_pressao][data-v=Alta]', 200); await shot('05-insc-saude'); await segue();
  await clica('[data-act=inscEnviar]', 300); conf(await page.locator('#f_termos').count() === 1, 'inscrição: exige os termos de responsabilidade');
  await page.locator('#f_termos').check(); await clica('.opt[data-grp=f_imagem][data-v=sim]', 200); await page.locator('#f_priv').check(); await fill('indicou', 'Luana Ferraz');
  await shot('06-insc-combinados');
  await clica('[data-act=inscEnviar]', 1500); await shot('07-insc-ok');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Inscrição enviada')), 'inscrição: enviada');
  await clica('#sheet [data-act=fechar]');
  // formulário de criança (aquarela)
  await clica('[data-act=inscricao]', 600); await clica('.atv-card[data-v=aquarela]', 500); await segue();
  conf((await page.locator('#sheet .sheet-h h2').innerText()).includes('Aulas de Aquarela'), 'inscrição: abre "Aulas de Aquarela"');
  await fill('nome', 'Lia Prates'); await fill('nasc', '2018-03-02'); await fill('endereco', 'Rua das Gaivotas, 40'); await fill('tel', '(41) 99222-3333'); await fill('saude', 'Alergia a corante'); await clica('.opt[data-grp=f_restricao][data-v=Vegetariano]', 200);
  await shot('08a-insc-crianca'); await segue();
  await fill('respNome', 'Joana Prates'); await fill('respParentesco', 'Mãe'); await fill('respTel', '(41) 99222-3333'); await segue();
  await clica('.opt[data-grp=f_imagem][data-v=nao]', 200); await page.locator('#f_ciente').check(); await page.locator('#f_priv').check();
  await clica('[data-act=inscEnviar]', 1500); await shot('08b-insc-crianca-ok');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('combinamos o horário com o professor')), 'inscrição de aquarela (menor): mensagem final');
  await clica('#sheet [data-act=fechar]');

  // administração: inscrições, ficha, confirmar
  await entraP('admin','dessa',900); await shot('08-admin-inicio');
  const nInsc = await page.locator('#root [data-act=confirmarInscricao]').count(); conf(nInsc === 5, `admin: ${nInsc} inscrições novas (esperado 5)`);
  { const n = await page.locator('.sino .dot').innerText(), it = await page.evaluate(() => caixaDe().map(i => i.t)), base = it.filter(t => /^Nova inscrição|avisou que pagou/.test(t)).length, ev = it.filter(t => /^Evento: |^Enviado: |^WhatsApp de hoje|^Backup de |quer uma aula|quer saber|pediu /.test(t)).length;
    conf(base === 6 && +n === it.length && it.length === base + ev, `admin: sino com ${n} (5 inscrições + 1 pagamento para confirmar + ${ev} eventos/avisos/WhatsApp/backup, v32)`); }
  await overflow('admin início');
  const btns = page.locator('#root [data-act=verInscricao]'); await btns.nth(3).click(); await espera(700); await shot('09-ficha-inscricao');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Escoliose') && t.includes('Alta') && t.includes('529.982.247-25') && t.includes('Marta')), 'admin: ficha mostra saúde, CPF e responsável');
  await clica('#sheet [data-act=confirmarInscricao]', 900);
  const n2 = await page.locator('#root [data-act=confirmarInscricao]').count(); conf(n2 === 4, 'admin: confirmou (sobram 4)');
  const pts = await page.evaluate(() => (S.pontosAcoes.a01 || {}).indicar); conf(!!pts, 'indicação: Luana ganhou os pontos');
  await page.locator('#root [data-act=verInscricao]').nth(3).click(); await espera(700);
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Alergia a corante') && t.includes('Vegetariano') && t.includes('Mãe')), 'admin: ficha de criança com alergia, restrição e responsável');
  await clica('#sheet [data-act=fechar]');
  await clica('[data-act=sino]', 600); await shot('10-sino-admin'); await clica('#sheet [data-act=fechar]');

  // divulgar: eventos
  await clica('.bnav [data-v=divulgar]', 800); await shot('11-divulgar'); await overflow('divulgar');
  const rotulos = await page.$$eval('.bnav button span:not(.dot)', s => s.map(x => [x.textContent, x.scrollWidth <= x.parentElement.clientWidth + 1]));
  conf(rotulos.every(r => r[1]), 'barra de baixo: rótulos cabem ' + rotulos.map(r => r[0]).join('/'));
  await clica('[data-act=divVis][data-v=eventos]', 600); await clica('[data-act=novoEvento]', 700); await shot('12-novo-evento');
  await page.fill('#eNome', 'Roda de mantras na lua cheia');
  await clica('#fEvento button[type=submit]', 900); await shot('13-divulgar-sheet');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Divulgar Roda de mantras')), 'evento: salvou e abriu divulgação');
  await clica('#sheet [data-act=divCanal][data-v=email]', 600);
  await clica('#sheet [data-act=divAlvo][data-v=yoga]', 600);
  const txtBtn = await page.locator('[data-act=enviarDivulgacao]').innerText(); conf(/Enviar para \d+/.test(txtBtn), 'divulgação: ' + txtBtn);
  await page.fill('#dMsg', 'Lua cheia no Espaço: mantras, respiração e chá. Vagas no app!'); await page.dispatchEvent('#dMsg', 'input'); await espera(200);
  conf((await page.locator('#dPrev').innerText()).startsWith('Lua cheia'), 'divulgação: prévia acompanha o texto');
  await clica('[data-act=enviarDivulgacao]', 900); await shot('14-push-enviado'); await espera(1200);
  conf(await page.evaluate(() => /O WhatsApp não sai sozinho/.test($('#sheet').innerText)), 'v32: divulgação com WhatsApp abre a lista de um toque');
  await page.evaluate(() => fecharFolha()); await espera(200);
  conf(await page.evaluate(() => S.eventos.find(e => e.nome.startsWith('Roda')).divulgado === HOJE_ISO), 'divulgação: evento marcado como divulgado');
  await clica('[data-act=arteEvento]', 2500); await shot('15-arte-story');
  const px = await page.evaluate(() => { const c = document.querySelector('#arteCv'); const d = c.getContext('2d').getImageData(540, 1200, 1, 1).data; return [c.width, c.height, d[0], d[1], d[2]]; });
  conf(px[0] === 1080 && px[1] === 1920 && px[2] > 200, 'arte: story 1080×1920 desenhado ' + px.join(','));
  const [dl] = await Promise.all([page.waitForEvent('download', {timeout:5000}).catch(() => null), clica('[data-act=baixarArte]', 800)]);
  conf(dl && dl.suggestedFilename().endsWith('.png'), 'arte: baixa PNG ' + (dl ? dl.suggestedFilename() : 'nenhum'));
  if (dl) await dl.saveAs(path.join(OUT, 'arte-story.png'));
  await clica('#sheet [data-act=arteFmt][data-v=post]', 2200); await shot('16-arte-post');
  const [dl2] = await Promise.all([page.waitForEvent('download', {timeout:5000}).catch(() => null), clica('[data-act=baixarArte]', 800)]);
  if (dl2) await dl2.saveAs(path.join(OUT, 'arte-post.png'));
  await clica('#sheet [data-act=fechar]');
  await clica('[data-act=divVis][data-v=avisos]', 700); await shot('17-avisos'); await overflow('avisos');
  await clica('[data-act=previaAviso][data-v=vence]', 700); await shot('18-previa-aviso');
  await clica('[data-act=testeAviso]', 900); await shot('19-teste-push');
  await clica('[data-act=divVis][data-v=pontos]', 700); await shot('20-pontos-admin'); await overflow('pontos');
  await clica('[data-act=entregarTroca]', 600); conf(await page.evaluate(() => S.trocas.find(t => t.id === 'tr1').estado === 'entregue'), 'pontos: entregou presente');
  // escola: código de acesso na equipe
  await clica('.bnav [data-v=escola]', 600); await clica('[data-act=escolaVis][data-v=equipe]', 600);
  await clica('[data-act=verCodigo][data-v=sara]', 400);
  conf(await page.locator('.pill', {hasText:'PIN'}).filter({hasText: await page.evaluate(() => S.codigos.sara.c.slice(0,3))}).count() === 1, 'equipe: administração vê o PIN da Sara');
  const antigo = await page.evaluate(() => S.codigos.sara.c);
  await clica('[data-act=novoCodigo][data-v=sara]', 600); await shot('20b-codigo-novo');
  conf(await page.evaluate(a => S.codigos.sara.c !== a && S.codigos.sara.v === 2, antigo), 'equipe: gerar novo troca o código da Sara');
  await clica('#sheet [data-act=fechar]', 300); await clica('[data-act=escolaVis][data-v=alunos]', 600);
  // escola: ficha do aluno no admin
  await clica('.bnav [data-v=escola]', 700); await clica('[data-act=verAluno][data-v=a13]', 800); await shot('21-ficha-admin-a13');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Labirintite') && t.includes('Não autorizou')), 'ficha: admin vê saúde sem autorização marcada');
  await clica('#sheet [data-act=fechar]');
  // logo volta para a entrada
  await clica('.topbar [data-act=logo]', 700); conf(await page.locator('.door').count() === 1, 'logo: volta para a tela inicial');

  // instrutora: ficha
  await entraP('instrutor','kamala',700); await shot('22a-codigo');
  conf(await page.locator('#codigoIn').isVisible() && await page.locator('.app').count() === 0, 'instrutora: pede o código pessoal antes de entrar');
  await page.fill('#codigoIn', '000000'); await clica('[data-act=conferirCodigo]', 500);
  conf((await page.locator('#codigoMsg').innerText()).includes('Restam 4'), 'código errado: avisa quantas tentativas restam');
  await page.fill('#codigoIn', await page.evaluate(() => S.codigos.kamala.c)); await clica('[data-act=conferirCodigo]', 900);
  conf(await page.locator('.app').count() === 1, 'código certo: entra no painel da Kamala');
  await clica('.topbar [data-act=logo]', 500); await entraP('instrutor','kamala',800);
  conf(await page.locator('.app').count() === 1, 'neste celular ela não precisa digitar de novo');
  await page.evaluate(() => { location.hash = '#instrutor-hoje'; UI.who.instrutor = 'sara'; lerHash(); render(); }); await espera(600);
  conf(await page.locator('#codigoIn').isVisible(), 'link direto para o painel de outra instrutora também pede código');
  await clica('#sheet [data-act=fechar]', 300); await entraP('instrutor','kamala',800);
  await clica('[data-act=sino]', 600); await shot('22-sino-kamala'); await clica('#sheet [data-act=fechar]');
  await clica('.bnav [data-v=alunos]', 800);
  await page.evaluate(() => ACT.verAlunoI({v:'a13'})); await espera(700); await shot('23-ficha-instr-a13');
  conf(await page.locator('#sheet').innerText().then(t => !t.includes('Labirintite') && t.includes('não autorizou')), 'ficha: instrutora não vê saúde sem autorização');
  await clica('#sheet [data-act=fechar]');
  await page.evaluate(() => ACT.verAlunoI({v:'a05'})); await espera(700); await shot('24-ficha-instr-a05');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('hérnia')), 'ficha: instrutora vê saúde autorizada');
  await clica('#sheet [data-act=fechar]');

  // aluna
  await clica('.topbar [data-act=logo]', 700);
  await entraP('aluno','a01',900); await shot('25-aluna-inicio'); await overflow('aluna');
  const chips = await page.$$eval('[data-act=alunoAtv]', c => c.map(x => x.dataset.v)); conf(!chips.includes('formacao'), 'aluna: sem menu Formação');
  await page.locator('.card.pontos').scrollIntoViewIfNeeded(); await espera(500); await shot('26-aluna-pontos');
  const antes = await page.evaluate(() => pontosAluno(S,'a01').total);
  await clica('[data-act=instalarApp]', 600); await shot('27-instalar'); await clica('[data-act=instalouDemo]', 600);
  await clica('[data-act=ativarAvisos]', 900); await shot('28-avisos-ligados');
  const depois = await page.evaluate(() => pontosAluno(S,'a01').total); conf(depois - antes === 70, `pontos: +${depois - antes} (instalar + avisos)`);
  await clica('[data-act=trocarPontos]', 600); await shot('29-trocar'); await clica('#sheet [data-act=fechar]');
  await clica('[data-act=sino]', 600); await shot('30-sino-aluna');
  conf(await page.locator('#sheet').innerText().then(t => t.includes('Roda de mantras')), 'aluna: aviso do evento novo no sino');
  await clica('#sheet [data-act=irAviso][data-v=eventos]', 900); await shot('31-aluna-eventos');
  await clica('[data-act=queroIr]', 600); await clica('[data-act=reservaEv][data-x="1"]', 700);
  conf(await page.evaluate(() => S.eventos.some(e => inscritosEv(e).some(i => i.a === 'a01' && i.aviso && !i.pago))), 'aluna: inscrita no evento, pagamento aguarda a administração');
  await shot('32-aluna-evento-ok');
  // a ficha da própria aluna
  await page.evaluate(() => { const a = alunoPor(S,'a12'); });
  await clica('.topbar [data-act=logo]', 600); await entraP('aluno','a12',900);
  await page.locator('[data-act=verMinhaFicha]').scrollIntoViewIfNeeded(); await clica('[data-act=verMinhaFicha]', 700); await shot('33-minha-ficha');
  for (const [k, v] of [['motivo','Dor nas costas'],['praticou','Já pratiquei'],['coluna','Sim, lombar'],['dores','Não'],['intestino','Todos os dias'],['labirintite','Não'],['saudeGeral','Boa'],['maisInfo','Não'],['emergNome','Rui (marido)'],['emergTel','(41) 9 9999-0000']]) await page.fill('#f_' + k, v);
  await clica('.opt[data-grp=f_pressao][data-v=Normal]', 200);
  await clica('[data-act=salvarMinhaFicha]', 700); conf(await page.evaluate(() => !!S.pontosAcoes.a12?.ficha && alunoPor(S,'a12').ficha.completa), 'ficha própria: salva e dá pontos');

  // Google Forms CSV
  await clica('.topbar [data-act=logo]', 600); await entraP('admin','saraadm',900);
  const cab = ['Carimbo de data/hora','Nome Completo','Data de nascimento','Telefone (Whatsapp de preferência)','CPF:','Qual o motivo principal de sua procura pelo Yoga?','Já praticou ou pratica Yoga?','Como está sua pressão arterial?','Você sente dores na coluna? Se sim, em que região?','Você sente dores...? Se sim, descreva brevemente.','Como está o funcionamento do seu intestino? (funciona todos os dias, mais de uma vez ao dia ou quantas vezes na semana)','Tem labirintite, tonturas ou algo do gênero?','Como você considera sua saúde física e mental?','Mais alguma informação importante (uso de medicação, tratamento de saúde, cirurgias realizadas)?','Nome e grau de parentesco','Telefone','Declaro estar ciente e concordar com os termos de responsabilidade que me foram enviados.','AUTORIZO SEM QUALQUER ÔNUS ECONÔMICO/FINANCEIRO extra ao Espaço Anirvana, utilizar a imagem...'];
  const lin = (...v) => v.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',');
  const csv = [lin(...cab), lin('29/10/2026 09:12:00','Rita Moura','03/02/1988','(41) 99111-2222','135.792.468-28','Ansiedade','Nunca','Alta','Sim, lombar','Não','Todos os dias','Não','Boa','Remédio para pressão','Jorge (marido)','(41) 99111-0000','Sim, declaro estar ciente e concordo com os termos.','Sim, autorizo.'),
               lin('29/10/2026 09:40:00','Caio Lima, Jr.','15/07/1990','(41) 99333-4444','321.654.987-91','Flexibilidade','Sim, 2 anos','Baixa, Normal','Não','Joelho','Dia sim, dia não','Sim, às vezes','Regular','Não','Ana (mãe)','(41) 99333-0000','Sim, declaro estar ciente e concordo com os termos.','Não, não autorizo.')].join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'forms.csv'), csv);
  await clica('#root [data-act=importarForms]', 600); await shot('34a-importar'); await clica('.opt[data-grp=impAtv][data-v=yoga]', 200);
  await page.setInputFiles('#csvForms', path.join(OUT, 'forms.csv')); await espera(900); await shot('34-csv');
  conf(await page.locator('#sheet [data-act=fecharImport]').count() === 1, 'importar: mostra o relatório do que entrou'); await clica('#sheet [data-act=fecharImport]', 500);
  conf(await page.evaluate(() => { const fs_ = S.inscricoes.filter(i => i.origem === 'forms'), c = fs_.find(i => i.dados.nome === 'Caio Lima, Jr.'); return fs_.length === 2 && c && c.dados.pressao === 'Baixa,Normal' && c.dados.labirintite === 'Sim, às vezes' && c.dados.emergTel === '(41) 99333-0000' && c.dados.imagem === 'nao' && c.dados.termos === true && c.dados.cpf === '321.654.987-91'; }), 'Google Forms: importou as respostas do yoga pergunta por pergunta (com vírgula no nome)');


  // pagamento: aluno só avisa, administração dá baixa
  await clica('.topbar [data-act=logo]', 600); await entraP('aluno','a12',900);
  await clica('.bnav [data-v=plano]', 800); await clica('#root [data-act=pagar]', 700); await shot('37-aluno-pagar');
  const antesPg = await page.evaluate(() => S.pagamentos.length);
  await clica('#sheet [data-act=confirmarPag]', 800); await shot('38-aluno-avisou');
  conf(await page.locator('#sheet a[href*="wa.me"]').count() === 1, 'pagamento: oferece mandar o comprovante no WhatsApp');
  await clica('#sheet button[data-act=fechar]', 500);
  conf(await page.evaluate(n => S.pagamentos.length === n && S.avisosPag.some(x => x.a === 'a12' && x.estado === 'aguardando'), antesPg), 'pagamento: aluno avisa, não dá baixa');
  conf(await page.locator('#root .pill').filter({hasText:'Em análise'}).count() > 0, 'pagamento: aluno vê "em análise"');
  await clica('.topbar [data-act=logo]', 600); await entraP('admin','dessa',900);
  await page.locator('.alert', {hasText:'pagamentos para confirmar'}).first().click(); await espera(900); await shot('39-admin-confirmar');
  conf(await page.locator('#root [data-act=darBaixa]').count() === 2, 'pagamento: 2 para confirmar na lista');
  await clica('#root [data-act=darBaixa]', 800);
  conf(await page.evaluate(() => S.pagamentos.some(p => p.baixaPor === 'Andressa')), 'pagamento: baixa registrada com quem deu');
  await clica('#root [data-act=recusarAviso]', 800);
  conf(await page.evaluate(() => S.avisosPag.filter(x => x.estado === 'aguardando').length === 0), 'pagamento: "não caiu" tira da fila');

  // backup em Excel
  await clica('[data-act=mensVis][data-v=regras]', 800); await page.locator('[data-act=baixarBackup]').scrollIntoViewIfNeeded(); await espera(300); await shot('40-backup-card');
  const [bk] = await Promise.all([page.waitForEvent('download', {timeout:15000}).catch(() => null), clica('[data-act=baixarBackup]', 1500)]);
  conf(bk && bk.suggestedFilename() === 'Anirvana-backup-2026-10.xlsx', 'backup: baixa ' + (bk ? bk.suggestedFilename() : 'nada'));
  if (bk) await bk.saveAs(path.join(OUT, 'Anirvana-backup-2026-10.xlsx'));

  // desktop
  await page.setViewportSize({width:1280, height:860}); await clica('[data-act=tab][data-v=divulgar]', 900); await shot('35-desktop-divulgar');
  await clica('.rail [data-act=logo]', 700); conf(await page.locator('.door').count() === 1, 'logo do menu lateral: volta para a entrada'); await shot('36-desktop-porta');

  console.log('OK:', ok.length); ok.forEach(t => console.log('  ✓', t));
  console.log('FALHAS:', falhas.length); falhas.forEach(t => console.log('  ✗', t));
  console.log('ERROS JS:', erros.length ? erros.join('\n') : 'nenhum');
  await b.close();
})().catch(e => { console.error('QUEBROU:', e.message.slice(0, 400), '| último ok:', (globalThis.OK || []).slice(-2)); process.exit(1); });
