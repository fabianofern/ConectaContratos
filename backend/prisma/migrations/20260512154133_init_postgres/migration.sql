-- CreateEnum
CREATE TYPE "Esfera" AS ENUM ('F', 'E', 'M', 'D');

-- CreateEnum
CREATE TYPE "Poder" AS ENUM ('E', 'L', 'J');

-- CreateEnum
CREATE TYPE "TipoPessoa" AS ENUM ('PJ', 'PF', 'PE');

-- CreateEnum
CREATE TYPE "TipoContrato" AS ENUM ('CONTRATO', 'EMPENHO', 'CARTA_CONTRATO');

-- CreateEnum
CREATE TYPE "SituacaoContrato" AS ENUM ('ATIVO', 'ENCERRADO', 'SUSPENSO', 'RESCINDIDO');

-- CreateEnum
CREATE TYPE "StatusNotificacao" AS ENUM ('PENDENTE', 'ENVIADO', 'FALHA', 'LIDO');

-- CreateEnum
CREATE TYPE "CanalNotificacao" AS ENUM ('EMAIL', 'WHATSAPP');

-- CreateEnum
CREATE TYPE "StatusProcessamento" AS ENUM ('BRUTO', 'PDF_BAIXADO', 'TEXTO_EXTRAIDO', 'CLASSIFICADO', 'DISTRIBUIDO', 'ERRO');

-- CreateEnum
CREATE TYPE "PlanoAssinatura" AS ENUM ('GRATUITO', 'PRO', 'ENTERPRISE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT,
    "plano" "PlanoAssinatura" NOT NULL DEFAULT 'GRATUITO',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "leadsPorDia" INTEGER NOT NULL DEFAULT 5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_interests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "uf" TEXT,
    "minValue" DECIMAL(15,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_interests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contracts" (
    "id" TEXT NOT NULL,
    "numeroControlePNCP" TEXT NOT NULL,
    "numeroControlePncpCompra" TEXT,
    "nomeRazaoSocialFornecedor" TEXT NOT NULL,
    "niFornecedor" TEXT NOT NULL,
    "tipoPessoa" "TipoPessoa" NOT NULL DEFAULT 'PJ',
    "objetoContrato" TEXT NOT NULL,
    "valorGlobal" DECIMAL(15,2) NOT NULL,
    "valorInicial" DECIMAL(15,2),
    "dataAssinatura" TIMESTAMP(3) NOT NULL,
    "dataVigenciaInicio" TIMESTAMP(3),
    "dataVigenciaFim" TIMESTAMP(3),
    "dataPublicacaoPncp" TIMESTAMP(3),
    "orgaoCnpj" TEXT NOT NULL,
    "orgaoRazaoSocial" TEXT NOT NULL,
    "esfera" "Esfera" NOT NULL,
    "poder" "Poder" NOT NULL,
    "unidadeNome" TEXT,
    "unidadeUf" TEXT,
    "unidadeCodigoIbge" TEXT,
    "unidadeMunicipio" TEXT,
    "tipoContrato" "TipoContrato" NOT NULL DEFAULT 'CONTRATO',
    "situacao" "SituacaoContrato" NOT NULL DEFAULT 'ATIVO',
    "statusProcessamento" "StatusProcessamento" NOT NULL DEFAULT 'BRUTO',
    "jsonRaw" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contracts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contract_files" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "sequencialDocumento" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipoDocumento" TEXT,
    "url" TEXT,
    "downloaded" BOOLEAN NOT NULL DEFAULT false,
    "filePath" TEXT,
    "fileSize" INTEGER,
    "downloadAttempts" INTEGER NOT NULL DEFAULT 0,
    "lastDownloadAttempt" TIMESTAMP(3),
    "extractedText" TEXT,
    "textExtractedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contract_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keyword_searches" (
    "id" TEXT NOT NULL,
    "contractFileId" TEXT NOT NULL,
    "keyword" TEXT NOT NULL,
    "found" BOOLEAN NOT NULL DEFAULT false,
    "occurrences" INTEGER NOT NULL DEFAULT 0,
    "contextSnippet" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "keyword_searches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "synonyms" TEXT[],
    "relatedKeywords" TEXT[],
    "segment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "status" "StatusNotificacao" NOT NULL DEFAULT 'PENDENTE',
    "canal" "CanalNotificacao" NOT NULL DEFAULT 'EMAIL',
    "subject" TEXT,
    "body" TEXT,
    "sentAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_errors" (
    "id" TEXT NOT NULL,
    "contractId" TEXT,
    "userId" TEXT,
    "operation" TEXT NOT NULL,
    "errorMessage" TEXT NOT NULL,
    "errorStack" TEXT,
    "requestData" JSONB,
    "responseData" JSONB,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_errors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coleta_schedules" (
    "id" TEXT NOT NULL,
    "dataInicial" TIMESTAMP(3) NOT NULL,
    "dataFinal" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "totalRegistros" INTEGER NOT NULL DEFAULT 0,
    "totalPaginas" INTEGER NOT NULL DEFAULT 0,
    "paginasProcessadas" INTEGER NOT NULL DEFAULT 0,
    "contratosInseridos" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coleta_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "contracts_numeroControlePNCP_key" ON "contracts"("numeroControlePNCP");

-- CreateIndex
CREATE INDEX "contracts_dataAssinatura_idx" ON "contracts"("dataAssinatura");

-- CreateIndex
CREATE INDEX "contracts_unidadeUf_idx" ON "contracts"("unidadeUf");

-- CreateIndex
CREATE INDEX "contracts_esfera_idx" ON "contracts"("esfera");

-- CreateIndex
CREATE INDEX "contracts_valorGlobal_idx" ON "contracts"("valorGlobal");

-- CreateIndex
CREATE INDEX "contracts_statusProcessamento_idx" ON "contracts"("statusProcessamento");

-- CreateIndex
CREATE INDEX "contracts_nomeRazaoSocialFornecedor_idx" ON "contracts"("nomeRazaoSocialFornecedor");

-- CreateIndex
CREATE INDEX "contract_files_contractId_idx" ON "contract_files"("contractId");

-- CreateIndex
CREATE INDEX "contract_files_downloaded_idx" ON "contract_files"("downloaded");

-- CreateIndex
CREATE INDEX "keyword_searches_contractFileId_idx" ON "keyword_searches"("contractFileId");

-- CreateIndex
CREATE INDEX "keyword_searches_keyword_idx" ON "keyword_searches"("keyword");

-- CreateIndex
CREATE INDEX "keyword_searches_found_idx" ON "keyword_searches"("found");

-- CreateIndex
CREATE UNIQUE INDEX "product_categories_name_key" ON "product_categories"("name");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_contractId_idx" ON "notifications"("contractId");

-- CreateIndex
CREATE INDEX "notifications_status_idx" ON "notifications"("status");

-- CreateIndex
CREATE INDEX "log_errors_contractId_idx" ON "log_errors"("contractId");

-- CreateIndex
CREATE INDEX "log_errors_operation_idx" ON "log_errors"("operation");

-- CreateIndex
CREATE INDEX "log_errors_resolved_idx" ON "log_errors"("resolved");

-- CreateIndex
CREATE INDEX "log_errors_createdAt_idx" ON "log_errors"("createdAt");

-- CreateIndex
CREATE INDEX "coleta_schedules_status_idx" ON "coleta_schedules"("status");

-- CreateIndex
CREATE INDEX "coleta_schedules_createdAt_idx" ON "coleta_schedules"("createdAt");

-- AddForeignKey
ALTER TABLE "user_interests" ADD CONSTRAINT "user_interests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_files" ADD CONSTRAINT "contract_files_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contracts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keyword_searches" ADD CONSTRAINT "keyword_searches_contractFileId_fkey" FOREIGN KEY ("contractFileId") REFERENCES "contract_files"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contracts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_errors" ADD CONSTRAINT "log_errors_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_errors" ADD CONSTRAINT "log_errors_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
