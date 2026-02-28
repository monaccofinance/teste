import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, insertAuditLog } from "@/lib/repositories";

const VALID_STATUS = ["A_FAZER", "EM_ANDAMENTO", "EM_VALIDACAO", "CONCLUIDO"] as const;

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const profile = await getCurrentProfile();
  if (!profile) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { status } = (await request.json()) as { status: (typeof VALID_STATUS)[number] };

  if (!VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const supabase = createClient();
  const { data: task } = await supabase
    .from("tasks")
    .select("id,checklist,status")
    .eq("company_id", profile.company_id)
    .eq("id", params.id)
    .single();

  if (!task) {
    return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
  }

  const checklist = (task.checklist as Array<{ done?: boolean }>) ?? [];
  const allDone = checklist.every((item) => item.done);

  if (status === "CONCLUIDO" && !allDone) {
    return NextResponse.json({ error: "Checklist deve estar 100% concluído." }, { status: 400 });
  }

  const { error } = await supabase.from("tasks").update({ status }).eq("id", params.id).eq("company_id", profile.company_id);

  if (error) {
    return NextResponse.json({ error: "Falha ao atualizar status" }, { status: 500 });
  }

  await insertAuditLog({
    companyId: profile.company_id,
    actorId: profile.id,
    action: "UPDATE_STATUS",
    entity: "tasks",
    entityId: params.id,
    metadata: { from: task.status, to: status }
  });

  return NextResponse.json({ ok: true });
}
