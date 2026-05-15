import { Link2 } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-text-main text-white py-12 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Link2 className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">ConectaContratos</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">
            Transformando dados do PNCP em inteligência estratégica para o seu negócio.
          </p>
        </div>

        {/* Links */}
        <div className="space-y-4">
          <h4 className="font-bold text-sm uppercase tracking-widest text-gray-500">Navegação</h4>
          <nav className="flex flex-col gap-2">
            <a href="#inicio" className="text-gray-400 hover:text-white transition-colors text-sm">Início</a>
            <a href="#como-funciona" className="text-gray-400 hover:text-white transition-colors text-sm">Como Funciona</a>
            <a href="#precos" className="text-gray-400 hover:text-white transition-colors text-sm">Preços</a>
          </nav>
        </div>

        {/* Contato */}
        <div className="space-y-4">
          <h4 className="font-bold text-sm uppercase tracking-widest text-gray-500">Suporte</h4>
          <p className="text-gray-400 text-sm">contato@conectacontratos.com.br</p>
        </div>
      </div>
      
      {/* Bottom Bar */}
      <div className="border-t border-[#334155] py-8 text-center text-[#94a3b8] text-sm">
        <p>© 2026 ConectaContratos. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;
