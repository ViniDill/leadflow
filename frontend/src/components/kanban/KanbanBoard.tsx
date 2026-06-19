'use client';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  closestCenter,
} from '@dnd-kit/core';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import Link from 'next/link';
import { Lead, LeadStage, STAGE_LABELS, STAGE_COLORS } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';

const KANBAN_STAGES: LeadStage[] = ['new','contacted','qualified','proposal','negotiation'];

// ── Draggable card ────────────────────────────────────────────────────
function DraggableCard({ lead, isDragging }: { lead: Lead; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: lead.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.35 : 1,
    touchAction: 'none',
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <LeadCardInner lead={lead} />
    </div>
  );
}

// ── Static card (used in DragOverlay — fully visible, no transform) ──
function LeadCardInner({ lead, overlay }: { lead: Lead; overlay?: boolean }) {
  const content = (
    <div className={clsx(
      'card transition-all cursor-grab select-none',
      overlay
        ? 'shadow-2xl shadow-accent/20 border-accent/50 rotate-1 scale-105 cursor-grabbing'
        : 'hover:border-accent/30',
      lead.is_stale && !overlay && 'border-warning/30 bg-warning/5'
    )}>
      {lead.is_stale && (
        <div className="flex items-center gap-1 mb-2 text-xs text-warning font-mono">
          <span>⚠️</span> Precisa de atualização
        </div>
      )}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="font-semibold text-white truncate text-sm">{lead.name}</p>
          {lead.company && <p className="text-xs text-muted truncate">{lead.company}</p>}
        </div>
        <span className={clsx('badge flex-shrink-0 text-xs', STAGE_COLORS[lead.stage])}>
          {STAGE_LABELS[lead.stage]}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted">
        {lead.phone && <span>📞 {lead.phone}</span>}
        <span className="ml-auto">
          {formatDistanceToNow(new Date(lead.last_activity_at), { locale: ptBR, addSuffix: true })}
        </span>
      </div>
      <div className="flex items-center gap-3 mt-2 text-xs text-muted border-t border-border pt-2">
        <span>💬 {lead.activity_count}</span>
        {lead.pending_reminders > 0 && (
          <span className="text-accent">🔔 {lead.pending_reminders}</span>
        )}
        <span className="ml-auto truncate">{lead.owner_name}</span>
      </div>
    </div>
  );

  // No overlay, wrap with Link for navigation
  if (!overlay) {
    return <Link href={`/leads/${lead.id}`} onClick={e => e.stopPropagation()}>{content}</Link>;
  }
  return content;
}

// ── Droppable column ──────────────────────────────────────────────────
function DroppableColumn({
  stage, leads, activeId,
}: {
  stage: LeadStage; leads: Lead[]; activeId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const staleCount = leads.filter(l => l.is_stale).length;

  return (
    <div className="flex-shrink-0 w-[78vw] sm:w-72 snap-start">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={clsx('badge text-xs', STAGE_COLORS[stage])}>{STAGE_LABELS[stage]}</span>
          <span className="text-xs text-muted font-mono">{leads.length}</span>
        </div>
        {staleCount > 0 && <span className="text-xs text-warning font-mono">⚠️ {staleCount}</span>}
      </div>

      <div
        ref={setNodeRef}
        className={clsx(
          'min-h-20 space-y-2 p-2 rounded-xl border transition-colors',
          isOver
            ? 'border-accent/60 bg-accent/5'
            : 'border-border/50 bg-surface/30'
        )}
      >
        {leads.map(lead => (
          <DraggableCard
            key={lead.id}
            lead={lead}
            isDragging={lead.id === activeId}
          />
        ))}
        {leads.length === 0 && (
          <div className={clsx(
            'flex items-center justify-center h-14 text-xs font-mono transition-colors rounded-lg',
            isOver ? 'text-accent bg-accent/10' : 'text-muted/40'
          )}>
            {isOver ? 'Soltar aqui' : 'Arraste aqui'}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main board ────────────────────────────────────────────────────────
interface Props {
  leads: Lead[];
  onStageChange: (id: string, stage: LeadStage) => void;
}

export default function KanbanBoard({ leads, onStageChange }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }, // precisa mover 8px para ativar drag
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 }, // segura 200ms no touch
    })
  );

  const activeLead = leads.find(l => l.id === activeId) ?? null;
  const byStage = (stage: LeadStage) => leads.filter(l => l.stage === stage);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const leadId = active.id as string;
    const newStage = over.id as LeadStage;

    const lead = leads.find(l => l.id === leadId);
    if (lead && lead.stage !== newStage && KANBAN_STAGES.includes(newStage)) {
      onStageChange(leadId, newStage);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0">
        {KANBAN_STAGES.map(stage => (
          <DroppableColumn
            key={stage}
            stage={stage}
            leads={byStage(stage)}
            activeId={activeId}
          />
        ))}

        {/* Won / Lost summary */}
        <div className="flex-shrink-0 w-[78vw] sm:w-44 snap-start space-y-2">
          {(['won','lost'] as LeadStage[]).map(stage => {
            const stageLeads = byStage(stage);
            return (
              <div key={stage} className="card p-3 opacity-70">
                <div className="flex items-center justify-between mb-2">
                  <span className={clsx('badge text-xs', STAGE_COLORS[stage])}>{STAGE_LABELS[stage]}</span>
                  <span className="text-muted font-mono text-sm">{stageLeads.length}</span>
                </div>
                {stageLeads.slice(0,3).map(l => (
                  <p key={l.id} className="text-xs text-muted truncate">{l.name}</p>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* DragOverlay — o card "flutuante" que segue o cursor */}
      <DragOverlay dropAnimation={{
        duration: 200,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        {activeLead && (
          <div className="w-72 pointer-events-none">
            <LeadCardInner lead={activeLead} overlay />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
