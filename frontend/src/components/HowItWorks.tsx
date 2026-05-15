import { Search, FileText, TrendingUp } from 'lucide-react';

export const HowItWorks = () => {
  const steps = [
    {
      icon: <Search className="w-10 h-10 text-primary" />,
      title: "1. Monitoramento Diário",
      description: "Coletamos automaticamente todos os contratos assinados no PNCP do governo federal."
    },
    {
      icon: <FileText className="w-10 h-10 text-primary" />,
      title: "2. Análise de Oportunidades",
      description: "Extraímos os documentos e identificamos quais produtos a empresa vencedora provavelmente precisará."
    },
    {
      icon: <TrendingUp className="w-10 h-10 text-primary" />,
      title: "3. Conexão Direta",
      description: "Você recebe o CNPJ e dados de contato da empresa vencedora para oferecer seu produto."
    }
  ];

  return (
    <section id="como-funciona" className="bg-white py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-text-main text-center mb-12">
          Como Funciona
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="bg-bg-app border border-border p-8 rounded-xl text-center flex flex-col items-center hover:shadow-md transition-shadow"
            >
              <div className="mb-6 p-4 bg-white rounded-full shadow-sm">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-text-main mb-4">{step.title}</h3>
              <p className="text-text-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
