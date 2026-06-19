'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import { api } from '@/lib/api';
import { Reminder } from '@/types';
import { format, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showDone, setShowDone] = useState(false);

  const load = async () => {
    const r = await api.get<Reminder[]>(`/reminders?done=${showDone}`);
    setReminders(r);
  };

  useEffect(() => { load(); }, [showDone]);

  const markDone = async (id: string) => { await api.patch(`/reminders/${id}/done`); load(); };
  const del = async (id: string) => { await api.delete(`/reminders/${id}`); load(); };

  const pending = reminders.filter(r => !r.is_done);
  const overdue = pending.filter(r => isPast(new Date(r.remind_at)));
  const upcoming = pending.filter(r => !isPast(new Date(r.remind_at)));

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white font-mono">Lembretes</h1>
            <p className="text-muted text-xs">{pending.length} pendente{pending.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowDone(!showDone)}
            className={clsx('text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors',
              showDone ? 'bg-accent/10 text-accent border-accent/30' : 'bg-surface text-muted border-border')}>
            {showDone ? 'Ver pendentes' : 'Ver concluídos'}
          </button>
        </div>

        {overdue.length > 0 && !showDone && (
          <div className="mb-5">
            <h2 className="text-xs font-mono text-danger mb-2 flex items-center gap-1">
              ⚠️ Atrasados ({overdue.length})
            </h2>
            <div className="space-y-2">
              {overdue.map(r => <ReminderItem key={r.id} r={r} onDone={markDone} onDelete={del} />)}
            </div>
          </div>
        )}

        {upcoming.length > 0 && !showDone && (
          <div className="mb-5">
            <h2 className="text-xs font-mono text-muted mb-2">Próximos</h2>
            <div className="space-y-2">
              {upcoming.map(r => <ReminderItem key={r.id} r={r} onDone={markDone} onDelete={del} />)}
            </div>
          </div>
        )}

        {showDone && (
          <div className="space-y-2">
            {reminders.map(r => <ReminderItem key={r.id} r={r} onDone={markDone} onDelete={del} />)}
          </div>
        )}

        {reminders.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔔</p>
            <p className="text-muted text-sm">{showDone ? 'Nenhum concluído.' : 'Nenhum pendente.'}</p>
            <p className="text-xs text-muted mt-1">Adicione lembretes na página de um lead.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function ReminderItem({ r, onDone, onDelete }: {
  r: Reminder; onDone: (id: string) => void; onDelete: (id: string) => void;
}) {
  const date = new Date(r.remind_at);
  const overdue = isPast(date) && !r.is_done;
  const today = isToday(date);

  return (
    <div className={clsx(
      'flex items-center gap-3 p-3 rounded-xl border transition-colors',
      r.is_done ? 'bg-surface/30 border-border/50 opacity-60' :
      overdue ? 'bg-danger/5 border-danger/20' :
      today ? 'bg-accent/5 border-accent/20' : 'bg-surface border-border'
    )}>
      <button onClick={() => !r.is_done && onDone(r.id)}
        className={clsx('w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors',
          r.is_done ? 'bg-success border-success text-white' : 'border-muted hover:border-success hover:bg-success/10')}>
        {r.is_done && <span className="text-xs">✓</span>}
      </button>

      <div className="flex-1 min-w-0">
        <p className={clsx('text-sm', r.is_done ? 'line-through text-muted' : 'text-white')}>{r.title}</p>
        <Link href={`/leads/${r.lead_id}`} className="text-xs text-accent hover:underline truncate block">
          {r.lead_name}{r.lead_company ? ` · ${r.lead_company}` : ''}
        </Link>
      </div>

      <div className="text-right flex-shrink-0 ml-1">
        <p className={clsx('text-xs font-mono', overdue ? 'text-danger' : today ? 'text-accent' : 'text-muted')}>
          {format(date, "dd/MM HH:mm", { locale: ptBR })}
        </p>
        {overdue && <p className="text-xs text-danger">Atrasado</p>}
        {today && !overdue && <p className="text-xs text-accent">Hoje</p>}
      </div>

      <button onClick={() => onDelete(r.id)} className="text-muted hover:text-danger text-xs flex-shrink-0">✕</button>
    </div>
  );
}
