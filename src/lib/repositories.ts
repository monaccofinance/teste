import { createClient } from "@/lib/supabase/server";

export async function getCurrentProfile() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return data;
}

export async function insertAuditLog(payload: {
  companyId: string;
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = createClient();
  await supabase.from("audit_logs").insert({
    company_id: payload.companyId,
    actor_id: payload.actorId,
    action: payload.action,
    entity: payload.entity,
    entity_id: payload.entityId,
    metadata: payload.metadata ?? {}
  });
}
