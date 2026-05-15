import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

interface FilterValues {
  palavraChave: string;
  uf: string;
  esfera: string;
  poder: string;
  valorMinimo: string;
  valorMaximo: string;
  tipoContrato: string;
  categoriaProcessoId: string;
  cnpjOrgao: string;
  cnpjFornecedor: string;
}

interface FilterPanelProps {
  onFilter: (filters: FilterValues) => void;
  onClear: () => void;
}

export const FilterPanel = ({ onFilter, onClear }: FilterPanelProps) => {
  const [filters, setFilters] = useState<FilterValues>({
    palavraChave: '',
    uf: '',
    esfera: '',
    poder: '',
    valorMinimo: '',
    valorMaximo: '',
    tipoContrato: '',
    categoriaProcessoId: '',
    cnpjOrgao: '',
    cnpjFornecedor: '',
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (field: keyof FilterValues, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilter(filters);
  };

  const handleClear = () => {
    const resetValues = {
      palavraChave: '',
      uf: '',
      esfera: '',
      poder: '',
      valorMinimo: '',
      valorMaximo: '',
      tipoContrato: '',
      categoriaProcessoId: '',
      cnpjOrgao: '',
      cnpjFornecedor: '',
    };
    setFilters(resetValues);
    onClear();
  };

  const ufs = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  const esferas = [
    { value: 'F', label: 'Federal' },
    { value: 'E', label: 'Estadual' },
    { value: 'M', label: 'Municipal' },
    { value: 'D', label: 'Distrital' },
  ];
  const poderes = [
    { value: 'E', label: 'Executivo' },
    { value: 'L', label: 'Legislativo' },
    { value: 'J', label: 'Judiciário' },
  ];
  const tiposContrato = [
    { value: 'CONTRATO', label: 'Contrato' },
    { value: 'EMPENHO', label: 'Empenho' },
    { value: 'CARTA_CONTRATO', label: 'Carta Contrato' },
  ];
  const categorias = [
    { value: '1', label: 'Cessão' },
    { value: '2', label: 'Compras' },
    { value: '3', label: 'Informática (TIC)' },
    { value: '4', label: 'Internacional' },
    { value: '5', label: 'Locação Imóveis' },
    { value: '6', label: 'Mão de Obra' },
    { value: '7', label: 'Obras' },
    { value: '8', label: 'Serviços' },
    { value: '9', label: 'Serviços de Engenharia' },
    { value: '10', label: 'Serviços de Saúde' },
    { value: '11', label: 'Alienação de bens móveis/imóveis' },
  ];

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="bg-white rounded-lg shadow-sm border border-border mb-4 overflow-hidden">
      {/* Header do filtro */}
      <div 
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <span className="font-medium text-text-main">Filtros Avançados</span>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Ativos
            </span>
          )}
          <div className="text-text-muted">
            {isExpanded ? <X className="w-5 h-5" /> : <Filter className="w-5 h-5 opacity-50" />}
          </div>
        </div>
      </div>

      {/* Painel expandido */}
      {isExpanded && (
        <form onSubmit={handleSubmit} className="px-4 pb-4 border-t border-border bg-white animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {/* Palavra-chave */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">
                Palavra-chave no objeto
              </label>
              <input
                type="text"
                value={filters.palavraChave}
                onChange={(e) => handleChange('palavraChave', e.target.value)}
                placeholder="Ex: cimento, ponte, escola"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* CNPJ Órgão */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">
                CNPJ do Órgão
              </label>
              <input
                type="text"
                value={filters.cnpjOrgao}
                onChange={(e) => handleChange('cnpjOrgao', e.target.value)}
                placeholder="Ex: 00394460000141"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* CNPJ Fornecedor */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">
                CNPJ do Fornecedor
              </label>
              <input
                type="text"
                value={filters.cnpjFornecedor}
                onChange={(e) => handleChange('cnpjFornecedor', e.target.value)}
                placeholder="Ex: 12345678000199"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* UF */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">UF</label>
              <select
                value={filters.uf}
                onChange={(e) => handleChange('uf', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm appearance-none bg-white"
              >
                <option value="">Todas</option>
                {ufs.map(uf => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>

            {/* Esfera */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Esfera</label>
              <select
                value={filters.esfera}
                onChange={(e) => handleChange('esfera', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm appearance-none bg-white"
              >
                <option value="">Todas</option>
                {esferas.map(e => (
                  <option key={e.value} value={e.value}>{e.label}</option>
                ))}
              </select>
            </div>

            {/* Poder */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Poder</label>
              <select
                value={filters.poder}
                onChange={(e) => handleChange('poder', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm appearance-none bg-white"
              >
                <option value="">Todos</option>
                {poderes.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Valor Mínimo */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Valor Mínimo (R$)</label>
              <input
                type="number"
                value={filters.valorMinimo}
                onChange={(e) => handleChange('valorMinimo', e.target.value)}
                placeholder="Ex: 10000"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* Valor Máximo */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Valor Máximo (R$)</label>
              <input
                type="number"
                value={filters.valorMaximo}
                onChange={(e) => handleChange('valorMaximo', e.target.value)}
                placeholder="Ex: 1000000"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* Tipo de Contrato */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Tipo de Contrato</label>
              <select
                value={filters.tipoContrato}
                onChange={(e) => handleChange('tipoContrato', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm appearance-none bg-white"
              >
                <option value="">Todos</option>
                {tiposContrato.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Categoria do Processo */}
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1 tracking-tight">Categoria do Processo</label>
              <select
                value={filters.categoriaProcessoId}
                onChange={(e) => handleChange('categoriaProcessoId', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm appearance-none bg-white"
              >
                <option value="">Todos</option>
                {categorias.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex gap-3 mt-6 border-t border-gray-50 pt-4">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-hover font-bold shadow-md transition-all active:scale-95"
            >
              <Search className="w-4 h-4" />
              Aplicar Filtros
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-2 px-6 py-2.5 border border-border text-text-muted rounded-lg hover:bg-gray-50 font-bold transition-all active:scale-95"
            >
              <X className="w-4 h-4" />
              Limpar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
