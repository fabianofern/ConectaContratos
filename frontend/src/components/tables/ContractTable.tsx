import { ChevronLeft, ChevronRight, Loader, ExternalLink } from 'lucide-react';
import { Contract } from '../../types';

interface ContractTableProps {
  contracts: Contract[];
  selectedContracts: Set<string>;
  onToggleSelection: (id: string) => void;
  onSelectAll: () => void;
  loading: boolean;
  pagination: {
    pagina: number;
    totalPaginas: number;
    total: number;
  };
  onPageChange: (page: number) => void;
}

export const ContractTable = ({
  contracts,
  selectedContracts,
  onToggleSelection,
  onSelectAll,
  loading,
  pagination,
  onPageChange,
}: ContractTableProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-border p-20 text-center animate-pulse">
        <Loader className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-text-muted font-medium">Carregando oportunidades...</p>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-border p-20 text-center">
        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <ExternalLink className="w-8 h-8 text-text-muted opacity-20" />
        </div>
        <p className="text-text-main font-bold">Nenhum contrato encontrado</p>
        <p className="text-text-muted text-sm mt-1">Tente ajustar seus filtros ou realizar uma nova consulta na API.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-border">
              <th className="px-6 py-4">
                <input
                  type="checkbox"
                  checked={selectedContracts.size === contracts.length && contracts.length > 0}
                  onChange={onSelectAll}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary accent-primary cursor-pointer"
                />
              </th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Controle PNCP</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Órgão</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Fornecedor</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Local</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Objeto do Contrato</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider text-right">Valor Global</th>
              <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Vigência</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {contracts.map(contract => (
              <tr
                key={contract.id}
                className={`hover:bg-primary/5 transition-colors group ${
                  selectedContracts.has(contract.id) ? 'bg-primary/5' : ''
                }`}
              >
                <td className="px-6 py-4">
                  <input
                     type="checkbox"
                     checked={selectedContracts.has(contract.id)}
                     onChange={() => onToggleSelection(contract.id)}
                     className="w-4 h-4 rounded border-border text-primary focus:ring-primary accent-primary cursor-pointer"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs font-mono font-bold text-text-muted group-hover:text-primary transition-colors">
                    {contract.numeroControlePNCP}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold text-text-main leading-tight truncate max-w-[200px]" title={contract.orgaoRazaoSocial}>
                    {contract.orgaoRazaoSocial}
                  </div>
                  <div className="text-[10px] text-text-muted mt-0.5 font-mono">CNPJ: {contract.orgaoCnpj}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold text-text-main leading-tight">
                    {contract.nomeRazaoSocialFornecedor}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold text-text-muted">{contract.niFornecedor}</span>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter ${
                      contract.tipoPessoa === 'PJ' ? 'bg-blue-100 text-blue-700' :
                      contract.tipoPessoa === 'PF' ? 'bg-green-100 text-green-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {contract.tipoPessoa}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-text-muted">
                    {contract.unidadeMunicipio ? `${contract.unidadeMunicipio} / ${contract.unidadeUf}` : contract.unidadeUf || 'Federal'}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-text-muted max-w-sm truncate group-hover:text-text-main transition-colors" title={contract.objetoContrato}>
                    {contract.objetoContrato}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="text-sm font-extrabold text-primary">
                    {formatCurrency(contract.valorGlobal)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  {contract.dataVigenciaInicio && contract.dataVigenciaFim ? (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-success uppercase">Em vigor</span>
                      <span className="text-xs text-text-muted">
                        até {formatDate(contract.dataVigenciaFim)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-text-muted italic">Não informado</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-50/50 border-t border-border">
        <div className="text-sm text-text-muted font-medium">
          Mostrando <span className="text-text-main font-bold">{contracts.length}</span> de <span className="text-text-main font-bold">{pagination.total}</span> contratos
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => onPageChange(pagination.pagina - 1)}
            disabled={pagination.pagina <= 1}
            className="p-2 rounded-lg border border-border bg-white text-text-muted hover:bg-white hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-sm font-bold text-text-main">
            Página {pagination.pagina} <span className="text-text-muted font-medium mx-1">de</span> {pagination.totalPaginas}
          </div>
          <button
            onClick={() => onPageChange(pagination.pagina + 1)}
            disabled={pagination.pagina >= pagination.totalPaginas}
            className="p-2 rounded-lg border border-border bg-white text-text-muted hover:bg-white hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
