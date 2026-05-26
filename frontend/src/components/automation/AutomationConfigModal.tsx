import { useState, useEffect } from 'react';
import { AutomationConfig, ClientCompany, Keyword } from '../../types';
import { X, Save, Info } from 'lucide-react';
import { ThresholdSelector } from './ThresholdSelector';

interface AutomationConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<AutomationConfig>) => Promise<void>;
  config?: AutomationConfig | null;
  clients: ClientCompany[];
  keywords: Keyword[];
}

export const AutomationConfigModal = ({
  isOpen, onClose, onSave, config, clients, keywords
}: AutomationConfigModalProps) => {
  const [formData, setFormData] = useState<Partial<AutomationConfig>>({
    nome: '',
    ativa: true,
    clientCompanyId: '',
    horarioExecucao: '03:00',
    diasSemana: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
    filtroPalavraObjeto: '',
    filtroUF: 'Todas',
    filtroEsfera: 'Todas',
    filtroPoder: 'Todas',
    filtroValorMin: undefined,
    filtroValorMax: undefined,
    filtroPalavrasChave: [],
    thresholdTermos: 3,
    criarSePalavraDireta: true,
    maxOportunidades: 20,
    ignorarAnalisados: true,
  });

  useEffect(() => {
    if (config) {
      setFormData(config);
    } else {
      setFormData({
        nome: '',
        ativa: true,
        clientCompanyId: clients.length > 0 ? clients[0].id : '',
        horarioExecucao: '03:00',
        diasSemana: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'],
        filtroPalavraObjeto: '',
        filtroUF: 'Todas',
        filtroEsfera: 'Todas',
        filtroPoder: 'Todas',
        filtroValorMin: undefined,
        filtroValorMax: undefined,
        filtroPalavrasChave: [],
        thresholdTermos: 3,
        criarSePalavraDireta: true,
        maxOportunidades: 20,
        ignorarAnalisados: true,
      });
    }
  }, [config, clients, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome || !formData.clientCompanyId || formData.filtroPalavrasChave?.length === 0) {
      alert('Preencha os campos obrigatórios (Nome, Cliente, Palavras-chave)');
      return;
    }
    await onSave(formData);
    onClose();
  };

  const toggleDiaSemana = (dia: string) => {
    const dias = formData.diasSemana || [];
    if (dias.includes(dia)) {
      setFormData({ ...formData, diasSemana: dias.filter(d => d !== dia) });
    } else {
      setFormData({ ...formData, diasSemana: [...dias, dia] });
    }
  };

  const toggleKeyword = (kwId: string) => {
    const kws = formData.filtroPalavrasChave || [];
    if (kws.includes(kwId)) {
      setFormData({ ...formData, filtroPalavrasChave: kws.filter(k => k !== kwId) });
    } else {
      setFormData({ ...formData, filtroPalavrasChave: [...kws, kwId] });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {config ? 'Editar Configuração de Automação' : 'Nova Configuração de Automação'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">Configure o fluxo diário de busca e extração de oportunidades</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-8">
          
          {/* Informação sobre Coleta Diária */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex gap-3 text-blue-800 text-sm">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block mb-0.5">Execução Baseada na Coleta Diária</span>
              Esta automação roda diariamente aplicando os filtros abaixo diretamente sobre os contratos coletados na data atual de forma automática. Não é necessário definir intervalo de datas ou paginação.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nome da Configuração *</label>
              <input
                type="text"
                value={formData.nome}
                onChange={e => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Licitações de Tecnologia - Diária"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Cliente Vinculado *</label>
              <select
                value={formData.clientCompanyId}
                onChange={e => setFormData({ ...formData, clientCompanyId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              >
                <option value="">Selecione um cliente...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
          </div>

          {/* AGENDAMENTO */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Agendamento</h3>
            
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="ativa"
                  checked={formData.ativa}
                  onChange={e => setFormData({ ...formData, ativa: e.target.checked })}
                  className="w-4 h-4 text-primary rounded border-slate-300"
                />
                <label htmlFor="ativa" className="text-sm font-medium text-slate-700">Ativa</label>
              </div>
              
              <div>
                <label className="text-sm font-medium text-slate-700 mr-2">Horário (CRON):</label>
                <input
                  type="time"
                  value={formData.horarioExecucao}
                  onChange={e => setFormData({ ...formData, horarioExecucao: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-primary text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Dias da semana:</label>
              <div className="flex flex-wrap gap-2">
                {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map(dia => (
                  <button
                    key={dia}
                    type="button"
                    onClick={() => toggleDiaSemana(dia)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                      formData.diasSemana?.includes(dia)
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {dia}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* FILTROS AVANÇADOS DO CONTRATO */}
          <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Filtros do Contrato</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Palavra no Objeto</label>
                <input
                  type="text"
                  value={formData.filtroPalavraObjeto || ''}
                  onChange={e => setFormData({ ...formData, filtroPalavraObjeto: e.target.value })}
                  placeholder="Ex: software, limpeza"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">UF (Estado)</label>
                <select 
                  value={formData.filtroUF || 'Todas'} 
                  onChange={e => setFormData({ ...formData, filtroUF: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                >
                  <option value="Todas">Todas</option>
                  {['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Esfera</label>
                <select 
                  value={formData.filtroEsfera || 'Todas'} 
                  onChange={e => setFormData({ ...formData, filtroEsfera: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                >
                  <option value="Todas">Todas</option>
                  <option value="FEDERAL">Federal</option>
                  <option value="ESTADUAL">Estadual</option>
                  <option value="MUNICIPAL">Municipal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Poder</label>
                <select 
                  value={formData.filtroPoder || 'Todas'} 
                  onChange={e => setFormData({ ...formData, filtroPoder: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                >
                  <option value="Todas">Todas</option>
                  <option value="EXECUTIVO">Executivo</option>
                  <option value="LEGISLATIVO">Legislativo</option>
                  <option value="JUDICIARIO">Judiciário</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor Mínimo (R$)</label>
                <input
                  type="number"
                  value={formData.filtroValorMin || ''}
                  onChange={e => setFormData({ ...formData, filtroValorMin: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="0,00"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor Máximo (R$)</label>
                <input
                  type="number"
                  value={formData.filtroValorMax || ''}
                  onChange={e => setFormData({ ...formData, filtroValorMax: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="Sem limite"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>

          {/* ANÁLISE DE PDFs */}
          <div className="border border-blue-200 bg-blue-50/30 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Filtro de Conteúdo — Análise de PDFs (Obrigatório)</h3>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Palavras-Chave para analisar (selecione ao menos uma):</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-lg bg-white">
                {keywords.map(kw => (
                  <button
                    key={kw.id}
                    type="button"
                    onClick={() => toggleKeyword(kw.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                      formData.filtroPalavrasChave?.includes(kw.id)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {kw.nome}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <h4 className="font-bold text-sm text-slate-800">Lógica de Match (Threshold)</h4>
              
              <div className="flex items-start gap-2">
                <input 
                  type="checkbox" 
                  id="criarDireta"
                  checked={formData.criarSePalavraDireta}
                  onChange={e => setFormData({ ...formData, criarSePalavraDireta: e.target.checked })}
                  className="w-4 h-4 mt-1 text-primary rounded border-slate-300"
                />
                <label htmlFor="criarDireta" className="text-sm text-slate-700">
                  <span className="font-semibold block">Se encontrar Palavra-Chave EXATA:</span>
                  Sempre criar oportunidade (ignora threshold)
                </label>
              </div>

              <div className="pl-6">
                <label className="block text-sm text-slate-700 mb-2">
                  <span className="font-semibold block">Se não encontrar a exata:</span>
                  Mínimo de termos relacionados necessários (Threshold):
                </label>
                <ThresholdSelector 
                  value={formData.thresholdTermos || 3} 
                  onChange={(val) => setFormData({ ...formData, thresholdTermos: val })} 
                />
              </div>
            </div>
          </div>

          {/* LIMITES */}
          <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Limites de Execução</h3>
            
            <div className="flex items-center justify-between max-w-md">
              <label className="text-sm font-medium text-slate-700">Máximo de Oportunidades por execução:</label>
              <input
                type="number"
                min="1" max="100"
                value={formData.maxOportunidades}
                onChange={e => setFormData({ ...formData, maxOportunidades: parseInt(e.target.value) })}
                className="w-20 px-3 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-primary text-sm text-center"
              />
            </div>

            <div className="flex items-start gap-2">
              <input 
                type="checkbox" 
                id="ignorarAnalisados"
                checked={formData.ignorarAnalisados}
                onChange={e => setFormData({ ...formData, ignorarAnalisados: e.target.checked })}
                className="w-4 h-4 mt-0.5 text-primary rounded border-slate-300"
              />
              <label htmlFor="ignorarAnalisados" className="text-sm text-slate-700">
                Ignorar contratos já analisados por esta mesma configuração (evita reprocessamento inútil).
              </label>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Save className="w-5 h-5" />
            Salvar Configuração
          </button>
        </div>

      </div>
    </div>
  );
};
