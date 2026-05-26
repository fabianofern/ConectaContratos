import { Building2, Mail, Phone, Trash2, Edit, Tag } from 'lucide-react';
import { ClientCompany } from '../../types';
import { useEffect, useState } from 'react';
import { clientCompanyService } from '../../services/clientCompanyService';

interface ClientCardProps {
  client: ClientCompany;
  onEdit: (client: ClientCompany) => void;
  onDelete: (id: string) => void;
  onViewOpportunities: (client: ClientCompany) => void;
}

export const ClientCard = ({ client, onEdit, onDelete, onViewOpportunities }: ClientCardProps) => {
  const [stats, setStats] = useState({ totalOportunidades: 0, totalAutomacoes: 0 });

  useEffect(() => {
    clientCompanyService.getStats(client.id).then(setStats).catch(console.error);
  }, [client.id]);

  return (
    <div className={`bg-white rounded-2xl border ${client.ativo ? 'border-slate-200' : 'border-red-100 bg-red-50/30'} p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${client.ativo ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'}`}>
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              {client.nome}
              {!client.ativo && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">Inativo</span>
              )}
            </h3>
            <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
              <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {client.email}</span>
              {client.whatsapp && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {client.whatsapp}</span>}
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button onClick={() => onEdit(client)} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
            <Edit className="w-4 h-4" />
          </button>
          {client.ativo && (
            <button onClick={() => onDelete(client.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Inativar">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Produtos de Interesse</p>
          <div className="flex flex-wrap gap-2">
            {client.produtosInteresse.map(produto => (
              <span key={produto} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md flex items-center gap-1">
                <Tag className="w-3 h-3" /> {produto}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Oportunidades geradas</p>
            <p className="font-semibold text-slate-800">{stats.totalOportunidades}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Configs de automação</p>
            <p className="font-semibold text-slate-800">{stats.totalAutomacoes} ativas</p>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button 
            onClick={() => onViewOpportunities(client)}
            className="flex-1 px-4 py-2 bg-slate-50 hover:bg-primary/5 text-primary border border-primary/20 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            📊 Ver Oportunidades
          </button>
          <button 
            className="flex-1 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            title="Em breve"
          >
            ⚙️ Ver Automações
          </button>
        </div>
      </div>
    </div>
  );
};
