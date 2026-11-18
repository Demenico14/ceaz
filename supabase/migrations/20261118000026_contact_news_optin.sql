-- Contact form: an optional, unticked "Send me CEAZ news and wage alerts"
-- box, like the membership application's. Recorded per message; nobody is
-- emailed from it until a mailing list with unsubscribe is built.
alter table public.contact_messages add column if not exists consent_updates boolean not null default false;
