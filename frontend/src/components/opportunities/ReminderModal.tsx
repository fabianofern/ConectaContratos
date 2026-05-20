import { useState } from 'react';
import { X } from 'lucide-react';
import { Opportunity } from '../../types';
import { reminderService } from '../../services/reminderService';

interface Props {
  opportunity: Opportunity;
  onClose: () => void;
  onUpdate: () => void;
}

export const ReminderModal = ({ opportunity, onClose, onUpdate }: Props) => {
  const [dataHora, setDataHora] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await reminderService.create(opportunity.id, {
        dataHora: new Date(dataHora),
        descricao
      });
      onUpdate();
      onClose();
    } catch (error) {
      alert('Erro ao criar lembrete');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-xl font-bold text-slate-800">Criar Lembrete</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Para quando?</label>
            <input 
              type="datetime-local" 
              required
              value={dataHora}
              onChange={e => setDataHora(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">O que deve ser feito?</label>
            <textarea 
              required
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary resize-none h-24"
              placeholder="Ex: Enviar proposta comercial revisada"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg">Cancelar</button>
            <button 
              type="submit" 
              disabled={loading}
              className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
