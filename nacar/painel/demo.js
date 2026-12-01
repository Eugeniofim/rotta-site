/* =====================================================================
   Nácar · painel de demonstração
   Dados de exemplo gerados a partir de hoje, guardados só neste aparelho.
   Os pedidos feitos no site de exemplo (localStorage "nacar_pedidos") entram na agenda.
   Mensagens de WhatsApp e SMS abrem uma pré-visualização em vez de sair.
   ===================================================================== */
const DEMO = { versao: 'nacar-demo-4', chave: 'nacar_demo_versao', semeadoEm: 'nacar_demo_semeado', pedidos: 'nacar_pedidos', importados: 'nacar_pedidos_importados' };

function demoSemear() {
  const T = new Date(); T.setHours(12, 0, 0, 0);
  let semente = 11;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const agora = Date.now();
  const base = r => Object.assign(r, { criadoEm: agora, atualizadoEm: agora });
  const st = vazio();

  /* serviços: os mesmos ids do site de exemplo (sv_ + id do site) */
  const SV = [['vg', 'Verniz gel nas mãos', 'unhas', 22, 45, 21], ['gel', 'Unhas de gel', 'alongamento', 35, 90, 21], ['man', 'Manutenção de gel', 'alongamento', 28, 75, 21],
    ['rus', 'Manicure russa', 'unhas', 25, 60, 21], ['ped', 'Pedicure com verniz gel', 'spa', 30, 60, 28], ['sob', 'Design de sobrancelhas', 'olhar', 15, 30, 21],
    ['lam', 'Laminação de sobrancelhas', 'olhar', 30, 45, 42], ['pes', 'Extensão de pestanas fio a fio', 'olhar', 45, 105, 21]];
  st.servicos = SV.map(([id, nome, categoria, preco, duracao, retornoDias], i) => base({ id: 'sv_' + id, nome, categoria, preco, duracao, retornoDias, ativo: true, ordem: i }));
  const sv = id => st.servicos.find(s => s.id === 'sv_' + id);

  st.cfg = [base({ id: 'geral', studio: 'Nácar Studio', profissional: 'Rita', meta: 3000, abre: '09:00', fecha: '19:30', dias: [2, 3, 4, 5, 6], pix: '',
    clubeAtivo: true, clubeDesde: iso(addD(T, -120)), clubePorReal: 5, siteUrl: 'https://rottaguide.com/nacar/site/', whatsStudio: '' })];
  st.planos = [base({ id: 'pl_maos', nome: 'Mãos sempre prontas', preco: 75, validadeDias: 45, itens: [{ servicoId: 'sv_man', nome: 'Manutenção de gel', qtd: 2 }, { servicoId: 'sv_sob', nome: 'Design de sobrancelhas', qtd: 1 }] })];

  /* clientes de exemplo */
  const PN = ['Inês', 'Marta', 'Joana', 'Beatriz', 'Carolina', 'Sofia', 'Ana', 'Mariana', 'Teresa', 'Daniela', 'Catarina', 'Leonor', 'Matilde', 'Francisca', 'Raquel', 'Patrícia',
    'Vanessa', 'Larissa', 'Bruna', 'Camila', 'Helena', 'Filipa', 'Sara', 'Juliana', 'Margarida', 'Rafaela', 'Diana', 'Cláudia', 'Andreia', 'Tânia', 'Lúcia', 'Alice',
    'Bianca', 'Gabriela', 'Mónica', 'Isabela', 'Vera', 'Rosa', 'Fernanda', 'Luana', 'Natália', 'Paula'];
  const UN = ['Martins', 'Rocha', 'Pereira', 'Sousa', 'Ferreira', 'Lopes', 'Costa', 'Jesus', 'Lima', 'Pinto', 'Almeida', 'Gomes', 'Santos', 'Ribeiro', 'Duarte', 'Moreira',
    'Oliveira', 'Campos', 'Teixeira', 'Rodrigues', 'Nunes', 'Mendes', 'Barros', 'Carvalho', 'Silva', 'Fonseca', 'Matos', 'Correia', 'Araújo', 'Cardoso', 'Reis', 'Vieira'];
  const FORM = ['Amendoado', 'Amendoado', 'Quadrado', 'Squoval', 'Stiletto', 'Bailarina', 'Redondo'], COMP = ['Curto', 'Médio', 'Médio', 'Longo'], CURV = ['Natural', 'Curva C', 'Curva C', 'Acentuada'];
  const CORES = ['Nude rosado', 'Vermelho cereja', 'Francesinha fina', 'Cromado pérola', 'Milky white', 'Bordô', 'Nude leite', 'Rosa ballet'];
  const ORIG = ['Instagram', 'Instagram', 'Indicação', 'Indicação', 'Passou na frente', 'Google'];
  const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const NCLI = 70;
  st.clientes = Array.from({ length: NCLI }, (_, i) => PN[i % PN.length]).map((p, i) => {
    const u = UN[(i * 7 + Math.floor(i / PN.length) * 3) % UN.length], nome = `${p} ${u}`;
    let niver = addD(T, 20 + Math.floor(rnd() * 330));
    if (i === 1) niver = addD(T, 4); if (i === 6) niver = addD(T, 9);
    const email = i % 5 < 2 ? `${semAcento(p)}.${semAcento(u)}@example.com` : '';
    return base({ id: 'cli_' + i, nome, tel: `912 000 ${String(100 + i)}`, email, aceitaAvisos: !!email, aniversario: `${pad(niver.getMonth() + 1)}-${pad(niver.getDate())}`,
      instagram: '', origem: ORIG[i % ORIG.length],
      ficha: { formato: FORM[i % FORM.length], comprimento: COMP[i % COMP.length], curvatura: CURV[i % CURV.length], cor: CORES[i % CORES.length],
        alergias: i === 0 ? 'Sensível a HEMA: usar gel hipoalergénico' : i === 9 ? 'Unha fina: não lixar a placa' : '',
        obs: i === 0 ? 'Prefere manhãs. Francesinha no verão, nude no resto do ano.' : i === 3 ? 'Gosta de chá sem açúcar enquanto espera.' : '' } });
  });

  /* agenda: cada cliente volta no seu ritmo; algumas sumiram; a próxima semana já tem horários */
  const PADRAO = [['man'], ['man', 'sob'], ['vg'], ['rus'], ['gel'], ['pes'], ['man', 'ped'], ['lam'], ['vg', 'ped'], ['sob']];
  const RITMO = [21, 21, 24, 28, 21, 21, 23, 42, 28, 21];
  const visitas = [];
  st.clientes.forEach((c, i) => {
    const svs = PADRAO[i % PADRAO.length], cada = RITMO[i % RITMO.length];
    const sumida = i >= NCLI - 6, atrasada = i % 7 === 3;
    let ultima = sumida ? -(48 + Math.floor(rnd() * 25)) : atrasada ? -(cada + 3 + Math.floor(rnd() * 5)) : -Math.floor(rnd() * cada);
    for (let k = ultima; k >= -95; k -= cada + Math.floor(rnd() * 5) - 2) visitas.push({ c, k, svs });
    if (!sumida && !atrasada) { const prox = ultima + cada; if (prox >= 0 && prox <= 13) visitas.push({ c, k: prox, svs }); }
  });
  const HORAS = ['09:30', '11:00', '12:30', '14:30', '16:00', '17:30'], porDia = {};
  const agoraMinutos = new Date().getHours() * 60 + new Date().getMinutes();
  visitas.sort((a, b) => a.k - b.k).forEach(v => {
    let d = addD(T, v.k);
    for (let tent = 0; tent < 6; tent++) {
      const dw = d.getDay();
      if (dw === 0 || dw === 1) { d = addD(d, dw === 0 ? 2 : 1); continue; }
      const dia = iso(d), usados = porDia[dia] || (porDia[dia] = []);
      if (usados.length < HORAS.length) {
        const hora = HORAS.filter(h => !usados.includes(h))[Math.floor(rnd() * (HORAS.length - usados.length))];
        usados.push(hora);
        const servicos = v.svs.map(id => svRow(sv(id)));
        const passado = dia < hoje() || (dia === hoje() && hm2min(hora) + 30 < agoraMinutos);
        const faltou = passado && rnd() < 0.04;
        const a = base({ id: `ag_${v.c.id}_${dia}`, clienteId: v.c.id, data: dia, hora, servicos, duracao: soma(servicos, s => s.duracao), obs: '', sinal: null,
          status: passado ? (faltou ? 'faltou' : 'concluido') : (rnd() < 0.55 ? 'confirmado' : 'agendado') });
        if (a.status === 'concluido') {
          const valor = soma(servicos, s => s.preco), forma = ['pix', 'cartao', 'cartao', 'dinheiro'][Math.floor(rnd() * 4)];
          a.pagamento = { forma, valor, desconto: 0, pacoteId: null, cobertos: [] };
          st.caixa.push(base({ id: 'cx_' + a.id, data: dia, tipo: 'entrada', valor, forma, categoria: 'atendimento', descricao: servicos.map(s => s.nome).join(' + ') + ' · ' + v.c.nome, clienteId: v.c.id, refId: a.id }));
        }
        st.agenda.push(a);
        return;
      }
      d = addD(d, 1);
    }
  });

  /* um plano vendido, despesas do mês, materiais e pontos */
  const pk = base({ id: 'pk_1', clienteId: 'cli_2', planoId: 'pl_maos', nome: 'Mãos sempre prontas', valor: 75, forma: 'cartao', inicio: iso(addD(T, -8)), validade: iso(addD(T, 37)),
    itens: [{ servicoId: 'sv_man', nome: 'Manutenção de gel', qtd: 2, usos: [] }, { servicoId: 'sv_sob', nome: 'Design de sobrancelhas', qtd: 1, usos: [] }] });
  st.pacotes = [pk];
  st.caixa.push(base({ id: 'cx_pk_pk_1', data: pk.inicio, tipo: 'entrada', valor: 75, forma: 'cartao', categoria: 'plano', descricao: 'Mãos sempre prontas · ' + st.clientes[2].nome, clienteId: 'cli_2', refId: 'pk_1' }));
  for (let m = 0; m < 4; m++) {
    const ref = new Date(T.getFullYear(), T.getMonth() - m, 1);
    [[1, 'aluguel', 'Renda do espaço', 480, 'pix'], [6, 'material', 'Géis, bases e limas', 190, 'cartao'], [12, 'contas', 'Luz e internet', 68, 'pix'], [16, 'marketing', 'Anúncio no Instagram', 40, 'cartao']].forEach(([d, categoria, descricao, valor, forma]) => {
      const dt = new Date(ref.getFullYear(), ref.getMonth(), d);
      if (iso(dt) <= hoje()) st.caixa.push(base({ id: `cx_s_${m}_${categoria}`, data: iso(dt), tipo: 'saida', valor, forma, categoria, descricao }));
    });
  }
  st.estoque = [['Gel builder nude', 2, 3, 'frascos'], ['Base rubber', 4, 2, 'frascos'], ['Limas 180/240', 34, 20, 'un.'], ['Removedor de gel', 1, 2, 'litros'], ['Cola de pestanas', 1, 1, 'frasco'], ['Pó cromado pérola', 3, 1, 'potes']]
    .map(([nome, qtd, minimo, unidade], i) => base({ id: 'es_' + i, nome, qtd, minimo, unidade }));
  st.pontos = [base({ id: 'pt_1', clienteId: 'cli_2', tipo: 'bonus', pontos: 100, desc: 'Bônus · Indicação da Marta', data: iso(addD(T, -20)) })];

  COLS.forEach(c => { S[c] = st[c] || []; });
  DB.save(S);
  LS.set(DEMO.chave, DEMO.versao); LS.set(DEMO.semeadoEm, hoje()); LS.set(DEMO.importados, []);
}

/* pedidos feitos no site de exemplo entram na agenda */
const DEMO_HORA = { manha: '10:00', tarde: '14:30', fim: '17:30' };
function demoImportar() {
  const pedidos = LS.get(DEMO.pedidos, []) || [], feitos = new Set(LS.get(DEMO.importados, []) || []), novos = [];
  pedidos.forEach(p => {
    if (!p || !p.id || feitos.has(p.id) || !p.data) return;
    let cli = vivos('clientes').find(c => c.nome.toLowerCase() === String(p.nome || '').trim().toLowerCase());
    if (!cli) cli = gravar('clientes', { id: 'cli_site_' + p.id, nome: String(p.nome || 'Cliente do site').trim().slice(0, 60), tel: '', ficha: {}, origem: 'Site' });
    const servicos = (p.servicos || []).map(id => pega('servicos', 'sv_' + id)).filter(Boolean).map(svRow);
    if (!servicos.length) return;
    let hora = DEMO_HORA[p.periodo] || '14:30';
    const ocupadas = vivos('agenda').filter(a => a.data === p.data).map(a => a.hora);
    while (ocupadas.includes(hora) && hm2min(hora) < 19 * 60) hora = min2hm(hm2min(hora) + 30);
    gravar('agenda', { id: 'ag_site_' + p.id, clienteId: cli.id, data: p.data, hora, servicos, duracao: soma(servicos, s => s.duracao), obs: 'Pedido feito pelo site', sinal: null, status: 'agendado' });
    feitos.add(p.id); novos.push({ p, cli, hora });
  });
  LS.set(DEMO.importados, [...feitos]);
  return novos;
}
function demoAvisarNovos(novos) {
  if (!novos.length) return;
  const n = novos[novos.length - 1];
  UI.dia = n.p.data;
  if (rota() !== 'agenda') location.hash = '#agenda'; else render();
  setTimeout(() => toast(`Chegou um pedido do site: ${primeiroNome(n.cli.nome)}, ${DIAS3[deISO(n.p.data).getDay()]} ${rotCurto(n.p.data)} às ${n.hora}`), 400);
}

/* WhatsApp e SMS: pré-visualização (na demonstração nada sai para ninguém) */
waLink = (tel, texto) => '#demo-msg:' + encodeURIComponent(texto || '');
smsLink = (tel, texto) => '#demo-msg:' + encodeURIComponent(texto || '');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#demo-msg:"]');
  if (!a) return;
  e.preventDefault();
  const texto = decodeURIComponent(a.getAttribute('href').slice(10));
  setTimeout(() => abrirSheet('Mensagem pronta', `<p class="row-s multi">No seu painel, este botão abre o WhatsApp da cliente já com esta mensagem escrita. Na demonstração não sai para ninguém.</p>
    <div class="av-bolha">${esc(texto)}</div><div class="sticky-act"><button class="btn pri" type="button" data-a="fechar">Entendi</button></div>`), 80);
}, true);

/* partida da demonstração */
(function demoPartida() {
  const velho = LS.get(DEMO.semeadoEm, '') && diasEntre(LS.get(DEMO.semeadoEm, ''), hoje()) > 2;
  if (LS.get(DEMO.chave, '') !== DEMO.versao || velho || !vivos('servicos').length) demoSemear();
  if (new Date().getDate() <= 7) { const d = new Date(); d.setDate(0); UI.mes = iso(d).slice(0, 7); } /* começo do mês: o caixa abre no mês fechado */
  const novos = demoImportar();
  if (novos.length) { const n = novos[novos.length - 1]; UI.dia = n.p.data; if (!location.hash || location.hash === '#hoje') history.replaceState(null, '', '#agenda'); setTimeout(() => demoAvisarNovos([]) || toast(`Chegou um pedido do site: ${primeiroNome(n.cli.nome)}, ${DIAS3[deISO(n.p.data).getDay()]} ${rotCurto(n.p.data)} às ${n.hora}`), 700); }
  window.addEventListener('storage', e => { if (e.key === DEMO.pedidos) demoAvisarNovos(demoImportar()); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) demoAvisarNovos(demoImportar()); });
  const r = document.getElementById('demoReset');
  if (r) r.addEventListener('click', () => {
    [K.estado, K.sombra, K.fila, K.emdia, K.cofre, DEMO.chave, DEMO.semeadoEm, DEMO.importados, DEMO.pedidos, K_AV].forEach(k => { try { localStorage.removeItem(k); } catch (err) {} });
    location.hash = ''; location.reload();
  });
})();
