import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { automationConfigService } from '../../services/automationConfigService';

interface AutomationExecutionModalProps {
  logId: string;
  configName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const AutomationExecutionModal = ({ logId, configName, isOpen, onClose }: AutomationExecutionModalProps) => {
  const [status, setStatus] = useState<any>(null);
  
  useEffect(() => {
    if (!isOpen || !logId) return;

    const interval = setInterval(async () => {
      try {
        const data = await automationConfigService.getExecutionStatus(logId);
        setStatus(data);
        if (data.status === 'SUCESSO' || data.status === 'FALHA' || data.status === 'PARCIAL' || data.status === 'CANCELADO') {
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isOpen, logId]);

  if (!isOpen) return null;

  const handleCancel = async () => {
    if (confirm('Deseja realmente cancelar esta execução? Ela será interrompida de forma segura.')) {
      try {
        await automationConfigService.cancelExecution(logId);
      } catch (err) {
        alert('Erro ao cancelar');
      }
    }
  };

  const getPhaseName = (phase: number) => {
    if (phase === 1) return 'Busca no PNCP';
    if (phase === 2) return 'Filtro Avançado Banco de Dados';
    if (phase === 3) return 'Análise Textual de PDFs';
    return 'Concluído';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Executando Automação</h2>
            <p className="text-sm text-slate-500 font-medium">{configName}</p>
          </div>
          {status && (status.status === 'SUCESSO' || status.status === 'FALHA' || status.status === 'PARCIAL' || status.status === 'CANCELADO') ? (
            <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button onClick={handleCancel} className="px-4 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors">
              Cancelar Execução
            </button>
          )}
        </div>

        {/* Progress Body */}
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex flex-col items-center">
          
          <div className="w-full bg-slate-200 rounded-full h-4 mb-4 overflow-hidden relative">
            <div 
              className={`h-full transition-all duration-500 ${
                status?.status === 'FALHA' ? 'bg-red-500' : 
                status?.status === 'CANCELADO' ? 'bg-orange-500' : 'bg-primary'
              }`}
              style={{ width: `${status?.progress || 0}%` }}
            />
          </div>
          
          <div className="flex items-center gap-3 font-semibold text-slate-700">
            {(!status || status.status === 'EM_ANDAMENTO') && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
            {status?.status === 'SUCESSO' && <CheckCircle className="w-6 h-6 text-emerald-500" />}
            {(status?.status === 'FALHA' || status?.status === 'PARCIAL' || status?.status === 'CANCELADO') && <AlertTriangle className="w-6 h-6 text-orange-500" />}
            
            <span>
              {status?.status === 'SUCESSO' ? 'Execução Concluída!' : 
               status?.status === 'FALHA' ? 'Falha na Execução' :
               status?.status === 'CANCELADO' ? 'Cancelado pelo usuário' :
               `Fase ${status?.phase || 1}/3: ${getPhaseName(status?.phase || 1)} (${status?.progress || 0}%)`}
            </span>
          </div>
        </div>

        {/* Terminal / Logs de Progresso */}
        <div className="p-6 flex-1 bg-slate-900 text-slate-300 font-mono text-sm overflow-y-auto max-h-80">
          {status?.details?.map((detail: string, idx: number) => (
            <div key={idx} className="mb-2 flex gap-2">
              <span className="text-emerald-400 shrink-0">➜</span>
              <span>{detail}</span>
            </div>
          ))}
          {(!status || status.status === 'EM_ANDAMENTO') && (
            <div className="animate-pulse text-slate-500">_</div>
          )}
        </div>
      </div>
    </div>
  );
};
