import { useState } from 'react';
import { X } from 'lucide-react';
import { SearchResult, Keyword } from '../../types';
import { opportunityService } from '../../services/opportunityService';

interface Props {
  contract: SearchResult;
  keywordId: string;
  keywords: Keyword[];
  onClose: () => void;
  onSuccess: () => void;
}

export const SaveOpportunityModal = ({ contract, keywordId, keywords, onClose, onSuccess }: Props) => {
  const [loading, setLoading] = useState(false);
  const selectedK = keywords.find(k => k.id === keywordId)?.nome || '';
  
  const [produto, setProduto] = useState(selectedK);
  // Suggest 1%
  const suggestedValue = (Number(contract.valorGlobal) * 0.01).toFixed(2);
  const [valorEstimado, setValorEstimado] = useState(suggestedValue);
  const [anotacoes, setAnotacoes] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await opportunityService.create({
        contractId: contract.contractId,
        numeroControlePNCP: contract.numeroControlePNCP,
        empresa: contract.empresa,
        cnpj: contract.cnpj,
        valorGlobal: Number(contract.valorGlobal),
        objeto: contract.objeto,
        produto,
        valorEstimado: Number(valorEstimado),
        anotacoes
      });
      onSuccess();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao salvar oportunidade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-800">Salvar Oportunidade</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2"><X className="w-5 h-5"/></button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm">
            <p className="font-bold text-slate-800 mb-1">{contract.empresa}</p>
            <p className="text-slate-500 mb-2">CNPJ: {contract.cnpj}</p>
            <p className="text-slate-700 mb-2 line-clamp-2" title={contract.objeto}>{contract.objeto}</p>
            <p className="font-medium text-slate-800">
              Valor do Contrato: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(contract.valorGlobal))}
            </p>
          </div>

          <form id="save-opp-form" onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Produto Associado</label>
              <input 
                type="text" 
                required
                value={produto} 
                onChange={e => setProduto(e.target.value)} 
                className="w-full border rounded-lg px-3 py-2 outline-none focus:border-primary"
                placeholder="Ex: Luva Hospitalar"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Valor Estimado de Venda (R$)</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={valorEstimado} 
                onChange={e => setValorEstimado(e.target.value)} 
                className="w-full border rounded-lg px-3 py-2 outline-none focus:border-primary"
              />
              <p className="text-xs text-slate-500 mt-1">Sugestão automática: 1% do valor do contrato.</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Anotações Iniciais (Opcional)</label>
              <textarea 
                value={anotacoes} 
                onChange={e => setAnotacoes(e.target.value)} 
                className="w-full border rounded-lg px-3 py-2 outline-none focus:border-primary resize-none h-24"
                placeholder="Digite algo importante..."
              />
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-lg">Cancelar</button>
          <button 
            type="submit" 
            form="save-opp-form"
            disabled={loading}
            className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar Oportunidade'}
          </button>
        </div>
      </div>
    </div>
  );
};
