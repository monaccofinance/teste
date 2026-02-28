import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/repositories";

export default async function DashboardPage({ searchParams }: { searchParams: { assignee?: string } }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const today = new Date();
  const todayIso = format(today, "yyyy-MM-dd");
  const weekEnd = format(new Date(today.getTime() + 6 * 86400000), "yyyy-MM-dd");

  const baseQuery = supabase.from("tasks").select("id,status,due_date,profiles!tasks_assignee_id_fkey(full_name)", { count: "exact" });
  const todayQ = baseQuery.eq("due_date", todayIso);
  const delayedQ = baseQuery.lt("due_date", todayIso).neq("status", "CONCLUIDO");
  const weekQ = baseQuery.gte("due_date", todayIso).lte("due_date", weekEnd);

  if (profile?.company_id) {
    todayQ.eq("company_id", profile.company_id);
    delayedQ.eq("company_id", profile.company_id);
    weekQ.eq("company_id", profile.company_id);
  }

  if (searchParams.assignee) {
    todayQ.eq("assignee_id", searchParams.assignee);
    delayedQ.eq("assignee_id", searchParams.assignee);
    weekQ.eq("assignee_id", searchParams.assignee);
  }

  const [{ count: todayCount }, { count: delayedCount }, { count: weekCount }] = await Promise.all([todayQ, delayedQ, weekQ]);

  const { data: assignees } = await supabase
    .from("profiles")
    .select("id,full_name")
    .eq("company_id", profile?.company_id ?? "")
    .eq("active", true)
    .order("full_name");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-sm text-muted-foreground">{format(today, "PPP", { locale: ptBR })}</p>
      </div>

      <form className="max-w-xs">
        <label className="mb-1 block text-sm">Filtrar por responsável</label>
        <select name="assignee" defaultValue={searchParams.assignee} className="h-10 w-full rounded-md border px-3">
          <option value="">Todos</option>
          {assignees?.map((person) => (
            <option key={person.id} value={person.id}>
              {person.full_name}
            </option>
          ))}
        </select>
      </form>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Vencem hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{todayCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Atrasadas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{delayedCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Semana</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{weekCount ?? 0}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
