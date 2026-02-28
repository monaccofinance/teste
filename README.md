# Monacco - Gestão Interna de Rotinas Financeiras (BPO)

Sistema web interno, em português (Brasil), construído com foco em rotinas recorrentes por cliente.

## Stack
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Componentes no padrão shadcn/ui
- Supabase Auth + PostgreSQL

## Como rodar
1. Copie `.env.example` para `.env.local` e preencha as chaves do Supabase.
2. Execute o SQL de `supabase/schema.sql` no projeto Supabase.
3. Instale dependências e rode o projeto:
   ```bash
   npm install
   npm run dev
   ```

## Estrutura de pastas

```txt
src/
  app/
    (auth)/login
    (protected)/dashboard
    (protected)/clientes
    (protected)/playbooks
    (protected)/tarefas
    api/generate-monthly-tasks
    api/tasks/[id]/status
  components/
    layout/
    tasks/
    ui/
  lib/
    supabase/
    auth.ts
    repositories.ts
  types/
supabase/schema.sql
```

## Rotas principais
- `/login` autenticação via Supabase Auth.
- `/dashboard` indicadores de tarefas do dia, atrasadas e semana.
- `/clientes` CRUD inicial de clientes.
- `/playbooks` cadastro de templates de rotinas (com checklist padrão).
- `/tarefas` listagem, filtros avançados por competência e status, geração mensal.

## API / Server
- `POST /api/generate-monthly-tasks`: gera tarefas para todos os clientes ativos usando templates ativos, evitando duplicidade por `company_id + client_id + playbook_template_id + competence`.
- `PATCH /api/tasks/[id]/status`: bloqueia conclusão de tarefa com checklist incompleto.
- Server Actions para criação de clientes e playbooks com registro de auditoria.

## Segurança e escalabilidade
- Middleware protegendo rotas privadas e APIs.
- Controle de acesso por papel (`ADMIN`, `OPERACAO`) com helper em `lib/auth.ts`.
- Isolamento por empresa com `company_id` em todas entidades centrais.
- RLS no Supabase para segregar dados por empresa.
- Tabela de auditoria (`audit_logs`) para rastrear operações críticas.

## Multi-empresa (futuro)
Mesmo sendo uso interno, a modelagem já utiliza `companies` + `company_id` em todo domínio para permitir evolução para multi-tenant sem refatoração estrutural.
