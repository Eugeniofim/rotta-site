// Carteiro v28 (dados FICTÍCIOS): para quem vai cada aviso, aula cancelada sem lembrete, matrícula sem horário
import { planejar, montar } from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/regras.ts';
import base from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts';
const ok = [], falhas = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const L = (c, i, d, t = '2026-12-01T13:20:00Z') => ({c, i, d, t});
const mat = (id, atv, extra = {}) => ({id, atv, metodo:'pix', status:'ativo', venc:4, ...extra});
const medit = {id:'meditT2030', atv:'meditacao', dia:2, h:'20:30', sala:'CasAmor', instr:'kamala'};
const partT = {id:'cb-aP1-0-21000', atv:'particular', dia:2, h:'10:00', sala:'Casa Luz', instr:'kamala', aluno:'aP1'};
const itensBase = () => [
  L('regras', '_', {planos:{'1x':110, '2x':160, '3x':220, '4x':260}, planosPart:{'1x':245}, planosAtv:{}}),
  L('config', '_', {pontos:false}), L('feriados', '_', {extra:[], comAula:[]}),
  L('equipe', 'kamala', {id:'kamala', nome:'Kamala', atvs:['yoga', 'meditacao', 'particular'], ativo:true}),
  L('turmasNovas', medit.id, medit), L('turmasNovas', partT.id, partT),
  L('alunos', 'aY1', {id:'aY1', nome:'Teste Yoga', status:'ativo', email:'y1@exemplo.com', nasc:'1990-12-01', mats:[mat('aY1-0', 'yoga', {plano:'2x', turmas:['ter1900']})]}),
  L('alunos', 'aP1', {id:'aP1', nome:'Teste Particular', status:'ativo', email:'p1@exemplo.com', nasc:'1991-12-01', mats:[mat('aP1-0', 'particular', {planoPart:'1x', turmas:[partT.id]})]}),
  L('alunos', 'aM1', {id:'aM1', nome:'Teste Meditacao', status:'ativo', email:'m1@exemplo.com', mats:[mat('aM1-0', 'meditacao', {valor:65, turmas:[]})]}),
];
const chaves = r => r.map(e => e.chave);
const emails = {avisos:{vence:{canais:['push', 'email']}, lembrete:{canais:['push']}}};

/* 1) terça 01/12 09:00: vence dia 04 (3 dias antes) — particular fica de fora de fábrica */
let itens = [...itensBase(), L('avisos', 'vence', emails.avisos.vence)];
let k = chaves(planejar({agora:'2026-12-01T12:30:00Z', itens}, base));
conf(k.includes('vence:aY1-0:2026-12:email') && k.includes('vence:aM1-0:2026-12:email'), 'vence: yoga e meditação recebem');
conf(!k.some(x => x.startsWith('vence:aP1-0')), 'vence: particular não recebe (de fábrica)');
/* a administração tira a meditação e põe a particular */
itens = [...itensBase(), L('avisos', 'vence', {...emails.avisos.vence, fora:['meditacao']})];
k = chaves(planejar({agora:'2026-12-01T12:30:00Z', itens}, base));
conf(k.some(x => x.startsWith('vence:aP1-0')) && !k.some(x => x.startsWith('vence:aM1-0')), 'vence com "fora: meditação": particular volta a receber, meditação não');
/* aniversário: só quem tem alguma atividade que recebe */
itens = [...itensBase(), L('avisos', 'aniver', {canais:['email'], fora:['particular']})];
k = chaves(planejar({agora:'2026-12-01T12:30:00Z', itens}, base));
conf(k.includes('aniver:2026:aY1:email') && !k.some(x => x.includes('aniver:2026:aP1')), 'aniversário com particular de fora: só o aluno de yoga');

/* 2) segunda 30/11 18:00 (lembrete 2h antes): a meditação das 20:00 (única na grade) chega para a aluna sem turma ligada */
const medSeg = 'seg2000';
itens = [...itensBase().filter(l => !(l.c === 'turmasNovas' && l.i === medit.id))];
k = chaves(planejar({agora:'2026-11-30T21:00:00Z', itens}, base));
conf(k.includes(`lemb:2026-11-30_${medSeg}:aM1`) || k.some(x => x.startsWith(`lemb:2026-11-30_${medSeg}:aM1`)), 'lembrete da meditação chega para matrícula sem horário escolhido');
/* com duas meditações na grade não dá para adivinhar: ninguém recebe por engano */
itens = [...itensBase()];
k = chaves(planejar({agora:'2026-11-30T21:00:00Z', itens}, base));
conf(!k.some(x => x.includes(':aM1')), 'duas meditações na grade: sem horário escolhido não recebe lembrete por engano');
/* aula cancelada não tem lembrete */
itens = [...itensBase().filter(l => !(l.c === 'turmasNovas' && l.i === medit.id)), L('aulas', `2026-11-30_${medSeg}`, {id:`2026-11-30_${medSeg}`, d:'2026-11-30', turma:medSeg, cancelada:true})];
k = chaves(planejar({agora:'2026-11-30T21:00:00Z', itens}, base));
conf(!k.some(x => x.startsWith(`lemb:2026-11-30_${medSeg}`)), 'aula cancelada ("não teve aula"): sem lembrete para aluno nem professora');
/* particular: lembrete continua indo para o aluno dela; com "fora: particular" não */
itens = [...itensBase()];
k = chaves(planejar({agora:'2026-12-01T11:30:00Z', itens}, base));
conf(k.includes(`lemb:2026-12-01_${partT.id}:aP1:push`), 'lembrete da particular: vai para o aluno da particular');
itens = [...itensBase(), L('avisos', 'lembrete', {fora:['particular']})];
k = chaves(planejar({agora:'2026-12-01T11:30:00Z', itens}, base));
conf(!k.some(x => x.startsWith(`lemb:2026-12-01_${partT.id}`)), 'lembrete com particular de fora: não vai');
/* montar guarda as aulas canceladas como mapa */
const S = montar([L('aulas', 'x_1', {cancelada:true}), L('aulas', 'x_2', {cancelada:true})]);
conf(S.aulas.x_1 && S.aulas.x_2, 'montar: "aulas" vira mapa (as duas ficam)');

console.log(ok.map(x => 'ok  ' + x).join('\n')); console.log(falhas.map(x => 'FALHA ' + x).join('\n'));
console.log(`\n${ok.length} ok, ${falhas.length} falhas`); process.exit(falhas.length ? 1 : 0);
