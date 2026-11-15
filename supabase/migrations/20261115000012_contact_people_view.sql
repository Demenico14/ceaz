-- (Migrations 10 and 11, AGM invitations, were removed from the project; the
-- live database dropped them with remove_event_invitations.)
-- Contacts page: everyone who filled in a form, grouped by email in the
-- database so the page can load 50 at a time. security_invoker: the reader's
-- own permissions apply, so only staff (with two-step sign-in) see anything.
create view public.contact_people with (security_invoker = true) as
with subs as (
  select lower(trim(a.email)) as email, a.contact_name as name, a.organisation_name as organisation, a.phone,
         a.consent_updates, a.created_at, a.job_title, a.city, a.sector, a.establishment_class,
         jsonb_build_object('id', a.id, 'kind', 'application', 'at', a.created_at, 'status', a.status,
                            'title', 'Membership application: ' || a.organisation_name, 'reference', a.reference) as sub
  from public.membership_applications a
  union all
  select lower(trim(m.email)), m.name, m.organisation, m.phone, false, m.created_at, null, null, null, null,
         jsonb_build_object('id', m.id, 'kind', 'message', 'at', m.created_at, 'status', m.status,
                            'subject', m.subject, 'reference', m.reference)
  from public.contact_messages m
)
select
  email,
  (array_agg(name order by created_at desc))[1] as name,
  array_remove(array_agg(distinct organisation), null) as organisations,
  array_remove(array_agg(distinct phone), null) as phones,
  (array_agg(job_title order by created_at desc) filter (where job_title is not null))[1] as job_title,
  (array_agg(city order by created_at desc) filter (where city is not null))[1] as city,
  (array_agg(sector order by created_at desc) filter (where sector is not null))[1] as sector,
  (array_agg(establishment_class order by created_at desc) filter (where establishment_class is not null))[1] as establishment_class,
  bool_or(consent_updates) as opted_in,
  min(created_at) as first_at,
  max(created_at) as last_at,
  count(*)::int as forms,
  jsonb_agg(sub order by created_at desc) as submissions,
  lower(string_agg(distinct coalesce(name, '') || ' ' || coalesce(organisation, '') || ' ' || coalesce(phone, ''), ' ') || ' ' || email) as search
from subs
group by email;

revoke all on public.contact_people from anon, public;
grant select on public.contact_people to authenticated;
