import { AlertCircle, CheckCircle, Clock, RotateCcw, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import { logService, LogEntry } from '../../services/logService';

export const LogTab = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      if (filter === 'pending') params.resolved = false;
      if (filter === 'resolved') params.resolved = true;
      
      const data = await logService.getLogs(params);
      setLogs(data);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const handleResolve = async (logId: string) => {
    try {
      await logService.resolveLog(logId);
      fetchLogs(); // Recarrega a lista
    } catch (error) {
      alert('Erro ao resolver log');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-50 p-2 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-main">Monitoramento de Erros</h2>
            <p className="text-xs text-text-muted">Acompanhe falhas de conexão ou processamento</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl border border-gray-100">
          {(['all', 'pending', 'resolved'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filter === f
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              {f === 'all' ? 'Todos' : f === 'pending' ? 'Pendentes' : 'Resolvidos'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/50 border-b border-border">
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Contrato</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Operação</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Mensagem de Erro</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">Data/Hora</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider text-center">Status</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <span className="text-xs font-bold text-text-muted uppercase tracking-widest">Carregando logs...</span>
                  </div>
                </td>
              </tr>
            ) : logs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-4">
                  {log.contract ? (
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-text-main leading-tight truncate max-w-[200px]" title={log.contract.nomeRazaoSocialFornecedor}>
                        {log.contract.nomeRazaoSocialFornecedor}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {log.contract.numeroControlePNCP}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] font-black text-slate-300 uppercase italic">Geral / Sistema</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-tight ${
                    log.operation === 'API_FETCH' ? 'bg-blue-50 text-blue-600' :
                    log.operation === 'PDF_DOWNLOAD' ? 'bg-purple-50 text-purple-600' :
                    log.operation === 'TEXT_EXTRACTION' ? 'bg-amber-50 text-amber-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {log.operation === 'API_FETCH' ? 'Busca PNCP' :
                     log.operation === 'PDF_DOWNLOAD' ? 'Download PDF' :
                     log.operation === 'TEXT_EXTRACTION' ? 'Extração PDF' :
                     log.operation}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-start gap-2 max-w-sm">
                    <div className="mt-0.5">
                      <Info className="w-3.5 h-3.5 text-slate-300" />
                    </div>
                    <p className="text-xs text-text-main font-medium leading-relaxed" title={log.errorMessage}>
                      {log.errorMessage}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-4 text-xs text-text-muted whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString('pt-BR')}
                </td>
                <td className="px-4 py-4 text-center">
                  {log.resolved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-black uppercase tracking-wider">
                      <CheckCircle className="w-3 h-3" /> Resolvido
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 rounded-lg text-[10px] font-black uppercase tracking-wider">
                      <Clock className="w-3 h-3" /> Pendente
                    </span>
                  )}
                </td>
                <td className="px-4 py-4 text-right">
                  {!log.resolved && (
                    <button
                      onClick={() => handleResolve(log.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-[10px] font-black rounded-lg hover:bg-primary/90 transition-all active:scale-95 uppercase tracking-widest shadow-sm"
                    >
                      <RotateCcw className="w-3 h-3" /> Resolver
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isLoading && logs.length === 0 && (
        <div className="text-center py-24 text-text-muted">
          <div className="bg-success/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <p className="font-bold text-text-main">Tudo certo por aqui!</p>
          <p className="text-sm mt-1">Nenhum erro registrado nos logs do sistema.</p>
        </div>
      )}
    </div>
  );
};
