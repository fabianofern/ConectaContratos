import { AlertCircle, CheckCircle, Clock, RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LogEntry {
  id: string;
  contractId: string;
  operation: string;
  errorMessage: string;
  createdAt: string;
  resolved: boolean;
}

export const LogTab = () => {
  const [logs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  useEffect(() => {
    // Carregar logs do backend futuramente
  }, []);

  const filteredLogs = logs.filter(log => {
    if (filter === 'pending') return !log.resolved;
    if (filter === 'resolved') return log.resolved;
    return true;
  });

  const handleResolve = async (logId: string) => {
    console.log('Resolvendo log', logId);
    // TODO: Chamar API para marcar como resolvido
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
            {filteredLogs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-4 text-xs font-mono font-bold text-text-muted">{log.contractId}</td>
                <td className="px-4 py-4">
                  <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded text-text-main uppercase">
                    {log.operation}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-text-muted max-w-xs truncate" title={log.errorMessage}>
                  {log.errorMessage}
                </td>
                <td className="px-4 py-4 text-xs text-text-muted">
                  {new Date(log.createdAt).toLocaleString('pt-BR')}
                </td>
                <td className="px-4 py-4 text-center">
                  {log.resolved ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle className="w-3 h-3" /> Resolvido
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      <Clock className="w-3 h-3" /> Pendente
                    </span>
                  )}
                </td>
                <td className="px-4 py-4 text-right">
                  {!log.resolved && (
                    <button
                      onClick={() => handleResolve(log.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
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

      {filteredLogs.length === 0 && (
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
