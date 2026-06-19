export type LeadStage = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
export type ActivityType = 'note' | 'call' | 'email' | 'meeting' | 'whatsapp' | 'proposal_sent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'seller';
  teamId: string | null;
}

export interface Lead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  stage: LeadStage;
  owner_id: string;
  owner_name: string;
  team_name: string | null;
  notes: string | null;
  last_activity_at: string;
  is_stale: boolean;
  activity_count: number;
  pending_reminders: number;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  lead_id: string;
  user_id: string;
  user_name: string;
  type: ActivityType;
  content: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  lead_id: string;
  user_id: string;
  lead_name: string;
  lead_company: string | null;
  title: string;
  remind_at: string;
  is_done: boolean;
  created_at: string;
}

export interface DashboardData {
  by_stage: { stage: LeadStage; count: number }[];
  stale_count: number;
  pending_reminders: number;
  recent_activity: (Activity & { lead_name: string })[];
}

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: 'Novo',
  contacted: 'Contato feito',
  qualified: 'Qualificado',
  proposal: 'Proposta',
  negotiation: 'Negociação',
  won: 'Ganho',
  lost: 'Perdido',
};

export const STAGE_COLORS: Record<LeadStage, string> = {
  new: 'bg-info/10 text-info border-info/20',
  contacted: 'bg-accent/10 text-accent border-accent/20',
  qualified: 'bg-warning/10 text-warning border-warning/20',
  proposal: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  negotiation: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  won: 'bg-success/10 text-success border-success/20',
  lost: 'bg-danger/10 text-danger border-danger/20',
};

export const ACTIVITY_ICONS: Record<ActivityType, string> = {
  note: '📝',
  call: '📞',
  email: '✉️',
  meeting: '🤝',
  whatsapp: '💬',
  proposal_sent: '📄',
};

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  note: 'Nota',
  call: 'Ligação',
  email: 'E-mail',
  meeting: 'Reunião',
  whatsapp: 'WhatsApp',
  proposal_sent: 'Proposta enviada',
};
