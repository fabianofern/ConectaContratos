# ConectaContratos 🚀

> Plataforma inteligente para monitoramento, captura e análise de contratos públicos do PNCP.

O **ConectaContratos** é uma solução Full Stack projetada para empresas que desejam automatizar a busca por oportunidades de negócios em órgãos públicos. A ferramenta integra-se diretamente ao **Portal Nacional de Contratações Públicas (PNCP)**, capturando dados em tempo real e permitindo uma análise profunda de documentos através de um motor de busca inteligente.

---

## ✨ Funcionalidades Principais

### 🔍 Busca Inteligente (Multi-Formato)
O diferencial competitivo da plataforma é o seu motor de busca avançado que não se limita a metadados:
- **Extração Universal:** Busca palavras-chave dentro de arquivos **PDF, Word (.docx), Excel (.xlsx, .xls) e CSV**.
- **Precisão por Página:** Identifica exatamente em qual página do PDF o termo foi encontrado.
- **Busca Flexível:** Algoritmo que ignora variações de hífens, espaços e acentuação (ex: `seguro-garantia` encontra `seguro garantia`).

### 📊 Dashboard Premium
- **Interface Moderna:** Design focado em UX, com modo escuro, transições suaves e navegação intuitiva.
- **Gestão de Downloads:** Controle centralizado de todos os editais e contratos baixados.
- **Filtros Avançados:** Filtre por valor, órgão, esfera, UF, categoria e datas de vigência.

### 🤖 Automação e Monitoramento
- **Coleta Automática (CRON):** Agendamento diário para capturar novos contratos sem intervenção humana.
- **Status de Processamento:** Acompanhamento em tempo real do progresso da captura e download.

---

## 🛠️ Stack Tecnológica

### Frontend
- **React.js** com **Vite**
- **Tailwind CSS** (Design System customizado)
- **Lucide React** (Ícones)
- **Axios** (Integração de API)

### Backend
- **Node.js** & **TypeScript**
- **Express** (API REST)
- **Prisma ORM**
- **PostgreSQL** (Banco de dados)
- **Bibliotecas de Extração:** `pdf-parse`, `mammoth`, `xlsx`.

---

## 🚀 Como Começar

### Pré-requisitos
- Node.js (v18 ou superior)
- PostgreSQL rodando

### Instalação

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/conectacontratos.git
   cd conectacontratos
   ```

2. **Configure o Backend:**
   ```bash
   cd backend
   npm install
   # Crie um arquivo .env baseado no .env.example
   npx prisma generate
   npx prisma migrate dev
   ```

3. **Configure o Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Inicie o Ambiente de Desenvolvimento:**
   Na raiz do projeto:
   ```bash
   npm run dev
   ```
   Acesse: `http://localhost:5173`

---

## 📂 Estrutura do Projeto

```text
├── backend/
│   ├── src/
│   │   ├── controllers/  # Lógica das rotas
│   │   ├── services/     # Regras de negócio e integrações (PNCP, DocumentService)
│   │   └── routes/       # Definição dos endpoints
│   └── prisma/           # Schema do banco de dados
├── frontend/
│   ├── src/
│   │   ├── components/   # Componentes UI (Tabs, SmartSearch, Tables)
│   │   ├── pages/        # Telas principais (Dashboard, Login)
│   │   └── services/     # Consumo da API
```

---

## 🛡️ Segurança e Boas Práticas
- Autenticação via **JWT**.
- Variáveis de ambiente para chaves sensíveis.
- Validação de tipos rigorosa com **TypeScript**.
- Tratamento de erros e logs centralizados.

---

## 📄 Licença
Distribuído sob a licença MIT. Veja `LICENSE` para mais informações.

---
*Desenvolvido para transformar dados públicos em inteligência de mercado.*
