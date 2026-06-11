import { useState } from 'react';
import { Header } from '../components/layout/Header';
import { TabNavigation, TabId } from '../components/layout/TabNavigation';
import { ConsultaTab } from '../components/tabs/ConsultaTab';
import { ArquivosTab } from '../components/tabs/ArquivosTab';
import { LogTab } from '../components/tabs/LogTab';
import { MonitoramentoTab } from '../components/tabs/MonitoramentoTab';
import { ConfiguracoesTab } from '../components/tabs/ConfiguracoesTab';
import { DashboardTab } from '../components/tabs/DashboardTab';
import { OportunidadesTab } from '../components/tabs/OportunidadesTab';
import { EmpresasClientesTab } from '../components/tabs/EmpresasClientesTab';
import { Automacao } from './Automacao';
import { Mensagens } from './Mensagens';
import { Equipe } from './Equipe';
import { JobsTab } from '../components/tabs/JobsTab';
import { useAuth } from '../contexts/AuthContext';
import { ForcePasswordChangeModal } from '../components/auth/ForcePasswordChangeModal';

export const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const { user } = useAuth();

  if (user?.forcePasswordChange) {
    return <ForcePasswordChangeModal />;
  }

  return (
    <div className="min-h-screen bg-bg-app">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-10 space-y-10">
        {/* Título e Navegação */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Dashboard</h1>
              <p className="text-slate-500 font-medium text-lg">Inteligência em Contratos Públicos</p>
            </div>
            <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </div>

        {/* Conteúdo da Aba Ativa */}
        <div className="transition-all duration-300">
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'oportunidades' && <OportunidadesTab />}
          {activeTab === 'empresas_clientes' && <EmpresasClientesTab />}
          {activeTab === 'consulta' && <ConsultaTab />}
          {activeTab === 'arquivos' && <ArquivosTab />}
          {activeTab === 'log' && <LogTab />}
          {activeTab === 'monitoramento' && <MonitoramentoTab />}
          {activeTab === 'configuracoes' && <ConfiguracoesTab />}
          {activeTab === 'automacao' && <Automacao />}
          {activeTab === 'mensagens' && <Mensagens />}
          {activeTab === 'equipe' && <Equipe />}
          {activeTab === 'jobs' && <JobsTab />}
        </div>
      </main>

      {/* Footer Simples Dashboard */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-100 mt-12 text-center">
        <p className="text-xs text-text-muted font-bold uppercase tracking-widest opacity-30">
          ConectaContratos Intelligence Platform &copy; 2026
        </p>
      </footer>
    </div>
  );
};
