import { useEffect, useState, useCallback } from 'react';
import { AutomationConfig } from '../types';
import { automationConfigService } from '../services/automationConfigService';
import { clientCompanyService } from '../services/clientCompanyService';
import { keywordService } from '../services/keywordService';
import { Plus, Settings, Play, Edit, Trash2, FileText, AlertCircle, RefreshCw } from 'lucide-react';
import { AutomationStats } from '../components/automation/AutomationStats';
import { AutomationConfigModal } from '../components/automation/AutomationConfigModal';
import { AutomationExecutionModal } from '../components/automation/AutomationExecutionModal';
import { AutomationLogListModal } from '../components/automation/AutomationLogListModal';
import { ClientCompany, Keyword } from '../types';

export const Automacao = () => {
  const [configs, setConfigs] = useState<AutomationConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [stats, setStats] = useState({
    ativas: 0,
    inativas: 0,
    execucoesHoje: 0,
    oportunidadesCriadasHoje: 0,
    contratosAnalisadosHoje: 0,
    pdfsProcessadosHoje: 0,
  });

  const [clients, setClients] = useState<ClientCompany[]>([]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);

  // Modals state
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [configToEdit, setConfigToEdit] = useState<AutomationConfig | null>(null);
  
  const [executionLogId, setExecutionLogId] = useState<string | null>(null);
  const [executingConfigName, setExecutingConfigName] = useState('');
  
  const [logsConfigId, setLogsConfigId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [configsData, statsData, clientsData, keywordsData] = await Promise.all([
        automationConfigService.list(),
        automationConfigService.getStats(),
        clientCompanyService.list(),
        keywordService.getKeywords()
      ]);
      setConfigs(configsData);
      setStats(statsData);
      setClients(clientsData);
      setKeywords(keywordsData);
    } catch (err) {
      setError('Erro ao carregar dados de automação.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStatus = async (id: string, ativa: boolean) => {
    try {
      await automationConfigService.updateStatus(id, !ativa);
      loadData();
    } catch (err) {
      alert('Erro ao atualizar status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente desativar (excluir) esta configuração?')) {
      try {
        await automationConfigService.delete(id);
        loadData();
      } catch (err) {
        alert('Erro ao excluir configuração.');
      }
    }
  };

  const handleExecute = async (id: string, name: string) => {
    if (confirm(`Deseja executar a automação "${name}" agora?`)) {
      try {
        const { logId } = await automationConfigService.executeNow(id);
        setExecutingConfigName(name);
        setExecutionLogId(logId);
      } catch (err) {
        alert('Erro ao iniciar execução.');
      }
    }
  };

  const handleSaveConfig = async (data: Partial<AutomationConfig>) => {
    try {
      if (configToEdit) {
        await automationConfigService.update(configToEdit.id, data);
      } else {
        await automationConfigService.create(data);
      }
      loadData();
    } catch (err) {
      alert('Erro ao salvar configuração.');
      throw err;
    }
  };

  const openNewConfigModal = () => {
    setConfigToEdit(null);
    setIsConfigModalOpen(true);
  };

  const openEditConfigModal = (config: AutomationConfig) => {
    setConfigToEdit(config);
    setIsConfigModalOpen(true);
  };

  const openLogsModal = (configId: string) => {
    setLogsConfigId(configId);
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      
      <AutomationStats stats={stats} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Motor de Automação</h2>
            <p className="text-sm text-slate-500">Configure rotinas de extração de oportunidades</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={openNewConfigModal}
            className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Nova Configuração
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 p-4 rounded-xl flex items-center gap-3 text-red-600 border border-red-100">
          <AlertCircle className="w-5 h-5" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
          <RefreshCw className="w-8 h-8 animate-spin text-primary" />
          <p>Carregando automações...</p>
        </div>
      ) : configs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-medium">Nenhuma configuração de automação encontrada.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {configs.map(config => (
            <div key={config.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    {config.ativa ? <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> : <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />}
                    {config.nome}
                  </h3>
                </div>
                
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Cliente:</span>
                    <span className="font-medium text-slate-700">{config.clientCompany?.nome || 'Nenhum'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Horário:</span>
                    <span className="font-medium text-slate-700">{config.horarioExecucao}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Dias:</span>
                    <span className="font-medium text-slate-700">{config.diasSemana.join(', ')}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
                <button 
                  onClick={() => handleExecute(config.id, config.nome)}
                  className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center justify-center flex-1"
                  title="Executar Agora"
                >
                  <Play className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleToggleStatus(config.id, config.ativa)}
                  className={`p-2 rounded-lg transition-colors flex items-center justify-center flex-1 ${config.ativa ? 'text-orange-500 hover:bg-orange-50' : 'text-emerald-500 hover:bg-emerald-50'}`}
                  title={config.ativa ? "Desativar" : "Ativar"}
                >
                  <AlertCircle className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => openLogsModal(config.id)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center flex-1"
                  title="Logs"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => openEditConfigModal(config)}
                  className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center flex-1"
                  title="Editar"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(config.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center flex-1"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <AutomationConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onSave={handleSaveConfig}
        config={configToEdit}
        clients={clients}
        keywords={keywords}
      />

      <AutomationExecutionModal
        isOpen={!!executionLogId}
        logId={executionLogId!}
        configName={executingConfigName}
        onClose={() => setExecutionLogId(null)}
      />

      <AutomationLogListModal
        isOpen={!!logsConfigId}
        configId={logsConfigId!}
        onClose={() => setLogsConfigId(null)}
      />
    </div>
  );
};
