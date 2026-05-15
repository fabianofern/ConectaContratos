import { Request, Response } from 'express';
import prisma from '../config/database';
import { logger } from '../utils/logger';

export class KeywordController {
  // Palavras-Chave
  async listKeywords(req: Request, res: Response) {
    try {
      const keywords = await prisma.keyword.findMany({
        orderBy: { nome: 'asc' },
        include: { terms: true }
      });
      res.json({ success: true, data: keywords });
    } catch (error) {
      logger.error('Erro ao listar keywords', error);
      res.status(500).json({ success: false, error: 'Erro ao listar keywords' });
    }
  }

  async createKeyword(req: Request, res: Response) {
    try {
      const { nome } = req.body;
      if (!nome || nome.trim().length < 2) {
        return res.status(400).json({ success: false, error: 'Nome inválido' });
      }

      const keyword = await prisma.keyword.create({
        data: { nome: nome.trim() },
        include: { terms: true }
      });
      res.status(201).json({ success: true, data: keyword });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(400).json({ success: false, error: 'Palavra-chave já existe' });
      }
      logger.error('Erro ao criar keyword', error);
      res.status(500).json({ success: false, error: 'Erro ao criar keyword' });
    }
  }

  async updateKeyword(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nome } = req.body;

      if (!nome || nome.trim().length < 2) {
        return res.status(400).json({ success: false, error: 'Nome inválido' });
      }

      const keyword = await prisma.keyword.update({
        where: { id },
        data: { nome: nome.trim() },
        include: { terms: true }
      });
      res.json({ success: true, data: keyword });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(400).json({ success: false, error: 'Palavra-chave já existe' });
      }
      logger.error('Erro ao atualizar keyword', error);
      res.status(500).json({ success: false, error: 'Erro ao atualizar keyword' });
    }
  }

  async deleteKeyword(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.keyword.delete({ where: { id } });
      res.json({ success: true, message: 'Excluído com sucesso' });
    } catch (error) {
      logger.error('Erro ao excluir keyword', error);
      res.status(500).json({ success: false, error: 'Erro ao excluir keyword' });
    }
  }

  // Termos
  async listTerms(req: Request, res: Response) {
    try {
      const { id } = req.params; // keywordId
      const terms = await prisma.keywordTerm.findMany({
        where: { keywordId: id },
        orderBy: { createdAt: 'asc' }
      });
      res.json({ success: true, data: terms });
    } catch (error) {
      logger.error('Erro ao listar terms', error);
      res.status(500).json({ success: false, error: 'Erro ao listar terms' });
    }
  }

  async createTerm(req: Request, res: Response) {
    try {
      const { id } = req.params; // keywordId
      const { termo } = req.body;

      if (!termo || termo.trim().length === 0) {
        return res.status(400).json({ success: false, error: 'Termo inválido' });
      }

      const term = await prisma.keywordTerm.create({
        data: {
          keywordId: id,
          termo: termo.trim()
        }
      });
      res.status(201).json({ success: true, data: term });
    } catch (error) {
      logger.error('Erro ao criar term', error);
      res.status(500).json({ success: false, error: 'Erro ao criar term' });
    }
  }

  async updateTerm(req: Request, res: Response) {
    try {
      const { id } = req.params; // termId
      const { termo } = req.body;

      if (!termo || termo.trim().length === 0) {
        return res.status(400).json({ success: false, error: 'Termo inválido' });
      }

      const term = await prisma.keywordTerm.update({
        where: { id },
        data: { termo: termo.trim() }
      });
      res.json({ success: true, data: term });
    } catch (error) {
      logger.error('Erro ao atualizar term', error);
      res.status(500).json({ success: false, error: 'Erro ao atualizar term' });
    }
  }

  async deleteTerm(req: Request, res: Response) {
    try {
      const { id } = req.params; // termId
      await prisma.keywordTerm.delete({ where: { id } });
      res.json({ success: true, message: 'Excluído com sucesso' });
    } catch (error) {
      logger.error('Erro ao excluir term', error);
      res.status(500).json({ success: false, error: 'Erro ao excluir term' });
    }
  }
}
