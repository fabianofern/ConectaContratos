import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PncpService } from '../PncpService';
import { logger } from '../../utils/logger';

// Mock do logger para evitar logs poluídos no console de testes
vi.mock('../../utils/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe('PncpService - fetchWithRetry', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('deve fazer a requisição com sucesso na primeira tentativa', async () => {
    const mockResponse = new Response(JSON.stringify({ data: 'test' }), { status: 200 });
    global.fetch = vi.fn().mockResolvedValue(mockResponse);

    const result = await (PncpService as any).fetchWithRetry('https://api.test/data');

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith('https://api.test/data', expect.any(Object));
    expect(result.status).toBe(200);
  });

  it('deve realizar retries com delays e falhar após exceder o limite', async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response('', { status: 500, statusText: 'Internal Server Error' }));
    
    // Mock do delay do PncpService para rodar os testes instantaneamente
    const delaySpy = vi.spyOn(PncpService as any, 'delay').mockResolvedValue(undefined);

    await expect((PncpService as any).fetchWithRetry('https://api.test/data', 3)).rejects.toThrow();

    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(delaySpy).toHaveBeenCalledTimes(3);
    
    // Verifica se os delays aplicados foram conforme os requisitos:
    // 1º retry (após tentativa 1 falhar): 5000ms
    // 2º retry (após tentativa 2 falhar): 10000ms
    // 3º retry (após tentativa 3 falhar): 10000ms
    expect(delaySpy.mock.calls[0][0]).toBe(5000);
    expect(delaySpy.mock.calls[1][0]).toBe(10000);
    expect(delaySpy.mock.calls[2][0]).toBe(10000);
  });

  it('deve reduzir o tamanho da pagina para 200 na ultima tentativa se tamanhoPagina for maior que 200', async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response('', { status: 500, statusText: 'Internal Server Error' }));
    const delaySpy = vi.spyOn(PncpService as any, 'delay').mockResolvedValue(undefined);

    const urlOriginal = 'https://pncp.gov.br/api/consulta/v1/contratos?dataInicial=20260611&dataFinal=20260611&pagina=1&tamanhoPagina=500';

    await expect((PncpService as any).fetchWithRetry(urlOriginal, 3)).rejects.toThrow();

    expect(global.fetch).toHaveBeenCalledTimes(3);
    // As duas primeiras chamadas usam a URL original com tamanhoPagina=500
    expect(global.fetch).toHaveBeenNthCalledWith(1, urlOriginal, expect.any(Object));
    expect(global.fetch).toHaveBeenNthCalledWith(2, urlOriginal, expect.any(Object));
    // A última tentativa (3ª) deve usar tamanhoPagina=200
    const urlEsperadaUltimaTentativa = 'https://pncp.gov.br/api/consulta/v1/contratos?dataInicial=20260611&dataFinal=20260611&pagina=1&tamanhoPagina=200';
    expect(global.fetch).toHaveBeenNthCalledWith(3, urlEsperadaUltimaTentativa, expect.any(Object));
  });
});
