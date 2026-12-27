-- Jalankan manual di Supabase SQL Editor. Hanya teks yang ditampilkan di situs.
-- ID, URL, harga, jumlah, status, dan catatan pesanan tetap seperti semula.
begin;

create function pg_temp.yelmora_clean_emoji(text)
returns text
language sql
immutable strict
as $clean$
  with pattern(regex) as (
    values (U&'([#*0-9]\FE0F?\20E3|[\2197\27A1]\FE0F|[\2600-\26FF\2700-\27A0\27A2-\27BF\2B50\2B55\2B05-\2B07\2194-\2195\2196\2198-\2199\21A9-\21AA\231A-\231B\23E9-\23F3\23F8-\23FA\25AA-\25AB\25FB-\25FE\25B6\25C0\+01F000-\+01FAFF\+0E0020-\+0E007F][\FE0E\FE0F\200D]*|[\FE0F])+')
  ),
  stripped(value) as (
    select regexp_replace($1, '[ \t]*(' || regex || '[ \t]*)+', ' ', 'g')
    from pattern
    where $1 ~ regex
  )
  select coalesce(
    (select btrim(regexp_replace(value, '[ \t]+([.,!?;:])', '\1', 'g')) from stripped),
    $1
  )
$clean$;

create function pg_temp.yelmora_clean_emoji_json(jsonb)
returns jsonb
language sql
immutable strict
as $clean$
  select case jsonb_typeof($1)
    when 'string' then to_jsonb(pg_temp.yelmora_clean_emoji($1 #>> '{}'))
    when 'array' then coalesce((
      select jsonb_agg(pg_temp.yelmora_clean_emoji_json(item) order by position)
      from jsonb_array_elements($1) with ordinality as items(item, position)
    ), '[]'::jsonb)
    when 'object' then coalesce((
      select jsonb_object_agg(key, pg_temp.yelmora_clean_emoji_json(value))
      from jsonb_each($1)
    ), '{}'::jsonb)
    else $1
  end
$clean$;

with cleaned as (
  select source.id,
    pg_temp.yelmora_clean_emoji(source.name) as name,
    pg_temp.yelmora_clean_emoji(source.description) as description
  from public.categories as source
)
update public.categories as target
set name = cleaned.name,
    description = cleaned.description
from cleaned
where target.id = cleaned.id
  and (target.name, target.description)
    is distinct from (cleaned.name, cleaned.description);

with cleaned as (
  select source.id,
    pg_temp.yelmora_clean_emoji(source.name) as name,
    pg_temp.yelmora_clean_emoji(source.description) as description,
    pg_temp.yelmora_clean_emoji(source.eta) as eta,
    pg_temp.yelmora_clean_emoji(source.warranty) as warranty,
    pg_temp.yelmora_clean_emoji(source.needs_info) as needs_info,
    array(
      select pg_temp.yelmora_clean_emoji(item)
      from unnest(source.badges) with ordinality as items(item, position)
      where item is null or item = '' or pg_temp.yelmora_clean_emoji(item) <> ''
      order by position
    ) as badges,
    array(
      select pg_temp.yelmora_clean_emoji(item)
      from unnest(source.rules) with ordinality as items(item, position)
      where item is null or item = '' or pg_temp.yelmora_clean_emoji(item) <> ''
      order by position
    ) as rules
  from public.services as source
)
update public.services as target
set name = cleaned.name,
    description = cleaned.description,
    eta = cleaned.eta,
    warranty = cleaned.warranty,
    needs_info = cleaned.needs_info,
    badges = cleaned.badges,
    rules = cleaned.rules
from cleaned
where target.id = cleaned.id
  and (
    target.name is distinct from cleaned.name
    or target.description is distinct from cleaned.description
    or target.eta is distinct from cleaned.eta
    or target.warranty is distinct from cleaned.warranty
    or target.needs_info is distinct from cleaned.needs_info
    or target.badges is distinct from cleaned.badges
    or target.rules is distinct from cleaned.rules
  );

with cleaned as (
  select source.id,
    pg_temp.yelmora_clean_emoji(source.name) as name,
    pg_temp.yelmora_clean_emoji(source.description) as description
  from public.bundles as source
)
update public.bundles as target
set name = cleaned.name,
    description = cleaned.description
from cleaned
where target.id = cleaned.id
  and (target.name, target.description)
    is distinct from (cleaned.name, cleaned.description);

with cleaned as (
  select source.id,
    pg_temp.yelmora_clean_emoji(source.title) as title,
    pg_temp.yelmora_clean_emoji(source.description) as description
  from public.portfolio_items as source
)
update public.portfolio_items as target
set title = cleaned.title,
    description = cleaned.description
from cleaned
where target.id = cleaned.id
  and (target.title, target.description)
    is distinct from (cleaned.title, cleaned.description);

with cleaned as (
  select source.id,
    pg_temp.yelmora_clean_emoji(source.name) as name,
    pg_temp.yelmora_clean_emoji(source.role) as role,
    pg_temp.yelmora_clean_emoji(source.quote) as quote
  from public.testimonials as source
)
update public.testimonials as target
set name = cleaned.name,
    role = cleaned.role,
    quote = cleaned.quote
from cleaned
where target.id = cleaned.id
  and (target.name, target.role, target.quote)
    is distinct from (cleaned.name, cleaned.role, cleaned.quote);

with cleaned as (
  select key, pg_temp.yelmora_clean_emoji_json(value) as value
  from public.site_settings
  where key in (
    'brand', 'tagline', 'description', 'announcement', 'addressLine', 'hero',
    'orderSteps', 'warranty', 'faq', 'testimonials', 'footer', 'paymentMethods'
  )
)
update public.site_settings as target
set value = cleaned.value
from cleaned
where target.key = cleaned.key and target.value is distinct from cleaned.value;

drop function pg_temp.yelmora_clean_emoji_json(jsonb);
drop function pg_temp.yelmora_clean_emoji(text);

commit;
