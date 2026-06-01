import { useState } from 'react';
import { Mail, MessageSquare } from 'lucide-react';
import { SendMessageModal } from '../messages/SendMessageModal';

interface OpportunityData {
  id: string;
  empresa: string;
  cnpj: string;
  valorGlobal: number | string;
  produto: string;
  clientCompany?: {
    id: string;
    nome: string;
    email: string;
    whatsapp?: string;
  } | null;
}

interface MessageButtonsProps {
  opportunity: OpportunityData;
}

export const MessageButtons = ({ opportunity }: MessageButtonsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [channel, setChannel] = useState<'EMAIL' | 'WHATSAPP'>('EMAIL');

  const openModal = (ch: 'EMAIL' | 'WHATSAPP') => {
    setChannel(ch);
    setIsOpen(true);
  };

  return (
    <>
      <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-slate-100">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
          💬 ENVIAR:
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => openModal('EMAIL')}
            className="flex items-center justify-center gap-1.5 flex-1 py-2 px-3 bg-blue-50 hover:bg-blue-100/85 text-blue-700 font-bold text-xs rounded-xl border border-blue-100 transition duration-150"
          >
            <Mail className="w-3.5 h-3.5" />
            E-mail
          </button>
          
          <button
            onClick={() => openModal('WHATSAPP')}
            className="flex items-center justify-center gap-1.5 flex-1 py-2 px-3 bg-emerald-50 hover:bg-emerald-100/85 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-100 transition duration-150"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp
          </button>
        </div>
      </div>

      {isOpen && (
        <SendMessageModal
          opportunity={opportunity}
          initialChannel={channel}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
