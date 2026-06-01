import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { useToast } from '../hooks/useToast';
import { KeyRound, Loader, LogOut } from 'lucide-react';

export const ForceChangePassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { logout } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      setLoading(false);
      return;
    }

    const passwordRegex = /^[A-Z](?=.*\d)(?=.*[!@#$%^&*]).{7,}$/;
    if (!passwordRegex.test(password)) {
      setError('Sua nova senha deve ter no mínimo 8 caracteres, incluindo pelo menos uma letra maiúscula inicial, um número e um caractere especial (!@#$%^&*).');
      setLoading(false);
      return;
    }

    const response = await authService.changePasswordRequired(password);
    
    if (response.success) {
      toast({
        title: 'Senha alterada com sucesso!',
        description: 'Faça login novamente com sua nova senha.',
      });
      logout();
    } else {
      setError(response.error || 'Erro ao alterar a senha.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <KeyRound className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
          Atualização de Segurança
        </h2>
        <p className="text-center text-slate-500 mb-8">
          Por motivos de segurança, você precisa alterar sua senha temporária para continuar.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nova Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Digite sua nova senha"
              required
            />
            <p className="mt-2 text-xs text-slate-500">
              Min. 8 caracteres, 1 maiúscula no início, 1 número, 1 caractere especial.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Confirmar Nova Senha
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Confirme a nova senha"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl font-medium transition-colors flex items-center justify-center disabled:opacity-70"
            >
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Atualizar Senha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
