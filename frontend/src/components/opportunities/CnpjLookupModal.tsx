import { useState, useEffect } from 'react';
import { X, Copy, CheckCircle } from 'lucide-react';
import { cnpjService } from '../../services/cnpjService';

interface Props {
  cnpj: string;
  onClose: () => void;
}

export const CnpjLookupModal = ({ cnpj, onClose }: Props) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    loadCnpj();
  }, [cnpj]);

  const loadCnpj = async () => {
    setLoading(true);
    try {
      const res = await cnpjService.lookup(cnpj);
      setData(res);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Erro ao consultar CNPJ. O limite de requisições pode ter sido atingido.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-xl font-bold text-slate-800">Dados da Empresa</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-6 min-h-[200px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
              <p className="text-sm text-slate-500 font-bold">Consultando CNPJ na base pública...</p>
              <p className="text-xs text-slate-400">Isso pode levar alguns segundos.</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm font-bold text-center">
              {error}
            </div>
          ) : data ? (
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <InfoRow label="Razão Social" value={data.razaoSocial} onCopy={() => handleCopy(data.razaoSocial, 'razao')} copied={copied === 'razao'} />
                <InfoRow label="Nome Fantasia" value={data.nomeFantasia} onCopy={() => handleCopy(data.nomeFantasia, 'fantasia')} copied={copied === 'fantasia'} />
                <InfoRow label="Telefone" value={data.telefone} onCopy={() => handleCopy(data.telefone, 'tel')} copied={copied === 'tel'} />
                <InfoRow label="Email" value={data.email} onCopy={() => handleCopy(data.email, 'email')} copied={copied === 'email'} />
                <InfoRow label="Endereço" value={data.endereco} onCopy={() => handleCopy(data.endereco, 'end')} copied={copied === 'end'} />
                <InfoRow label="Situação Cadastral" value={data.situacao} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, onCopy, copied }: { label: string, value?: string, onCopy?: () => void, copied?: boolean }) => {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-bold text-slate-800">{value}</p>
      </div>
      {onCopy && (
        <button onClick={onCopy} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded-lg transition-colors">
          {copied ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}
