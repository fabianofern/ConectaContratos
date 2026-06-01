import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import contractRoutes from './routes/contractRoutes';
import fileRoutes from './routes/fileRoutes';
import authRoutes from './routes/authRoutes';
import coletaRoutes from './routes/coletaRoutes';
import keywordRoutes from './routes/keywordRoutes';
import smartSearchRoutes from './routes/smartSearchRoutes';
import logRoutes from './routes/logRoutes';
import opportunityRoutes from './routes/opportunityRoutes';
import contactRoutes from './routes/contactRoutes';
import reminderRoutes from './routes/reminderRoutes';
import clientCompanyRoutes from './routes/clientCompanyRoutes';
import cnpjRoutes from './routes/cnpjRoutes';
import automationRoutes from './routes/automationRoutes';
import userRoutes from './routes/userRoutes';
import messageRoutes from './routes/messageRoutes';

const app = express();

// Middlewares globais
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://conectacontratos.com.br'] 
    : ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rotas da API
app.use('/api/contracts', contractRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/coleta', coletaRoutes);
app.use('/api/keywords', keywordRoutes);
app.use('/api/search', smartSearchRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/opportunities/:id/contacts', contactRoutes);
app.use('/api/opportunities/:id/reminders', reminderRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/client-companies', clientCompanyRoutes);
app.use('/api/cnpj', cnpjRoutes);
app.use('/api/automations', automationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

// Handler de erro global (sempre último)
app.use(errorHandler);

export default app;
