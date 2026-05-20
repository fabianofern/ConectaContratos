import { useState, useEffect } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import { SearchResult, Keyword } from '../../types';
import { opportunityService } from '../../services/opportunityService';
import { SaveOpportunityModal } from './SaveOpportunityModal';

interface Props {
  contract: SearchResult;
  keywordId: string;
  keywords: Keyword[];
}

export const OpportunitySaveButton = ({ contract, keywordId, keywords }: Props) => {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    checkStatus();
  }, [contract.contractId]);

  const checkStatus = async () => {
    setLoading(true);
    try {
      const exists = await opportunityService.checkExists(contract.contractId);
      setIsSaved(exists);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="h-10"></div>;

  if (isSaved) {
    return (
      <span className="flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
        <CheckCircle className="w-4 h-4" /> Já salvo
      </span>
    );
  }

  return (
    <>
      <button 
        onClick={() => setShowModal(true)}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white font-bold text-sm rounded-lg hover:bg-primary/90 transition-all shadow-sm active:scale-95"
      >
        <Save className="w-4 h-4" /> Salvar Oportunidade
      </button>

      {showModal && (
        <SaveOpportunityModal 
          contract={contract}
          keywordId={keywordId}
          keywords={keywords}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setIsSaved(true);
            setShowModal(false);
          }}
        />
      )}
    </>
  );
};
