'use client';
import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import LeadCard from '@/components/leads/LeadCard';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import NewLeadModal from '@/components/leads/NewLeadModal';
import { useLeadsStore } from '@/store/leadsStore';
import { STAGE_LABELS, LeadStage } from '@/types';
import clsx from 'clsx';

const ALL_STAGES = [
  'all',
  'new',
  'contacted',
  'qualified',
  'proposal',
  'negotiation',
  'won',
  'lost',
] as const;

function LeadsContent() {
  const searchParams = useSearchParams();
  const {
    leads,
    isLoading,
    viewMode,
    stageFilter,
    searchQuery,
    showStaleOnly,
    setViewMode,
    setStageFilter,
    setSearchQuery,
    setShowStaleOnly,
    fetchLeads,
    updateLeadStage,
  } = useLeadsStore();

  const [showNewModal, setShowNewModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (searchParams.get('stale') === 'true') setShowStaleOnly(true);
    fetchLeads();
  }, []);

  const filtered = leads.filter(
    (l) =>
      searchQuery === '' ||
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.company || '').toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <AppLayout>
      <div className="max-w-full">
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white font-mono">
              Leads
            </h1>
            <p className="text-muted text-xs">
              {leads.length} lead{leads.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-surface border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('kanban')}
                className={clsx(
                  'px-2.5 py-1.5 text-xs font-mono transition-colors',
                  viewMode === 'kanban'
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-white',
                )}
              >
                Kanban
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={clsx(
                  'px-2.5 py-1.5 text-xs font-mono transition-colors',
                  viewMode === 'list'
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-white',
                )}
              >
                Lista
              </button>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden btn-ghost p-1.5"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h18M7 8h10M11 12h4"
                />
              </svg>
            </button>
            <button
              onClick={() => setShowNewModal(true)}
              className="btn-primary text-xs px-3 py-2"
            >
              + Novo
            </button>
          </div>
        </div>

        <div
          className={clsx(
            'mb-4 space-y-3',
            showFilters ? 'block' : 'hidden md:block',
          )}
        >
          <div className="flex flex-wrap gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar..."
              className="input w-full md:w-56"
            />
            <button
              onClick={() => {
                setShowStaleOnly(!showStaleOnly);
                fetchLeads();
              }}
              className={clsx(
                'badge cursor-pointer transition-colors text-xs',
                showStaleOnly
                  ? 'bg-warning/20 text-warning border-warning/40'
                  : 'bg-surface text-muted border-border hover:border-warning/40',
              )}
            >
              ⚠️ Precisam de atenção
            </button>
          </div>
          {viewMode === 'list' && (
            <div className="flex gap-1.5 flex-wrap">
              {ALL_STAGES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStageFilter(s as LeadStage | 'all')}
                  className={clsx(
                    'text-xs px-2.5 py-1 rounded-md font-mono transition-colors',
                    stageFilter === s
                      ? 'bg-accent text-white'
                      : 'bg-surface text-muted hover:text-white border border-border',
                  )}
                >
                  {s === 'all' ? 'Todos' : STAGE_LABELS[s as LeadStage]}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-28 bg-surface" />
            ))}
          </div>
        ) : viewMode === 'kanban' ? (
          <KanbanBoard leads={filtered} onStageChange={updateLeadStage} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.length === 0 ? (
              <p className="text-muted col-span-3 text-center py-12">
                Nenhum lead encontrado.
              </p>
            ) : (
              filtered.map((lead) => <LeadCard key={lead.id} lead={lead} />)
            )}
          </div>
        )}
      </div>

      {showNewModal && (
        <NewLeadModal
          onClose={() => {
            setShowNewModal(false);
            fetchLeads();
          }}
        />
      )}
    </AppLayout>
  );
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center">
          <div className="text-muted font-mono text-sm">Carregando...</div>
        </div>
      }
    >
      <LeadsContent />
    </Suspense>
  );
}
