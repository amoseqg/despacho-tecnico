CREATE OR REPLACE FUNCTION public.obter_reincidencias_lote(p_chamado_ids uuid[])
RETURNS TABLE(chamado_id uuid, chamado_anterior_id uuid, protocolo_anterior text, tecnico_anterior text, concluido_em timestamptz, acao_realizada text)
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT ids.id, r.chamado_anterior_id, r.protocolo_anterior, r.tecnico_anterior, r.concluido_em, r.acao_realizada
  FROM (SELECT DISTINCT id FROM unnest(p_chamado_ids) AS u(id) WHERE id IS NOT NULL LIMIT 40) ids
  CROSS JOIN LATERAL public.obter_reincidencia_chamado(ids.id) r;
$function$;
REVOKE ALL ON FUNCTION public.obter_reincidencias_lote(uuid[]) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.obter_reincidencias_lote(uuid[]) TO authenticated, service_role;
