import { useState, useEffect } from 'react';
import { Activity, Play, CheckCircle, XCircle, Clock, Square } from 'lucide-react';
import { coletaService } from '../../services/coletaService';

export const MonitoramentoTab = () => {
  const [historico, setHistorico] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);

  const fetchHistorico = async () => {
    try {
      const response = await coletaService.listarHistorico();
      if (response.success) {
        setHistorico(response.data);
      }
    } catch (error) {
      console.error('Erro ao buscar histórico', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistorico();
    // Atualiza a cada 30 segundos
    const interval = setInterval(fetchHistorico, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleForcarColeta = async () => {
    if (!window.confirm('Deseja iniciar a coleta manual agora? Isso vai rodar em background.')) return;
    
    setExecuting(true);
    try {
      await coletaService.executarManual();
      alert('Coleta iniciada! Acompanhe o status nesta tela (atualiza a cada 30s).');
      setTimeout(fetchHistorico, 2000); // Dá um tempo pra registrar no banco e atualiza
    } catch (error) {
      alert('Erro ao iniciar coleta.');
    } finally {
      setExecuting(false);
    }
  };

  const handlePararColeta = async () => {
    if (!window.confirm('Tem certeza de que deseja parar a coleta em execução?')) return;

    setExecuting(true);
    try {
      await coletaService.cancelar();
      alert('Solicitação de cancelamento enviada. O status deve mudar em instantes.');
      setTimeout(fetchHistorico, 2000);
    } catch (error) {
      alert('Erro ao tentar parar a coleta.');
    } finally {
      setExecuting(false);
    }
  };

  const formatData = (isoStr: string) => {
    return new Date(isoStr).toLocaleString('pt-BR');
  };

  const isColetaRodando = historico.some(item => item.status === 'RUNNING');

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-8 animate-in fade-in duration-500 min-h-[400px]">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Activity className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-main">Monitoramento do Sistema</h2>
            <p className="text-xs text-text-muted">Acompanhe as execuções automáticas diárias (CRON)</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isColetaRodando && (
            <button 
              onClick={handlePararColeta}
              disabled={executing}
              className="px-4 py-2 text-sm font-bold border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
            >
              {executing ? <div className="animate-spin">⏳</div> : <Square className="w-4 h-4" />}
              Parar Coleta
            </button>
          )}
          <button 
            onClick={handleForcarColeta}
            disabled={executing || isColetaRodando}
            className="px-4 py-2 text-sm font-bold bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
          >
            {executing ? <div className="animate-spin">⏳</div> : <Play className="w-4 h-4" />}
            Forçar Coleta Agora
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div>
      ) : historico.length === 0 ? (
        <div className="text-center py-10 text-gray-500">Nenhum histórico de coleta encontrado. A automação rodará hoje à noite.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 border-b border-gray-200">
                <th className="px-4 py-3 font-semibold rounded-tl-lg">Data Agendada</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Inseridos</th>
                <th className="px-4 py-3 font-semibold">Início</th>
                <th className="px-4 py-3 font-semibold rounded-tr-lg">Fim / Erro</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {historico.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium">{formatData(item.dataInicial).split(' ')[0]}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold
                      ${item.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 
                        item.status === 'RUNNING' ? 'bg-blue-100 text-blue-700' : 
                        'bg-red-100 text-red-700'}`}
                    >
                      {item.status === 'COMPLETED' && <CheckCircle className="w-3 h-3" />}
                      {item.status === 'FAILED' && <XCircle className="w-3 h-3" />}
                      {item.status === 'RUNNING' && <Activity className="w-3 h-3 animate-pulse" />}
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-700 text-xs">
                    {item.status === 'COMPLETED' && item.contratosInseridos === 0 
                      ? <span className="text-slate-500 font-semibold italic">Não há dados novos</span>
                      : item.contratosInseridos}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.startedAt ? formatData(item.startedAt) : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {item.status === 'FAILED' ? (
                      <span className="text-red-500 line-clamp-1" title={item.errorMessage}>{item.errorMessage}</span>
                    ) : item.completedAt ? formatData(item.completedAt) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
