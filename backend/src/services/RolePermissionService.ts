import prisma from '../config/database';
import { MemberRole } from '@prisma/client';

export class RolePermissionService {
  private static readonly DEFAULTS: Record<MemberRole, any> = {
    ADMIN: {}, // admin tem acesso total, não usado para checagem restritiva
    MEMBRO: {
      dashboard: true,
      oportunidades: true,
      buscarContratos: true,
      meusClientes: false,
      arquivosPdfs: true,
      configuracoes: false,
      automacao: false,
      monitoramento: false,
      mensagens: true,
      equipe: false,
      logErros: false
    },
    VISITANTE: {
      dashboard: true,
      oportunidades: true, // modo leitura
      buscarContratos: false,
      meusClientes: false,
      arquivosPdfs: true, // modo leitura
      configuracoes: false,
      automacao: false,
      monitoramento: false,
      mensagens: false,
      equipe: false,
      logErros: false
    },
  } as const;

  async getPermissions(role: MemberRole) {
    const rp = await prisma.rolePermission.findUnique({ where: { role } });
    if (rp && rp.permissoes) {
      try {
        const parsed = JSON.parse(rp.permissoes as any);
        // Merge with defaults to ensure all keys exist
        return { ...RolePermissionService.DEFAULTS[role], ...parsed };
      } catch (_) {
        return RolePermissionService.DEFAULTS[role];
      }
    }
    return RolePermissionService.DEFAULTS[role];
  }

  async upsertPermissions(role: MemberRole, permissoes: any) {
    return prisma.rolePermission.upsert({
      where: { role },
      update: { permissoes: JSON.stringify(permissoes) },
      create: { role, permissoes: JSON.stringify(permissoes) },
    });
  }

  async listAll() {
    const list = await prisma.rolePermission.findMany();
    const map = new Map(list.map(rp => [rp.role, JSON.parse(rp.permissoes as any)]));
    return {
      MEMBRO: { ...RolePermissionService.DEFAULTS.MEMBRO, ...(map.get('MEMBRO') || {}) },
      VISITANTE: { ...RolePermissionService.DEFAULTS.VISITANTE, ...(map.get('VISITANTE') || {}) }
    };
  }
}
