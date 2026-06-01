import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '../hooks/useToast';
import { Users, Plus, Loader, AlertCircle, ClipboardCopy } from 'lucide-react';
import { usePermissions } from '../hooks/usePermissions';
import { userService } from '../services/userService';
import { User, MemberRole, MemberStatus } from '../types';
import { MemberCard } from '../components/team/MemberCard';
import { InviteModal } from '../components/team/InviteModal';

export const Equipe: React.FC = () => {
  const { isAdmin } = usePermissions();
  const { toast } = useToast();
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await userService.list();
      if (response.success && response.data) {
        setMembers(response.data);
      } else {
        setError(response.error || 'Erro ao carregar membros');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar membros');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleInvite = async (data: { name: string; email: string; role: MemberRole }) => {
    try {
      const response = await userService.create(data);
      if (response.success) {
        if (response.tempPassword) {
          setTempPassword(response.tempPassword);
        }
        toast({ title: 'Usuário criado', description: 'Senha temporária gerada com sucesso.' });
        setShowInvite(false);
        loadMembers();
        return { success: true };
      }
      return { success: false, error: response.error };
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
      return { success: false, error: err.message };
    }
  };

  const handleUpdateRole = async (id: string, role: MemberRole) => {
    try {
      const response = await userService.updateRole(id, role);
      if (response.success) {
        toast({ title: 'Sucesso', description: 'Perfil atualizado.' });
        loadMembers();
      }
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    }
  };

  const handleUpdateStatus = async (id: string, status: MemberStatus) => {
    try {
      const response = await userService.updateStatus(id, status);
      if (response.success) {
        toast({ title: 'Sucesso', description: 'Status atualizado.' });
        loadMembers();
      }
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    }
  };

  const handleResetPassword = async (id: string) => {
    try {
      const response = await userService.resetPassword(id);
      if (response.success && response.tempPassword) {
        setTempPassword(response.tempPassword);
        toast({ title: 'Sucesso', description: 'Senha resetada com sucesso.' });
      }
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    }
  };

  if (!isAdmin) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Acesso Negado</h2>
        <p className="text-gray-600 mt-2">Você não tem permissão para gerenciar a equipe.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900">Controle de Acessos</h1>
        </div>
        <button
          onClick={() => setShowInvite(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Usuário
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Usuários do Sistema</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4">
            {members.map(member => (
              <MemberCard
                key={member.id}
                member={member}
                onUpdateRole={handleUpdateRole}
                onUpdateStatus={handleUpdateStatus}
                onResetPassword={handleResetPassword}
              />
            ))}
            {members.length === 0 && (
              <p className="text-center text-gray-500 py-8">Nenhum usuário cadastrado.</p>
            )}
          </div>
        )}
      </div>

      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onInvite={handleInvite}
        />
      )}

      {tempPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-4">Senha Temporária</h2>
            <p className="mb-2 text-xl font-mono bg-gray-100 p-3 rounded text-center">{tempPassword}</p>
            <p className="text-sm text-gray-500 mb-4 text-center">
              Copie esta senha e envie ao usuário. No primeiro login, será exigida a troca.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(tempPassword);
                  toast({ title: 'Copiada', description: 'Senha copiada para a área de transferência.' });
                  setTempPassword(null);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
              >
                <ClipboardCopy className="w-4 h-4" /> Copiar & Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
