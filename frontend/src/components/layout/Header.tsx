import { useState } from 'react';
import { Link2, LogOut, User, LogIn, UserPlus, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isLandingPage = location.pathname === '/';

  return (
    <header className="bg-white shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Link2 className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold text-text-main tracking-tight">ConectaContratos</span>
          </Link>

          {isLandingPage && (
            <nav className="hidden md:flex items-center gap-6">
              <a href="#inicio" className="text-sm font-medium text-text-muted hover:text-primary transition-colors">Início</a>
              <a href="#como-funciona" className="text-sm font-medium text-text-muted hover:text-primary transition-colors">Como Funciona</a>
              <a href="#precos" className="text-sm font-medium text-text-muted hover:text-primary transition-colors">Preços</a>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-sm font-bold text-primary hover:underline">Painel</Link>
                <div className="flex items-center gap-2 text-sm font-medium text-text-muted bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                  <User className="w-4 h-4 text-primary" />
                  <span>{user?.email}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-text-muted hover:text-primary hover:bg-gray-50 rounded-lg transition-all active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  Entrar
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="flex items-center gap-2 px-6 py-2 text-sm font-black text-white bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-lg transition-all active:scale-95"
                >
                  <UserPlus className="w-4 h-4" />
                  Cadastrar
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-text-muted"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-border p-4 flex flex-col gap-4 animate-in slide-in-from-top duration-200">
          {isLandingPage && (
            <>
              <a href="#inicio" onClick={() => setIsMenuOpen(false)} className="font-medium text-text-muted">Início</a>
              <a href="#como-funciona" onClick={() => setIsMenuOpen(false)} className="font-medium text-text-muted">Como Funciona</a>
              <a href="#precos" onClick={() => setIsMenuOpen(false)} className="font-medium text-text-muted">Preços</a>
            </>
          )}
          <hr className="border-border" />
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="font-bold text-primary">Acessar Painel</Link>
              <button onClick={logout} className="flex items-center gap-2 font-bold text-red-600">Sair</button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="flex items-center gap-2 font-bold text-text-main">Entrar</button>
              <button onClick={() => navigate('/register')} className="w-full py-3 bg-primary text-white rounded-lg font-black">Cadastrar Agora</button>
            </>
          )}
        </div>
      )}
    </header>
  );
};


