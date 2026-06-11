import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Link2, Shield, Save, Key, RefreshCw, LogOut, CheckCircle, Loader2 } from 'lucide-react';
import { messageConfigService, MessageConfig } from '../../services/messageConfigService';

interface WhatsAppConfigProps {
  config: MessageConfig;
  onSaveSuccess: (updated: MessageConfig) => void;
}

export const WhatsAppConfig = ({ config, onSaveSuccess }: WhatsAppConfigProps) => {
  const [url, setUrl] = useState(config.whatsappUrl || 'http://localhost:8080');
  const [apiKey, setApiKey] = useState(config.whatsappApiKey || '');
  const [instanceName, setInstanceName] = useState(config.whatsappInstanceName || '');
  const [active, setActive] = useState(config.whatsappActive || false);
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // WhatsApp connection state
  const [status, setStatus] = useState<string>('DISCONNECTED');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [pairingNumber, setPairingNumber] = useState('');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [connectedNumber, setConnectedNumber] = useState<string | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const pollingIntervalRef = useRef<any>(null);

  // Consultar status
  const fetchStatus = async (showLoading = false) => {
    if (showLoading) setIsLoadingStatus(true);
    try {
      const res = await messageConfigService.getWhatsappStatus(pairingNumber || undefined);
      setStatus(res.status);
      setConnectedNumber(res.number || null);
      setQrCode(res.qrcode || null);
      setPairingCode(res.pairingCode || null);
    } catch (error) {
      console.error('Erro ao consultar status da instância WhatsApp:', error);
    } finally {
      if (showLoading) setIsLoadingStatus(false);
    }
  };

  // Salvar configurações
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const updated = await messageConfigService.updateConfig({
        whatsappUrl: url,
        whatsappApiKey: apiKey,
        whatsappInstanceName: instanceName,
        whatsappActive: active,
      });
      onSaveSuccess(updated);
      setMessage({ type: 'success', text: 'Configurações de WhatsApp salvas!' });
      
      // Consultar status imediatamente após salvar
      setTimeout(() => fetchStatus(true), 1000);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erro ao salvar configurações.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Desconectar instância
  const handleDisconnect = async () => {
    if (!window.confirm('Tem certeza que deseja desconectar o WhatsApp?')) return;
    setIsDisconnecting(true);
    setMessage(null);
    try {
      const res = await messageConfigService.disconnectWhatsapp();
      if (res.success) {
        setStatus('DISCONNECTED');
        setQrCode(null);
        setConnectedNumber(null);
        setMessage({ type: 'success', text: 'WhatsApp desconectado com sucesso.' });
      } else {
        setMessage({ type: 'error', text: 'Erro ao desconectar a instância.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erro ao desconectar.' });
    } finally {
      setIsDisconnecting(false);
    }
  };

  // Iniciar Polling a cada 3s se estiver desconectado e houver configurações salvas
  useEffect(() => {
    const isConfigured = config.whatsappUrl && config.whatsappApiKey && config.whatsappInstanceName;
    
    if (isConfigured) {
      fetchStatus(true);
      
      // Polling a cada 3 segundos
      pollingIntervalRef.current = setInterval(() => {
        fetchStatus(false);
      }, 3000);
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [config.whatsappUrl, config.whatsappApiKey, config.whatsappInstanceName]);

  // Se conectar com sucesso, podemos parar o polling se desejado (mas o prompt pede polling de status, e manter atualizado é ótimo)
  useEffect(() => {
    if (status === 'CONNECTED' && qrCode) {
      setQrCode(null);
    }
  }, [status, qrCode]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">WhatsApp (Evolution API)</h2>
            <p className="text-sm text-slate-500 font-medium font-sans">Envie notificações diretamente para o WhatsApp dos clientes.</p>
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
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">URL da Evolution API</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Link2 className="w-4 h-4" />
                </span>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="http://localhost:8080"
                  className="block w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-medium transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">API Key / Token</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Shield className="w-4 h-4" />
                </span>
                <input
                  type={showKey ? 'text' : 'password'}
                  required
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Digite sua apiKey"
                  className="block w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-medium transition-all"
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
              <label className="block text-sm font-bold text-slate-700">Nome da Instância</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={instanceName}
                  onChange={(e) => setInstanceName(e.target.value)}
                  placeholder="ConectaContratos-01"
                  className="block w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-medium transition-all"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar Configurações
            </button>

            {config.whatsappUrl && config.whatsappApiKey && (
              <button
                type="button"
                onClick={() => fetchStatus(true)}
                disabled={isLoadingStatus}
                className="flex items-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingStatus ? 'animate-spin' : ''}`} />
                Atualizar Status
              </button>
            )}
          </div>
        </form>

        {/* Painel do status / QR Code */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Status da Instância</h3>

          {status === 'CONNECTED' ? (
            <div className="space-y-4">
              <div className="inline-flex px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full font-bold text-xs gap-2 items-center animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                CONECTADO
              </div>
              
              {connectedNumber && (
                <div className="text-slate-800 font-bold text-base bg-white border border-slate-200 rounded-xl px-4 py-2">
                  📱 {connectedNumber}
                </div>
              )}

              <button
                type="button"
                onClick={handleDisconnect}
                disabled={isDisconnecting}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold text-sm rounded-xl transition disabled:opacity-50"
              >
                {isDisconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                Desconectar
              </button>
            </div>
          ) : (
            <div className="space-y-4 w-full flex flex-col items-center">
              <div className="inline-flex px-4 py-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-full font-bold text-xs gap-2 items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                DESCONECTADO
              </div>

              {pairingCode ? (
                <div className="space-y-4 flex flex-col items-center w-full animate-in fade-in zoom-in-95 duration-300">
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-6 text-center w-full shadow-inner">
                    <p className="text-xs text-emerald-800 font-bold uppercase tracking-widest mb-2">Código de Pareamento</p>
                    <span className="font-mono text-3xl font-black text-emerald-600 tracking-widest block py-2 select-all">{pairingCode}</span>
                  </div>
                  <div className="text-left text-xs text-slate-500 font-semibold space-y-2.5 bg-white border border-slate-200/80 rounded-xl p-4 w-full">
                    <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Passo a Passo para Conexão:</p>
                    <ol className="list-decimal list-inside space-y-1.5 leading-relaxed text-slate-600">
                      <li>Abra o WhatsApp no seu smartphone</li>
                      <li>Toque no menu (três pontos ou Ajustes)</li>
                      <li>Selecione <strong className="text-slate-800">Aparelhos conectados</strong></li>
                      <li>Toque em <strong className="text-slate-800">Conectar um aparelho</strong></li>
                      <li>Escolha <strong className="text-emerald-700">Conectar com número de telefone</strong></li>
                      <li>Insira o código numérico acima</li>
                    </ol>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(pairingCode);
                      alert('Código de pareamento copiado!');
                    }}
                    className="w-full text-center py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition"
                  >
                    Copiar Código de Pareamento
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPairingCode(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-700 font-bold underline transition"
                  >
                    Usar outro número
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-4 text-left">
                  <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-4 text-xs font-semibold text-amber-800 leading-relaxed">
                    ⚠️ <strong>Atenção:</strong> O pareamento por QR Code foi substituído por código numérico de 8 dígitos para maior compatibilidade.
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600">Celular para Pareamento (com DDI e DDD)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pairingNumber}
                        onChange={(e) => setPairingNumber(e.target.value)}
                        placeholder="Ex: 5511999998888"
                        className="block w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => fetchStatus(true)}
                        disabled={isLoadingStatus || !pairingNumber.trim()}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex-shrink-0 disabled:opacity-50"
                      >
                        {isLoadingStatus ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Gerar Código'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Componentes de apoio que faltavam (Eye/EyeOff)
const Eye = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);

const EyeOff = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.398 4.178 5.333 7.178 9.972 7.178 2.052 0 3.968-.52 5.641-1.444M19 19 5 5m14.02 10.777A10.477 10.477 0 0 0 22.01 12c-1.398-4.178-5.333-7.178-9.972-7.178-.971 0-1.916.113-2.827.327m0 0L8.718 6.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9a3 3 0 1 0 3.32 4.417" />
  </svg>
);
