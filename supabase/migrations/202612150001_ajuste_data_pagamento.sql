-- Ajuste da data de contabilização, com histórico administrativo.
-- Preserva concluido_em e data_execucao do chamado.
create table if not exists public.historico_datas_pagamento (
  id uuid primary key default gen_random_uuid(),
  chamado_id uuid references public.chamados(id) on delete set null,
  protocolo text not null,
  data_anterior date not null,
  data_nova date not null,
  motivo text not null check (char_length(btrim(motivo)) between 3 and 2000),
  alterado_por uuid references public.perfis(id) on delete set null,
  alterado_por_nome text not null,
  alterado_em timestamptz not null default now()
);
create index if not exists historico_datas_pagamento_chamado_idx
  on public.historico_datas_pagamento(chamado_id, alterado_em desc);
alter table public.historico_datas_pagamento enable row level security;
revoke all on public.historico_datas_pagamento from public, anon, authenticated;
grant select on public.historico_datas_pagamento to authenticated;
create policy historico_datas_pagamento_admin_leitura
  on public.historico_datas_pagamento for select to authenticated
  using ((select public.usuario_e_admin()));

-- Serializa ajustes e registros de pagamento do mesmo técnico.
create or replace function public.travar_periodo_pagamento_tecnico()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('despacho_pagamento:' || old.tecnico_id::text, 0));
    return old;
  end if;
  if tg_op = 'UPDATE' and old.tecnico_id is distinct from new.tecnico_id then
    raise exception 'Não é permitido transferir um pagamento confirmado para outro técnico.';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('despacho_pagamento:' || new.tecnico_id::text, 0));
  return new;
end;
$$;
revoke all on function public.travar_periodo_pagamento_tecnico() from public, anon, authenticated;
create trigger pagamentos_periodos_trava_data
  before insert or update or delete on public.pagamentos_periodos_tecnicos
  for each row execute function public.travar_periodo_pagamento_tecnico();

create or replace function public.ajustar_data_pagamento_atividade(
  p_chamado_id uuid, p_data date, p_motivo text, p_data_anterior date,
  p_periodo_inicio date, p_periodo_fim date
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_admin public.perfis%rowtype;
  v_chamado public.chamados%rowtype;
  v_anterior date;
  v_historico uuid;
begin
  select * into v_admin from public.perfis
   where id = (select auth.uid()) and tipo = 'admin' and ativo = true;
  if not found then
    raise exception 'Somente administradores ativos podem alterar a data de pagamento.' using errcode = '42501';
  end if;
  if p_motivo is null or char_length(btrim(p_motivo)) not between 3 and 2000 then
    raise exception 'Informe o motivo da alteração, com 3 a 2000 caracteres.' using errcode = '22023';
  end if;
  select * into v_chamado from public.chamados where id = p_chamado_id for update;
  if not found or v_chamado.status <> 'concluida' or v_chamado.tecnico_id is null then
    raise exception 'O chamado precisa estar concluído e associado a um técnico.';
  end if;
  if not exists (select 1 from public.aprovacoes where chamado_id = p_chamado_id and status = 'aprovado')
     or not exists (select 1 from public.execucoes where chamado_id = p_chamado_id and not coalesce(pagamento_excluido, false)) then
    raise exception 'Somente serviços aprovados e com valor ativo podem ser movidos.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('despacho_pagamento:' || v_chamado.tecnico_id::text, 0));
  select coalesce(
    (select data_contabilizacao from public.ajustes_periodo_pagamento where chamado_id = p_chamado_id),
    (v_chamado.concluido_em at time zone 'America/Recife')::date, v_chamado.data_execucao
  ) into v_anterior;
  if v_anterior is null or p_data_anterior is distinct from v_anterior then
    raise exception 'A data foi alterada ou não está disponível. Atualize o relatório.' using errcode = '40001';
  end if;
  if p_periodo_inicio is null or p_periodo_fim is null or p_data is null
     or p_periodo_inicio <= v_anterior or p_periodo_fim < p_periodo_inicio
     or p_periodo_fim - p_periodo_inicio > 31
     or p_data not between p_periodo_inicio and p_periodo_fim then
    raise exception 'Escolha uma data dentro do próximo período de pagamento.' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.pagamentos_periodos_tecnicos
     where tecnico_id = v_chamado.tecnico_id
       and (v_anterior between periodo_inicio and periodo_fim
            or daterange(periodo_inicio, periodo_fim, '[]') && daterange(p_periodo_inicio, p_periodo_fim, '[]'))
  ) then
    raise exception 'O período de origem ou destino já possui pagamento confirmado. Confira o histórico antes de ajustar.';
  end if;

  insert into public.ajustes_periodo_pagamento(chamado_id, data_contabilizacao, alterado_por, alterado_em)
  values (p_chamado_id, p_data, v_admin.id, now())
  on conflict (chamado_id) do update set
    data_contabilizacao = excluded.data_contabilizacao,
    alterado_por = excluded.alterado_por, alterado_em = excluded.alterado_em;

  insert into public.historico_datas_pagamento(chamado_id, protocolo, data_anterior, data_nova, motivo, alterado_por, alterado_por_nome)
  values (p_chamado_id, v_chamado.protocolo, v_anterior, p_data, btrim(p_motivo), v_admin.id, v_admin.nome)
  returning id into v_historico;

  return jsonb_build_object('historico_id', v_historico, 'data_contabilizacao', p_data,
    'alterado_por_nome', v_admin.nome, 'alterado_em', now());
end;
$$;
revoke all on function public.ajustar_data_pagamento_atividade(uuid,date,text,date,date,date) from public, anon;
grant execute on function public.ajustar_data_pagamento_atividade(uuid,date,text,date,date,date) to authenticated;
-- Escritas passam pelo RPC auditado. A leitura existente permanece disponível.
revoke insert, update, delete, truncate, references, trigger on public.ajustes_periodo_pagamento from anon, authenticated;
