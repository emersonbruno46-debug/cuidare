-- Preços e serviços pedidos em 23/12/2026 e
-- campos para a administradora editar avisos e textos do site pelo painel.

-- 1. Campos novos
alter table public.service_categories
  add column if not exists booking_notice text
  check (booking_notice is null or char_length(booking_notice) <= 300);
comment on column public.service_categories.booking_notice is
  'Aviso que aparece no site e no agendamento dos serviços da categoria (ex.: pagamento de 25%).';

alter table public.business_settings
  add column if not exists site_texts jsonb not null default '{}'::jsonb
  check (jsonb_typeof(site_texts) = 'object');
comment on column public.business_settings.site_texts is
  'Textos do site alterados pelo painel. O que não estiver aqui usa o texto original do código.';

-- As categorias passam a ser editáveis: registrar as alterações como nas outras tabelas
drop trigger if exists audit on public.service_categories;
create trigger audit after insert or update or delete on public.service_categories
  for each row execute function private.audit_row();

-- 2. Progressiva: fica só "Progressiva", a partir de R$ 180
update public.services set
  name = 'Progressiva',
  description = 'Alisamento de alta eficácia com selagem térmica dos fios.',
  recommendations = array['Avise se você tem alergia ou sensibilidade a produtos químicos.']::text[],
  price_base = 180, price_type = 'fixed', price_min = null, price_max = null, variable_price = true
where id = 'progressiva-com-formol';

-- 3. Coloração a partir de R$ 120 e mechas a partir de R$ 600
update public.services set price_base = 120, price_type = 'fixed', price_min = null, price_max = null, variable_price = true
where id = 'coloracao';
update public.services set price_base = 600, price_type = 'fixed', price_min = null, price_max = null, variable_price = true
where id = 'mechas';

-- 4. Saem do site (ficam guardados no painel como "Fora do site")
update public.services set active = false where id in ('make-completa', 'terapia-capilar');

-- 5. Penteados e maquiagem: pagamento de 25%
update public.service_categories
set booking_notice = 'O horário só é confirmado após o pagamento de 25% do valor. Combine com a recepção pelo WhatsApp.'
where id in ('penteados', 'maquiagem');
