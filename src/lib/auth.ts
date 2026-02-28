import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "ADMIN" | "OPERACAO";

export async function requireUser() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(allowed: AppRole[]) {
  const user = await requireUser();
  const role = (user.user_metadata?.role as AppRole | undefined) ?? "OPERACAO";

  if (!allowed.includes(role)) {
    redirect("/dashboard");
  }

  return { user, role };
}
