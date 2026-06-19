export type LeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';

export type ActivityType =
  | 'note'
  | 'call'
  | 'email'
  | 'meeting'
  | 'whatsapp'
  | 'proposal_sent';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'seller';
  team_id: string | null;
  created_at: Date;
}

export interface Team {
  id: string;
  name: string;
  created_at: Date;
}

export interface Lead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  stage: LeadStage;
  owner_id: string;
  team_id: string | null;
  notes: string | null;
  last_activity_at: Date;
  is_stale: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Activity {
  id: string;
  lead_id: string;
  user_id: string;
  type: ActivityType;
  content: string;
  created_at: Date;
}

export interface Reminder {
  id: string;
  lead_id: string;
  user_id: string;
  title: string;
  remind_at: Date;
  is_done: boolean;
  created_at: Date;
}

export interface JwtPayload {
  userId: string;
  role: 'admin' | 'seller';
  teamId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
