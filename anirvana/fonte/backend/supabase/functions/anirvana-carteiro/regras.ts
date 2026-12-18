/* O CARTEIRO DO ESPAÇO ANIRVANA — decide quem recebe o quê, e quando.
   Recebe os dados da sala (sem CPF) e a hora de agora; devolve a lista de envios.
   Cada envio tem uma chave única: rodar de novo não repete nada (a fila do banco recusa chave repetida).
   Canais que saem sozinhos: push (aviso no celular) e e-mail. WhatsApp continua pela mão da administração.
   As regras e os textos são os que a administração configura no app (Divulgar → Avisos automáticos). */

export type Envio = { chave: string; canal: "push" | "email"; para: string; email?: string; titulo: string; texto: string; url: string; regra: string };
type Linha = { c: string; i: string; d: any; t: string };
type Base = { turmas: any[]; feriados: Record<string, string>; ativ: Record<string, any>; regras: any[]; espaco: any; planosYoga: Record<string, any>; app: string };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const pd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d || 1)); };
const addD = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);
const dataBR = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const somaMes = (mes: string, n: number) => { const d = pd(mes + "-01"); d.setUTCMonth(d.getUTCMonth() + n); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; };
const brl = (v: number) => "R$ " + (Math.round(v * 100) / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const r2 = (v: number) => Math.round(v * 100) / 100;
const primeiro = (nome: string) => String(nome || "").trim().split(/\s+/)[0] || "";

/* os itens da sala voltam a ser o "estado" do app (só as partes que o carteiro usa) */
const LISTAS = ["alunos", "pagamentos", "avisosPag", "inscricoes", "subs", "avisosLivres", "eventos", "periodos", "turmasNovas", "equipe", "vou", "pedidos"];
const MAPAS = ["avisos", "atividades", "turmaInstr", "turmaAjuste", "aulas"];   /* aulas: só as canceladas ("não teve aula") e as mudadas só num dia (lápis) vêm do banco */
export function montar(itens: Linha[]) {
  const S: any = { tempo: {} as Record<string, string> };
  LISTAS.forEach((k) => (S[k] = []));
  MAPAS.forEach((k) => (S[k] = {}));
  S.turmasFora = [];
  for (const r of itens) {
    S.tempo[`${r.c}:${r.i}`] = r.t;
    if (LISTAS.includes(r.c)) S[r.c].push(r.d);
    else if (MAPAS.includes(r.c)) S[r.c][r.i] = r.d;
    else if (r.c === "turmasFora") S.turmasFora.push(r.d);
    else S[r.c] = r.d;                                   /* regras, config, feriados */
  }
  S.regras = S.regras || {}; S.config = S.config || {}; S.feriados = S.feriados || { extra: [], comAula: [] };
  return S;
}

export function planejar(dados: { agora: string; itens: Linha[] }, base: Base): Envio[] {
  const S = montar(dados.itens);
  const local = new Date(Date.parse(dados.agora) - 3 * 3600e3);          /* hora de Brasília (sem horário de verão) */
  const hoje = iso(local), agoraMin = local.getUTCHours() * 60 + local.getUTCMinutes(), horaAgora = local.getUTCHours();
  const recente = (c: string, id: string, min = 45) => { const t = S.tempo[`${c}:${id}`]; return !!t && Date.parse(dados.agora) - Date.parse(t) < min * 60e3; };
  const out: Envio[] = [];
  const app = base.app;

  /* atividades e grade de agora (as de fábrica + o que a administração mudou) */
  const ATIV: Record<string, any> = JSON.parse(JSON.stringify(base.ativ));
  Object.entries(S.atividades).forEach(([k, a]: any) => { if (a === null) delete ATIV[k]; else ATIV[k] = { ...(ATIV[k] || {}), ...a }; });
  const nomeAtv = (k: string) => (ATIV[k] && (ATIV[k].curto || ATIV[k].nome)) || k;
  const turmas = [...base.turmas, ...S.turmasNovas].map((t: any) => ({ ...t, ...(S.turmaAjuste[t.id] || {}) }))
    .filter((t: any) => !S.turmasFora.includes(t.id) && ATIV[t.atv])
    .map((t: any) => ({ ...t, instr: S.turmaInstr[t.id] || t.instr }));
  const TURMA = Object.fromEntries(turmas.map((t: any) => [t.id, t]));
  const pessoa = (id: string) => S.equipe.find((p: any) => p.id === id) || { nome: id };
  const aluno = (id: string) => S.alunos.find((a: any) => a.id === id);

  const semAula = (di: string) => {
    const extra = (S.feriados.extra || []).find((x: any) => x.d === di);
    if (extra) return { nome: extra.nome || "Sem aula" };
    if (base.feriados[di] && !(S.feriados.comAula || []).includes(di)) return { nome: base.feriados[di] };
    return null;
  };
  const pausada = (t: any, di: string) => !t.periodo && (S.periodos || []).some((p: any) => p.de <= di && di <= p.ate && (p.para === "todas" || (Array.isArray(p.para) && p.para.includes(t.id))));
  const vale = (t: any, di: string) => !(t.desde && t.desde > di) && !(t.ate && t.ate < di) && !pausada(t, di);
  const cancelada = (di: string, t: any) => !!(S.aulas[`${di}_${t.id}`] && S.aulas[`${di}_${t.id}`].cancelada);
  /* matrícula sem horário escolhido: se a atividade tem um horário só na grade, é esse (igual ao app) */
  const turmasDaMat = (m: any): string[] => {
    if (Array.isArray(m.turmas) && m.turmas.length) return m.turmas;
    const ts = turmas.filter((t: any) => t.atv === m.atv && !t.aluno && !t.periodo);
    return ts.length === 1 ? [ts[0].id] : [];
  };

  /* regra de aviso: a de fábrica + o que a administração configurou */
  const regra = (id: string) => {
    const r = base.regras.find((x: any) => x.id === id); if (!r) return null;
    const c = S.avisos[id] || {};
    const q = r.q ? { ...r.q, ...(c.q || {}) } : null;
    const ativo = c.ativo !== false && !(r.pontos && !S.config.pontos);
    const fora: string[] = r.aluno ? (Array.isArray(c.fora) ? c.fora : r.fora || []) : [];   /* atividades que não recebem */
    return { ...r, q, modelo: c.modelo || r.modelo, canais: (c.canais || r.canais) as string[], ativo, fora };
  };
  const preencher = (modelo: string, v: Record<string, string>) => modelo.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
  const ativos = () => S.alunos.filter((a: any) => a.status !== "inativo");
  const matsAtivas = (a: any) => (a.mats || []).filter((m: any) => (m.status || "ativo") === "ativo");
  const ehPlataforma = (k: string) => !!(base.planosYoga[k] && base.planosYoga[k].plataforma);
  const valorMat = (m: any) => {
    let v = m.plano ? (S.regras.planos || {})[m.plano] : m.planoPart ? (S.regras.planosPart || {})[m.planoPart] ?? m.valor
      : m.planoAtv ? (((S.regras.planosAtv || {})[m.atv] || {})[m.planoAtv] ?? m.valor) : m.valor;
    v = +v || 0;
    if (m.ajuste && !ehPlataforma(m.plano)) v = m.ajuste.tipo === "pct" ? r2(v * (1 - m.ajuste.v / 100)) : +m.ajuste.v;
    return v;
  };
  const cobre = (p: any, mes: string) => p.mes === mes || ((p.meses || 1) > 1 && p.mes < mes && mes <= somaMes(p.mes, p.meses - 1));
  const pago = (m: any, mes: string) => S.pagamentos.some((p: any) => p.mat === m.id && cobre(p, mes));
  const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim());

  /* manda pelos canais da regra: push para o aparelho do aluno, e-mail para o e-mail da ficha */
  const paraAluno = (r: any, a: any, chave: string, titulo: string, texto: string, url = `${app}#aluno-inicio`) => {
    if (r.canais.includes("push")) out.push({ chave: `${chave}:push`, canal: "push", para: `aluno:${a.id}`, titulo, texto, url, regra: r.id });
    if (r.canais.includes("email") && emailOk(a.email)) out.push({ chave: `${chave}:email`, canal: "email", para: `aluno:${a.id}`, email: a.email.trim(), titulo, texto, url, regra: r.id });
  };

  /* ---------- NA HORA ---------- */
  /* inscrição nova → administração (celular) e e-mail do Espaço */
  const rIn = regra("inscricao");
  if (rIn && rIn.ativo) for (const i of S.inscricoes) {
    if (i.estado !== "nova" || !recente("inscricoes", i.id, 24 * 60) || (i.d && i.d < iso(addD(local, -2)))) continue;
    const d = i.dados || {}, texto = preencher(rIn.modelo, { nome: d.nome || "Alguém", atividade: nomeAtv(d.atv) });
    if (rIn.canais.includes("push")) out.push({ chave: `insc:${i.id}:push`, canal: "push", para: "adm", titulo: "Nova inscrição", texto, url: `${app}#admin-inscricoes`, regra: "inscricao" });
    if (rIn.canais.includes("email") && emailOk(base.espaco.email)) out.push({ chave: `insc:${i.id}:email`, canal: "email", para: "adm", email: base.espaco.email, titulo: `Nova inscrição: ${d.nome || ""}`.trim(), texto: `${texto} Abra o app para ver a ficha e confirmar.`, url: `${app}#admin-inscricoes`, regra: "inscricao" });
  }
  /* aluno avisou que pagou → administração */
  for (const x of S.avisosPag) {
    if (x.estado !== "aguardando" || !recente("avisosPag", x.id, 24 * 60) || (x.d && x.d < iso(addD(local, -2)))) continue;
    const a = aluno(x.a); if (!a) continue;
    out.push({ chave: `avpag:${x.id}`, canal: "push", para: "adm", titulo: "Aviso de pagamento", texto: `${a.nome} avisou que pagou ${brl(+x.valor || 0)} (${x.metodo === "cartao" ? "cartão" : "Pix"}). Confira e dê baixa.`, url: `${app}#admin-mensalidades`, regra: "avisoPag" });
  }
  /* pagamento registrado → recibo para o aluno */
  const rRe = regra("recibo");
  if (rRe && rRe.ativo) for (const p of S.pagamentos) {
    if (!p.a || p.avulsa || !recente("pagamentos", p.id, 24 * 60) || (p.d && p.d < iso(addD(local, -3)))) continue;
    const a = aluno(p.a); if (!a) continue;
    const atvP = (a.mats || []).find((m: any) => m.id === p.mat)?.atv;
    if (atvP && rRe.fora.includes(atvP)) continue;
    const texto = preencher(rRe.modelo, { nome: primeiro(a.nome), valor: brl(+p.valor || 0), atividade: nomeAtv(atvP) });
    paraAluno(rRe, a, `recibo:${p.id}`, "Pagamento recebido", texto);
  }
  /* trocas de aula */
  const rTr = regra("troca");
  for (const s of S.subs) {
    const t = TURMA[s.turma]; if (!t) continue;
    if (s.status === "aberto" && recente("subs", s.id, 24 * 60) && (!s.criado || s.criado >= iso(addD(local, -3)))) {
      const quem = S.equipe.filter((p: any) => p.ativo !== false && p.id !== s.de && (p.atvs || []).includes(t.atv) && (!s.pedidoPara || s.pedidoPara === p.id));
      for (const p of quem) out.push({ chave: `troca-pedido:${s.id}:${p.id}`, canal: "push", para: `instrutor:${p.id}`, titulo: "Pedido de troca de aula", texto: `${pessoa(s.de).nome} precisa de alguém para ${nomeAtv(t.atv)} de ${dataBR(s.d)} às ${t.h}.`, url: `${app}#instrutor-hoje`, regra: "trocaPedido" });
    }
    if (s.status === "aceito" && s.para && recente("subs", s.id, 24 * 60) && s.d >= hoje) {
      out.push({ chave: `troca-ok:${s.id}`, canal: "push", para: `instrutor:${s.de}`, titulo: "Troca aceita", texto: `${pessoa(s.para).nome} vai dar a aula de ${nomeAtv(t.atv)} de ${dataBR(s.d)} às ${t.h}.`, url: `${app}#instrutor-hoje`, regra: "trocaOk" });
      if (rTr && rTr.ativo && !rTr.fora.includes(t.atv)) for (const a of ativos().filter((a: any) => matsAtivas(a).some((m: any) => turmasDaMat(m).includes(t.id)))) {
        paraAluno(rTr, a, `troca:${s.id}:${a.id}`, "Troca de professor", preencher(rTr.modelo, { nome: primeiro(a.nome), atividade: nomeAtv(t.atv), data: dataBR(s.d), professor: pessoa(s.para).nome }));
      }
    }
  }
  /* aluno tocou em "Vou": quem dá aquela aula fica sabendo (v30) */
  const rVou = regra("vou");
  if (rVou && rVou.ativo && rVou.canais.includes("push")) for (const v of S.vou) {
    if (!v || !v.vai || !v.sid || !v.a || !recente("vou", v.id, 60) || !v.d || v.d < hoje) continue;
    const t = TURMA[v.turma || String(v.sid).slice(11)], a = aluno(v.a); if (!t || !a) continue;
    const au = S.aulas[v.sid] || {}; if (au.cancelada) continue;
    const sub = S.subs.find((s: any) => s.turma === t.id && s.d === v.d && s.status === "aceito" && s.para);
    const prof = au.instr || (sub ? sub.para : t.instr), hora = au.h || t.h;
    out.push({ chave: `vou:${v.id}`, canal: "push", para: `instrutor:${prof}`, titulo: "Aluno confirmou presença", texto: preencher(rVou.modelo, { nome: primeiro(a.nome), atividade: nomeAtv(t.atv), data: v.d === hoje ? "hoje" : dataBR(v.d), hora }), url: `${app}#instrutor-hoje`, regra: "vou" });
  }
  /* pedido do aluno (aula experimental, formação, LGPD) → administração (v32) */
  const PEDIDO: Record<string, string> = { experimental: "quer uma aula experimental", formacao: "quer saber da próxima turma de formação", "lgpd-copia": "pediu uma cópia dos dados", "lgpd-apagar": "pediu para apagar os dados" };
  for (const p of S.pedidos) {
    if (!p || p.estado !== "novo" || !recente("pedidos", p.id, 24 * 60) || (p.d && p.d < iso(addD(local, -2)))) continue;
    const a = aluno(p.a); if (!a) continue;
    const extra = p.tipo === "experimental" && p.atv ? ` de ${nomeAtv(p.atv)}` : "";
    out.push({ chave: `pedido:${p.id}`, canal: "push", para: "adm", titulo: "Pedido de aluno", texto: `${a.nome} ${PEDIDO[p.tipo] || "fez um pedido"}${extra}. Toque para responder.`, url: `${app}#admin-inicio`, regra: "pedido" });
  }
  /* aviso escrito pela administração (na hora ou agendado) */
  const agoraTxt = `${hoje}T${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`;
  for (const v of S.avisosLivres) {
    const vence = v.agendado ? (v.quando && v.quando <= agoraTxt && v.quando >= `${iso(addD(local, -1))}T00:00`) : (recente("avisosLivres", v.id, 24 * 60) && (!v.d || v.d >= iso(addD(local, -2))));
    if (!vence) continue;
    const titulo = v.titulo || "Espaço Anirvana", canais: string[] = v.canais || [];
    const alvos = v.alvos || {};
    let alunos: any[] = Array.isArray(alvos.alunos) ? alvos.alunos.map(aluno).filter(Boolean) : [];
    let equipe: any[] = Array.isArray(alvos.equipe) ? alvos.equipe.map(pessoa) : [];
    if (!v.alvos) {                                       /* aviso antigo, sem a lista: refaz pelo alvo */
      if (v.alvo === "equipe") equipe = S.equipe.filter((p: any) => p.ativo !== false);
      else if (v.alvo === "todos") alunos = ativos().filter((a: any) => matsAtivas(a).length);
      else if (String(v.alvo || "").startsWith("atv:")) alunos = ativos().filter((a: any) => matsAtivas(a).some((m: any) => m.atv === v.alvo.slice(4)));
    }
    for (const a of alunos) {
      const texto = String(v.texto || "").replace(/\{nome\}/g, primeiro(a.nome));
      if (canais.includes("push")) out.push({ chave: `livre:${v.id}:push:${a.id}`, canal: "push", para: `aluno:${a.id}`, titulo, texto, url: `${app}#aluno-inicio`, regra: "livre" });
      if (canais.includes("email") && emailOk(a.email)) out.push({ chave: `livre:${v.id}:email:${a.id}`, canal: "email", para: `aluno:${a.id}`, email: a.email.trim(), titulo, texto, url: `${app}#aluno-inicio`, regra: "livre" });
    }
    if (v.adm && canais.includes("push")) out.push({ chave: `livre:${v.id}:push:adm`, canal: "push", para: "adm", titulo, texto: String(v.texto || "").replace(/\{nome\}/g, ""), url: `${app}#admin-divulgar`, regra: "livre" });   /* "Enviar teste para mim" (v32) */
    for (const p of equipe) {
      const texto = String(v.texto || "").replace(/\{nome\}/g, p.nome);
      if (canais.includes("push")) out.push({ chave: `livre:${v.id}:push:i:${p.id}`, canal: "push", para: `instrutor:${p.id}`, titulo, texto, url: `${app}#instrutor-hoje`, regra: "livre" });
      if (canais.includes("email") && emailOk(p.email)) out.push({ chave: `livre:${v.id}:email:i:${p.id}`, canal: "email", para: `instrutor:${p.id}`, email: p.email.trim(), titulo, texto, url: `${app}#instrutor-hoje`, regra: "livre" });
    }
  }

  /* ---------- NA HORA CERTA ---------- */
  /* lembrete de aula: X horas antes (aluno e quem dá a aula) */
  const rLe = regra("lembrete");
  if (rLe && rLe.ativo && !semAula(hoje)) {
    const antes = Math.round((+rLe.q.h || 2) * 60);
    for (const t of turmas.filter((t: any) => t.dia === local.getUTCDay() && vale(t, hoje) && !cancelada(hoje, t) && !rLe.fora.includes(t.atv))) {
      const au = S.aulas[`${hoje}_${t.id}`] || {};                  /* horário, casa e professora mudados só hoje (lápis da agenda) */
      const h = au.h || t.h, sala = au.sala || t.sala;
      const [hh, mm] = String(h).split(":").map(Number), ini = hh * 60 + mm;
      if (!(agoraMin >= ini - antes && agoraMin < ini)) continue;
      const sub = S.subs.find((s: any) => s.turma === t.id && s.d === hoje && s.status === "aceito");
      const prof = au.instr || (sub && sub.para ? sub.para : t.instr);
      const alunos = t.aluno ? [aluno(t.aluno)].filter((a: any) => a && a.status !== "inativo")
        : ativos().filter((a: any) => matsAtivas(a).some((m: any) => turmasDaMat(m).includes(t.id) || (t.periodo && m.atv === t.atv)));
      for (const a of alunos) paraAluno(rLe, a, `lemb:${hoje}_${t.id}:${a.id}`, `Aula às ${h}`, preencher(rLe.modelo, { nome: primeiro(a.nome), atividade: nomeAtv(t.atv), hora: h }));
      if (alunos.length && rLe.canais.includes("push")) out.push({ chave: `lemb:${hoje}_${t.id}:instr`, canal: "push", para: `instrutor:${prof}`, titulo: `Aula às ${h}`, texto: `${nomeAtv(t.atv)} às ${h}${sala ? " na " + sala : ""}: ${alunos.length} ${alunos.length === 1 ? "aluno" : "alunos"} na turma.`, url: `${app}#instrutor-hoje`, regra: "lembrete" });
    }
  }
  const passouDa = (r: any) => horaAgora >= (r.q && r.q.hora !== undefined ? +r.q.hora : 9);
  /* mensalidade vai vencer / em atraso */
  const rVe = regra("vence"), rAt = regra("atraso");
  for (const [r, sinal] of [[rVe, 1], [rAt, -1]] as [any, number][]) {
    if (!r || !r.ativo || !passouDa(r) || !r.canais.some((c: string) => c === "push" || c === "email")) continue;
    const alvo = addD(pd(hoje), sinal * (+r.q.d || 0)), mes = iso(alvo).slice(0, 7);
    for (const a of ativos()) for (const m of matsAtivas(a)) {
      if (ehPlataforma(m.plano) || r.fora.includes(m.atv) || Math.min(+m.venc || 10, 28) !== alvo.getUTCDate() || pago(m, mes)) continue;
      const v = { nome: primeiro(a.nome), atividade: nomeAtv(m.atv), valor: brl(valorMat(m)), vencimento: dataBR(iso(alvo)), mes: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][+mes.slice(5) - 1] };
      const mod = valorMat(m) > 0 ? r.modelo : String(r.modelo).replace(/\s*\(\{valor\}\)/g, "").replace(/\s*\{valor\}/g, "");   /* v34: sem valor na ficha, sem "R$ 0,00" */
      paraAluno(r, a, `${r.id}:${m.id}:${mes}`, r.id === "vence" ? `Mensalidade vence dia ${v.vencimento}` : "Mensalidade em aberto", preencher(mod, v), `${app}#aluno-plano`);
    }
  }
  /* feriado: sem aula */
  const rFe = regra("feriado");
  if (rFe && rFe.ativo && passouDa(rFe)) {
    const di = iso(addD(pd(hoje), +rFe.q.d || 0)), f = semAula(di);
    if (f) for (const a of ativos()) {
      const ts = matsAtivas(a).flatMap(turmasDaMat).map((id: string) => TURMA[id]).filter((t: any) => t && !rFe.fora.includes(t.atv) && t.dia === pd(di).getUTCDay() && !(t.desde && t.desde > di) && !(t.ate && t.ate < di));
      if (!ts.length) continue;
      paraAluno(rFe, a, `feriado:${di}:${a.id}`, "Sem aula", preencher(rFe.modelo, { nome: primeiro(a.nome), data: dataBR(di), feriado: f.nome, atividade: [...new Set(ts.map((t: any) => nomeAtv(t.atv)))].join(" e ") }));
    }
  }
  /* evento: para quem se inscreveu */
  const rEv = regra("evento");
  if (rEv && rEv.ativo && passouDa(rEv)) {
    const di = iso(addD(pd(hoje), +rEv.q.d || 0));
    for (const e of S.eventos.filter((e: any) => e.data === di)) {
      /* v34: a lista do evento + os "Vou" da nuvem (aluno: id; equipe: "eq:<id>") */
      const quem = new Set<string>((e.inscritos || []).map((i: any) => i.a));
      for (const v of S.vou) if (v && v.ev === e.id) { if (v.vai) quem.add(v.a); else if (!(e.inscritos || []).some((i: any) => i.a === v.a)) quem.delete(v.a); }
      for (const k of quem) {
        if (String(k).startsWith("eq:")) {
          const p = pessoa(String(k).slice(3)); if (!p || !p.id || !rEv.canais.includes("push")) continue;
          out.push({ chave: `evento:${e.id}:${di}:${k}`, canal: "push", para: `instrutor:${p.id}`, titulo: e.nome, texto: preencher(rEv.modelo, { nome: primeiro(p.nome), evento: e.nome, horaEv: e.h || "" }), url: `${app}#instrutor-hoje`, regra: "evento" });
          continue;
        }
        const a = aluno(k); if (!a) continue;
        paraAluno(rEv, a, `evento:${e.id}:${di}:${a.id}`, e.nome, preencher(rEv.modelo, { nome: primeiro(a.nome), evento: e.nome, horaEv: e.h || "" }));
      }
    }
  }
  /* aniversário */
  const rAn = regra("aniver");
  if (rAn && rAn.ativo && passouDa(rAn)) for (const a of ativos()) {
    if (!a.nasc || a.nasc.slice(5) !== hoje.slice(5)) continue;
    if (rAn.fora.length && !matsAtivas(a).some((m: any) => !rAn.fora.includes(m.atv))) continue;
    paraAluno(rAn, a, `aniver:${hoje.slice(0, 4)}:${a.id}`, "Feliz aniversário!", preencher(rAn.modelo, { nome: primeiro(a.nome) }));
  }
  return out;
}

/* v32: push sem aparelho vira e-mail (se a administração não desligou). Lembrete de aula e "Vou" não: seriam e-mails demais. */
export const SEM_EMAIL_RESERVA = new Set(["lembrete", "vou", "teste"]);
export function emailReserva(itens: Linha[], e: { id: number; para: string; regra: string; titulo: string; texto: string; url: string }) {
  if (SEM_EMAIL_RESERVA.has(e.regra) || !e.para) return null;
  const cfg = (itens.find((r) => r.c === "config") || { d: {} }).d || {};
  if (cfg.emailSemApp === false) return null;
  const ok = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(x || "").trim());
  let email = "";
  if (e.para.startsWith("aluno:")) { const a = itens.find((r) => r.c === "alunos" && r.i === e.para.slice(6)); email = a && a.d && a.d.status !== "inativo" ? a.d.email : ""; }
  else if (e.para.startsWith("instrutor:")) { const p = itens.find((r) => r.c === "equipe" && r.i === e.para.slice(10)); email = p && p.d ? p.d.email : ""; }
  if (!ok(email)) return null;
  return { chave: `semapp:${e.id}`, canal: "email" as const, para: e.para, email: String(email).trim(), titulo: e.titulo || "Espaço Anirvana", texto: e.texto, url: e.url, regra: e.regra };
}

/* e-mail bonito e simples, com o botão para abrir o app */
export function emailHtml(titulo: string, texto: string, url: string, espaco: any) {
  const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as any)[c]);
  return `<!doctype html><html><body style="margin:0;background:#F7EBD0;font-family:Arial,Helvetica,sans-serif;color:#2C2B2B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFBF2;border-radius:18px;padding:28px">
<tr><td style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#B4531B;font-weight:bold">Espaço Anirvana</td></tr>
<tr><td style="padding-top:10px;font-size:22px;font-weight:bold;line-height:1.3">${esc(titulo)}</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:1.55">${esc(texto)}</td></tr>
<tr><td style="padding-top:22px"><a href="${esc(url)}" style="display:inline-block;background:#1F6F5C;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:12px">Abrir o app</a></td></tr>
<tr><td style="padding-top:26px;font-size:12px;color:#7A6F66;line-height:1.5">Namaskar! Para falar com o Espaço, é só responder este e-mail ou chamar no WhatsApp ${esc(espaco.tel || "")}.<br>${esc(espaco.endereco || "")} · ${esc(espaco.cidade || "")}</td></tr>
</table></td></tr></table></body></html>`;
}
