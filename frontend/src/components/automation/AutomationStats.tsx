import { Activity, PlayCircle, Briefcase, FileText } from 'lucide-react';

interface AutomationStatsProps {
  stats: {
    ativas: number;
    inativas: number;
    execucoesHoje: number;
    oportunidadesCriadasHoje: number;
    contratosAnalisadosHoje: number;
    pdfsProcessadosHoje: number;
  };
}

export const AutomationStats = ({ stats }: AutomationStatsProps) => {
  const cards = [
    {
      title: 'Configurações Ativas',
      value: stats.ativas,
      subtitle: `${stats.inativas} inativas`,
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Execuções Hoje',
      value: stats.execucoesHoje,
      subtitle: `${stats.contratosAnalisadosHoje} contratos analisados`,
      icon: PlayCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Oportunidades Hoje',
      value: stats.oportunidadesCriadasHoje,
      subtitle: `Via automação inteligente`,
      icon: Briefcase,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'PDFs Processados',
      value: stats.pdfsProcessadosHoje,
      subtitle: 'Hoje',
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bgColor} ${card.color}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-800">{card.value}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
