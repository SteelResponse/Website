-- Steel Response Rebar Portal: Supabase setup
-- Run this entire file in Supabase > SQL Editor before deploying the app.

create table if not exists public.app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

-- No browser-facing policies are created.
-- The portal server uses the service-role key and keeps it private.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'structural-drawings',
  'structural-drawings',
  false,
  52428800,
  array[
    'application/pdf',
    'application/acad',
    'application/x-acad',
    'application/autocad_dwg',
    'application/dwg',
    'application/x-dwg',
    'application/dxf',
    'application/x-dxf',
    'image/vnd.dwg',
    'image/vnd.dxf',
    'image/png',
    'image/jpeg',
    'image/tiff',
    'application/octet-stream'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
