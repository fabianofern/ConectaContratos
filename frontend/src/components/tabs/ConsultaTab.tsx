import { useState, useCallback, useEffect } from 'react';
import { Search, Download, FileSpreadsheet, Loader, AlertCircle, Database, XCircle } from 'lucide-react';

import { contractService } from '../../services/contractService';
import { FilterPanel } from '../filters/FilterPanel';
import { ContractTable } from '../tables/ContractTable';
import { Contract } from '../../types';

export const ConsultaTab = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedContracts, setSelectedContracts] = useState<Set<string>>(new Set());
  const [pagination, setPagination] = useState({
    pagina: 1,
    totalPaginas: 1,
    total: 0,
  });
  const [importStatus, setImportStatus] = useState({
    ativo: false,
    paginaAtual: 0,
    totalPaginas: 0,
    inseridos: 0,
    duplicados: 0,
    erros: 0
  });

  const [pncpSummary, setPncpSummary] = useState<{ totalRegistros: number; totalPaginas: number } | null>(null);

  // Polling para status de importação
  useEffect(() => {
    let interval: any;
    if (importStatus.ativo) {
      interval = setInterval(async () => {
        try {
          const res = await fetch('/api/contracts/fetch/status');
          const json = await res.json();
          if (json.success) {
            setImportStatus(json.data);
            if (!json.data.ativo) {
              clearInterval(interval);
              loadContracts();
            }
          }
        } catch (err) {
          console.error('Erro no polling', err);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [importStatus.ativo]);

  // Filtros de data para API
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [pageSize, setPageSize] = useState(100);
  const [activeFilters, setActiveFilters] = useState<any>({});

  const loadContracts = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const response = await contractService.list({
        pagina: pagination.pagina,
        tamanhoPagina: pageSize,
        ...filters,
      });

      if (response.success) {
        setContracts(response.data.contracts);
        setPagination({
          pagina: response.data.pagina,
          totalPaginas: response.data.totalPaginas,
          total: response.data.total,
        });
      }
    } catch (err) {
      setError('Erro ao carregar contratos do banco local');
    }
    setLoading(false);
  }, [pagination.pagina, pageSize]);

  useEffect(() => {
    loadContracts(activeFilters);
  }, [loadContracts, activeFilters]);

  const [pncpPage, setPncpPage] = useState(1);

  const handleSearchAPI = async () => {
    if (!dateStart || !dateEnd) {
      setError('Selecione data inicial e final para consultar o PNCP');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Limpa os filtros antes de enviar
      const cleanFilters = Object.entries(activeFilters).reduce((acc: any, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {});

      const response = await contractService.fetchFromPNCP(
        dateStart.replace(/-/g, ''),
        dateEnd.replace(/-/g, ''),
        { ...cleanFilters, pagina: pncpPage }
      );

      if (response.success) {
        // Forçamos a atualização do status para iniciar o polling se for uma importação em massa
        // No caso de página única, o polling já deve mostrar o progresso
        setImportStatus(prev => ({ ...prev, ativo: true }));
        
        setPncpSummary({
          totalRegistros: response.data.totalRegistros,
          totalPaginas: response.data.totalPaginas
        });
        
      // Se retornar dados imediatamente (página única), carregamos
      if (response.data.inseridos > 0 || response.data.duplicados > 0) {
         loadContracts(activeFilters);
      }
      
      alert(`Página ${pncpPage} processada. Inseridos: ${response.data.inseridos}, Duplicados: ${response.data.duplicados}`);

      } else {
        setError(response.error?.message || 'Erro na consulta ao PNCP');
      }
    } catch (err) {
      console.error('Erro na captura:', err);
      setError('Falha ao conectar com o serviço de captura.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAPI = async () => {
    try {
      await contractService.cancelFetch();
      setImportStatus(prev => ({ ...prev, ativo: false }));
      alert('Solicitação de cancelamento enviada.');
    } catch (err) {
      console.error('Erro ao cancelar:', err);
    }
  };


  const handleCheckPDFs = async () => {
    if (selectedContracts.size === 0) return;
    
    setLoading(true);
    setError(null);
    let totalFilesFound = 0;
    
    const contractIds = Array.from(selectedContracts);
    
    for (const id of contractIds) {
      try {
        const response = await fetch(`/api/contracts/${id}/files/check`);
        const json = await response.json();
        if (json.success) {
          totalFilesFound += json.data.count;
          console.log(`Contrato ${id}: ${json.data.count} arquivos encontrados.`);
        }
      } catch (err) {
        console.error(`Erro ao verificar arquivos do contrato ${id}`, err);
      }
    }
    
    alert(`Verificação concluída: Encontrados ${totalFilesFound} arquivos nos contratos selecionados.`);
    setLoading(false);
  };

  const handleDownloadPDFs = async () => {
    if (selectedContracts.size === 0) return;
    
    setLoading(true);
    setError(null);
    let successCount = 0;
    
    const contractIds = Array.from(selectedContracts);
    
    for (const id of contractIds) {
      try {
        const response = await fetch(`/api/contracts/${id}/files/download`, { method: 'POST' });
        const data = await response.json();
        if (data.success) successCount++;
      } catch (err) {
        console.error(`Erro ao baixar PDFs do contrato ${id}`, err);
      }
    }
    
    alert(`Processo de download concluído para ${successCount} contratos.`);
    setLoading(false);
    loadContracts();
  };

  const handleFilter = useCallback((filters: any) => {
    setActiveFilters(filters);
  }, []);

  const handleClearFilters = useCallback(() => {
    setActiveFilters({});
  }, []);

  const toggleSelection = (id: string) => {
    setSelectedContracts(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedContracts.size === contracts.length) {
      setSelectedContracts(new Set());
    } else {
      setSelectedContracts(new Set(contracts.map(c => c.id)));
    }
  };

  const handleExportCSV = () => {
    console.log('Exportar CSV', Array.from(selectedContracts));
    alert('Funcionalidade de exportação CSV será implementada em breve.');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Bloco de Ações e Filtros */}
      <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Database className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-main">Capturar Dados do PNCP</h2>
            <p className="text-xs text-text-muted">Busque novos contratos diretamente do Portal Nacional de Contratações Públicas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-muted uppercase tracking-tight">Data Inicial</label>
            <input
              type="date"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-gray-50/50 transition-all text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-muted uppercase tracking-tight">Data Final</label>
            <input
              type="date"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-gray-50/50 transition-all text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-muted uppercase tracking-tight">Limite/Página</label>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="w-full px-4 py-2.5 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-gray-50/50 transition-all text-sm appearance-none"
            >
              <option value={10}>10 resultados</option>
              <option value={50}>50 resultados</option>
              <option value={100}>100 resultados</option>
              <option value={500}>500 resultados</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-muted uppercase tracking-tight text-primary">Página no PNCP</label>
            <input
              type="number"
              min="1"
              value={pncpPage}
              onChange={(e) => setPncpPage(Number(e.target.value))}
              className="w-full px-4 py-2.5 border border-primary/30 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-primary/5 transition-all text-sm font-bold"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={handleSearchAPI}
              disabled={loading || importStatus.ativo}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              {importStatus.ativo ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              {importStatus.ativo ? 'Coletando...' : 'Consultar PNCP'}
            </button>
            {importStatus.ativo && (
              <button
                onClick={handleCancelAPI}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 font-bold shadow-lg shadow-red-200 transition-all active:scale-95 animate-pulse"
                title="Cancelar consulta atual"
              >
                <XCircle className="w-5 h-5" />
                Cancelar
              </button>
            )}
          </div>

        </div>

        {/* Barra de Progresso Real-time */}
        {importStatus.ativo && (
          <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-primary flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin" />
                Coletando dados do PNCP...
              </span>
              <span className="text-xs font-black text-primary bg-white px-2 py-1 rounded-lg shadow-sm border border-primary/10">
                Página {importStatus.paginaAtual} de {importStatus.totalPaginas}
              </span>
            </div>
            
            {/* Progress Bar Container */}
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
              <div 
                className="h-full bg-primary transition-all duration-500 ease-out"
                style={{ width: `${(importStatus.paginaAtual / importStatus.totalPaginas) * 100}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-2 bg-white rounded-xl border border-gray-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-gray-400">Inseridos</p>
                <p className="text-lg font-black text-success">{importStatus.inseridos}</p>
              </div>
              <div className="text-center p-2 bg-white rounded-xl border border-gray-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-gray-400">Duplicados</p>
                <p className="text-lg font-black text-gray-600">{importStatus.duplicados}</p>
              </div>
              <div className="text-center p-2 bg-white rounded-xl border border-gray-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-gray-400">Erros</p>
                <p className="text-lg font-black text-red-500">{importStatus.erros}</p>
              </div>
            </div>
          </div>
        )}

        {/* Resumo da Consulta PNCP */}
        {pncpSummary && (
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-2xl flex justify-around items-center animate-in fade-in slide-in-from-left-4 duration-500">
            <div className="text-center">
              <p className="text-[10px] uppercase font-black text-text-muted">Total no PNCP</p>
              <p className="text-xl font-black text-primary">{(pncpSummary.totalRegistros || 0).toLocaleString('pt-BR')}</p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-[10px] uppercase font-black text-text-muted">Total de Páginas</p>
              <p className="text-xl font-black text-text-main">{(pncpSummary.totalPaginas || 0).toLocaleString('pt-BR')}</p>
            </div>

            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-[10px] uppercase font-black text-text-muted">Página Capturada</p>
              <p className="text-xl font-black text-secondary">{pncpPage}</p>
            </div>
          </div>
        )}

        {/* Separador Sutil */}
        <div className="h-px bg-gray-100 my-6"></div>

        {/* Painel de Filtros Avançados (Importado do componente já criado) */}
        <FilterPanel onFilter={handleFilter} onClear={handleClearFilters} />

        {/* Botões de Ação em Massa */}
        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={handleCheckPDFs}
            disabled={selectedContracts.size === 0 || loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-gray-600 text-white rounded-xl hover:bg-gray-700 disabled:opacity-30 font-bold transition-all active:scale-95 shadow-md"
          >
            <Search className="w-4 h-4" />
            Verificar contratos ({selectedContracts.size})
          </button>
          <button
            onClick={handleDownloadPDFs}
            disabled={selectedContracts.size === 0 || loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-secondary text-white rounded-xl hover:bg-secondary/90 disabled:opacity-30 font-bold transition-all active:scale-95 shadow-md"
          >
            <Download className="w-4 h-4" />
            Baixar contratos ({selectedContracts.size})
          </button>
          <button
            onClick={handleExportCSV}
            disabled={selectedContracts.size === 0 || loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-success text-white rounded-xl hover:bg-success/90 disabled:opacity-30 font-bold transition-all active:scale-95 shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Exportar Excel/CSV
          </button>
        </div>

        {/* Erros */}
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 animate-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm font-medium">{error}</div>
          </div>
        )}
      </div>

      {/* Listagem Principal */}
      <ContractTable
        contracts={contracts}
        selectedContracts={selectedContracts}
        onToggleSelection={toggleSelection}
        onSelectAll={handleSelectAll}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination(prev => ({ ...prev, pagina: page }))}
      />
    </div>
  );
};
