import React, { useState } from 'react';
import { Mail, Shield, Save, Send, CheckCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { messageConfigService, MessageConfig } from '../../services/messageConfigService';

interface EmailConfigProps {
  config: MessageConfig;
  onSaveSuccess: (updated: MessageConfig) => void;
}

export const EmailConfig = ({ config, onSaveSuccess }: EmailConfigProps) => {
  const [apiKey, setApiKey] = useState(config.emailApiKey || '');
  const [from, setFrom] = useState(config.emailFrom || '');
  const [name, setName] = useState(config.emailName || '');
  const [active, setActive] = useState(config.emailActive || false);
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [showTestForm, setShowTestForm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const updated = await messageConfigService.updateConfig({
        emailApiKey: apiKey,
        emailFrom: from,
        emailName: name,
        emailActive: active,
      });
      onSaveSuccess(updated);
      setMessage({ type: 'success', text: 'Configurações de E-mail salvas com sucesso!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erro ao salvar as configurações.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail) return;
    setIsTesting(true);
    setMessage(null);
    try {
      const res = await messageConfigService.testEmailSend(testEmail);
      if (res.success) {
        setMessage({ type: 'success', text: `E-mail de teste enviado com sucesso para ${testEmail}!` });
        setTestEmail('');
        setShowTestForm(false);
      } else {
        setMessage({ type: 'error', text: 'Falha no envio do teste.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erro ao enviar e-mail de teste.' });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">E-mail (Resend)</h2>
            <p className="text-sm text-slate-500 font-medium">Envie notificações e alertas por e-mail profissional.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="sr-only peer" 
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            <span className="ml-3 text-sm font-semibold text-slate-700">
              {active ? '🟢 Ativo' : '🔴 Inativo'}
            </span>
          </label>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold transition-all duration-300 ${
          message.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {message.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">API Key (Resend)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Shield className="w-4 h-4" />
              </span>
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="re_..."
                className="block w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Remetente (E-mail From)</label>
            <input
              type="email"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="exemplo@suaempresa.com.br"
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Nome do Remetente</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ConectaContratos"
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Salvar Configurações
          </button>

          {config.emailApiKey && config.emailFrom && (
            <button
              type="button"
              onClick={() => setShowTestForm(!showTestForm)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              <Send className="w-4 h-4" />
              Testar Envio
            </button>
          )}
        </div>
      </form>

      {showTestForm && (
        <form onSubmit={handleTestSend} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 animate-in zoom-in-95 duration-200">
          <h3 className="text-sm font-bold text-slate-800">Enviar E-mail de Teste</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Digite o e-mail de destino"
              className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 text-slate-800"
            />
            <button
              type="submit"
              disabled={isTesting}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-850 text-white font-bold text-sm rounded-xl hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar Teste'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
