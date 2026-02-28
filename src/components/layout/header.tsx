import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

export async function Header() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  async function logout() {
    "use server";
    const client = createClient();
    await client.auth.signOut();
  }

  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-4">
      <p className="text-sm text-muted-foreground">Sistema interno de tarefas financeiras</p>
      <div className="flex items-center gap-3">
        <span className="text-sm">{user?.email}</span>
        <form action={logout}>
          <Button variant="outline" size="sm" type="submit">
            Sair
          </Button>
        </form>
      </div>
    </header>
  );
}
