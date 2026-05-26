-- AlterTable: drop filter1 and rename filter2/3 to filter
ALTER TABLE "automation_configs" DROP COLUMN "filtro1DataInicial",
                                DROP COLUMN "filtro1DataFinal",
                                DROP COLUMN "filtro1Pagina";

ALTER TABLE "automation_configs" RENAME COLUMN "filtro2PalavraObjeto" TO "filtroPalavraObjeto";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2UF" TO "filtroUF";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2Esfera" TO "filtroEsfera";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2Poder" TO "filtroPoder";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2ValorMin" TO "filtroValorMin";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2ValorMax" TO "filtroValorMax";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro2Categoria" TO "filtroCategoria";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro3BuscaLivre" TO "filtroBuscaLivre";
ALTER TABLE "automation_configs" RENAME COLUMN "filtro3PalavrasChave" TO "filtroPalavrasChave";

-- CreateTable
CREATE TABLE "coleta_diaria" (
    "id" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "contratosColetados" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "erro" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coleta_diaria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coleta_diaria_data_key" ON "coleta_diaria"("data");
CREATE INDEX "coleta_diaria_data_idx" ON "coleta_diaria"("data");

-- AlterTable
ALTER TABLE "automation_logs" ADD COLUMN "coletaDiariaId" TEXT;

-- AddForeignKey
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_coletaDiariaId_fkey" FOREIGN KEY ("coletaDiariaId") REFERENCES "coleta_diaria"("id") ON DELETE SET NULL ON UPDATE CASCADE;
