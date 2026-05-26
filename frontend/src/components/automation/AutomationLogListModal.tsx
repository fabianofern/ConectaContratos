import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, RefreshCw, FileText } from 'lucide-react';
import { automationLogService } from '../../services/automationLogService';
import { AutomationLog } from '../../types';

interface AutomationLogListModalProps {
  configId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const AutomationLogListModal = ({ configId, isOpen, onClose }: AutomationLogListModalProps) => {
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AutomationLog | null>(null);

  useEffect(() => {
    if (isOpen && configId) {
      loadLogs();
    }
  }, [isOpen, configId]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await automationLogService.list(configId);
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              Histórico de Execuções
            </h2>
            <p className="text-sm text-slate-500 mt-1">Veja os resultados das execuções passadas para esta configuração.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Lista de Logs */}
          <div className="w-1/3 border-r border-slate-100 overflow-y-auto bg-slate-50/30">
            {loading ? (
              <div className="flex justify-center py-10 text-primary">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                Nenhum log encontrado.
              </div>
            ) : (
              logs.map(log => (
                <button
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className={`w-full text-left p-4 border-b border-slate-100 transition-colors ${selectedLog?.id === log.id ? 'bg-primary/5' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {log.status === 'SUCESSO' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                    {log.status === 'FALHA' && <AlertCircle className="w-4 h-4 text-red-500" />}
                    {(log.status === 'PARCIAL' || log.status === 'CANCELADO') && <AlertTriangle className="w-4 h-4 text-orange-500" />}
                    {log.status === 'EM_ANDAMENTO' && <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />}
                    <span className="font-bold text-slate-700 text-sm">
                      {new Date(log.inicioExecucao).toLocaleDateString()} - {new Date(log.inicioExecucao).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 ml-6">
                    {log.status} • {log.oportunidadesCriadas} Opps
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Detalhes do Log Selecionado */}
          <div className="w-2/3 flex flex-col overflow-hidden bg-white">
            {selectedLog ? (
              <>
                <div className="p-6 border-b border-slate-100 flex-shrink-0 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">Contratos PNCP</p>
                    <p className="font-bold text-slate-800">{selectedLog.contratosBuscados}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">Após Filtro</p>
                    <p className="font-bold text-slate-800">{selectedLog.contratosFiltrados}</p>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-3 text-center border border-orange-100">
                    <p className="text-xs text-orange-600 mb-1">PDFs Lidos</p>
                    <p className="font-bold text-orange-700">{selectedLog.pdfsAnalisados}</p>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
                    <p className="text-xs text-emerald-600 mb-1">Oportunidades</p>
                    <p className="font-bold text-emerald-700">{selectedLog.oportunidadesCriadas}</p>
                  </div>
                </div>
                
                <div className="flex-1 p-6 overflow-y-auto bg-slate-900 text-slate-300 font-mono text-sm">
                  {selectedLog.mensagemErro && (
                    <div className="mb-4 text-red-400 bg-red-400/10 p-3 rounded border border-red-400/20">
                      <strong>ERRO:</strong> {selectedLog.mensagemErro}
                    </div>
                  )}
                  {selectedLog.detalhes?.map((detail: string, idx: number) => (
                    <div key={idx} className="mb-2 flex gap-2">
                      <span className="text-emerald-400 shrink-0">➜</span>
                      <span>{detail}</span>
                    </div>
                  ))}
                  {(!selectedLog.detalhes || selectedLog.detalhes.length === 0) && (
                    <div className="text-slate-500 italic">Nenhum detalhe registrado para esta execução.</div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <FileText className="w-12 h-12 mb-2 text-slate-200" />
                <p>Selecione um log ao lado para ver os detalhes</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
