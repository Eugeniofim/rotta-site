// Carteiro v32 (dados FICTÍCIOS): pedido do aluno avisa a administração; "Enviar teste para mim" chega na administração;
// push sem aparelho vira e-mail (menos lembrete de aula e "Vou"), e a administração pode desligar
import { planejar, emailReserva } from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/regras.ts';
import base from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts';
const ok = [], falhas = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const L = (c, i, d, t = '2026-12-15T13:20:00Z') => ({c, i, d, t});
const itensBase = (cfg = {pontos:false}) => [
  L('regras', '_', {planos:{'1x':110}, planosAtv:{}}), L('config', '_', cfg), L('feriados', '_', {extra:[], comAula:[]}),
  L('equipe', 'profA', {id:'profA', nome:'Professora Teste', atvs:['yoga'], ativo:true, email:'prof.teste@exemplo.com'}),
  L('equipe', 'profB', {id:'profB', nome:'Outra Prof', atvs:['yoga'], ativo:true}),
  L('alunos', 'aP1', {id:'aP1', nome:'Aluna Pedido Teste', status:'ativo', email:'aluna.teste@exemplo.com', mats:[]}),
  L('alunos', 'aP2', {id:'aP2', nome:'Sem Email Teste', status:'ativo', mats:[]}),
  L('alunos', 'aP3', {id:'aP3', nome:'Saiu Teste', status:'inativo', email:'saiu.teste@exemplo.com', mats:[]}),
];
const agora = '2026-12-15T13:30:00Z';

/* 1) pedido novo de aula experimental: push para a administração */
let itens = [...itensBase(), L('pedidos', 'pd1', {id:'pd1', a:'aP1', tipo:'experimental', atv:'yoga', d:'2026-12-15', estado:'novo'})];
let e = planejar({agora, itens}, base).find(x => x.regra === 'pedido');
conf(e && e.para === 'adm' && e.chave === 'pedido:pd1' && /Aluna Pedido Teste quer uma aula experimental de/.test(e.texto), `pedido experimental → administração: ${e && e.texto}`);
itens = [...itensBase(), L('pedidos', 'pd2', {id:'pd2', a:'aP1', tipo:'lgpd-apagar', d:'2026-12-15', estado:'novo'})];
e = planejar({agora, itens}, base).find(x => x.regra === 'pedido');
conf(e && /pediu para apagar os dados/.test(e.texto), 'pedido LGPD → administração');
itens = [...itensBase(), L('pedidos', 'pd3', {id:'pd3', a:'aP1', tipo:'formacao', d:'2026-12-15', estado:'feito'})];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'pedido'), 'pedido já resolvido não avisa');
itens = [...itensBase(), L('pedidos', 'pd4', {id:'pd4', a:'aP1', tipo:'formacao', d:'2026-12-10', estado:'novo'}, '2026-12-10T12:00:00Z')];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'pedido'), 'pedido velho não avisa de novo');

/* 2) "Enviar teste para mim": aviso escrito marcado adm vai para a administração */
itens = [...itensBase(), L('avisosLivres', 'alT', {id:'alT', d:'2026-12-15', titulo:'Teste: Aniversário', texto:'Feliz aniversário, Fulana!', canais:['push'], agendado:false, adm:true, teste:true, alvos:{alunos:[], equipe:[]}})];
const ts = planejar({agora, itens}, base).filter(x => x.chave.startsWith('livre:alT'));
conf(ts.length === 1 && ts[0].para === 'adm' && ts[0].canal === 'push', `teste vai só para a administração (${ts.map(x => x.para).join(',')})`);

/* 3) push sem aparelho vira e-mail */
const base3 = itensBase();
let r = emailReserva(base3, {id:11, para:'aluno:aP1', regra:'livre', titulo:'Aviso', texto:'Oi', url:'u'});
conf(r && r.canal === 'email' && r.email === 'aluna.teste@exemplo.com' && r.chave === 'semapp:11', 'aluna sem app e com e-mail: vai por e-mail');
r = emailReserva(base3, {id:12, para:'instrutor:profA', regra:'trocaPedido', titulo:'Troca', texto:'Oi', url:'u'});
conf(r && r.email === 'prof.teste@exemplo.com', 'professora com e-mail: vai por e-mail');
conf(!emailReserva(base3, {id:13, para:'instrutor:profB', regra:'livre', titulo:'x', texto:'x', url:'u'}), 'professora sem e-mail: nada');
conf(!emailReserva(base3, {id:14, para:'aluno:aP2', regra:'livre', titulo:'x', texto:'x', url:'u'}), 'aluno sem e-mail: nada');
conf(!emailReserva(base3, {id:15, para:'aluno:aP3', regra:'livre', titulo:'x', texto:'x', url:'u'}), 'aluno que saiu: nada');
conf(!emailReserva(base3, {id:16, para:'aluno:aP1', regra:'lembrete', titulo:'x', texto:'x', url:'u'}), 'lembrete de aula não vai por e-mail');
conf(!emailReserva(base3, {id:17, para:'instrutor:profA', regra:'vou', titulo:'x', texto:'x', url:'u'}), '"Vou" não vai por e-mail');
conf(!emailReserva(base3, {id:18, para:'adm', regra:'pedido', titulo:'x', texto:'x', url:'u'}), 'administração: não (ela tem o app)');
conf(!emailReserva(itensBase({pontos:false, emailSemApp:false}), {id:19, para:'aluno:aP1', regra:'livre', titulo:'x', texto:'x', url:'u'}), 'desligado pela administração: nada');

console.log(`${ok.length} ok, ${falhas.length} falhas`); if (falhas.length){ console.log(falhas); process.exit(1); }
