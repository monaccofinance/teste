import { NextResponse } from "next/server";
import { addMonths } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, insertAuditLog } from "@/lib/repositories";

export async function POST(request: Request) {
  const profile = await getCurrentProfile();
  if (!profile) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const supabase = createClient();
  const formData = await request.formData();
  const competence = String(formData.get("competence") ?? "");

  if (!/^\d{4}-\d{2}$/.test(competence)) {
    return NextResponse.json({ error: "Competência inválida" }, { status: 400 });
  }

  const [{ data: clients }, { data: playbooks }] = await Promise.all([
    supabase.from("clients").select("id").eq("company_id", profile.company_id).eq("active", true),
    supabase
      .from("playbook_templates")
      .select("id,due_day,checklist_template")
      .eq("company_id", profile.company_id)
      .eq("active", true)
  ]);

  if (!clients?.length || !playbooks?.length) {
    return NextResponse.redirect(new URL("/tarefas", request.url));
  }

  const [year, month] = competence.split("-").map(Number);

  const rows = clients.flatMap((client) =>
    playbooks.map((playbook) => {
      const baseDate = new Date(year, month - 1, 1);
      const dueDate = addMonths(baseDate, 0);
      dueDate.setDate(Math.min(playbook.due_day, 28));

      return {
        company_id: profile.company_id,
        client_id: client.id,
        playbook_template_id: playbook.id,
        competence,
        status: "A_FAZER",
        due_date: dueDate.toISOString().slice(0, 10),
        priority: "MEDIA",
        checklist: (playbook.checklist_template as Array<{ id: string; title: string }>).map((item) => ({
          ...item,
          done: false
        }))
      };
    })
  );

  const { error } = await supabase
    .from("tasks")
    .upsert(rows, { onConflict: "company_id,client_id,playbook_template_id,competence", ignoreDuplicates: true });

  if (error) {
    return NextResponse.json({ error: "Erro ao gerar tarefas" }, { status: 500 });
  }

  await insertAuditLog({
    companyId: profile.company_id,
    actorId: profile.id,
    action: "GENERATE",
    entity: "tasks",
    entityId: competence,
    metadata: { competence, totalGenerated: rows.length }
  });

  return NextResponse.redirect(new URL("/tarefas", request.url));
}
