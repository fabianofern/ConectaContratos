import { PncpService } from '../src/services/PncpService';

async function main() {
  const dateStr = '20260615'; // Hoje
  console.log(`Consultando PNCP para a data: ${dateStr}`);
  try {
    const response = await PncpService.buscarContratos(dateStr, dateStr, 1, 500);
    console.log("=== RESPOSTA PNCP ===");
    console.log(`Total Registros: ${response.totalRegistros}`);
    console.log(`Total Páginas: ${response.totalPaginas}`);
    console.log(`Número Página: ${response.numeroPagina}`);
    console.log(`Páginas Restantes: ${response.paginasRestantes}`);
    console.log(`Quantidade de Contratos Retornados: ${response.data ? response.data.length : 0}`);
  } catch (error) {
    console.error("Erro ao consultar PNCP:", error);
  }
}

main();
