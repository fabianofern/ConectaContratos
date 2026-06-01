import { useState } from 'react';
import { Opportunity, OpportunityStatus } from '../../types';
import { Building2, Phone, Calendar } from 'lucide-react';
import { opportunityService } from '../../services/opportunityService';
import { ContactModal } from './ContactModal';
import { ReminderModal } from './ReminderModal';
import { CnpjLookupModal } from './CnpjLookupModal';
import { MessageButtons } from './MessageButtons';

const STATUS_COLORS: Record<OpportunityStatus, string> = {
  NOVA: 'bg-blue-100 text-blue-700 border-blue-200',
  EM_CONTATO: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  EM_NEGOCIACAO: 'bg-orange-100 text-orange-700 border-orange-200',
  GANHOU: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  PERDEU: 'bg-red-100 text-red-700 border-red-200',
  ARQUIVADA: 'bg-slate-100 text-slate-700 border-slate-200'
};

interface Props {
  opportunity: Opportunity;
  onUpdate: () => void;
}

export const OpportunityCard = ({ opportunity, onUpdate }: Props) => {
  const [showContactModal, setShowContactModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showCnpjModal, setShowCnpjModal] = useState(false);

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const novoEstado = e.target.value as OpportunityStatus;
    try {
      await opportunityService.updateStatus(opportunity.id, { estado: novoEstado });
      onUpdate();
    } catch (error) {
      alert('Erro ao mudar status');
    }
  };

  const formatCurrency = (val: number | string) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(val));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        
        {/* Lado Esquerdo - Info */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 text-xs font-black rounded-lg border ${STATUS_COLORS[opportunity.estado]}`}>
              {opportunity.estado}
            </span>
            <span className="text-xs font-bold text-slate-400">Criado em {new Date(opportunity.dataCriacao).toLocaleDateString('pt-BR')}</span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-4 h-4 text-slate-400" />
              <h3 className="text-lg font-bold text-slate-800 leading-tight">{opportunity.empresa}</h3>
              {opportunity.clientCompany && (
                <span className="ml-2 px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-lg border border-primary/20 flex items-center gap-1">
                  🏷️ {opportunity.clientCompany.nome}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="font-medium">CNPJ: {opportunity.cnpj}</span>
              <button onClick={() => setShowCnpjModal(true)} className="text-primary hover:underline text-xs font-bold">
                🔗 Buscar Contato
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-slate-400 text-xs font-bold block">Produto/Interesse</span>
              <span className="font-bold text-slate-700">{opportunity.produto}</span>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold block">Estimativa de Venda</span>
              <span className="font-bold text-emerald-600">{formatCurrency(opportunity.valorEstimado)}</span>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold block">Valor do Contrato (PNCP)</span>
              <span className="font-bold text-slate-700">{formatCurrency(opportunity.valorGlobal)}</span>
            </div>
          </div>

          <MessageButtons opportunity={opportunity} />
        </div>

        {/* Lado Direito - Ações */}
        <div className="flex flex-col items-end gap-3 min-w-[200px]">
          <select 
            value={opportunity.estado}
            onChange={handleStatusChange}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-primary"
          >
            <option value="NOVA">NOVA</option>
            <option value="EM_CONTATO">EM_CONTATO</option>
            <option value="EM_NEGOCIACAO">EM_NEGOCIACAO</option>
            <option value="GANHOU">GANHOU</option>
            <option value="PERDEU">PERDEU</option>
            <option value="ARQUIVADA">ARQUIVADA</option>
          </select>

          <div className="flex flex-col w-full gap-2 mt-2">
            <button onClick={() => setShowContactModal(true)} className="flex items-center justify-center gap-2 w-full px-3 py-1.5 text-sm bg-primary/10 hover:bg-primary/20 text-primary font-bold rounded-lg transition-colors">
              <Phone className="w-4 h-4" /> Registrar Contato
            </button>
            <button onClick={() => setShowReminderModal(true)} className="flex items-center justify-center gap-2 w-full px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-lg transition-colors">
              <Calendar className="w-4 h-4" /> Criar Lembrete
            </button>
          </div>
        </div>
      </div>

      {/* Histórico Recente (Apenas um resumo se tiver contatos) */}
      {opportunity.contatos && opportunity.contatos.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50 p-3 rounded-lg">
          <p className="text-xs font-bold text-slate-500 uppercase mb-2">Último Contato</p>
          <div className="text-sm text-slate-700">
            <span className="font-bold">{new Date(opportunity.contatos[0].data).toLocaleDateString('pt-BR')} ({opportunity.contatos[0].tipo}):</span> {opportunity.contatos[0].resumo}
            <span className="ml-2 px-2 py-0.5 bg-slate-200 rounded text-xs">{opportunity.contatos[0].resultado}</span>
          </div>
        </div>
      )}

      {/* Modais */}
      {showContactModal && (
        <ContactModal opportunity={opportunity} onClose={() => setShowContactModal(false)} onUpdate={onUpdate} />
      )}
      {showReminderModal && (
        <ReminderModal opportunity={opportunity} onClose={() => setShowReminderModal(false)} onUpdate={onUpdate} />
      )}
      {showCnpjModal && (
        <CnpjLookupModal cnpj={opportunity.cnpj} onClose={() => setShowCnpjModal(false)} />
      )}
    </div>
  );
};
