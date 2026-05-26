import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { ClientCompany, Keyword } from '../../types';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  client?: ClientCompany | null;
  keywords: Keyword[];
}

export const ClientModal = ({ isOpen, onClose, onSave, client, keywords }: ClientModalProps) => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [produtosInteresse, setProdutosInteresse] = useState<string[]>([]);
  const [anotacoes, setAnotacoes] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (client) {
      setNome(client.nome);
      setEmail(client.email);
      setWhatsapp(client.whatsapp || '');
      setProdutosInteresse(client.produtosInteresse || []);
      setAnotacoes(client.anotacoes || '');
      setAtivo(client.ativo);
    } else {
      setNome('');
      setEmail('');
      setWhatsapp('');
      setProdutosInteresse([]);
      setAnotacoes('');
      setAtivo(true);
    }
    setError(null);
  }, [client, isOpen]);

  if (!isOpen) return null;

  const toggleProduto = (produto: string) => {
    setProdutosInteresse(prev => 
      prev.includes(produto) ? prev.filter(p => p !== produto) : [...prev, produto]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.length < 2) {
      setError('Nome deve ter pelo menos 2 caracteres.');
      return;
    }
    if (produtosInteresse.length === 0) {
      setError('Selecione pelo menos um produto de interesse.');
      return;
    }
    if (whatsapp && whatsapp.length < 11) {
      setError('WhatsApp inválido. Inclua DDD (ex: 5511999999999).');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSave({
        nome,
        email,
        whatsapp: whatsapp || undefined,
        produtosInteresse,
        anotacoes,
        ativo
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Erro ao salvar cliente');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {client ? '✏️ Editar Cliente' : '✏️ Novo Cliente'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nome <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                value={nome}
                onChange={e => setNome(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Ex: Seguradora ABC Ltda"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Email <span className="text-red-500">*</span></label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Ex: contato@empresa.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">WhatsApp</label>
              <input
                type="text"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Ex: 5511999999999"
              />
            </div>

            <div className="space-y-2 flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={e => setAtivo(e.target.checked)}
                  className="w-5 h-5 text-primary rounded focus:ring-primary"
                />
                <span className="text-sm font-semibold text-slate-700">Cliente Ativo</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Produtos de interesse <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 border border-slate-200 rounded-xl max-h-48 overflow-y-auto bg-slate-50">
              {keywords.map(kw => (
                <label key={kw.id} className="flex items-center gap-2 cursor-pointer bg-white p-2 rounded-lg border border-slate-100 hover:border-primary/30 transition-colors">
                  <input
                    type="checkbox"
                    checked={produtosInteresse.includes(kw.nome)}
                    onChange={() => toggleProduto(kw.nome)}
                    className="text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm text-slate-700 truncate">{kw.nome}</span>
                </label>
              ))}
              {keywords.length === 0 && (
                <p className="text-sm text-slate-500 col-span-full">Nenhuma palavra-chave cadastrada em Configurações.</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Anotações internas</label>
            <textarea
              value={anotacoes}
              onChange={e => setAnotacoes(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none"
              placeholder="Visível apenas para quem cadastrou..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-md shadow-primary/20 flex items-center gap-2"
            >
              {isSubmitting ? 'Salvando...' : '💾 Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
