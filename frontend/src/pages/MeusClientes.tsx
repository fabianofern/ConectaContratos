import { useEffect, useState, useCallback } from 'react';
import { ClientCompany, Keyword } from '../types';
import { clientCompanyService } from '../services/clientCompanyService';
import api from '../services/api';
import { ClientStats } from '../components/clients/ClientStats';
import { ClientFilters } from '../components/clients/ClientFilters';
import { ClientCard } from '../components/clients/ClientCard';
import { ClientModal } from '../components/clients/ClientModal';
import { Download, Plus, AlertCircle, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MeusClientes = () => {
  const [clients, setClients] = useState<ClientCompany[]>([]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [search, setSearch] = useState('');
  const [produto, setProduto] = useState('');
  const [status, setStatus] = useState('todos');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientCompany | null>(null);

  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [clientsData, keywordsRes] = await Promise.all([
        clientCompanyService.list({ search, produto, status }),
        api.get('/keywords')
      ]);
      setClients(clientsData);
      setKeywords(keywordsRes.data.data || []);
    } catch (err) {
      setError('Erro ao carregar dados dos clientes.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, produto, status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (data: any) => {
    if (editingClient) {
      await clientCompanyService.update(editingClient.id, data);
    } else {
      await clientCompanyService.create(data);
    }
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente inativar este cliente?')) {
      try {
        await clientCompanyService.softDelete(id);
        loadData();
      } catch (err) {
        alert('Erro ao excluir cliente.');
      }
    }
  };

  const handleExport = async () => {
    try {
      await clientCompanyService.exportCsv();
    } catch (err) {
      alert('Erro ao exportar CSV.');
    }
  };

  const handleViewOpportunities = (client: ClientCompany) => {
    // Navigate to opportunities tab with some state or filter?
    // Since everything is in one page "Dashboard", we might need to use context or query params.
    // For now, let's just trigger a navigation to opportunities (if we had a route)
    // The prompt says "Redireciona para aba Oportunidades filtrado por este cliente"
    navigate(`/dashboard?tab=oportunidades&client=${client.id}`);
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      
      <ClientStats clients={clients} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <h2 className="text-2xl font-bold text-slate-800">Gerenciar Clientes</h2>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" /> Exportar para CSV
          </button>
          <button 
            onClick={() => { setEditingClient(null); setIsModalOpen(true); }}
            className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Novo Cliente
          </button>
        </div>
      </div>

      <ClientFilters 
        search={search} setSearch={setSearch}
        produto={produto} setProduto={setProduto}
        status={status} setStatus={setStatus}
        keywords={keywords}
      />

      {error && (
        <div className="bg-red-50 p-4 rounded-xl flex items-center gap-3 text-red-600 border border-red-100">
          <AlertCircle className="w-5 h-5" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
          <RefreshCw className="w-8 h-8 animate-spin text-primary" />
          <p>Carregando clientes...</p>
        </div>
      ) : clients.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-medium">Nenhum cliente encontrado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {clients.map(client => (
            <ClientCard 
              key={client.id}
              client={client}
              onEdit={(c) => { setEditingClient(c); setIsModalOpen(true); }}
              onDelete={handleDelete}
              onViewOpportunities={handleViewOpportunities}
            />
          ))}
        </div>
      )}

      <ClientModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        client={editingClient}
        keywords={keywords}
      />
    </div>
  );
};
