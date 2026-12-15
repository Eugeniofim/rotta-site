/* anirvana-carteiro — o carteiro do Espaço Anirvana.
   Roda sozinho a cada minuto (pg_cron no banco). A cada rodada:
     1) pergunta ao banco os dados da sala (sem CPF);
     2) decide quem recebe o quê agora (regras.ts: inscrição nova, recibo, lembrete de aula, vencimento...);
     3) põe na fila (a chave única impede repetir) e entrega: aviso no celular (Web Push) e e-mail (Brevo).
        Push que não acha aparelho vira e-mail para quem tem e-mail na ficha (v32; a administração pode desligar).
   Só roda com a senha do carteiro, que mora no banco (anirvana.srv) e vem no cabeçalho x-carteiro.
   Segredos: ANIRVANA_VAPID_PUBLICA, ANIRVANA_VAPID_PRIVADA, BREVO_API_KEY. */
import { planejar, emailHtml, emailReserva } from "./regras.ts";
import { enviar, type Vapid } from "./webpush.ts";
import base from "./base.ts";

const URL_BANCO = Deno.env.get("SUPABASE_URL")!;
const CHAVE_PUBLICA = "sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2";   /* a publicável: quem protege é a senha do carteiro */
const BREVO = Deno.env.get("BREVO_API_KEY") || "";
const REMETENTE = "nao-responda@avisos.eugeniofim.com";

const json = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
async function banco(fn: string, args: unknown) {
  const r = await fetch(`${URL_BANCO}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: CHAVE_PUBLICA, "Content-Type": "application/json", "Content-Profile": "anirvana", "Accept-Profile": "anirvana" },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
  const senha = req.headers.get("x-carteiro") || "";
  if (senha.length < 20) return json({ erro: "sem senha" }, 401);
  const pedido = await req.json().catch(() => ({})) as { teste_email?: boolean };
  try {
    const dados = await banco("carteiro_dados", { p_senha: senha });
    const planos = planejar(dados, base as any);
    if (pedido.teste_email) planos.push({ chave: `teste-email:${new Date().toISOString().slice(0, 13)}`, canal: "email", para: "adm", email: (base as any).espaco.email,
      titulo: "Os e-mails do app estão ligados", texto: "Este é um teste do app do Espaço Anirvana. Daqui para frente, inscrição nova chega aqui por e-mail, e os alunos recebem recibo e lembretes conforme as regras de aviso do app.", url: (base as any).app, regra: "teste" });
    const novos = planos.length ? await banco("carteiro_enfileirar", { p_senha: senha, p_itens: planos }) : { novos: [] };
    const fila = await banco("carteiro_fila", { p_senha: senha }) as any[];
    const publica = Deno.env.get("ANIRVANA_VAPID_PUBLICA"), privada = Deno.env.get("ANIRVANA_VAPID_PRIVADA");
    const v: Vapid = { publica: publica || "", privada: privada || "", contato: "https://rottaguide.com" };
    const marcas: { id: number; status: string; detalhe?: string }[] = [], mortos: string[] = [], reserva: any[] = [];
    for (const e of fila) {
      if (e.canal === "push") {
        if (!publica || !privada) { marcas.push({ id: e.id, status: "erro", detalhe: "sem chaves do push" }); continue; }
        if (!e.subs || !e.subs.length) {
          const r = emailReserva(dados.itens || [], e);   /* v32: quem não tem o app recebe por e-mail (sai na próxima rodada) */
          if (r) reserva.push(r);
          marcas.push({ id: e.id, status: "sem_aparelho", detalhe: r ? "sem aparelho: foi por e-mail" : "ninguém ligou os avisos nesse papel" });
          continue;
        }
        const res = await Promise.all(e.subs.map((s: any) => enviar(s, { titulo: e.titulo || "Espaço Anirvana", texto: e.texto, url: e.url, tag: e.regra || "aviso" }, v)));
        res.forEach((x, k) => { if (x.resultado === "morto") mortos.push(e.subs[k].endpoint); });
        const ok = res.filter((x) => x.resultado === "ok").length;
        marcas.push({ id: e.id, status: ok ? "ok" : "erro", detalhe: `${ok}/${res.length} aparelhos · ${res.map((x) => x.status).join(",")}` });
      } else {
        if (!BREVO) { marcas.push({ id: e.id, status: "erro", detalhe: "sem BREVO_API_KEY" }); continue; }
        const r = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": BREVO, "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            sender: { name: "Espaço Anirvana", email: REMETENTE }, to: [{ email: e.email }],
            replyTo: { email: (base as any).espaco.email, name: "Espaço Anirvana" },
            subject: e.titulo || "Espaço Anirvana", htmlContent: emailHtml(e.titulo || "Espaço Anirvana", e.texto, e.url || (base as any).app, (base as any).espaco),
            textContent: `${e.texto}\n\nAbrir o app: ${e.url || (base as any).app}\n\nEspaço Anirvana · responda este e-mail para falar com o Espaço.`, tags: ["anirvana-" + (e.regra || "aviso")],
          }),
        });
        const t = r.ok ? "" : (await r.text()).slice(0, 150);
        if (r.ok) await r.body?.cancel();
        marcas.push({ id: e.id, status: r.ok ? "ok" : "erro", detalhe: r.ok ? "enviado" : `brevo ${r.status} ${t}` });
      }
    }
    if (marcas.length || mortos.length) await banco("carteiro_marcar", { p_senha: senha, p_marcas: marcas, p_mortos: mortos });
    if (reserva.length) await banco("carteiro_enfileirar", { p_senha: senha, p_itens: reserva });
    return json({ planejados: planos.length, novos: (novos?.novos || []).length, entregues: marcas.filter((m) => m.status === "ok").length, marcas });
  } catch (e) {
    console.log("[anirvana-carteiro]", String((e as Error).message || e).slice(0, 300));
    return json({ erro: String((e as Error).message || e).slice(0, 200) }, 500);
  }
});
