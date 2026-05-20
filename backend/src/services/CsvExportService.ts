import { PrismaClient, OpportunityStatus } from '@prisma/client';
import { OpportunityService } from './OpportunityService';

const prisma = new PrismaClient();
const opportunityService = new OpportunityService();

export class CsvExportService {
  async exportOpportunities(userId: string, filters?: {
    status?: OpportunityStatus[];
    excludeStatus?: OpportunityStatus[];
  }): Promise<string> {
    const opportunities = await opportunityService.listOpportunities(userId, filters);

    let csvContent = 'Estado,Empresa,CNPJ,Produto,Valor Estimado,Valor Contrato,Data Criação,Último Contato\n';

    opportunities.forEach(opp => {
      const estado = opp.estado;
      const empresa = `"${opp.empresa.replace(/"/g, '""')}"`;
      const cnpj = opp.cnpj;
      const produto = `"${opp.produto.replace(/"/g, '""')}"`;
      const valorEstimado = opp.valorEstimado?.toString() || '';
      const valorContrato = opp.valorGlobal?.toString() || '';
      const dataCriacao = opp.dataCriacao.toISOString();
      const ultimoContato = opp.contatos && opp.contatos.length > 0 ? opp.contatos[0].data.toISOString() : '';

      csvContent += `${estado},${empresa},${cnpj},${produto},${valorEstimado},${valorContrato},${dataCriacao},${ultimoContato}\n`;
    });

    return csvContent;
  }
}
