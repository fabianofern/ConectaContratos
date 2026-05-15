import { Link } from 'react-router-dom';

export const HeroSection = () => {
  return (
    <section id="inicio" className="bg-gradient-to-b from-[#f8fafc] to-[#e0e7ff] py-20 px-4">
      <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-text-main leading-tight">
          Transforme Contratos Públicos em <span className="text-primary">Oportunidades de Venda</span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-text-muted max-w-2xl">
          Monitoramos contratos assinados no governo federal e conectamos você a empresas que acabaram de ganhar licitações. Venda seu produto para quem já tem dinheiro em mãos.
        </p>
        
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            to="/dashboard"
            className="px-8 py-4 bg-primary text-white rounded-lg font-bold shadow-lg shadow-primary/30 hover:bg-primary-hover transition-all active:scale-95 text-center"
          >
            Começar Grátis
          </Link>
          <button className="px-8 py-3 bg-transparent border border-[#cbd5e1] text-text-main font-bold rounded-lg hover:bg-white transition-colors">
            Ver Como Funciona
          </button>
        </div>

        {/* Dashboard Preview Placeholder */}
        <div className="mt-16 w-full max-w-4xl h-[300px] border-2 border-dashed border-[#e2e8f0] rounded-2xl flex items-center justify-center bg-white/50 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-16 h-16 bg-[#f1f5f9] rounded-full mx-auto mb-4 flex items-center justify-center">
              <div className="w-8 h-8 bg-[#cbd5e1] rounded-sm"></div>
            </div>
            <p className="text-text-muted font-medium">Dashboard Preview</p>
          </div>
        </div>
      </div>
    </section>
  );
};
