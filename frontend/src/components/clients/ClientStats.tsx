import { Users, UserCheck, UserX } from 'lucide-react';
import { ClientCompany } from '../../types';

interface ClientStatsProps {
  clients: ClientCompany[];
}

export const ClientStats = ({ clients }: ClientStatsProps) => {
  const total = clients.length;
  const ativos = clients.filter(c => c.ativo).length;
  const inativos = total - ativos;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 shadow-sm">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          <Users size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total de Clientes</p>
          <p className="text-2xl font-bold text-slate-800">{total}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 shadow-sm">
        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
          <UserCheck size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Clientes Ativos</p>
          <p className="text-2xl font-bold text-slate-800">{ativos}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 shadow-sm">
        <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
          <UserX size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Clientes Inativos</p>
          <p className="text-2xl font-bold text-slate-800">{inativos}</p>
        </div>
      </div>
    </div>
  );
};
