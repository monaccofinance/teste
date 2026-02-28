export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: { id: string; name: string; created_at: string };
      };
      profiles: {
        Row: { id: string; company_id: string; full_name: string; role: "ADMIN" | "OPERACAO"; active: boolean };
      };
      clients: {
        Row: { id: string; company_id: string; name: string; cnpj: string; tax_regime: string; active: boolean };
      };
      playbook_templates: {
        Row: {
          id: string;
          company_id: string;
          name: string;
          frequency: "MENSAL" | "SEMANAL";
          generation_day: number;
          due_day: number;
          description: string;
          checklist_template: Json;
          active: boolean;
        };
      };
      tasks: {
        Row: {
          id: string;
          company_id: string;
          client_id: string;
          playbook_template_id: string;
          competence: string;
          assignee_id: string | null;
          status: "A_FAZER" | "EM_ANDAMENTO" | "EM_VALIDACAO" | "CONCLUIDO";
          due_date: string;
          priority: "BAIXA" | "MEDIA" | "ALTA";
          checklist: Json;
          comments: string | null;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          company_id: string;
          actor_id: string | null;
          action: string;
          entity: string;
          entity_id: string;
          metadata: Json;
          created_at: string;
        };
      };
    };
  };
};
