import { createClient as createSupabaseClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/repositories";
import { createPlaybookAction } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default async function PlaybooksPage() {
  const profile = await getCurrentProfile();
  const supabase = createSupabaseClient();
  const { data: playbooks } = await supabase
    .from("playbook_templates")
    .select("id,name,frequency,generation_day,due_day,active")
    .eq("company_id", profile?.company_id ?? "")
    .order("name");

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Templates de Rotinas</h2>
      <Card>
        <CardHeader>
          <CardTitle>Novo playbook</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createPlaybookAction} className="grid gap-3 md:grid-cols-2">
            <Input name="name" placeholder="Nome da rotina" required />
            <select name="frequency" className="h-10 rounded-md border px-3" defaultValue="MENSAL">
              <option value="MENSAL">Mensal</option>
              <option value="SEMANAL">Semanal</option>
            </select>
            <Input name="generation_day" type="number" min={1} max={31} placeholder="Dia de geração" required />
            <Input name="due_day" type="number" min={1} max={31} placeholder="Dia base de vencimento" required />
            <Textarea name="description" placeholder="Descrição detalhada" className="md:col-span-2" required />
            <Textarea name="checklist" placeholder="Checklist padrão (um item por linha)" className="md:col-span-2" required />
            <div className="md:col-span-2">
              <Button type="submit">Salvar playbook</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Playbooks cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-2">Nome</th>
                  <th className="p-2">Frequência</th>
                  <th className="p-2">Geração</th>
                  <th className="p-2">Vencimento</th>
                </tr>
              </thead>
              <tbody>
                {playbooks?.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2">{item.name}</td>
                    <td className="p-2">{item.frequency}</td>
                    <td className="p-2">Dia {item.generation_day}</td>
                    <td className="p-2">Dia {item.due_day}</td>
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
