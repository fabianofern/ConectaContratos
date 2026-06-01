import React, { useState, useEffect } from 'react';
import { Mail, MessageSquare, Send, X, Loader2, CheckCircle2 } from 'lucide-react';
import { messageSendService } from '../../services/messageSendService';

interface OpportunityData {
  id: string;
  empresa: string;
  cnpj: string;
  valorGlobal: number | string;
  produto: string;
  clientCompany?: {
    id: string;
    nome: string;
    email: string;
    whatsapp?: string;
  } | null;
}

interface SendMessageModalProps {
  opportunity: OpportunityData;
  initialChannel?: 'EMAIL' | 'WHATSAPP';
  onClose: () => void;
}

export const SendMessageModal = ({ opportunity, initialChannel = 'EMAIL', onClose }: SendMessageModalProps) => {
  const [canal, setCanal] = useState<'EMAIL' | 'WHATSAPP'>(initialChannel);
  const [destinatario, setDestinatario] = useState('');
  const [assunto, setAssunto] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Carrega template padrão
  useEffect(() => {
    const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
      .format(Number(opportunity.valorGlobal));

    const template = `Olá! Identificamos uma oportunidade:\n\n🏢 Empresa: ${opportunity.empresa}\n📋 CNPJ: ${opportunity.cnpj}\n💰 Valor do Contrato: ${formattedValue}\n🏷️ Produto: ${opportunity.produto}\n\n🔗 Buscar dados da empresa: https://publica.cnpj.ws/cnpj/${opportunity.cnpj.replace(/\D/g, '')}`;
    
    setConteudo(template);
    setAssunto(`Nova Oportunidade - ${opportunity.empresa}`);
  }, [opportunity]);

  // Atualiza o destinatário com base no canal
  useEffect(() => {
    const client = opportunity.clientCompany;
    if (canal === 'EMAIL') {
      setDestinatario(client?.email || '');
    } else {
      setDestinatario(client?.whatsapp || '');
    }
  }, [canal, opportunity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinatario || !conteudo) return;
    setIsSending(true);
    setFeedback(null);
    try {
      const res = await messageSendService.send({
        opportunityId: opportunity.id,
        clientCompanyId: opportunity.clientCompany?.id,
        canal,
        destinatario,
        assunto: canal === 'EMAIL' ? assunto : undefined,
        conteudo: canal === 'EMAIL' ? conteudo.replace(/\n/g, '<br>') : conteudo,
      });

      if (res.success) {
        setFeedback({ type: 'success', text: 'Mensagem adicionada à fila de envio!' });
        setTimeout(() => onClose(), 2000);
      }
    } catch (error: any) {
      setFeedback({ type: 'error', text: error.response?.data?.error || 'Erro ao enviar mensagem.' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full flex flex-col animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-slate-800 text-lg">Enviar Mensagem</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1 overflow-y-auto">
          {feedback && (
            <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold transition-all duration-300 ${
              feedback.type === 'success' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              ) : (
                <span className="text-lg">⚠️</span>
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Seleção do canal */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Canal</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCanal('EMAIL')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-sm transition-all duration-200 ${
                  canal === 'EMAIL'
                    ? 'border-blue-500 bg-blue-50/50 text-blue-700 shadow-inner'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Mail className="w-4 h-4" />
                E-mail
              </button>

              <button
                type="button"
                onClick={() => setCanal('WHATSAPP')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-sm transition-all duration-200 ${
                  canal === 'WHATSAPP'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-700 shadow-inner'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          </div>

          {/* Destinatário */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
              {canal === 'EMAIL' ? 'E-mail de Destino' : 'Número do WhatsApp'}
            </label>
            <input
              type="text"
              required
              value={destinatario}
              onChange={(e) => setDestinatario(e.target.value)}
              placeholder={canal === 'EMAIL' ? 'cliente@email.com' : '5511999999999'}
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold transition-all text-slate-800"
            />
            {opportunity.clientCompany && (
              <span className="block text-xs text-slate-400 font-medium">
                Vinculado a: <strong>{opportunity.clientCompany.nome}</strong>
              </span>
            )}
          </div>

          {/* Assunto (Apenas E-mail) */}
          {canal === 'EMAIL' && (
            <div className="space-y-2 animate-in fade-in duration-200">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Assunto</label>
              <input
                type="text"
                required
                value={assunto}
                onChange={(e) => setAssunto(e.target.value)}
                placeholder="Assunto da mensagem"
                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-semibold transition-all text-slate-800"
              />
            </div>
          )}

          {/* Mensagem */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Mensagem</label>
            <textarea
              required
              rows={8}
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs font-mono transition-all text-slate-800"
            />
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSending || !destinatario}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-sm transition disabled:opacity-50"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Enviar Mensagem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
