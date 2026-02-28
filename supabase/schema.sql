-- Schema Monacco BPO - preparado para single-tenant com evolução multi-empresa.
create extension if not exists "pgcrypto";

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete restrict,
  full_name text not null,
  role text not null check (role in ('ADMIN', 'OPERACAO')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  name text not null,
  cnpj varchar(18) not null,
  tax_regime text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, cnpj)
);

create table if not exists public.playbook_templates (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  name text not null,
  frequency text not null check (frequency in ('MENSAL', 'SEMANAL')),
  generation_day integer not null check (generation_day between 1 and 31),
  due_day integer not null check (due_day between 1 and 31),
  description text not null,
  checklist_template jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, name)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  playbook_template_id uuid not null references public.playbook_templates(id) on delete restrict,
  competence char(7) not null check (competence ~ '^\\d{4}-\\d{2}$'),
  assignee_id uuid references public.profiles(id) on delete set null,
  status text not null default 'A_FAZER' check (status in ('A_FAZER', 'EM_ANDAMENTO', 'EM_VALIDACAO', 'CONCLUIDO')),
  due_date date not null,
  priority text not null default 'MEDIA' check (priority in ('BAIXA', 'MEDIA', 'ALTA')),
  checklist jsonb not null default '[]'::jsonb,
  comments text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, client_id, playbook_template_id, competence)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_company on public.profiles(company_id);
create index if not exists idx_clients_company_active on public.clients(company_id, active);
create index if not exists idx_playbook_company_active on public.playbook_templates(company_id, active);
create index if not exists idx_tasks_company_competence on public.tasks(company_id, competence);
create index if not exists idx_tasks_company_due_status on public.tasks(company_id, due_date, status);
create index if not exists idx_tasks_assignee on public.tasks(assignee_id);
create index if not exists idx_audit_logs_company_created on public.audit_logs(company_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

-- RLS básico com isolamento por empresa
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.playbook_templates enable row level security;
alter table public.tasks enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles_by_company" on public.profiles
for all using (company_id = (select company_id from public.profiles where id = auth.uid()));

create policy "clients_by_company" on public.clients
for all using (company_id = (select company_id from public.profiles where id = auth.uid()));

create policy "playbooks_by_company" on public.playbook_templates
for all using (company_id = (select company_id from public.profiles where id = auth.uid()));

create policy "tasks_by_company" on public.tasks
for all using (company_id = (select company_id from public.profiles where id = auth.uid()));

create policy "audit_logs_by_company" on public.audit_logs
for select using (company_id = (select company_id from public.profiles where id = auth.uid()));
