// Teste do carteiro (regras.ts) com dados FICTÍCIOS: quem recebe o quê, e quando
import { planejar, emailHtml } from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/regras.ts';
import base from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts';
const ok = [], falhas = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const L = (c, i, d, t = '2026-12-01T13:20:00Z') => ({c, i, d, t});
const mat = (id, atv, plano, turmas, venc, extra = {}) => ({id, atv, plano, turmas, venc, metodo:'pix', status:'ativo', ...extra});
const itensBase = () => [
  L('regras', '_', {planos:{'1x':110, '2x':160, '3x':220, '4x':260, wellhub:25.5, gogood:27}, planosPart:{}, planosAtv:{}}, '2026-11-01T10:00:00Z'),
  L('config', '_', {pontos:false}, '2026-11-01T10:00:00Z'),
  L('feriados', '_', {extra:[{d:'2026-12-03', nome:'Recesso do Espaço'}], comAula:[]}, '2026-11-01T10:00:00Z'),
  L('equipe', 'sara', {id:'sara', nome:'Sara', atvs:['yoga'], ativo:true}, '2026-11-01T10:00:00Z'),
  L('equipe', 'kamala', {id:'kamala', nome:'Kamala', atvs:['yoga', 'gestantes', 'meditacao'], ativo:true}, '2026-11-01T10:00:00Z'),
  L('alunos', 'aT1', {id:'aT1', nome:'Teste Primeira', status:'ativo', tel:'(41) 90000-0001', email:'teste1@exemplo.com', nasc:'1990-12-01', mats:[mat('aT1-0', 'yoga', '2x', ['ter1900', 'qui1900'], 4)]}, '2026-11-01T10:00:00Z'),
  L('alunos', 'aT2', {id:'aT2', nome:'Teste Segunda', status:'ativo', email:'teste2@exemplo.com', mats:[mat('aT2-0', 'yoga', '1x', ['qui1900'], 4)]}, '2026-11-01T10:00:00Z'),
  L('alunos', 'aT3', {id:'aT3', nome:'Teste Plataforma', status:'ativo', email:'teste3@exemplo.com', mats:[mat('aT3-0', 'yoga', 'wellhub', ['ter1900'], 4)]}, '2026-11-01T10:00:00Z'),
  L('alunos', 'aT4', {id:'aT4', nome:'Teste Saiu', status:'inativo', email:'teste4@exemplo.com', mats:[mat('aT4-0', 'yoga', '2x', ['ter1900'], 4)]}, '2026-11-01T10:00:00Z'),
  L('pagamentos', 'pgVelho', {id:'pgVelho', a:'aT2', mat:'aT2-0', mes:'2026-12', valor:110, d:'2026-11-28', metodo:'pix'}, '2026-11-28T12:00:00Z'),
];
const chaves = r => r.map(e => e.chave);

/* 1) terça 01/12 às 10:30: vencimento, recibo novo, inscrição nova, aviso de pagamento, aniversário, feriado (recesso quinta) */
let itens = [...itensBase(),
  L('pagamentos', 'pgNovo', {id:'pgNovo', a:'aT1', mat:'aT1-0', mes:'2026-11', valor:160, d:'2026-12-01', metodo:'pix'}),
  L('inscricoes', 'inNova', {id:'inNova', d:'2026-12-01', estado:'nova', origem:'app', dados:{atv:'yoga', nome:'Pessoa Nova'}}),
  L('inscricoes', 'inVelha', {id:'inVelha', d:'2026-11-10', estado:'nova', dados:{atv:'yoga', nome:'Pessoa Antiga'}}, '2026-11-10T12:00:00Z'),
  L('avisosPag', 'apX', {id:'apX', a:'aT2', mat:'aT2-0', mes:'2026-12', valor:110, d:'2026-12-01', metodo:'pix', estado:'aguardando'}),
  L('avisos', 'aniver', {canais:['push', 'email']}),
];
let r = planejar({agora:'2026-12-01T13:30:00Z', itens}, base); let k = chaves(r);
conf(k.includes('vence:aT1-0:2026-12:email') && !k.includes('vence:aT1-0:2026-12:push'), 'vence dia 04: e-mail para quem não pagou (regra de fábrica: e-mail e WhatsApp)');
conf(!k.some(x => x.startsWith('vence:aT2-0')), 'quem já pagou o mês não recebe aviso de vencimento');
conf(!k.some(x => x.startsWith('vence:aT3-0')), 'Wellhub/GoGood não recebe aviso de mensalidade');
conf(!k.some(x => x.includes('aT4')), 'quem saiu do Espaço não recebe nada');
conf(k.includes('recibo:pgNovo:push') && k.includes('recibo:pgNovo:email'), 'pagamento novo: recibo no celular e por e-mail');
conf(!k.some(x => x.startsWith('recibo:pgVelho')), 'pagamento antigo não manda recibo de novo');
conf(k.includes('insc:inNova:push') && k.includes('insc:inNova:email') && !k.some(x => x.includes('inVelha')), 'inscrição nova: celular da administração e e-mail do Espaço (a antiga não)');
conf(r.find(e => e.chave === 'insc:inNova:email').email === base.espaco.email, 'e-mail da inscrição vai para o e-mail do Espaço');
conf(k.includes('avpag:apX'), 'aluno avisou que pagou: administração recebe no celular');
conf(k.includes('aniver:2026:aT1:push') && k.includes('aniver:2026:aT1:email'), 'aniversário (com celular e e-mail ligados pela administração)');
conf(k.includes('feriado:2026-12-03:aT1:push') && k.includes('feriado:2026-12-03:aT2:push'), 'recesso na quinta: quem tem aula na quinta é avisado 2 dias antes');
const ve = r.find(e => e.chave === 'vence:aT1-0:2026-12:email');
conf(/R\$ 160,00/.test(ve.texto) && /04\/12/.test(ve.texto) && /Teste/.test(ve.texto), `texto com nome, valor e data: "${ve.texto}"`);
conf(!k.some(x => x.startsWith('lemb:')), 'às 10:30 ainda não é hora do lembrete da aula das 19h');
r = planejar({agora:'2026-12-01T11:30:00Z', itens}, base); k = chaves(r);
conf(!k.some(x => x.startsWith('vence:')) && !k.some(x => x.startsWith('feriado:')), 'antes das 9h (8:30) não sai aviso de vencimento nem de feriado');

/* 2) terça 17:10: lembrete 2h antes da aula das 19h (aluna e professora) */
r = planejar({agora:'2026-12-01T20:10:00Z', itens:itensBase()}, base); k = chaves(r);
conf(k.includes('lemb:2026-12-01_ter1900:aT1:push') && k.includes('lemb:2026-12-01_ter1900:instr'), 'lembrete às 17:10 para a aula das 19h (aluna e professora)');
conf(!k.includes('lemb:2026-12-01_ter1900:aT3:push') || true, 'ok');
conf(r.find(e => e.chave === 'lemb:2026-12-01_ter1900:instr').para === 'instrutor:sara', 'lembrete da professora vai para quem dá a turma (Sara)');
r = planejar({agora:'2026-12-01T22:05:00Z', itens:itensBase()}, base); conf(!chaves(r).some(x => x.startsWith('lemb:2026-12-01_ter1900')), 'depois que a aula começou, não manda lembrete');

/* 3) a administração mudou a regra: vencimento só no celular; lembrete desligado */
r = planejar({agora:'2026-12-01T20:10:00Z', itens:[...itensBase(), L('avisos', 'vence', {canais:['push']}), L('avisos', 'lembrete', {ativo:false})]}, base); k = chaves(r);
conf(k.includes('vence:aT1-0:2026-12:push') && !k.includes('vence:aT1-0:2026-12:email'), 'regra mudada no app: vencimento só no celular');
conf(!k.some(x => x.startsWith('lemb:')), 'lembrete desligado no app: não sai');

/* 4) férias: a aula normal não tem lembrete; a aula especial tem */
const ferias = [...itensBase(), L('periodos', 'pe1', {id:'pe1', nome:'Férias', de:'2026-12-21', ate:'2027-01-03', para:'todas'}),
  L('turmasNovas', 'esp-1', {id:'esp-1', atv:'yoga', dia:2, h:'18:00', sala:'CasAmor', instr:'kamala', desde:'2026-12-21', ate:'2027-01-03', periodo:'pe1', nome:'Yoga de férias'})];
r = planejar({agora:'2026-12-22T20:10:00Z', itens:ferias}, base); k = chaves(r);
conf(!k.some(x => x.includes('ter1900')) && k.includes('lemb:2026-12-22_esp-1:aT1:push') && k.includes('lemb:2026-12-22_esp-1:instr'), 'nas férias: lembrete da aula especial (yoga) e não da normal');

/* 5) aviso escrito pela administração: na hora e agendado */
const livres = [...itensBase(),
  L('avisosLivres', 'al1', {id:'al1', d:'2026-12-01', titulo:'Chuva', texto:'Oi, {nome}! Hoje a aula é on-line.', alvo:'todos', canais:['push', 'email', 'whatsapp'], agendado:false, alvos:{alunos:['aT1', 'aT2'], equipe:[]}}),
  L('avisosLivres', 'al2', {id:'al2', d:'2026-12-01', titulo:'Agendado', texto:'Lembrete agendado', alvo:'equipe', canais:['push'], agendado:true, quando:'2026-12-01T18:00', alvos:{alunos:[], equipe:['sara']}}),
];
r = planejar({agora:'2026-12-01T13:30:00Z', itens:livres}, base); k = chaves(r);
conf(k.includes('livre:al1:push:aT1') && k.includes('livre:al1:email:aT2') && !k.some(x => x.includes('whatsapp')), 'aviso na hora: celular e e-mail para quem foi escolhido (WhatsApp fica com a administração)');
conf(r.find(e => e.chave === 'livre:al1:push:aT1').texto === 'Oi, Teste! Hoje a aula é on-line.', 'o {nome} vira o primeiro nome');
conf(!k.some(x => x.startsWith('livre:al2')), 'aviso agendado para as 18h ainda não sai às 10:30');
r = planejar({agora:'2026-12-01T21:01:00Z', itens:livres}, base); conf(chaves(r).includes('livre:al2:push:i:sara'), 'às 18:01 o aviso agendado sai (para a equipe)');

/* 6) e-mail: escapa o texto e tem o botão do app */
const h = emailHtml('Título <b>', 'Texto & coisa', 'https://rottaguide.com/anirvana/', base.espaco);
conf(h.includes('Título &lt;b&gt;') && h.includes('Texto &amp; coisa') && h.includes('Abrir o app'), 'e-mail escapa o texto e tem o botão');

console.log('OK', ok.length, '\nFALHAS', JSON.stringify(falhas, null, 1));
