import { useState, useEffect } from 'react';
import { Target, TrendingUp, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { reminderService } from '../../services/reminderService';
import { CnpjLookupModal } from '../opportunities/CnpjLookupModal';

export const DashboardTab = () => {
  const [stats, setStats] = useState<any>(null);
  const [pipeline, setPipeline] = useState<any>(null);
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // CNPJ modal on reminders
  const [showCnpj, setShowCnpj] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, p, r] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getPipeline(),
        dashboardService.getReminders()
      ]);
      setStats(s);
      setPipeline(p);
      setReminders(r);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReminder = async (id: string) => {
    try {
      await reminderService.complete(id);
      loadData(); // Reload to remove from the list
    } catch (e) {
      alert('Erro ao concluir lembrete');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val || 0);
  };

  return (
    <div className="space-y-6">
      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-xl"><Target className="w-6 h-6 text-blue-600" /></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total em Pipeline</p>
            <p className="text-2xl font-black text-slate-800">{stats?.total.count}</p>
            <p className="text-sm font-bold text-slate-500">{formatCurrency(stats?.total.value)}</p>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-orange-100 p-3 rounded-xl"><Clock className="w-6 h-6 text-orange-600" /></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Em Negociação/Contato</p>
            <p className="text-2xl font-black text-slate-800">{stats?.emAberto.count}</p>
            <p className="text-sm font-bold text-slate-500">{formatCurrency(stats?.emAberto.value)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-100 p-3 rounded-xl"><TrendingUp className="w-6 h-6 text-emerald-600" /></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fechado (Ganho)</p>
            <p className="text-2xl font-black text-slate-800">{stats?.convertidas.count}</p>
            <p className="text-sm font-bold text-emerald-600">{formatCurrency(stats?.convertidas.value)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-red-100 p-3 rounded-xl"><AlertCircle className="w-6 h-6 text-red-600" /></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Perdido</p>
            <p className="text-2xl font-black text-slate-800">{stats?.perdidas.count}</p>
            <p className="text-sm font-bold text-red-600">{formatCurrency(stats?.perdidas.value)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline / Funil */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Funil de Vendas</h3>
          <div className="flex flex-col gap-3">
            {[
              { label: 'Nova (Identificada)', value: pipeline?.NOVA || 0, color: 'bg-blue-500' },
              { label: 'Em Contato', value: pipeline?.EM_CONTATO || 0, color: 'bg-yellow-500' },
              { label: 'Em Negociação', value: pipeline?.EM_NEGOCIACAO || 0, color: 'bg-orange-500' },
              { label: 'Ganho', value: pipeline?.GANHOU || 0, color: 'bg-emerald-500' },
              { label: 'Perdido', value: pipeline?.PERDEU || 0, color: 'bg-red-500' },
            ].map((item, idx) => {
              const max = Math.max(1, stats?.total.count || 1);
              const percentage = Math.round((item.value / max) * 100);
              return (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-40 text-sm font-bold text-slate-600 text-right">{item.label}</div>
                  <div className="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden relative">
                    <div className={`${item.color} h-full transition-all duration-1000`} style={{ width: `${percentage}%` }}></div>
                  </div>
                  <div className="w-12 text-sm font-black text-slate-800">{item.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lembretes do Dia */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col max-h-[400px]">
          <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center justify-between">
            Ações do Dia
            <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">{reminders.length}</span>
          </h3>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {reminders.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">Nenhum lembrete para hoje! 🎉</p>
            ) : (
              reminders.map(rem => (
                <div key={rem.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 group hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-black text-primary uppercase mb-1">{new Date(rem.dataHora).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</p>
                      <p className="text-sm font-bold text-slate-800 mb-1">{rem.descricao}</p>
                      <p className="text-xs text-slate-500">Oportunidade: <span className="font-bold">{rem.opportunity.empresa}</span></p>
                    </div>
                    <button 
                      onClick={() => handleCompleteReminder(rem.id)}
                      className="p-1.5 text-slate-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Marcar como Concluído"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      {showCnpj && <CnpjLookupModal cnpj={showCnpj} onClose={() => setShowCnpj(null)} />}
    </div>
  );
};
