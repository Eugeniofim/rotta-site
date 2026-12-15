-- =====================================================================
-- SALA "anirvana" · parte 2: AVISOS DE VERDADE (celular e e-mail)
-- push_subs  = cada celular/computador que ligou os avisos
-- envios     = a fila do carteiro (chave única: ninguém recebe duas vezes)
-- srv        = coisas do servidor (chave pública do push, senha do carteiro)
-- O carteiro (função anirvana-carteiro) roda a cada minuto pelo pg_cron.
-- Idempotente: pode rodar de novo.
-- =====================================================================
create table if not exists anirvana.push_subs (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  papel text not null,
  quem text not null,
  alunos text[],
  aparelho text,
  criado_em timestamptz not null default now(),
  visto_em timestamptz not null default now());

create table if not exists anirvana.envios (
  id bigserial primary key,
  chave text not null unique,
  canal text not null check (canal in ('push', 'email')),
  para text not null,                 -- adm | aluno:<id> | instrutor:<id> | email
  email text,
  titulo text,
  texto text not null,
  url text,
  regra text,
  criado_em timestamptz not null default now(),
  enviado_em timestamptz,
  status text not null default 'fila',   -- fila | ok | sem_aparelho | erro
  detalhe text);
create index if not exists envios_status on anirvana.envios (status, criado_em);

create table if not exists anirvana.srv (k text primary key, v text not null);
insert into anirvana.srv (k, v) values ('carteiro', anirvana.novo_token()) on conflict (k) do nothing;

alter table anirvana.push_subs enable row level security;
alter table anirvana.envios enable row level security;
alter table anirvana.srv enable row level security;
revoke all on anirvana.push_subs, anirvana.envios, anirvana.srv from public, anon, authenticated;
revoke all on all sequences in schema anirvana from public, anon, authenticated;

-- ---------- o app: ligar e desligar os avisos neste aparelho ----------
create or replace function anirvana.push_chave() returns text
language sql stable security definer set search_path = anirvana, public
as $$ select v from anirvana.srv where k = 'vapid_publica' $$;

create or replace function anirvana.push_assinar(p_token text, p_endpoint text, p_p256dh text, p_auth text)
returns jsonb language plpgsql security definer set search_path = anirvana, public as $$
declare a anirvana.aparelhos := anirvana.sessao(p_token);
begin
  if coalesce(p_endpoint, '') !~ '^https://' or length(p_endpoint) > 1000 or coalesce(p_p256dh, '') = '' or coalesce(p_auth, '') = '' then
    return jsonb_build_object('erro', 'Assinatura inválida.');
  end if;
  insert into anirvana.push_subs (endpoint, p256dh, auth, papel, quem, alunos, aparelho)
  values (p_endpoint, p_p256dh, p_auth, a.papel, a.quem, a.alunos, a.aparelho)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, papel = excluded.papel,
    quem = excluded.quem, alunos = excluded.alunos, aparelho = excluded.aparelho, visto_em = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function anirvana.push_desligar(p_token text, p_endpoint text) returns jsonb
language plpgsql security definer set search_path = anirvana, public as $$
declare a anirvana.aparelhos := anirvana.sessao(p_token);
begin
  delete from anirvana.push_subs where endpoint = p_endpoint;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- o carteiro (só com a senha dele, que nunca sai do banco a não ser para a própria função) ----------
create or replace function anirvana.carteiro_confere(p_senha text) returns void
language plpgsql stable security definer set search_path = anirvana, public as $$
begin
  if p_senha is null or p_senha <> (select v from anirvana.srv where k = 'carteiro') then raise exception 'carteiro: senha'; end if;
end $$;

-- os dados que o carteiro precisa para decidir quem recebe o quê (sem CPF)
create or replace function anirvana.carteiro_dados(p_senha text) returns jsonb
language plpgsql stable security definer set search_path = anirvana, public as $$
begin
  perform anirvana.carteiro_confere(p_senha);
  return jsonb_build_object(
    'agora', now(),
    'itens', coalesce((select jsonb_agg(jsonb_build_object('c', colecao, 'i', id, 'd',
                case when colecao = 'alunos' then dados - 'cpf' - 'ficha' else dados end, 't', atualizado_em))
              from anirvana.itens
             where not apagado and (colecao = any (array['alunos','pagamentos','avisosPag','inscricoes','subs','avisosLivres','eventos',
                   'avisos','regras','config','feriados','periodos','turmasNovas','turmasFora','turmaInstr','turmaAjuste','atividades','equipe','pedidos'])
                   or (colecao = 'aulas' and (dados->>'cancelada' = 'true' or dados->>'mudou' = 'true') and id >= to_char(now() - interval '2 days', 'YYYY-MM-DD'))   -- v28: aula cancelada não tem lembrete; v30: mudada só num dia
                   or (colecao = 'vou' and atualizado_em > now() - interval '2 hours'))), '[]'::jsonb),   -- v30: "Vou" do aluno avisa a professora
    'subs', coalesce((select jsonb_agg(jsonb_build_object('papel', papel, 'quem', quem, 'alunos', alunos)) from anirvana.push_subs), '[]'::jsonb));
end $$;

-- põe na fila; devolve só o que é novo (a chave única impede repetir)
create or replace function anirvana.carteiro_enfileirar(p_senha text, p_itens jsonb) returns jsonb
language plpgsql security definer set search_path = anirvana, public as $$
declare novos jsonb;
begin
  perform anirvana.carteiro_confere(p_senha);
  with ins as (
    insert into anirvana.envios (chave, canal, para, email, titulo, texto, url, regra)
    select x->>'chave', x->>'canal', x->>'para', x->>'email', left(x->>'titulo', 120), left(x->>'texto', 1500), x->>'url', x->>'regra'
      from jsonb_array_elements(coalesce(p_itens, '[]'::jsonb)) x
     where coalesce(x->>'chave', '') <> '' and x->>'canal' in ('push', 'email') and coalesce(x->>'texto', '') <> ''
    on conflict (chave) do nothing
    returning id)
  select coalesce(jsonb_agg(id), '[]'::jsonb) into novos from ins;
  return jsonb_build_object('novos', novos);
end $$;

-- o que está na fila agora, com os aparelhos de cada destinatário
create or replace function anirvana.carteiro_fila(p_senha text) returns jsonb
language plpgsql stable security definer set search_path = anirvana, public as $$
begin
  perform anirvana.carteiro_confere(p_senha);
  return coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'canal', e.canal, 'para', e.para, 'email', e.email,
      'titulo', e.titulo, 'texto', e.texto, 'url', e.url, 'regra', e.regra,
      'subs', case when e.canal = 'push' then coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth))
                 from anirvana.push_subs s
                where (e.para = 'adm' and s.papel in ('dono', 'adm'))
                   or (e.para like 'aluno:%' and s.papel = 'aluno' and substr(e.para, 7) = any (s.alunos))
                   or (e.para like 'instrutor:%' and s.papel = 'instrutor' and s.quem = substr(e.para, 11))), '[]'::jsonb) end)
      order by e.id)
    from anirvana.envios e where e.status = 'fila' and e.criado_em > now() - interval '2 days' limit 300), '[]'::jsonb);
end $$;

create or replace function anirvana.carteiro_marcar(p_senha text, p_marcas jsonb, p_mortos text[] default '{}') returns jsonb
language plpgsql security definer set search_path = anirvana, public as $$
begin
  perform anirvana.carteiro_confere(p_senha);
  update anirvana.envios e set status = m->>'status', detalhe = left(m->>'detalhe', 300), enviado_em = now()
    from jsonb_array_elements(coalesce(p_marcas, '[]'::jsonb)) m where e.id = (m->>'id')::bigint;
  delete from anirvana.push_subs where endpoint = any (coalesce(p_mortos, '{}'));
  delete from anirvana.envios where criado_em < now() - interval '120 days';
  return jsonb_build_object('ok', true);
end $$;

-- a administração vê no app o que o carteiro mandou
create or replace function anirvana.carteiro_historico(p_token text) returns jsonb
language plpgsql stable security definer set search_path = anirvana, public as $$
declare a anirvana.aparelhos := anirvana.sessao(p_token);
begin
  if a.papel not in ('dono', 'adm') then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('canal', canal, 'para', para, 'email', email, 'titulo', titulo, 'texto', texto,
      'regra', regra, 'status', status, 'em', coalesce(enviado_em, criado_em)) order by id desc)
    from (select * from anirvana.envios order by id desc limit 60) x), '[]'::jsonb)
    || jsonb_build_array(jsonb_build_object('aparelhos', (select jsonb_object_agg(papel, n) from (select papel, count(*) n from anirvana.push_subs group by papel) y),
         -- v28: quem ligou os avisos (para a administração saber quem falta)
         'ligados', coalesce((select jsonb_agg(jsonb_build_object('papel', papel, 'quem', quem, 'alunos', to_jsonb(alunos), 'aparelho', aparelho, 'visto', visto_em)) from anirvana.push_subs), '[]'::jsonb)));
end $$;

revoke execute on all functions in schema anirvana from public, anon, authenticated;
grant execute on function anirvana.entrar(text, text, text, text) to anon, authenticated;
grant execute on function anirvana.sair(text) to anon, authenticated;
grant execute on function anirvana.puxar(text, timestamptz, text, text) to anon, authenticated;
grant execute on function anirvana.enviar(text, jsonb) to anon, authenticated;
grant execute on function anirvana.inscrever(jsonb) to anon, authenticated;
grant execute on function anirvana.novo_acesso(text, text, text, text) to anon, authenticated;
grant execute on function anirvana.push_chave() to anon, authenticated;
grant execute on function anirvana.push_assinar(text, text, text, text) to anon, authenticated;
grant execute on function anirvana.push_desligar(text, text) to anon, authenticated;
grant execute on function anirvana.carteiro_historico(text) to anon, authenticated;
grant execute on function anirvana.carteiro_dados(text) to anon, authenticated, service_role;
grant execute on function anirvana.carteiro_enfileirar(text, jsonb) to anon, authenticated, service_role;
grant execute on function anirvana.carteiro_fila(text) to anon, authenticated, service_role;
grant execute on function anirvana.carteiro_marcar(text, jsonb, text[]) to anon, authenticated, service_role;

select 'avisos da sala anirvana prontos' as resultado;
