'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import { api } from '@/lib/api';
import { Lead, Activity, Reminder, STAGE_LABELS, STAGE_COLORS,
         ACTIVITY_ICONS, ACTIVITY_LABELS, ActivityType } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [actType, setActType] = useState<ActivityType>('note');
  const [actContent, setActContent] = useState('');
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Lead>>({});
  const [tab, setTab] = useState<'timeline'|'info'|'reminders'>('timeline');

  const loadLead = async () => {
    const [l, a, r] = await Promise.all([
      api.get<Lead>(`/leads/${id}`),
      api.get<Activity[]>(`/leads/${id}/activities`),
      api.get<Reminder[]>('/reminders?done=false'),
    ]);
    setLead(l);
    setActivities(a);
    setReminders(r.filter(rem => rem.lead_id === id));
    setEditForm({ name: l.name, email: l.email, phone: l.phone,
                  company: l.company, stage: l.stage, notes: l.notes });
  };

  useEffect(() => { loadLead(); }, [id]);

  const addActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actContent.trim()) return;
    await api.post(`/leads/${id}/activities`, { type: actType, content: actContent });
    setActContent('');
    loadLead();
  };

  const addReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderTitle.trim() || !reminderDate) return;
    await api.post('/reminders', { lead_id: id, title: reminderTitle, remind_at: reminderDate });
    setReminderTitle(''); setReminderDate('');
    loadLead();
  };

  const markReminderDone = async (remId: string) => {
    await api.patch(`/reminders/${remId}/done`);
    loadLead();
  };

  const saveEdit = async () => {
    await api.put(`/leads/${id}`, editForm);
    setIsEditing(false);
    loadLead();
  };

  if (!lead) return (
    <AppLayout>
      <div className="flex items-center justify-center h-64 text-muted font-mono">Carregando...</div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-4 gap-3">
          <div className="min-w-0 flex-1">
            <button onClick={() => router.back()} className="text-muted text-xs hover:text-white mb-1 flex items-center gap-1">
              ← Voltar
            </button>
            {isEditing ? (
              <input value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                className="input text-lg font-bold" />
            ) : (
              <h1 className="text-lg md:text-2xl font-bold text-white truncate">{lead.name}</h1>
            )}
            <p className="text-muted text-xs truncate">{lead.company} · {lead.owner_name}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {lead.is_stale && <span className="badge bg-warning/10 text-warning border-warning/20 text-xs">⚠️</span>}
            {isEditing ? (
              <>
                <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5">Salvar</button>
                <button onClick={() => setIsEditing(false)} className="btn-ghost text-xs px-3 py-1.5">✕</button>
              </>
            ) : (
              <button onClick={() => setIsEditing(true)} className="btn-ghost text-xs px-3 py-1.5">Editar</button>
            )}
          </div>
        </div>

        {/* Mobile tabs */}
        <div className="flex lg:hidden gap-1 mb-4 bg-surface border border-border rounded-lg p-1">
          {[
            { key: 'timeline', label: '📋 Timeline' },
            { key: 'info',     label: 'ℹ️ Info' },
            { key: 'reminders',label: '🔔 Lembretes' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key as typeof tab)}
              className={clsx('flex-1 text-xs py-1.5 rounded-md font-mono transition-colors',
                tab === t.key ? 'bg-accent text-white' : 'text-muted hover:text-white')}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Desktop: side by side | Mobile: tabbed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Timeline */}
          <div className={clsx('lg:col-span-2 space-y-4', tab !== 'timeline' && 'hidden lg:block')}>
            <div className="card">
              <h3 className="text-sm font-semibold text-white mb-3">Nova atividade</h3>
              <form onSubmit={addActivity} className="space-y-3">
                <div className="flex gap-1.5 flex-wrap">
                  {(Object.keys(ACTIVITY_ICONS) as ActivityType[]).map(t => (
                    <button type="button" key={t} onClick={() => setActType(t)}
                      className={clsx('text-xs px-2 py-1 rounded-md font-mono transition-colors border',
                        actType === t ? 'bg-accent text-white border-accent' : 'bg-surface text-muted border-border hover:border-accent')}>
                      {ACTIVITY_ICONS[t]} <span className="hidden sm:inline">{ACTIVITY_LABELS[t]}</span>
                    </button>
                  ))}
                </div>
                <textarea value={actContent} onChange={e => setActContent(e.target.value)}
                  placeholder="Descreva a atividade..." rows={3} className="input resize-none" />
                <button type="submit" disabled={!actContent.trim()} className="btn-primary disabled:opacity-50 w-full sm:w-auto">
                  Adicionar
                </button>
              </form>
            </div>

            <div className="card">
              <h3 className="text-sm font-semibold text-white mb-4">Histórico</h3>
              {activities.length === 0 ? (
                <p className="text-muted text-sm">Nenhuma atividade ainda.</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((a, i) => (
                    <div key={a.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="text-xl">{ACTIVITY_ICONS[a.type]}</span>
                        {i < activities.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
                      </div>
                      <div className="flex-1 pb-4 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-xs font-mono text-accent">{ACTIVITY_LABELS[a.type]}</span>
                          <span className="text-xs text-muted">· {a.user_name}</span>
                          <span className="text-xs text-muted ml-auto">
                            {formatDistanceToNow(new Date(a.created_at), { locale: ptBR, addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-white/90 whitespace-pre-wrap break-words">{a.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className={clsx('space-y-4', tab !== 'info' && tab !== 'reminders' && 'hidden lg:block', 'lg:block')}>
            <div className={clsx('card space-y-3', tab === 'reminders' && 'hidden lg:block')}>
              <h3 className="text-sm font-semibold text-white">Informações</h3>
              {isEditing ? (
                <div className="space-y-3">
                  {[['Empresa','company'],['Telefone','phone'],['E-mail','email']] .map(([l, k]) => (
                    <div key={k}>
                      <label className="label">{l}</label>
                      <input value={(editForm as Record<string,string>)[k] || ''} className="input"
                        onChange={e => setEditForm(f => ({ ...f, [k]: e.target.value }))} />
                    </div>
                  ))}
                  <div>
                    <label className="label">Estágio</label>
                    <select value={editForm.stage || 'new'} className="input"
                      onChange={e => setEditForm(f => ({ ...f, stage: e.target.value as Lead['stage'] }))}>
                      {Object.entries(STAGE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Observações</label>
                    <textarea value={editForm.notes || ''} rows={3} className="input resize-none"
                      onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Estágio</span>
                    <span className={clsx('badge', STAGE_COLORS[lead.stage])}>{STAGE_LABELS[lead.stage]}</span>
                  </div>
                  {lead.phone && <div><p className="text-xs text-muted">Telefone</p><p className="text-sm text-white">{lead.phone}</p></div>}
                  {lead.email && <div><p className="text-xs text-muted">E-mail</p><p className="text-sm text-white break-all">{lead.email}</p></div>}
                  {lead.notes && <div><p className="text-xs text-muted">Obs.</p><p className="text-sm text-white/90 whitespace-pre-wrap">{lead.notes}</p></div>}
                  <div>
                    <p className="text-xs text-muted">Última atividade</p>
                    <p className="text-sm text-white">{formatDistanceToNow(new Date(lead.last_activity_at), { locale: ptBR, addSuffix: true })}</p>
                  </div>
                </>
              )}
            </div>

            {/* Reminders */}
            <div className={clsx('card', tab === 'info' && 'hidden lg:block')}>
              <h3 className="text-sm font-semibold text-white mb-3">Lembretes</h3>
              <form onSubmit={addReminder} className="space-y-2 mb-4">
                <input value={reminderTitle} onChange={e => setReminderTitle(e.target.value)}
                  placeholder="Título do lembrete" className="input" />
                <input type="datetime-local" value={reminderDate} onChange={e => setReminderDate(e.target.value)}
                  className="input" />
                <button type="submit" disabled={!reminderTitle || !reminderDate}
                  className="btn-primary w-full text-xs disabled:opacity-50">
                  + Adicionar lembrete
                </button>
              </form>
              {reminders.length === 0 ? (
                <p className="text-muted text-xs">Nenhum lembrete pendente.</p>
              ) : (
                <div className="space-y-2">
                  {reminders.map(r => (
                    <div key={r.id} className="flex items-start gap-2 p-2 bg-surface rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white">{r.title}</p>
                        <p className="text-xs text-muted">{format(new Date(r.remind_at), "dd/MM 'às' HH:mm", { locale: ptBR })}</p>
                      </div>
                      <button onClick={() => markReminderDone(r.id)} className="text-xs text-success flex-shrink-0">✓</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
