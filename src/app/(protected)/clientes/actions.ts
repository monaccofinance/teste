"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, insertAuditLog } from "@/lib/repositories";

export async function createClientAction(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) return;

  const supabase = createClient();
  const payload = {
    company_id: profile.company_id,
    name: String(formData.get("name") ?? ""),
    cnpj: String(formData.get("cnpj") ?? ""),
    tax_regime: String(formData.get("tax_regime") ?? ""),
    active: formData.get("active") === "on"
  };

  const { data } = await supabase.from("clients").insert(payload).select("id").single();

  if (data) {
    await insertAuditLog({
      companyId: profile.company_id,
      actorId: profile.id,
      action: "CREATE",
      entity: "clients",
      entityId: data.id,
      metadata: payload
    });
  }

  revalidatePath("/clientes");
}
