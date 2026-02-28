"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, insertAuditLog } from "@/lib/repositories";

export async function createPlaybookAction(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) return;

  const supabase = createClient();
  const rawChecklist = String(formData.get("checklist") ?? "");
  const checklist = rawChecklist
    .split("\n")
    .map((item, index) => ({ id: `item-${index + 1}`, title: item.trim() }))
    .filter((item) => item.title);

  const payload = {
    company_id: profile.company_id,
    name: String(formData.get("name") ?? ""),
    frequency: String(formData.get("frequency") ?? "MENSAL"),
    generation_day: Number(formData.get("generation_day") ?? "1"),
    due_day: Number(formData.get("due_day") ?? "10"),
    description: String(formData.get("description") ?? ""),
    checklist_template: checklist,
    active: true
  };

  const { data } = await supabase.from("playbook_templates").insert(payload).select("id").single();

  if (data) {
    await insertAuditLog({
      companyId: profile.company_id,
      actorId: profile.id,
      action: "CREATE",
      entity: "playbook_templates",
      entityId: data.id,
      metadata: payload
    });
  }

  revalidatePath("/playbooks");
}
