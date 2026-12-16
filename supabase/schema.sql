create table if not exists public.nextmatter_users (
  user_id uuid primary key,
  email text not null,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists nextmatter_users_email_lower_idx
  on public.nextmatter_users (lower(email));

alter table public.nextmatter_users enable row level security;
