'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import { api } from '@/lib/api';
import { DashboardData, STAGE_LABELS, ACTIVITY_ICONS } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';

const FUNNEL_STAGES = ['new','contacted','qualified','proposal','negotiation'] as const;

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get<DashboardData>('/dashboard').then(setData).catch(console.error);
  }, []);

  const getStageCount = (stage: string) =>
    data?.by_stage.find(s => s.stage === stage)?.count ?? 0;

  const totalActive = FUNNEL_STAGES.reduce((sum, s) => sum + getStageCount(s), 0);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl md:text-2xl font-bold text-white font-mono">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Visão geral do pipeline</p>
        </div>

        {/* KPIs — 2 cols mobile, 4 cols desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <div className="card p-4">
            <p className="text-muted text-xs font-mono mb-1">Leads ativos</p>
            <p className="text-2xl md:text-3xl font-bold text-white">{totalActive}</p>
          </div>
          <div className={clsx('card p-4', data?.stale_count ? 'border-warning/30' : '')}>
            <p className="text-muted text-xs font-mono mb-1">Atenção</p>
            <p className={clsx('text-2xl md:text-3xl font-bold', data?.stale_count ? 'text-warning' : 'text-white')}>
              {data?.stale_count ?? 0}
            </p>
            {!!data?.stale_count && (
              <Link href="/leads?stale=true" className="text-xs text-warning hover:underline mt-1 block">
                Ver →
              </Link>
            )}
          </div>
          <div className={clsx('card p-4', data?.pending_reminders ? 'border-accent/30' : '')}>
            <p className="text-muted text-xs font-mono mb-1">Lembretes hoje</p>
            <p className={clsx('text-2xl md:text-3xl font-bold', data?.pending_reminders ? 'text-accent' : 'text-white')}>
              {data?.pending_reminders ?? 0}
            </p>
            {!!data?.pending_reminders && (
              <Link href="/reminders" className="text-xs text-accent hover:underline mt-1 block">
                Ver →
              </Link>
            )}
          </div>
          <div className="card p-4">
            <p className="text-muted text-xs font-mono mb-1">Ganhos</p>
            <p className="text-2xl md:text-3xl font-bold text-success">{getStageCount('won')}</p>
          </div>
        </div>

        {/* Funil + Atividade — empilhado no mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-white mb-4">Funil de vendas</h2>
            <div className="space-y-3">
              {FUNNEL_STAGES.map(stage => {
                const count = getStageCount(stage);
                const pct = totalActive > 0 ? (count / totalActive) * 100 : 0;
                return (
                  <div key={stage}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">{STAGE_LABELS[stage]}</span>
                      <span className="text-white font-mono">{count}</span>
                    </div>
                    <div className="h-2 bg-surface rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-white mb-4">Atividade recente</h2>
            <div className="space-y-3">
              {!data?.recent_activity.length && <p className="text-muted text-sm">Nenhuma atividade ainda.</p>}
              {data?.recent_activity.map(a => (
                <div key={a.id} className="flex gap-3 items-start">
                  <span className="text-lg leading-none mt-0.5">{ACTIVITY_ICONS[a.type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">
                      <span className="font-medium">{a.lead_name}</span>
                      <span className="text-muted hidden sm:inline"> · {a.user_name}</span>
                    </p>
                    <p className="text-xs text-muted truncate">{a.content}</p>
                  </div>
                  <span className="text-xs text-muted flex-shrink-0">
                    {formatDistanceToNow(new Date(a.created_at), { locale: ptBR, addSuffix: true })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
