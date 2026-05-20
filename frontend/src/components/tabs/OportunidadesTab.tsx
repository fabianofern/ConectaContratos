import { useState, useEffect } from 'react';
import { Opportunity, OpportunityStatus } from '../../types';
import { opportunityService } from '../../services/opportunityService';
// Import the card that we will create soon
import { OpportunityCard } from '../opportunities/OpportunityCard';

export const OportunidadesTab = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Múltipla escolha de filtros (excluir Arquivadas por padrão)
  const [filters, setFilters] = useState<OpportunityStatus[]>(['NOVA', 'EM_CONTATO', 'EM_NEGOCIACAO', 'GANHOU', 'PERDEU']);

  useEffect(() => {
    loadOpportunities();
  }, [filters]);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const data = await opportunityService.list({ status: filters });
      setOpportunities(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleFilter = (status: OpportunityStatus) => {
    setFilters(prev => 
      prev.includes(status) 
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  const handleExport = () => {
    window.location.href = opportunityService.exportCsv({ status: filters });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {(['NOVA', 'EM_CONTATO', 'EM_NEGOCIACAO', 'GANHOU', 'PERDEU', 'ARQUIVADA'] as OpportunityStatus[]).map(status => (
            <button
              key={status}
              onClick={() => toggleFilter(status)}
              className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                filters.includes(status) 
                  ? 'bg-primary text-white border-primary' 
                  : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        
        <button 
          onClick={handleExport}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-lg transition-colors border border-slate-200"
        >
          Exportar CSV
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-500 font-bold">Nenhuma oportunidade encontrada com os filtros atuais.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {opportunities.map(opp => (
            <OpportunityCard key={opp.id} opportunity={opp} onUpdate={loadOpportunities} />
          ))}
        </div>
      )}
    </div>
  );
};
