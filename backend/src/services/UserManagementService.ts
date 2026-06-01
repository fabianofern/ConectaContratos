import prisma from '../config/database';
import { PasswordService } from './PasswordService';
import { logger } from '../utils/logger';
import { MemberRole, MemberStatus } from '@prisma/client';

export class UserManagementService {
  private passwordService = new PasswordService();

  /**
   * Lista todos os usuários.
   */
  async listAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        forcePasswordChange: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Cria um novo usuário com senha temporária.
   */
  async createUser(data: { name: string; email: string; role: MemberRole }) {
    const { name, email, role } = data;

    // Verificar se o e-mail já existe
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('E-mail já está em uso.');
    }

    // Gerar senha temporária
    let tempPassword;
    try {
      tempPassword = this.passwordService.generateTempPassword();
    } catch (err) {
      logger.error('Falha ao gerar senha temporária', err);
      throw new Error('Erro ao gerar senha temporária.');
    }

    const hashedPassword = await this.passwordService.hash(tempPassword);
    const expiresAt = this.passwordService.expirationDate(7);

    // Criar o usuário
    const user = await prisma.user.create({
      data: {
        email,
        name,
        role,
        status: 'ATIVO',
        password: hashedPassword,
        passwordExpiresAt: expiresAt,
        forcePasswordChange: true,
        ativo: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });

    logger.success(`Usuário criado com sucesso: ${email}`);
    return { user, tempPassword };
  }

  /**
   * Atualiza o status do usuário (ex: inativar ou reativar).
   */
  async updateStatus(id: string, status: MemberStatus) {
    // Regra: Não permitir inativar o único admin ativo
    if (status === 'INATIVO' || status === 'EXCLUIDO') {
      const user = await prisma.user.findUnique({ where: { id } });
      if (user?.role === 'ADMIN') {
        const activeAdmins = await prisma.user.count({
          where: { role: 'ADMIN', status: 'ATIVO' },
        });
        if (activeAdmins <= 1) {
          throw new Error('Não é possível desativar o último administrador.');
        }
      }
    }

    return prisma.user.update({
      where: { id },
      data: { status, ativo: status === 'ATIVO' },
      select: { id: true, email: true, status: true, ativo: true },
    });
  }

  /**
   * Atualiza a role (perfil) do usuário.
   */
  async updateRole(id: string, role: MemberRole) {
    // Regra: Evitar remover a role ADMIN do único admin
    if (role !== 'ADMIN') {
      const user = await prisma.user.findUnique({ where: { id } });
      if (user?.role === 'ADMIN') {
        const activeAdmins = await prisma.user.count({
          where: { role: 'ADMIN', status: 'ATIVO' },
        });
        if (activeAdmins <= 1) {
          throw new Error('Não é possível remover o perfil do último administrador.');
        }
      }
    }

    return prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, role: true },
    });
  }

  /**
   * Reseta a senha do usuário (gera uma nova senha temporária).
   */
  async resetPassword(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error('Usuário não encontrado.');

    const tempPassword = this.passwordService.generateTempPassword();
    const hashedPassword = await this.passwordService.hash(tempPassword);
    const expiresAt = this.passwordService.expirationDate(7);

    await prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
        passwordExpiresAt: expiresAt,
        forcePasswordChange: true,
      },
    });

    return { tempPassword };
  }
}
