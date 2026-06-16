import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ContractImportService } from '../ContractImportService';
import { PncpService } from '../PncpService';
import prisma from '../../config/database';

vi.mock('../../config/database', () => {
  return {
    default: {
      contract: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    },
  };
});

vi.mock('../PncpService', () => {
  return {
    PncpService: {
      buscarContratos: vi.fn(),
      REQUEST_DELAY_MS: 0,
    },
  };
});

describe('ContractImportService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve iniciar a importação a partir de filters.pagina se definido e percorrer as próximas páginas', async () => {
    vi.mocked(PncpService.buscarContratos)
      .mockResolvedValueOnce({
        totalRegistros: 2,
        totalPaginas: 2,
        numeroPagina: 1,
        paginasRestantes: 1,
        empty: false,
        data: [
          {
            numeroControlePNCP: '123-1',
            nomeRazaoSocialFornecedor: 'Fornecedor A',
            niFornecedor: '12345678901',
            objetoContrato: 'Objeto de teste 1',
            valorGlobal: 1000,
            dataAssinatura: '2026-06-10T12:00:00Z',
            orgaoEntidade: { cnpj: '11111111111111', razaoSocial: 'Orgao X', esferaId: 'F', poderId: 'E' },
          },
        ],
      } as any)
      .mockResolvedValueOnce({
        totalRegistros: 2,
        totalPaginas: 2,
        numeroPagina: 2,
        paginasRestantes: 0,
        empty: false,
        data: [
          {
            numeroControlePNCP: '123-2',
            nomeRazaoSocialFornecedor: 'Fornecedor B',
            niFornecedor: '12345678902',
            objetoContrato: 'Objeto de teste 2',
            valorGlobal: 2000,
            dataAssinatura: '2026-06-10T12:00:00Z',
            orgaoEntidade: { cnpj: '11111111111111', razaoSocial: 'Orgao X', esferaId: 'F', poderId: 'E' },
          },
        ],
      } as any);

    vi.mocked(prisma.contract.findUnique).mockResolvedValue(null);

    const result = await ContractImportService.importarContratos('20260610', '20260610', { pagina: '1' });

    expect(PncpService.buscarContratos).toHaveBeenCalledTimes(2);
    expect(result.inseridos).toBe(2);
    expect(result.totalPaginas).toBe(2);
  });

  it('deve importar todas as paginas se filters.pagina nao for definido', async () => {
    // Primeira pagina
    vi.mocked(PncpService.buscarContratos)
      .mockResolvedValueOnce({
        totalRegistros: 2,
        totalPaginas: 2,
        numeroPagina: 1,
        paginasRestantes: 1,
        empty: false,
        data: [
          {
            numeroControlePNCP: '123-1',
            nomeRazaoSocialFornecedor: 'Fornecedor A',
            niFornecedor: '12345678901',
            objetoContrato: 'Objeto de teste 1',
            valorGlobal: 1000,
            dataAssinatura: '2026-06-10T12:00:00Z',
            orgaoEntidade: { cnpj: '11111111111111', razaoSocial: 'Orgao X', esferaId: 'F', poderId: 'E' },
          },
        ],
      } as any)
      // Segunda pagina
      .mockResolvedValueOnce({
        totalRegistros: 2,
        totalPaginas: 2,
        numeroPagina: 2,
        paginasRestantes: 0,
        empty: false,
        data: [
          {
            numeroControlePNCP: '123-2',
            nomeRazaoSocialFornecedor: 'Fornecedor B',
            niFornecedor: '12345678902',
            objetoContrato: 'Objeto de teste 2',
            valorGlobal: 2000,
            dataAssinatura: '2026-06-10T12:00:00Z',
            orgaoEntidade: { cnpj: '11111111111111', razaoSocial: 'Orgao X', esferaId: 'F', poderId: 'E' },
          },
        ],
      } as any);

    vi.mocked(prisma.contract.findUnique).mockResolvedValue(null);

    const result = await ContractImportService.importarContratos('20260610', '20260610', {});

    expect(PncpService.buscarContratos).toHaveBeenCalledTimes(2);
    expect(result.inseridos).toBe(2);
    expect(result.totalPaginas).toBe(2);
  });

  it('deve respeitar cancelamento', async () => {
    vi.mocked(PncpService.buscarContratos).mockImplementation(async () => {
      ContractImportService.cancelar();
      return {
        totalRegistros: 2,
        totalPaginas: 2,
        numeroPagina: 1,
        paginasRestantes: 1,
        empty: false,
        data: [
          {
            numeroControlePNCP: '123-1',
            nomeRazaoSocialFornecedor: 'Fornecedor A',
            niFornecedor: '12345678901',
            objetoContrato: 'Objeto de teste 1',
            valorGlobal: 1000,
            dataAssinatura: '2026-06-10T12:00:00Z',
            orgaoEntidade: { cnpj: '11111111111111', razaoSocial: 'Orgao X', esferaId: 'F', poderId: 'E' },
          },
        ],
      } as any;
    });

    vi.mocked(prisma.contract.findUnique).mockResolvedValue(null);

    const result = await ContractImportService.importarContratos('20260610', '20260610', {});

    expect(result.inseridos).toBe(0);
    expect(PncpService.buscarContratos).toHaveBeenCalledTimes(1);
  });
});
