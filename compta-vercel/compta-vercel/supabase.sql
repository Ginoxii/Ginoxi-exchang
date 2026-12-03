create table if not exists app_state (
  id text primary key,
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);
alter table app_state enable row level security;
-- aucune policy : seule la clé service (côté serveur Vercel) peut lire/écrire.
