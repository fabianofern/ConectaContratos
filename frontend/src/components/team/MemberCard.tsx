import React, { useState } from 'react';
import { Key, User as UserIcon, CheckCircle, Clock, XCircle, Ban, Edit, RotateCcw } from 'lucide-react';
import { User, MemberRole, MemberStatus } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface MemberCardProps {
  member: User;
  onUpdateRole: (id: string, role: MemberRole) => void;
  onUpdateStatus: (id: string, status: MemberStatus) => void;
  onResetPassword: (id: string) => void;
}

const statusConfig = {
  PENDENTE: { label: 'Pendente', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Clock },
  ATIVO: { label: 'Ativo', color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle },
  INATIVO: { label: 'Inativo', color: 'text-red-600', bg: 'bg-red-50', icon: XCircle },
  EXCLUIDO: { label: 'Excluído', color: 'text-gray-600', bg: 'bg-gray-50', icon: Ban },
};

const roleConfig = {
  ADMIN: 'Administrador',
  MEMBRO: 'Membro',
  VISITANTE: 'Visitante'
};

export const MemberCard: React.FC<MemberCardProps> = ({
  member,
  onUpdateRole,
  onUpdateStatus,
  onResetPassword
}) => {
  const { user } = useAuth();
  const status = statusConfig[member.status || 'PENDENTE'];
  const StatusIcon = status.icon;
  const isCurrentUser = member.id === user?.id;
  const isAdmin = member.role === 'ADMIN';

  const [isEditingRole, setIsEditingRole] = useState(false);
  const [selectedRole, setSelectedRole] = useState<MemberRole>(member.role || 'VISITANTE');

  const handleSaveRole = () => {
    onUpdateRole(member.id, selectedRole);
    setIsEditingRole(false);
  };

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
        {isAdmin ? <Key className="w-5 h-5 text-primary" /> : <UserIcon className="w-5 h-5 text-primary" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-gray-900">{member.name || '—'}</h3>
          <span className="text-sm text-gray-500">({member.email || '—'})</span>
          {isCurrentUser && (
            <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full font-medium">Você</span>
          )}
        </div>

        <div className="flex items-center gap-3 mt-2 flex-wrap">
          {isEditingRole ? (
            <div className="flex items-center gap-2">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as MemberRole)}
                className="text-xs border-gray-300 rounded focus:ring-primary focus:border-primary px-2 py-1"
              >
                <option value="ADMIN">Administrador</option>
                <option value="MEMBRO">Membro</option>
                <option value="VISITANTE">Visitante</option>
              </select>
              <button
                onClick={handleSaveRole}
                className="text-xs px-2 py-1 bg-primary text-white rounded hover:bg-primary-hover"
              >
                Salvar
              </button>
              <button
                onClick={() => {
                  setSelectedRole(member.role || 'VISITANTE');
                  setIsEditingRole(false);
                }}
                className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isAdmin ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
              {roleConfig[member.role || 'VISITANTE']}
            </span>
          )}

          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${status.bg} ${status.color}`}>
            <StatusIcon className="w-3 h-3" />
            {status.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {!isCurrentUser && (
          <>
            <button
              onClick={() => setIsEditingRole(!isEditingRole)}
              className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
              title="Mudar Perfil"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onResetPassword(member.id)}
              className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
              title="Resetar Senha"
            >
              <Key className="w-4 h-4" />
            </button>

            {member.status === 'ATIVO' || member.status === 'PENDENTE' ? (
              <button
                onClick={() => onUpdateStatus(member.id, 'INATIVO')}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Desativar"
              >
                <XCircle className="w-4 h-4" />
              </button>
            ) : null}

            {member.status === 'INATIVO' ? (
              <button
                onClick={() => onUpdateStatus(member.id, 'ATIVO')}
                className="p-2 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                title="Reativar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};
