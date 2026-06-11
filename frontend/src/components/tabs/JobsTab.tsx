import { useState } from 'react';
import { Activity, Clock, Zap, MessageSquare, Search, ShieldCheck, Trash2, Play, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { coletaService } from '../../services/coletaService';

interface JobItem {
  id: string;
  name: string;
  description: string;
  schedule: string;
  status: 'ACTIVE' | 'PAUSED' | 'RUNNING';
  lastRun?: string;
  icon: any;
  type: string;
  hasManualOption?: boolean;
}

export const JobsTab = () => {
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const jobs: JobItem[] = [
    {
      id: 'coleta-diaria',
      name: 'Coleta Diária de Contratos',
      description: 'Varre a API do PNCP (Portal Nacional de Contratações Públicas) buscando todos os novos contratos celebrados no dia anterior. Os dados coletados são gravados localmente para análise, geração de oportunidades e cruzamento com os perfis dos clientes.',
      schedule: 'Todos os dias às 03:00 (America/Sao_Paulo)',
      status: 'ACTIVE',
      lastRun: 'Executado hoje com sucesso',
      icon: Search,
      type: 'PNCP Integration'
    },
    {
      id: 'limpar-vencidos',
      name: 'Limpar Contratos Vencidos',
      description: 'Analisa o banco de dados local e remove de forma segura todos os contratos cuja vigência expirou (data atual superior a vigência do contrato). Contratos atrelados a negociações e oportunidades ativas no CRM de Vendas são preservados para integridade de dados.',
      schedule: 'Todos os dias às 04:00 (America/Sao_Paulo)',
      status: 'ACTIVE',
      lastRun: 'Execução agendada configurada',
      icon: Trash2,
      type: 'Database Cleanup',
      hasManualOption: true
    },
    {
      id: 'processador-fila',
      name: 'Processador de Fila de Mensagens',
      description: 'Varre e consome as mensagens agendadas e enfileiradas no banco de dados para envio automático via WhatsApp (Evolution API) e E-mail (Resend API), respeitando limites de taxa e políticas de anti-bloqueio.',
      schedule: 'A cada 30 segundos de forma contínua',
      status: 'ACTIVE',
      lastRun: 'Processamento contínuo ativo',
      icon: MessageSquare,
      type: 'Notifications'
    },
    {
      id: 'cron-automacao',
      name: 'Motor de Automação Inteligente',
      description: 'Analisa e executa os fluxos automatizados agendados pelos usuários. Compara as palavras-chave configuradas e perfis dos clientes com os novos contratos capturados do PNCP, gerando leads qualificados no CRM de forma autônoma.',
      schedule: 'A cada 1 minuto',
      status: 'ACTIVE',
      lastRun: 'Aguardando próxima hora cheia',
      icon: Zap,
      type: 'Workflow Engine'
    }
  ];

  const handleRunManual = async (jobId: string) => {
    if (jobId !== 'limpar-vencidos') return;
    
    setRunningJobId(jobId);
    setFeedback(null);
    
    try {
      const res = await coletaService.limparVencidos();
      if (res.success) {
        setFeedback({
          type: 'success',
          text: `Sucesso: O job foi executado! Foram removidos ${res.excluidos} contratos vencidos do banco de dados.`
        });
      } else {
        setFeedback({
          type: 'error',
          text: res.error || 'Erro ao executar a limpeza de contratos vencidos.'
        });
      }
    } catch (err: any) {
      console.error(err);
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Falha de conexão com o servidor ao disparar o job.'
      });
    } finally {
      setRunningJobId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Inventário de Jobs do Sistema</h2>
          <p className="text-slate-500 font-medium text-sm">Monitore os processos em segundo plano e cronogramas de automação.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-100 text-xs font-bold shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Serviços de Background Integrados</span>
        </div>
      </div>

      {feedback && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold transition-all duration-300 animate-in fade-in zoom-in-95 ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {jobs.map((job) => {
          const Icon = job.icon;
          const isRunning = runningJobId === job.id;

          return (
            <div 
              key={job.id} 
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start"
            >
              <div className="p-4 bg-slate-50 text-slate-700 rounded-2xl border border-slate-100 flex-shrink-0">
                <Icon className="w-8 h-8 text-primary" />
              </div>

              <div className="space-y-4 flex-grow w-full">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-primary bg-primary/5 px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {job.type}
                    </span>
                    <h3 className="text-xl font-bold text-slate-800 mt-1">{job.name}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    {job.hasManualOption && (
                      <button
                        onClick={() => handleRunManual(job.id)}
                        disabled={isRunning || runningJobId !== null}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition"
                      >
                        {isRunning ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
                        ) : (
                          <Play className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        Executar Agora
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Ativo
                    </span>
                  </div>
                </div>

                <p className="text-slate-600 font-medium text-sm leading-relaxed max-w-4xl">
                  {job.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span><strong>Frequência:</strong> {job.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span><strong>Último Status:</strong> {job.lastRun}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
