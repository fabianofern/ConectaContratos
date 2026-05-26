import { Search, Filter } from 'lucide-react';
import { Keyword } from '../../types';

interface ClientFiltersProps {
  search: string;
  setSearch: (value: string) => void;
  produto: string;
  setProduto: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  keywords: Keyword[];
}

export const ClientFilters = ({
  search, setSearch, produto, setProduto, status, setStatus, keywords
}: ClientFiltersProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Buscar por nome..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
        />
      </div>

      <div className="flex items-center gap-2 md:w-64">
        <Filter className="text-slate-400 w-5 h-5" />
        <select
          value={produto}
          onChange={(e) => setProduto(e.target.value)}
          className="w-full py-2 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white"
        >
          <option value="">Filtrar por produto</option>
          {keywords.map(kw => (
            <option key={kw.id} value={kw.nome}>{kw.nome}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 md:w-48">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full py-2 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white"
        >
          <option value="todos">Status: Todos</option>
          <option value="ativo">Status: Ativos</option>
          <option value="inativo">Status: Inativos</option>
        </select>
      </div>
    </div>
  );
};
