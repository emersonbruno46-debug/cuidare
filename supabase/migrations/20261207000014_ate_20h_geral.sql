-- Agendamento até 20:00 (último horário de início) para todas,
-- de segunda a sábado.
update public.business_hours set close_time = '20:00' where not closed;
update public.availability_rules set end_time = '20:00'
where professional_id in ('evelyn', 'railma', 'maisa') and day_of_week between 1 and 6;
