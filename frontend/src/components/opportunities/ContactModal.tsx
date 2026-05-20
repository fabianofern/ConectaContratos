import { useState } from 'react';
import { X } from 'lucide-react';
import { Opportunity, ContactType, ContactResult } from '../../types';
import { contactService } from '../../services/contactService';

interface Props {
  opportunity: Opportunity;
  onClose: () => void;
  onUpdate: () => void;
}

export const ContactModal = ({ opportunity, onClose, onUpdate }: Props) => {
  const [tipo, setTipo] = useState<ContactType>('LIGACAO');
  const [data, setData] = useState(new Date().toISOString().slice(0, 16));
  const [resumo, setResumo] = useState('');
  const [resultado, setResultado] = useState<ContactResult>('AGUARDANDO_RETORNO');
  
  const [criarLembrete, setCriarLembrete] = useState(false);
  const [lembreteData, setLembreteData] = useState('');
  const [lembreteDesc, setLembreteDesc] = useState('');

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = {
        tipo,
        data: new Date(data),
        resumo,
        resultado
      };
      
      if (criarLembrete && lembreteData && lembreteDesc) {
        payload.proximoLembrete = new Date(lembreteData);
        payload.lembreteDescricao = lembreteDesc;
      }

      await contactService.create(opportunity.id, payload);
      onUpdate();
      onClose();
    } catch (error) {
      alert('Erro ao registrar contato');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0">
          <h2 className="text-xl font-bold text-slate-800">Registrar Contato</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="contact-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Data/Hora</label>
                <input 
                  type="datetime-local" 
                  required
                  value={data}
                  onChange={e => setData(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Tipo</label>
                <select 
                  value={tipo}
                  onChange={e => setTipo(e.target.value as ContactType)}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  <option value="LIGACAO">Ligação</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">E-mail</option>
                  <option value="VISITA">Visita</option>
                  <option value="OUTRO">Outro</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Resumo do Contato</label>
              <textarea 
                required
                value={resumo}
                onChange={e => setResumo(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary resize-none h-24"
                placeholder="Ex: Falei com o João sobre o contrato PNCP..."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Resultado / Sentimento</label>
              <select 
                value={resultado}
                onChange={e => setResultado(e.target.value as ContactResult)}
                className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
              >
                <option value="AGUARDANDO_RETORNO">Aguardando Retorno</option>
                <option value="INTERESSADO_PROPOSTA">Interessado (Avançar para Negociação)</option>
                <option value="NAO_INTERESSADO">Não Interessado (Perdido)</option>
                <option value="NAO_ATENDEU">Não Atendeu</option>
                <option value="RECADO_DEIXADO">Recado Deixado</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer mb-3">
                <input 
                  type="checkbox" 
                  checked={criarLembrete}
                  onChange={e => setCriarLembrete(e.target.checked)}
                  className="rounded text-primary focus:ring-primary w-4 h-4"
                />
                <span className="text-sm font-bold text-slate-700">Agendar Próximo Passo (Lembrete)</span>
              </label>

              {criarLembrete && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Data do Lembrete</label>
                    <input 
                      type="datetime-local" 
                      required={criarLembrete}
                      value={lembreteData}
                      onChange={e => setLembreteData(e.target.value)}
                      className="w-full border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">O que fazer?</label>
                    <input 
                      type="text" 
                      required={criarLembrete}
                      value={lembreteDesc}
                      onChange={e => setLembreteDesc(e.target.value)}
                      className="w-full border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary"
                      placeholder="Ex: Ligar para cobrar resposta do orçamento"
                    />
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-lg">Cancelar</button>
          <button 
            type="submit" 
            form="contact-form"
            disabled={loading}
            className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
};
