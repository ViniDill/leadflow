import Link from 'next/link';
import { Lead, STAGE_LABELS, STAGE_COLORS } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';

interface Props {
  lead: Lead;
  onDelete?: (id: string) => void;
}

export default function LeadCard({ lead, onDelete }: Props) {
  return (
    <Link href={`/leads/${lead.id}`}>
      <div className={clsx(
        'card hover:border-accent/30 transition-all cursor-pointer group',
        lead.is_stale && 'border-warning/30 bg-warning/5'
      )}>
        {lead.is_stale && (
          <div className="flex items-center gap-1.5 mb-2 text-xs text-warning font-mono">
            <span>⚠️</span> Precisa de atualização
          </div>
        )}

        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <p className="font-semibold text-white truncate">{lead.name}</p>
            {lead.company && <p className="text-xs text-muted truncate">{lead.company}</p>}
          </div>
          <span className={clsx('badge flex-shrink-0', STAGE_COLORS[lead.stage])}>
            {STAGE_LABELS[lead.stage]}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-3 text-xs text-muted">
          {lead.phone && <span>📞 {lead.phone}</span>}
          <span className="ml-auto">
            {formatDistanceToNow(new Date(lead.last_activity_at), { locale: ptBR, addSuffix: true })}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-2 text-xs text-muted border-t border-border pt-2">
          <span>💬 {lead.activity_count} atividades</span>
          {lead.pending_reminders > 0 && (
            <span className="text-accent">🔔 {lead.pending_reminders} lembrete(s)</span>
          )}
          <span className="ml-auto text-muted/60">{lead.owner_name}</span>
        </div>
      </div>
    </Link>
  );
}
