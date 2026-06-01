import React, { useState } from 'react';
import { PasswordStrengthChecklist } from './PasswordStrengthChecklist';
import { authService } from '../../services/authService';
import { useToast } from '../../hooks/useToast';
import { Loader, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

const PASSWORD_REGEX = /^[A-Z](?=.*\d)(?=.*[!@#\$%\^&*]).{7,}$/;

export const ForcePasswordChangeModal: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      setLoading(false);
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError('A senha não atende a todos os requisitos de segurança');
      setLoading(false);
      return;
    }

    try {
      const response = await authService.changePasswordRequired(password);
      if (response.success) {
        setSuccess(true);
        // Atualiza o local storage
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userObj = JSON.parse(storedUser);
          userObj.forcePasswordChange = false;
          localStorage.setItem('user', JSON.stringify(userObj));
        }
        
        toast({
          title: 'Sucesso',
          description: 'Senha alterada com sucesso!',
          status: 'success',
        });

        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setError(response.error || 'Erro ao alterar a senha');
      }
    } catch (err) {
      setError('Erro ao comunicar com o servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 border border-slate-100 animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Troca de Senha Obrigatória</h2>
          <p className="text-slate-500 text-sm mt-1">
            Para a segurança da sua conta, você deve substituir sua senha temporária antes de continuar.
          </p>
        </div>

        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Senha Alterada!</h3>
            <p className="text-slate-500 text-sm">Carregando painel...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nova Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Digite a nova senha"
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confirme a Nova Senha</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirme a nova senha"
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Requisitos da Senha:</span>
              <PasswordStrengthChecklist password={password} />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold"
              >
                Voltar/Sair
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-semibold"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Salvar Senha'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
