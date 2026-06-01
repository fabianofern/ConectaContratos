import { useState, useEffect } from 'react';
import { Mail, MessageSquare, AlertTriangle, CheckCircle, Clock, RefreshCw, Eye, Loader2 } from 'lucide-react';
import { messageLogService, MessageLog } from '../../services/messageLogService';

export const MessageHistory = () => {
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLog, setSelectedLog] = useState<MessageLog | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await messageLogService.listLogs(50, 0);
      setLogs(data);
    } catch (error) {
      console.error('Erro ao buscar logs de envio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = async (id: string) => {
    setRetryingId(id);
    try {
      const res = await messageLogService.retryLog(id);
      if (res.success) {
        // Atualiza a lista local com o log atualizado para PENDENTE
        setLogs(prev => prev.map(log => log.id === id ? { ...log, status: 'PENDENTE', erro: undefined } : log));
        // Mensagem rápida de feedback
        alert('Mensagem recolocada na fila de processamento.');
      }
    } catch (error) {
      console.error('Erro ao reenviar mensagem:', error);
      alert('Falha ao reenviar mensagem.');
    } finally {
      setRetryingId(null);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatData = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex justify-between items-center border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Histórico de Envios</h2>
          <p className="text-sm text-slate-500 font-medium">Acompanhe o status dos disparos de notificações da plataforma.</p>
        </div>
        <button
          onClick={fetchLogs}
          disabled={isLoading}
          className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl transition text-slate-600 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {isLoading && logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-sm font-bold text-slate-500">Carregando histórico...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
          Nenhum envio registrado no histórico.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Data/Hora</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Destinatário</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition duration-150">
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-600">
                    {formatData(log.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    {log.canal === 'EMAIL' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-lg text-xs font-bold">
                        <Mail className="w-3.5 h-3.5" />
                        E-mail
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-xs font-bold">
                        <MessageSquare className="w-3.5 h-3.5" />
                        WhatsApp
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-sm font-bold text-slate-800 break-all max-w-[200px]">
                    {log.destinatario}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`text-xs font-bold ${log.tipo === 'AUTOMATICO' ? 'text-violet-600' : 'text-slate-600'}`}>
                      {log.tipo === 'AUTOMATICO' ? 'Robô' : 'Manual'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {log.status === 'ENVIADO' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-xs font-bold">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Enviado
                      </span>
                    ) : log.status === 'PENDENTE' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-xs font-bold">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Fila
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-full text-xs font-bold">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        Falha
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                      title="Ver detalhes"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {log.status === 'ERRO' && (
                      <button
                        onClick={() => handleRetry(log.id)}
                        disabled={retryingId === log.id}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-amber-600 hover:text-amber-700 transition disabled:opacity-50"
                        title="Reenviar"
                      >
                        {retryingId === log.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de Detalhes do Log */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Detalhes da Mensagem</h3>
              <button 
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm font-medium text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs text-slate-400 font-bold uppercase">Canal</span>
                  <span className="font-bold text-slate-800">{selectedLog.canal}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400 font-bold uppercase">Status</span>
                  <span className="font-bold text-slate-800">{selectedLog.status}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400 font-bold uppercase">Destinatário</span>
                  <span className="font-bold text-slate-800 break-all">{selectedLog.destinatario}</span>
                </div>
                {selectedLog.assunto && (
                  <div>
                    <span className="block text-xs text-slate-400 font-bold uppercase">Assunto</span>
                    <span className="font-bold text-slate-800">{selectedLog.assunto}</span>
                  </div>
                )}
              </div>

              {selectedLog.erro && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-semibold">
                  <span className="block text-xs text-rose-500 font-bold uppercase mb-1">Log de Erro</span>
                  {selectedLog.erro}
                </div>
              )}

              <div className="space-y-1">
                <span className="block text-xs text-slate-400 font-bold uppercase">Conteúdo</span>
                <div 
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs whitespace-pre-wrap max-h-48 overflow-y-auto text-slate-800"
                  dangerouslySetInnerHTML={{ __html: selectedLog.conteudo }}
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
