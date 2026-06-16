import { ContractImportService } from '../src/services/ContractImportService';

async function main() {
  console.log("Iniciando simulação de importação para hoje...");
  try {
    const stats = await ContractImportService.importarContratos('20260615', '20260615', { pagina: 1 });
    console.log("=== RESULTADOS DA SIMULAÇÃO ===");
    console.log(JSON.stringify(stats, null, 2));
  } catch (error) {
    console.error("Erro na simulação:", error);
  }
}

main();
