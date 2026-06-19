'use client';
import { useState } from 'react';
import { useLeadsStore } from '@/store/leadsStore';
import { STAGE_LABELS, LeadStage } from '@/types';

export default function NewLeadModal({ onClose }: { onClose: () => void }) {
  const { createLead } = useLeadsStore();
  const [form, setForm] = useState<{
    name: string; email: string; phone: string;
    company: string; stage: LeadStage; notes: string;
  }>({ name: '', email: '', phone: '', company: '', stage: 'new', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try { await createLead(form); onClose(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Erro ao criar lead'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      {/* Full screen bottom sheet on mobile, centered modal on desktop */}
      <div className="relative bg-card border border-border rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card">
          <h2 className="font-semibold text-white">Novo Lead</h2>
          <button onClick={onClose} className="text-muted hover:text-white w-8 h-8 flex items-center justify-center">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Nome *</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nome do lead" className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Empresa</label>
              <input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                placeholder="Empresa" className="input" />
            </div>
            <div>
              <label className="label">Telefone</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="(51) 99999-9999" className="input" />
            </div>
          </div>
          <div>
            <label className="label">E-mail</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="email@empresa.com" className="input" />
          </div>
          <div>
            <label className="label">Estágio</label>
            <select value={form.stage}
              onChange={e => setForm(f => ({ ...f, stage: e.target.value as LeadStage }))}
              className="input">
              {Object.entries(STAGE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Observações</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Contexto, origem do lead..." rows={3} className="input resize-none" />
          </div>
          {error && <p className="text-danger text-sm bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">{error}</p>}
          <div className="flex gap-3 pb-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
              {loading ? 'Criando...' : 'Criar Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
