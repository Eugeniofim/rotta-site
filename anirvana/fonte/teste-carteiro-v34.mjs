// Carteiro v34 (dados FICTÍCIOS): lembrete do evento para quem disse "Vou" (aluno e equipe); "Não vou mais" tira;
// mensalidade vai vencer chega também para a particular (base regerada sem "fora").
import { planejar } from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/regras.ts';
import base from '/home/user/anirvana-app/backend/supabase/functions/anirvana-carteiro/base.ts';
const ok = [], falhas = []; const conf = (c, t) => (c ? ok : falhas).push(t);
const L = (c, i, d, t = '2026-12-18T12:00:00Z') => ({c, i, d, t});
const agora = '2026-12-18T21:30:00Z';   /* 18h30 em Curitiba: depois das 18h do lembrete */
const itensBase = () => [
  L('regras', '_', {planos:{'1x':110}, planosAtv:{}}), L('config', '_', {pontos:false}), L('feriados', '_', {extra:[], comAula:[]}),
  L('equipe', 'profA', {id:'profA', nome:'Professora Teste', atvs:['yoga'], ativo:true}),
  L('equipe', 'profB', {id:'profB', nome:'Outra Prof', atvs:['aquarela'], ativo:true}),
  L('alunos', 'aV1', {id:'aV1', nome:'Aluna Antiga Teste', status:'ativo', mats:[]}),
  L('alunos', 'aV2', {id:'aV2', nome:'Aluna Vou Teste', status:'ativo', mats:[]}),
  L('alunos', 'aV3', {id:'aV3', nome:'Desistiu Teste', status:'ativo', mats:[]}),
  L('eventos', 'evT', {id:'evT', nome:'Confra Teste', data:'2026-12-19', h:'19:00', valor:0, vagas:30, inscritos:[{a:'aV1', d:'2026-12-16'}]}),
  L('vou', 'ev-evT~aV2', {id:'ev-evT~aV2', sid:'ev-evT', ev:'evT', d:'2026-12-19', a:'aV2', vai:true}),
  L('vou', 'ev-evT~aV3', {id:'ev-evT~aV3', sid:'ev-evT', ev:'evT', d:'2026-12-19', a:'aV3', vai:false}),
  L('vou', 'ev-evT~eq:profA', {id:'ev-evT~eq:profA', sid:'ev-evT', ev:'evT', d:'2026-12-19', a:'eq:profA', vai:true}),
];
const out = planejar({agora, itens:itensBase()}, base).filter(x => x.regra === 'evento');
const para = out.map(x => x.para).sort();
conf(para.includes('aluno:aV1') && para.includes('aluno:aV2'), `lembrete vai para a inscrita antiga e para quem tocou em "Vou" (${para.join(', ')})`);
conf(!para.includes('aluno:aV3'), '"Não vou mais" não recebe');
const pq = out.find(x => x.para === 'instrutor:profA');
conf(pq && pq.canal === 'push' && /Professora/.test(pq.texto) && pq.chave === 'evento:evT:2026-12-19:eq:profA', `professora que vai recebe no celular: ${pq && pq.texto}`);
conf(!para.includes('instrutor:profB'), 'quem da equipe não confirmou não recebe');
conf(!planejar({agora:'2026-12-18T19:00:00Z', itens:itensBase()}, base).some(x => x.regra === 'evento'), 'antes das 18h não sai');
/* o "Vou" de aula não confunde com evento (sid "ev-...") */
const outVou = planejar({agora:'2026-12-18T12:30:00Z', itens:itensBase()}, base).filter(x => x.regra === 'vou');
conf(outVou.length === 0, 'o "Vou" do evento não vira aviso de "aluno confirmou presença na aula"');

/* mensalidade vai vencer: particular também */
const rv = base.regras.find(r => r.id === 'vence');
conf(Array.isArray(rv.fora) && rv.fora.length === 0, 'base do carteiro: "Mensalidade vai vencer" sem atividade de fora');
const itensV = [...itensBase(),
  L('alunos', 'aPart', {id:'aPart', nome:'Particular Teste', status:'ativo', email:'part.teste@exemplo.com', mats:[{id:'aPart-0', atv:'particular', planoPart:'1x', venc:21, status:'ativo', metodo:'pix'}]}),
  L('avisos', 'vence', {ativo:true, canais:['whatsapp', 'push', 'email']})];
const ve = planejar({agora:'2026-12-18T13:00:00Z', itens:itensV}, base).filter(x => x.regra === 'vence');
conf(ve.some(x => x.para === 'aluno:aPart'), `particular recebe "mensalidade vai vencer" (${ve.map(x => x.canal + '→' + x.para).join(', ')})`);
const itensF = itensV.map(x => x.c === 'avisos' ? L('avisos', 'vence', {ativo:true, canais:['email'], fora:['particular']}) : x);
conf(!planejar({agora:'2026-12-18T13:00:00Z', itens:itensF}, base).some(x => x.regra === 'vence' && x.para === 'aluno:aPart'), 'se a Dessa tirar a particular, respeita');

console.log(ok.map(t => 'ok  ' + t).join('\n')); if (falhas.length) console.log(falhas.map(t => 'FALHA ' + t).join('\n'));
console.log(`\n${ok.length} ok, ${falhas.length} falhas`); process.exit(falhas.length ? 1 : 0);
