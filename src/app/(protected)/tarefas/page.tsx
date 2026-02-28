import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/repositories";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TaskStatusControl } from "@/components/tasks/task-status-control";

export default async function TasksPage({
  searchParams
}: {
  searchParams: { competenceFrom?: string; competenceTo?: string; status?: string };
}) {
  const supabase = createClient();
  const profile = await getCurrentProfile();

  let query = supabase
    .from("tasks")
    .select("id,competence,status,due_date,priority,clients(name),playbook_templates(name),profiles!tasks_assignee_id_fkey(full_name),checklist")
    .eq("company_id", profile?.company_id ?? "")
    .order("due_date", { ascending: true });

  if (searchParams.competenceFrom) query = query.gte("competence", searchParams.competenceFrom);
  if (searchParams.competenceTo) query = query.lte("competence", searchParams.competenceTo);
  if (searchParams.status) query = query.eq("status", searchParams.status);

  const { data: tasks } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold">Tarefas</h2>
        <form action="/api/generate-monthly-tasks" method="post" className="flex items-end gap-2">
          <div>
            <label className="mb-1 block text-xs">Competência</label>
            <input type="month" name="competence" className="h-10 rounded-md border px-3" required />
          </div>
          <Button type="submit">Gerar tarefas do mês</Button>
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros avançados</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs">Competência inicial</label>
              <input type="month" name="competenceFrom" defaultValue={searchParams.competenceFrom} className="h-10 w-full rounded-md border px-3" />
            </div>
            <div>
              <label className="mb-1 block text-xs">Competência final</label>
              <input type="month" name="competenceTo" defaultValue={searchParams.competenceTo} className="h-10 w-full rounded-md border px-3" />
            </div>
            <div>
              <label className="mb-1 block text-xs">Status</label>
              <select name="status" defaultValue={searchParams.status} className="h-10 w-full rounded-md border px-3">
                <option value="">Todos</option>
                <option value="A_FAZER">A Fazer</option>
                <option value="EM_ANDAMENTO">Em Andamento</option>
                <option value="EM_VALIDACAO">Em Validação</option>
                <option value="CONCLUIDO">Concluído</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" variant="outline">
                Aplicar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista operacional</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-2">Cliente</th>
                  <th className="p-2">Rotina</th>
                  <th className="p-2">Competência</th>
                  <th className="p-2">Vencimento</th>
                  <th className="p-2">Responsável</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks?.map((task) => (
                  <tr key={task.id} className="border-b align-top">
                    <td className="p-2">{task.clients?.name}</td>
                    <td className="p-2">{task.playbook_templates?.name}</td>
                    <td className="p-2">{task.competence}</td>
                    <td className="p-2">{task.due_date}</td>
                    <td className="p-2">{task.profiles?.full_name ?? "Não atribuído"}</td>
                    <td className="p-2"><TaskStatusControl taskId={task.id} currentStatus={task.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
