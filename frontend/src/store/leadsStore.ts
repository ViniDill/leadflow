import { create } from 'zustand';
import { Lead, LeadStage } from '@/types';
import { api } from '@/lib/api';

interface LeadsState {
  leads: Lead[];
  isLoading: boolean;
  stageFilter: LeadStage | 'all';
  searchQuery: string;
  showStaleOnly: boolean;
  viewMode: 'kanban' | 'list';

  setViewMode: (m: 'kanban' | 'list') => void;
  setStageFilter: (s: LeadStage | 'all') => void;
  setSearchQuery: (q: string) => void;
  setShowStaleOnly: (v: boolean) => void;
  fetchLeads: () => Promise<void>;
  updateLeadStage: (id: string, stage: LeadStage) => Promise<void>;
  createLead: (data: Partial<Lead>) => Promise<Lead>;
  updateLead: (id: string, data: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
}

export const useLeadsStore = create<LeadsState>((set, get) => ({
  leads: [],
  isLoading: false,
  stageFilter: 'all',
  searchQuery: '',
  showStaleOnly: false,
  viewMode: 'kanban',

  setViewMode: (m) => set({ viewMode: m }),
  setStageFilter: (s) => { set({ stageFilter: s }); get().fetchLeads(); },
  setSearchQuery: (q) => set({ searchQuery: q }),
  setShowStaleOnly: (v) => { set({ showStaleOnly: v }); get().fetchLeads(); },

  fetchLeads: async () => {
    set({ isLoading: true });
    try {
      const { stageFilter, showStaleOnly, searchQuery } = get();
      const params = new URLSearchParams();
      if (stageFilter !== 'all') params.set('stage', stageFilter);
      if (showStaleOnly) params.set('stale', 'true');
      if (searchQuery) params.set('search', searchQuery);
      const leads = await api.get<Lead[]>(`/leads?${params}`);
      set({ leads, isLoading: false });
    } catch (err) {
      console.error(err);
      set({ isLoading: false });
    }
  },

  updateLeadStage: async (id, stage) => {
    // Optimistic update
    set(s => ({ leads: s.leads.map(l => l.id === id ? { ...l, stage } : l) }));
    try {
      await api.put(`/leads/${id}`, { stage });
    } catch (err) {
      get().fetchLeads(); // reverte em caso de erro
    }
  },

  createLead: async (data) => {
    const lead = await api.post<Lead>('/leads', data);
    set(s => ({ leads: [lead, ...s.leads] }));
    return lead;
  },

  updateLead: async (id, data) => {
    const updated = await api.put<Lead>(`/leads/${id}`, data);
    set(s => ({ leads: s.leads.map(l => l.id === id ? updated : l) }));
  },

  deleteLead: async (id) => {
    await api.delete(`/leads/${id}`);
    set(s => ({ leads: s.leads.filter(l => l.id !== id) }));
  },
}));
