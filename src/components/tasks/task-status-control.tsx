"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  taskId: string;
  currentStatus: string;
};

export function TaskStatusControl({ taskId, currentStatus }: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [message, setMessage] = useState<string | null>(null);

  const onSave = async () => {
    setMessage(null);
    const response = await fetch(`/api/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    const payload = await response.json();
    setMessage(response.ok ? "Status atualizado" : payload.error ?? "Falha ao atualizar");
  };

  return (
    <div className="flex items-center gap-2">
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded-md border px-2 text-xs">
        <option value="A_FAZER">A Fazer</option>
        <option value="EM_ANDAMENTO">Em Andamento</option>
        <option value="EM_VALIDACAO">Em Validação</option>
        <option value="CONCLUIDO">Concluído</option>
      </select>
      <Button type="button" variant="outline" size="sm" onClick={onSave}>
        Salvar
      </Button>
      {message ? <span className="text-xs text-muted-foreground">{message}</span> : null}
    </div>
  );
}
