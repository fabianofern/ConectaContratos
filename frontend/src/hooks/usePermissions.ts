import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function usePermissions() {
  const { permissions, user } = useAuth();

  const can = (module: string): boolean => {
    return !!permissions[module];
  };

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return user.role === 'ADMIN';
  }, [user]);

  const visibleTabs = useMemo(() => {
    const tabs: string[] = [];
    if (can('dashboard')) tabs.push('dashboard');
    if (can('buscarContratos')) tabs.push('consulta');
    if (can('oportunidades')) tabs.push('oportunidades');
    if (can('meusClientes')) tabs.push('empresas_clientes');
    if (can('automacao')) {
      tabs.push('automacao');
    }
    if (can('mensagens')) {
      tabs.push('mensagens');
    }
    if (can('logErros')) tabs.push('log');
    if (can('monitoramento')) tabs.push('monitoramento');
    if (can('configuracoes')) tabs.push('configuracoes');
    if (can('equipe')) tabs.push('equipe');
    if (can('jobs') || can('monitoramento') || isAdmin) tabs.push('jobs');
    if (can('arquivosPdfs')) tabs.push('arquivos');
    return tabs;
  }, [permissions, isAdmin]);

  return {
    can,
    isAdmin,
    visibleTabs,
    permissions,
    hasAnyPermission: Object.keys(permissions).length > 0,
  };
}
