import { Search, FileText, ClipboardList, Activity, Settings, LucideIcon } from 'lucide-react';

export type TabId = 'consulta' | 'arquivos' | 'log' | 'monitoramento' | 'configuracoes';

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'consulta', label: 'Consulta', icon: Search },
  { id: 'arquivos', label: 'Arquivos PDFs', icon: FileText },
  { id: 'log', label: 'Log de Erros', icon: ClipboardList },
  { id: 'monitoramento', label: 'Monitoramento', icon: Activity },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

export const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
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
