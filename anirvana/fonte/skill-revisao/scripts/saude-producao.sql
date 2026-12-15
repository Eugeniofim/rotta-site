-- Saúde do app em produção (SÓ LEITURA, só números: nenhum nome, telefone, e-mail ou texto de aviso sai daqui).
-- Rodar pelo endpoint de SQL do projeto, UM BLOCO POR VEZ (o endpoint devolve só o resultado do último comando).

-- 1) o carteiro está rodando? (deve ter respostas 200 de minuto em minuto)
select status_code, count(*) n, max(created)::text ultima
  from net._http_response where created > now() - interval '30 minutes' group by 1 order by 1;

-- 2) o que saiu nas últimas 24 h, por regra, canal e resultado
--    sem_aparelho = push para quem não ligou os avisos no celular; erro = olhar o detalhe na tabela envios
select regra, canal, status, count(*) n from anirvana.envios
 where criado_em > now() - interval '24 hours' group by 1, 2, 3 order by 1, 2, 3;

-- 3) quem tem o aviso no celular ligado (por papel). Só administração = ninguém da equipe/alunos recebe push
select papel, count(*) aparelhos from anirvana.push_subs group by 1 order by 1;

-- 4) cobertura de contato (quantos podem receber e-mail / WhatsApp)
select colecao, count(*) total,
       count(*) filter (where coalesce(dados->>'email','') like '%@%') com_email,
       count(*) filter (where length(regexp_replace(coalesce(dados->>'tel',''),'\D','','g')) >= 10) com_celular
  from anirvana.itens where colecao in ('alunos','equipe') and not apagado and coalesce(dados->>'status','') <> 'inativo' group by 1;

-- 5) regras de aviso: canais escolhidos pela administração (e-mail desligado em tudo = só push e WhatsApp manual)
select id regra, dados->'canais' canais, coalesce(dados->>'ativo','true') ativo from anirvana.itens where colecao = 'avisos' and not apagado order by 1;

-- 6) configuração que muda o envio (e-mail para quem não tem app; link do cartão preenchido?)
select coalesce(dados->>'emailSemApp','(padrão: ligado)') email_sem_app, (coalesce(dados->>'linkCartao','') <> '') tem_link_cartao
  from anirvana.itens where colecao = 'config' and not apagado;

-- 7) coisas paradas esperando a administração
select 'inscrições novas' o_que, count(*) from anirvana.itens where colecao = 'inscricoes' and not apagado and dados->>'estado' = 'nova'
union all select 'avisos de pagamento aguardando', count(*) from anirvana.itens where colecao = 'avisosPag' and not apagado and dados->>'estado' = 'aguardando'
union all select 'pedidos de alunos novos', count(*) from anirvana.itens where colecao = 'pedidos' and not apagado and dados->>'estado' = 'novo';

-- 8) o que mudou nas últimas 6 h, por coleção (mostra se o app está sincronizando)
select colecao, count(*) n, max(atualizado_em)::text ultima from anirvana.itens
 where atualizado_em > now() - interval '6 hours' group by 1 order by ultima desc;

-- 9) versões publicadas das funções (comparar com o que está no código): ver pela API de funções do projeto, não por SQL.
