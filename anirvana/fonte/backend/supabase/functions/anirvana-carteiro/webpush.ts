/* Web Push sem biblioteca: só a criptografia do próprio Deno (WebCrypto).
   - VAPID (RFC 8292): a assinatura que prova ao Google/Apple/Mozilla que o aviso é da Gliki Sô.
   - aes128gcm (RFC 8291): a mensagem vai cifrada; só o celular da cliente abre.
   Conferido contra o exemplo do próprio RFC 8291 (testes/webpush.test.ts). */

const te = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;
const txt = (s: string): Bytes => new Uint8Array(te.encode(s));

export function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function deB64url(s: string): Bytes {
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(t + "===".slice((t.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function junta(...partes: Uint8Array[]): Bytes {
  const out = new Uint8Array(partes.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of partes) { out.set(p, i); i += p.length; }
  return out;
}
async function hkdf(sal: Bytes, ikm: Bytes, info: Bytes, bytes: number): Promise<Bytes> {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, k, bytes * 8));
}

export type Inscricao = { endpoint: string; p256dh: string; auth: string };
export type Vapid = { publica: string; privada: string; contato: string }; // publica: 65 bytes em base64url; privada: o "d" (32 bytes)

/* Cifra a mensagem para um celular. `fixo` só existe para o teste do RFC (chave e sal conhecidos). */
export async function cifrar(
  texto: Bytes, p256dh: string, auth: string,
  fixo?: { privada: JsonWebKey; publica: Bytes; sal: Bytes },
): Promise<Bytes> {
  const uaPublica = deB64url(p256dh);
  const segredo = deB64url(auth);
  let minha: CryptoKey, minhaPublica: Bytes;
  if (fixo) {
    minha = await crypto.subtle.importKey("jwk", fixo.privada, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    minhaPublica = fixo.publica;
  } else {
    const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
    minha = par.privateKey;
    minhaPublica = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  }
  const sal = fixo ? fixo.sal : crypto.getRandomValues(new Uint8Array(16));
  const dela = await crypto.subtle.importKey("raw", uaPublica, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: dela }, minha, 256));

  const ikm = await hkdf(segredo, ecdh, junta(txt("WebPush: info\0"), uaPublica, minhaPublica), 32);
  const cek = await hkdf(sal, ikm, txt("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(sal, ikm, txt("Content-Encoding: nonce\0"), 12);

  const chave = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, chave, junta(texto, new Uint8Array([2]))));

  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return junta(sal, rs, new Uint8Array([minhaPublica.length]), minhaPublica, cifrado);
}

/* A chave privada do VAPID em formato que o WebCrypto aceita (precisa do x e y, que saem da pública). */
export function jwkDaVapid(v: Vapid): JsonWebKey {
  const pub = deB64url(v.publica);
  return { kty: "EC", crv: "P-256", d: v.privada, x: b64url(pub.slice(1, 33)), y: b64url(pub.slice(33, 65)), ext: true };
}

const assinaturas = new Map<string, { jwt: string; vale: number }>();
export async function cabecalhoVapid(endpoint: string, v: Vapid): Promise<string> {
  const aud = new URL(endpoint).origin;
  const agora = Math.floor(Date.now() / 1000);
  const guardada = assinaturas.get(aud);
  if (guardada && guardada.vale - agora > 600) return `vapid t=${guardada.jwt}, k=${v.publica}`;
  const vale = agora + 12 * 3600;
  const cab = b64url(txt(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const corpo = b64url(txt(JSON.stringify({ aud, exp: vale, sub: v.contato })));
  const chave = await crypto.subtle.importKey("jwk", jwkDaVapid(v), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const ass = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, chave, txt(cab + "." + corpo)));
  const jwt = cab + "." + corpo + "." + b64url(ass);
  assinaturas.set(aud, { jwt, vale });
  return `vapid t=${jwt}, k=${v.publica}`;
}

/* Manda para um celular. Devolve "ok", "morto" (a cliente desligou ou trocou de aparelho: apagar) ou "falhou". */
export async function enviar(sub: Inscricao, mensagem: unknown, v: Vapid, ttl = 86400): Promise<{ resultado: "ok" | "morto" | "falhou"; status: number }> {
  try {
    const corpo = await cifrar(txt(JSON.stringify(mensagem)), sub.p256dh, sub.auth);
    const r = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        Authorization: await cabecalhoVapid(sub.endpoint, v),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: String(ttl),
        /* "high": o Android entrega na hora, mesmo com o celular parado (economia de bateria). Com "normal" o aviso esperava a pessoa abrir o celular. */
        Urgency: "high",
      },
      body: corpo,
    });
    await r.body?.cancel();
    if (r.status >= 200 && r.status < 300) return { resultado: "ok", status: r.status };
    if (r.status === 404 || r.status === 410) return { resultado: "morto", status: r.status };
    return { resultado: "falhou", status: r.status };
  } catch (e) {
    console.log("[glikiso-push] erro ao enviar", String(e).slice(0, 200));
    return { resultado: "falhou", status: 0 };
  }
}
