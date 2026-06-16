import { ColetaService } from '../src/services/ColetaService';
import { logger } from '../src/utils/logger';

async function main() {
  console.log("Executando ColetaService.executarColetaDiaria()...");
  try {
    await ColetaService.executarColetaDiaria();
    console.log("Coleta finalizada.");
  } catch (error) {
    console.error("Erro na coleta:", error);
  }
}

main();
