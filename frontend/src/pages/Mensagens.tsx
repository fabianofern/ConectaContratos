import React, { useState, useEffect } from 'react';
import { Mail, MessageSquare, History, Zap, CheckCircle, Save, Loader2 } from 'lucide-react';
import { messageConfigService, MessageConfig } from '../services/messageConfigService';
import { EmailConfig } from '../components/messages/EmailConfig';
import { WhatsAppConfig } from '../components/messages/WhatsAppConfig';
import { MessageHistory } from '../components/messages/MessageHistory';

type SubTabId = 'email' | 'whatsapp' | 'events' | 'history';

export const Mensagens = () => {
  const [activeSubTab, setActiveSubTab] = useState<SubTabId>('email');
  const [config, setConfig] = useState<MessageConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingEvents, setIsSavingEvents] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Event states
  const [oppCreated, setOppCreated] = useState(true);
  const [oppWon, setOppWon] = useState(false);
  const [reminderDue, setReminderDue] = useState(true);
  const [cronError, setCronError] = useState(true);

  const fetchConfig = async () => {
    try {
      const data = await messageConfigService.getConfig();
      setConfig(data);
      if (data.autoEvents) {
        const events = data.autoEvents as any;
        setOppCreated(events.oportunidadeCriada !== undefined ? events.oportunidadeCriada : true);
        setOppWon(events.oportunidadeGanhou !== undefined ? events.oportunidadeGanhou : false);
        setReminderDue(events.lembreteVencendo !== undefined ? events.lembreteVencendo : true);
        setCronError(events.erroColeta !== undefined ? events.erroColeta : true);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações de mensagens:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEvents = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingEvents(true);
    setFeedback(null);
    try {
      const updated = await messageConfigService.updateConfig({
        autoEvents: {
          oportunidadeCriada: oppCreated,
          oportunidadeGanhou: oppWon,
          lembreteVencendo: reminderDue,
          erroColeta: cronError,
        }
      });
      setConfig(updated);
      setFeedback({ type: 'success', text: 'Preferências de eventos automáticos atualizadas!' });
    } catch (error) {
      setFeedback({ type: 'error', text: 'Erro ao salvar preferências de eventos.' });
    } finally {
      setIsSavingEvents(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm font-bold text-slate-500">Carregando painel de mensagens...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Módulo de Mensagens</h2>
        <p className="text-slate-500 font-medium text-lg">Centralize as automações de E-mail, WhatsApp e consulte o histórico de notificações.</p>
      </div>

      {/* Navegação de sub-abas interna */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveSubTab('email')}
            className={`flex items-center gap-2 py-4 px-1 border-b-2 font-bold text-sm whitespace-nowrap transition duration-200 ${
              activeSubTab === 'email'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Mail className="w-4 h-4" />
            E-mail (Resend)
          </button>

          <button
            onClick={() => setActiveSubTab('whatsapp')}
            className={`flex items-center gap-2 py-4 px-1 border-b-2 font-bold text-sm whitespace-nowrap transition duration-200 ${
              activeSubTab === 'whatsapp'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            WhatsApp (Evolution API)
          </button>

          <button
            onClick={() => setActiveSubTab('events')}
            className={`flex items-center gap-2 py-4 px-1 border-b-2 font-bold text-sm whitespace-nowrap transition duration-200 ${
              activeSubTab === 'events'
                ? 'border-violet-600 text-violet-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Zap className="w-4 h-4" />
            Eventos Automáticos
          </button>

          <button
            onClick={() => setActiveSubTab('history')}
            className={`flex items-center gap-2 py-4 px-1 border-b-2 font-bold text-sm whitespace-nowrap transition duration-200 ${
              activeSubTab === 'history'
                ? 'border-slate-800 text-slate-800'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <History className="w-4 h-4" />
            Histórico de Envios
          </button>
        </nav>
      </div>

      {/* Conteúdo Ativo */}
      <div className="transition-all duration-300">
        {activeSubTab === 'email' && config && (
          <EmailConfig config={config} onSaveSuccess={setConfig} />
        )}

        {activeSubTab === 'whatsapp' && config && (
          <WhatsAppConfig config={config} onSaveSuccess={setConfig} />
        )}

        {activeSubTab === 'events' && config && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h2 className="text-xl font-bold text-slate-800">Eventos Automáticos</h2>
              <p className="text-sm text-slate-500 font-medium font-sans">Configure quais eventos do sistema devem disparar mensagens automáticas na fila.</p>
            </div>

            {feedback && (
              <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold transition-all duration-300 ${
                feedback.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}>
                {feedback.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveEvents} className="space-y-6">
              <div className="space-y-4">
                <label className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={oppCreated}
                    onChange={(e) => setOppCreated(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary mt-0.5"
                  />
                  <div>
                    <span className="block font-bold text-slate-850 text-sm">Oportunidade Criada (via Automação)</span>
                    <span className="block text-xs text-slate-500 font-medium">Dispara notificação via E-mail + WhatsApp para o cliente quando a automação de PDFs gera uma nova oportunidade.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={oppWon}
                    onChange={(e) => setOppWon(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary mt-0.5"
                  />
                  <div>
                    <span className="block font-bold text-slate-850 text-sm">Oportunidade Movida para "Ganhou"</span>
                    <span className="block text-xs text-slate-500 font-medium">Envia e-mail de parabenização automática para o e-mail do administrador do grupo.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition cursor-pointer select-none">
                  <input
                    type="checkbox"
                    disabled // Ficará ativo na implementação futura de cron de lembretes
                    checked={reminderDue}
                    onChange={(e) => setReminderDue(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary mt-0.5 opacity-50"
                  />
                  <div>
                    <span className="block font-bold text-slate-850 text-sm opacity-50">Lembrete Vencendo (WhatsApp)</span>
                    <span className="block text-xs text-slate-500 font-medium opacity-50">Envia alerta via WhatsApp ao usuário da oportunidade quando um lembrete estiver próximo de vencer.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={cronError}
                    onChange={(e) => setCronError(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary mt-0.5"
                  />
                  <div>
                    <span className="block font-bold text-slate-850 text-sm">Erro na Coleta / Cron do PNCP</span>
                    <span className="block text-xs text-slate-500 font-medium">Dispara e-mail de alerta crítico para o administrador se a coleta de novos contratos falhar na rodada diária.</span>
                  </div>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isSavingEvents}
                  className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  {isSavingEvents ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Atualizar Preferências
                </button>
              </div>
            </form>
          </div>
        )}

        {activeSubTab === 'history' && (
          <MessageHistory />
        )}
      </div>
    </div>
  );
};
