import { Check } from 'lucide-react';

export const PricingSection = () => {
  const plans = [
    {
      name: "Gratuito",
      price: "R$ 0",
      period: "/mês",
      features: ["5 leads/semana", "Atraso de 48h", "E-mail apenas", "Filtro básico"],
      buttonText: "Cadastrar",
      highlight: false
    },
    {
      name: "Pro",
      price: "R$ 197",
      period: "/mês",
      features: ["30 leads/dia", "Em tempo real", "E-mail + WhatsApp", "Filtros avançados", "Relatórios semanais"],
      buttonText: "Assinar Pro",
      highlight: true
    },
    {
      name: "Enterprise",
      price: "R$ 397",
      period: "/mês",
      features: ["Leads ilimitados", "API de integração", "CRM integrado", "Suporte prioritário", "White-label"],
      buttonText: "Falar com Vendas",
      highlight: false
    }
  ];

  return (
    <section id="precos" className="bg-bg-app py-20 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-text-main mb-4">Planos de Assinatura</h2>
        <p className="text-text-muted mb-12">Escolha o plano ideal para o seu negócio</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <div 
              key={index}
              className={`relative bg-white border rounded-2xl p-8 flex flex-col text-left transition-all ${
                plan.highlight 
                  ? 'border-primary shadow-xl scale-105 z-10' 
                  : 'border-border shadow-sm'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold py-1 px-4 rounded-full">
                  MAIS POPULAR
                </div>
              )}
              
              <h3 className="text-xl font-bold text-text-main mb-2">{plan.name}</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-3xl font-bold text-text-main">{plan.price}</span>
                <span className="text-text-muted ml-1">{plan.period}</span>
              </div>

              <ul className="flex-grow space-y-4 mb-8">
                {plan.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-center gap-3 text-sm text-text-muted font-medium">
                    <Check className="w-5 h-5 text-success flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button 
                className={`w-full py-3 rounded-lg font-bold transition-colors ${
                  plan.highlight 
                    ? 'bg-primary text-white hover:bg-primary-hover shadow-md' 
                    : 'bg-transparent border border-[#cbd5e1] text-text-muted hover:bg-bg-app'
                }`}
              >
                {plan.buttonText}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
