-- VRsecurity Certificate Verification - Supabase PostgreSQL Schema
-- Run this script in the Supabase SQL Editor (or let the server bootstrap check it).

create extension if not exists "pgcrypto";

-- 1. Certificates table
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('course', 'internship')),
  suffix_number text not null,
  full_code text not null,
  holder_name text not null,
  pdf_path text not null,
  created_at timestamptz not null default now(),
  constraint certificates_type_full_code_key unique (type, full_code)
);

create index if not exists idx_certificates_type_code
  on public.certificates (type, full_code);

create index if not exists idx_certificates_created_at
  on public.certificates (created_at desc);

-- 2. Admin users table
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

-- 3. Lock down direct client access via RLS (server uses service_role key only)
alter table public.certificates enable row level security;
alter table public.admin_users enable row level security;

-- Revoke public/anon/authenticated table privileges; service_role bypasses RLS
revoke all on table public.certificates from anon, authenticated;
revoke all on table public.admin_users from anon, authenticated;
