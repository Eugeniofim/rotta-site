// Carteiro v30 (dados FICTÍCIOS): "Vou" do aluno avisa a professora; lembrete usa horário/casa/professora mudados só naquele dia
import { planejar } from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/regras.ts';
import base from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts';
const ok = [], falhas = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const L = (c, i, d, t = '2026-12-15T13:20:00Z') => ({c, i, d, t});
const mat = (id, atv, extra = {}) => ({id, atv, metodo:'pix', status:'ativo', venc:4, ...extra});
const tY = base.turmas.find(t => t.atv === 'yoga' && t.dia === 3 && !t.aluno && !t.periodo);   /* uma yoga de quarta da grade de fábrica */
const itensBase = () => [
  L('regras', '_', {planos:{'1x':110, '2x':160}, planosAtv:{}}), L('config', '_', {pontos:false}), L('feriados', '_', {extra:[], comAula:[]}),
  L('equipe', 'kamala', {id:'kamala', nome:'Kamala', atvs:['yoga'], ativo:true}), L('equipe', 'anajulia', {id:'anajulia', nome:'Ana Julia', atvs:['yoga'], ativo:true}),
  L('turmaInstr', tY.id, 'kamala'),
  L('alunos', 'aV1', {id:'aV1', nome:'Teste Vou Silva', status:'ativo', mats:[mat('aV1-0', 'yoga', {plano:'1x', turmas:[tY.id]})]}),
  L('alunos', 'aV2', {id:'aV2', nome:'Outra Pessoa Teste', status:'ativo', mats:[mat('aV2-0', 'yoga', {plano:'1x', turmas:[tY.id]})]}),
];
const sid = `2026-12-16_${tY.id}`;
const agora = '2026-12-15T13:30:00Z';   /* terça 10:30 em Brasília */

/* 1) aluno tocou em "Vou" há 10 min: a professora da aula recebe um push */
let itens = [...itensBase(), L('vou', `${sid}~aV1`, {id:`${sid}~aV1`, sid, d:'2026-12-16', turma:tY.id, a:'aV1', vai:true}, '2026-12-15T13:20:00Z')];
let r = planejar({agora, itens}, base), e = r.find(x => x.regra === 'vou');
conf(e && e.para === 'instrutor:kamala' && e.chave === `vou:${sid}~aV1` && /Teste confirmou presença/.test(e.texto) && e.texto.includes('16/12') && e.texto.includes(tY.h), `push "Vou" para a professora: ${e && e.texto}`);
/* "Não vou" não manda nada; "Vou" velho (2 h) não repete; aula de ontem também não */
itens = [...itensBase(), L('vou', `${sid}~aV2`, {id:`${sid}~aV2`, sid, d:'2026-12-16', turma:tY.id, a:'aV2', vai:false})];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'vou'), '"Não vou" não manda push');
itens = [...itensBase(), L('vou', `${sid}~aV1`, {id:`${sid}~aV1`, sid, d:'2026-12-16', turma:tY.id, a:'aV1', vai:true}, '2026-12-15T11:00:00Z')];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'vou'), '"Vou" de 2 horas atrás não manda de novo');
const sidV = `2026-12-14_${tY.id}`;
itens = [...itensBase(), L('vou', `${sidV}~aV1`, {id:`${sidV}~aV1`, sid:sidV, d:'2026-12-14', turma:tY.id, a:'aV1', vai:true})];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'vou'), 'aula que já passou: sem push');
/* a administração pôs outra professora só nesse dia: o push vai para ela */
itens = [...itensBase(), L('aulas', sid, {id:sid, d:'2026-12-16', turma:tY.id, instr:'anajulia', sub:true, mudou:true}), L('vou', `${sid}~aV1`, {id:`${sid}~aV1`, sid, d:'2026-12-16', turma:tY.id, a:'aV1', vai:true})];
e = planejar({agora, itens}, base).find(x => x.regra === 'vou');
conf(e && e.para === 'instrutor:anajulia', `com a troca feita pelo lápis, o push vai para quem dá a aula (${e && e.para})`);
/* aula cancelada: sem push */
itens = [...itensBase(), L('aulas', sid, {id:sid, d:'2026-12-16', turma:tY.id, cancelada:true}), L('vou', `${sid}~aV1`, {id:`${sid}~aV1`, sid, d:'2026-12-16', turma:tY.id, a:'aV1', vai:true})];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'vou'), 'aula cancelada: sem push de "Vou"');
/* a administração desligou a regra */
itens = [...itensBase(), L('avisos', 'vou', {ativo:false}), L('vou', `${sid}~aV1`, {id:`${sid}~aV1`, sid, d:'2026-12-16', turma:tY.id, a:'aV1', vai:true})];
conf(!planejar({agora, itens}, base).some(x => x.regra === 'vou'), 'regra "Vou" desligada: nada sai');

/* 2) lembrete 2 h antes usa o horário mudado só nesse dia */
const [hh, mm] = tY.h.split(':').map(Number), novo = `${String(hh + 2).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
const naHoraVelha = `2026-12-16T${String(hh - 2 + 3).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00Z`, naHoraNova = `2026-12-16T${String(hh + 3).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00Z`;
const lemb = {avisos:{lembrete:{canais:['push']}}};
itens = [...itensBase(), L('avisos', 'lembrete', lemb.avisos.lembrete), L('aulas', sid, {id:sid, d:'2026-12-16', turma:tY.id, h:novo, sala:'Casa Nutrir', instr:'anajulia', sub:true, mudou:true})];
let k = planejar({agora:naHoraVelha, itens}, base).filter(x => x.regra === 'lembrete');
conf(!k.length, `lembrete não sai no horário antigo (${tY.h}) quando a aula mudou para ${novo}`);
k = planejar({agora:naHoraNova, itens}, base).filter(x => x.chave.startsWith(`lemb:2026-12-16_${tY.id}`));
const pr = k.find(x => x.chave.endsWith(':instr')), al = k.find(x => x.chave.includes(':aV1'));
conf(al && al.titulo === `Aula às ${novo}` && al.texto.includes(novo), `lembrete do aluno com o horário novo: ${al && al.texto}`);
conf(pr && pr.para === 'instrutor:anajulia' && pr.texto.includes('Casa Nutrir'), `lembrete da professora vai para quem dá a aula, com a casa nova: ${pr && pr.para} · ${pr && pr.texto}`);

console.log(ok.map(t => 'ok  ' + t).join('\n')); if (falhas.length) console.log(falhas.map(t => 'FALHOU  ' + t).join('\n'));
console.log(`\n${ok.length} ok, ${falhas.length} falhas`);
