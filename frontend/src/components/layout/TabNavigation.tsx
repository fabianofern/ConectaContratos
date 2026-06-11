import { Search, FileText, ClipboardList, Activity, Settings, LucideIcon, LayoutDashboard, Briefcase, Building2, Zap, Users, MessageSquare, Clock } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';

export type TabId = 'dashboard' | 'oportunidades' | 'empresas_clientes' | 'consulta' | 'arquivos' | 'log' | 'monitoramento' | 'configuracoes' | 'automacao' | 'mensagens' | 'equipe' | 'jobs';

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const allTabs: { id: TabId; label: string; icon: LucideIcon; permission?: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'oportunidades', label: 'Oportunidades (CRM)', icon: Briefcase, permission: 'SALVAR_OPORTUNIDADES' },
  { id: 'consulta', label: 'Busca Contratos', icon: Search, permission: 'BUSCAR_CONTRATOS' },
  { id: 'empresas_clientes', label: 'Meus Clientes', icon: Building2, permission: 'GERENCIAR_CLIENTES' },
  { id: 'arquivos', label: 'Arquivos PDFs', icon: FileText },
  { id: 'log', label: 'Log de Erros', icon: ClipboardList, permission: 'VER_LOG_ERROS' },
  { id: 'monitoramento', label: 'Monitoramento', icon: Activity, permission: 'VER_MONITORAMENTO' },
  { id: 'configuracoes', label: 'Configurações', icon: Settings, permission: 'CONFIGURAR_PALAVRAS_CHAVE' },
  { id: 'automacao', label: 'Automação', icon: Zap, permission: 'CONFIGURAR_AUTOMACAO' },
  { id: 'mensagens', label: 'Mensagens', icon: MessageSquare, permission: 'CONFIGURAR_AUTOMACAO' },
  { id: 'equipe', label: 'Equipe', icon: Users, permission: 'GERENCIAR_EQUIPE' },
  { id: 'jobs', label: 'Jobs', icon: Clock, permission: 'VER_JOBS' },
];

export const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  const { visibleTabs } = usePermissions();

  const tabs = allTabs.filter(tab => {
    if (!tab.permission) return true;
    return visibleTabs.includes(tab.id);
  });

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <nav className="inline-flex p-1.5 bg-slate-100/50 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-inner min-w-full md:min-w-0">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2.5 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 whitespace-nowrap relative group ${
                isActive
                  ? 'text-primary'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {isActive && (
                <div className="absolute inset-0 bg-white rounded-xl shadow-md border border-slate-200/50 animate-in fade-in zoom-in-95 duration-300" />
              )}
              <div className="relative z-10 flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition-colors duration-300 ${isActive ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{tab.label}</span>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
