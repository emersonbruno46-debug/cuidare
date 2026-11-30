-- ═════════════════════════════════════════════
-- Horário próprio da Evelyn (07:00, último início 19:00, segunda a sábado),
-- novas durações dos serviços de unhas e combo "Esmaltação em Gel + Pé".
--
-- availability_rules.end_time passa a ser o ÚLTIMO HORÁRIO DE INÍCIO,
-- igual a business_hours.close_time.
-- ═════════════════════════════════════════════

-- 1. Salão abre às 07:00 (quem não tem horário próprio continua às 08:00 abaixo)
update public.business_hours set open_time = '07:00' where not closed;

-- 2. Horário próprio de cada profissional ativa
delete from public.availability_rules where professional_id in ('evelyn', 'railma', 'maisa');

insert into public.availability_rules (professional_id, day_of_week, start_time, end_time)
select 'evelyn', d, '07:00', '19:00' from generate_series(1, 6) d;

insert into public.availability_rules (professional_id, day_of_week, start_time, end_time)
select p, d, '08:00', '19:30' from unnest(array['railma', 'maisa']) p, generate_series(1, 6) d;

-- 3. Durações (unhas: só a Evelyn atende)
update public.services set duration = 90  where id = 'esmaltacao-gel';
update public.services set duration = 120 where id = 'pe-e-mao';
update public.services set duration = 60  where id in ('manicure-simples', 'pedicure-simples');

-- 4. Combo novo, sem preço no site (aparece "A combinar")
insert into public.services (id, name, category, price_base, price_type, duration, description, recommendations, variable_price, professional_ids, flow_type, sort_order)
values ('gel-e-pe', 'Esmaltação em Gel + Pé', 'unhas', 0, 'fixed', 150,
        'Esmaltação em gel nas mãos e cuidado completo dos pés na mesma sessão.',
        '{}', false, '{}', 'agendamento_direto', 25)
on conflict (id) do nothing;
update public.services set sort_order = 26 where id = 'so-pintar';
update public.services set sort_order = 27 where id = 'spa-dos-pes';
update public.services set sort_order = 28 where id = 'spa-pes-pedicure';

-- 5. Regra da profissional: o início precisa estar até o último horário
create or replace function private.slot_unavailable_reason(
  p_professional_id text,
  p_date            date,
  p_start           time,
  p_duration        int,
  p_exclude_booking uuid default null
)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_dow   int  := extract(dow from p_date)::int;
  v_end   time := p_start + p_duration * interval '1 minute';
  v_hours public.business_hours;
  v_has_rules boolean;
begin
  if p_duration <= 0 or extract(epoch from p_start) / 60 + p_duration > 1440 then
    return 'Duração inválida.';
  end if;

  -- 1. Expediente do salão (close_time = último horário de início)
  select * into v_hours from public.business_hours where day_of_week = v_dow;
  if not found or v_hours.closed then
    return 'O salão não abre neste dia.';
  end if;
  if p_start < v_hours.open_time or p_start > v_hours.close_time then
    return 'Horário fora do expediente.';
  end if;

  -- 2. Intervalo de almoço do salão
  if v_hours.break_start is not null and p_start < v_hours.break_end and v_end > v_hours.break_start then
    return 'Horário cai no intervalo de almoço.';
  end if;

  -- 3. Horário próprio da profissional (end_time = último horário de início)
  select exists (
    select 1 from public.availability_rules r
    where r.professional_id = p_professional_id and r.day_of_week = v_dow and r.active
  ) into v_has_rules;

  if v_has_rules and not exists (
    select 1 from public.availability_rules r
    where r.professional_id = p_professional_id and r.day_of_week = v_dow and r.active
      and p_start >= r.start_time and p_start <= r.end_time
      and not (r.break_start is not null and p_start < r.break_end and v_end > r.break_start)
  ) then
    return 'Fora do horário de atendimento da profissional.';
  end if;

  -- 4. Folgas, férias e bloqueios
  if exists (
    select 1 from public.schedule_blocks b
    where b.professional_id = p_professional_id
      and (b.date is null or b.date = p_date)
      and (b.all_day or (p_start < b.end_time and v_end > b.start_time))
  ) then
    return 'A profissional não atende neste horário.';
  end if;

  -- 5. Outros agendamentos ativos
  if exists (
    select 1 from public.bookings k
    where k.professional_id = p_professional_id
      and k.date = p_date
      and k.status <> 'cancelado'
      and (p_exclude_booking is null or k.id <> p_exclude_booking)
      and p_start < k.end_time and v_end > k.start_time
  ) then
    return 'Horário já reservado.';
  end if;

  return null;
end;
$$;
