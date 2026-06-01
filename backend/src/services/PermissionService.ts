import prisma from '../config/database';
import { MemberRole } from '@prisma/client';
import { RolePermissionService } from './RolePermissionService';

export class PermissionService {
  private rolePermissionService = new RolePermissionService();

  async getUserPermissions(userId: string): Promise<Record<string, boolean>> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      return {};
    }

    if (user.role === 'ADMIN') {
      // ADMIN tem acesso a tudo implicitamente (o frontend pode lidar com isso ou podemos retornar tudo true)
      return {
        dashboard: true,
        oportunidades: true,
        buscarContratos: true,
        meusClientes: true,
        arquivosPdfs: true,
        configuracoes: true,
        automacao: true,
        monitoramento: true,
        mensagens: true,
        equipe: true,
        logErros: true,
      };
    }

    return this.rolePermissionService.getPermissions(user.role);
  }

  async hasPermission(userId: string, module: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId);
    return !!permissions[module];
  }

  async getVisibleTabs(userId: string): Promise<string[]> {
    const perms = await this.getUserPermissions(userId);
    const tabs: string[] = [];

    if (perms.dashboard) tabs.push('dashboard');
    if (perms.oportunidades) tabs.push('oportunidades');
    if (perms.buscarContratos) tabs.push('consulta');
    if (perms.meusClientes) tabs.push('empresas_clientes');
    if (perms.arquivosPdfs) tabs.push('arquivos');
    if (perms.configuracoes) tabs.push('configuracoes');
    if (perms.automacao) tabs.push('automacao');
    if (perms.monitoramento) tabs.push('monitoramento');
    if (perms.mensagens) tabs.push('mensagens');
    if (perms.equipe) tabs.push('equipe');
    if (perms.logErros) tabs.push('log');

    return tabs;
  }
}
