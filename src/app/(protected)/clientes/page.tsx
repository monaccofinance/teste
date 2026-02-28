import { createClient as createSupabaseClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/repositories";
import { createClientAction } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function ClientsPage() {
  const profile = await getCurrentProfile();
  const supabase = createSupabaseClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("id,name,cnpj,tax_regime,active")
    .eq("company_id", profile?.company_id ?? "")
    .order("name");

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Clientes</h2>
      <Card>
        <CardHeader>
          <CardTitle>Novo cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createClientAction} className="grid gap-3 md:grid-cols-2">
            <Input name="name" placeholder="Nome" required />
            <Input name="cnpj" placeholder="CNPJ" required />
            <Input name="tax_regime" placeholder="Regime tributário" required />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked />
              Ativo
            </label>
            <div className="md:col-span-2">
              <Button type="submit">Salvar cliente</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Base de clientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-2">Nome</th>
                  <th className="p-2">CNPJ</th>
                  <th className="p-2">Regime</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {clients?.map((client) => (
                  <tr key={client.id} className="border-b">
                    <td className="p-2">{client.name}</td>
                    <td className="p-2">{client.cnpj}</td>
                    <td className="p-2">{client.tax_regime}</td>
                    <td className="p-2">{client.active ? "Ativo" : "Inativo"}</td>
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
